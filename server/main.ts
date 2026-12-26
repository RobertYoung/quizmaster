import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { IncomingMessage, Server, ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { networkInterfaces } from 'node:os'
import { extname, join, relative, sep } from 'node:path'
import { parseArgs } from 'node:util'
import type { HostReply, HostRoom, HostStatus, Snapshot } from '../src/room/protocol.ts'
import { parseHostUpdate } from './hostUpdate.ts'
import { Rejected, Room } from './room.ts'

const LOOPBACK = '127.0.0.1'
const HOLD_MS = 10_000
const RECHECK_MS = 1000
const CLOSING_MS = 300
const MAX_BODY_BYTES = { host: 64 * 1024, phone: 4 * 1024 }
const TEAM_COOKIE = 'quizmaster-team'
const VIRTUAL_INTERFACE = /^(utun|tun|tap|wg|bridge|br-|docker|veth|vmnet|vboxnet|vethernet|llw|awdl)/i
const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
}
const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
}
const PHONE_HEADERS = {
  ...SECURITY_HEADERS,
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
}

const { values: options } = parseArgs({
  options: {
    port: { type: 'string', default: '4180' },
    'phone-port': { type: 'string', default: '4181' },
    loopback: { type: 'boolean', default: false },
  },
})

interface StaticFile {
  type: string
  body: Buffer | string
}

interface LiveRoom {
  room: Room
  server: Server
  address: string
  origin: string
}

const root = join(import.meta.dirname, '..')
const hostFiles = loadHostFiles(join(root, 'dist'))
const phoneFiles = new Map(
  Object.entries({ '/': 'index.html', '/phone.js': 'phone.js', '/phone.css': 'phone.css' }).map(([path, name]) => [
    path,
    loadFile(join(import.meta.dirname, 'phone', name)),
  ])
)
let live: LiveRoom | null = null
let serial = 0
const waiting = new Set<() => void>()

function loadFile(path: string): StaticFile {
  return { type: CONTENT_TYPES[extname(path)] ?? 'application/octet-stream', body: readFileSync(path) }
}

function loadHostFiles(dist: string): Map<string, StaticFile> {
  if (!existsSync(join(dist, 'index.html'))) {
    console.error('There is no built quiz yet. Run "pnpm build" first, or start with "pnpm phones".')
    process.exit(1)
  }
  const files = new Map(
    readdirSync(dist, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .map((path) => [`/${relative(dist, path).split(sep).join('/')}`, loadFile(path)])
  )
  const index = files.get('/index.html')!
  const marked = index.body.toString().replace('<head>', '<head><meta name="quizmaster-phones" content="available">')
  files.set('/', { ...index, body: marked })
  files.delete('/index.html')
  return files
}

function listAddresses(): HostStatus['addresses'] {
  const found = Object.entries(networkInterfaces())
    .flatMap(([name, entries]) => (entries ?? []).map(({ family, address }) => ({ family, address, name })))
    .filter(({ family, address }) => family === 'IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address))
    .map(({ address, name }) => ({ address, name }))
    .sort((a, b) => Number(VIRTUAL_INTERFACE.test(a.name)) - Number(VIRTUAL_INTERFACE.test(b.name)))
  return options.loopback ? [{ address: LOOPBACK, name: 'this computer only' }, ...found] : found
}

function sendJson(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  if (res.writableEnded) return
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': 'application/json', ...headers })
  res.end(JSON.stringify(body))
}

function sendFile(res: ServerResponse, file: StaticFile | undefined, headers: Record<string, string>) {
  if (!file) {
    res.writeHead(404, headers).end()
    return
  }
  res.writeHead(200, { ...headers, 'Content-Type': file.type }).end(file.body)
}

async function readJson(req: IncomingMessage, origins: string[], limit: number): Promise<Record<string, unknown>> {
  if (!origins.includes(req.headers.origin ?? '')) throw new Rejected(403, 'Requests must come from the quiz page')
  if (!req.headers['content-type']?.startsWith('application/json')) throw new Rejected(415, 'Send JSON')
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw new Rejected(413, 'That is too long')
    chunks.push(chunk)
  }
  try {
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString())
    if (typeof body === 'object' && body !== null && !Array.isArray(body)) return body as Record<string, unknown>
  } catch {
    throw new Rejected(400, 'Send JSON')
  }
  throw new Rejected(400, 'Send JSON')
}

function recheckWaiting() {
  for (const check of [...waiting]) check()
}

// Replies can arrive out of order, so the serial tells a page which of two is newer.
function snapshot<State>(state: State): Snapshot<State> {
  return { serial: ++serial, tag: createHash('sha256').update(JSON.stringify(state)).digest('base64url').slice(0, 16), state }
}

// Holds the request until the state differs from the one the caller already has, so changes arrive at once without a socket library.
function sendWhenChanged(res: ServerResponse, seenTag: string | null, presence: { polls: number; lastSeen: number }, read: () => unknown) {
  presence.polls++
  const respond = (isDue: boolean) => {
    const state = read()
    if (state === null) {
      sendJson(res, 401, { error: 'Join the quiz again' })
      return
    }
    const body = snapshot(state)
    if (isDue || body.tag !== seenTag) sendJson(res, 200, body)
  }
  const check = () => respond(false)
  const timer = setTimeout(() => respond(true), HOLD_MS)
  waiting.add(check)
  res.on('close', () => {
    clearTimeout(timer)
    waiting.delete(check)
    presence.polls--
    presence.lastSeen = Date.now()
  })
  check()
}

function handle(route: (req: IncomingMessage, res: ServerResponse, url: URL) => Promise<void> | void) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    try {
      const url = URL.parse(req.url ?? '/', 'http://quizmaster')
      if (!url) throw new Rejected(400, 'Bad request')
      await route(req, res, url)
    } catch (error) {
      if (error instanceof Rejected) {
        sendJson(res, error.status, { error: error.message }, error.status === 413 ? { Connection: 'close' } : {})
      } else {
        console.error('Request failed:', error instanceof Error ? error.message : 'unknown error')
        if (!res.headersSent) sendJson(res, 500, { error: 'Something went wrong' })
      }
    }
  }
}

function readTeamToken(req: IncomingMessage): string {
  const cookies = (req.headers.cookie ?? '').split(';').map((cookie) => cookie.trim().split('='))
  return cookies.find(([name]) => name === TEAM_COOKIE)?.[1] ?? ''
}

function phoneRoute({ room, origin }: LiveRoom) {
  return handle(async (req, res, url) => {
    if (req.headers.host !== new URL(origin).host) throw new Rejected(421, 'Use the address on the big screen')
    const token = readTeamToken(req)

    if (req.method === 'GET') {
      if (url.pathname === '/state') {
        const seat = room.seat(token)
        if (!seat) throw new Rejected(401, 'Join the quiz')
        sendWhenChanged(res, url.searchParams.get('seen'), seat.presence, () =>
          live?.room === room ? room.phoneState(token) : { isClosed: true }
        )
        return
      }
      sendFile(res, phoneFiles.get(url.pathname), PHONE_HEADERS)
      return
    }
    if (req.method !== 'POST') throw new Rejected(405, 'Not allowed')

    const body = await readJson(req, [origin], MAX_BODY_BYTES.phone)
    const address = req.socket.remoteAddress ?? ''
    switch (url.pathname) {
      case '/lobby':
        sendJson(res, 200, { teams: room.lobby(body.code, address) })
        return
      case '/join': {
        if (room.seat(token)) {
          sendJson(res, 200, snapshot(room.phoneState(token)))
          return
        }
        const seat = room.join(body.code, address, String(body.teamId))
        sendJson(res, 200, snapshot(room.phoneState(seat.token)), {
          'Set-Cookie': `${TEAM_COOKIE}=${seat.token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`,
        })
        break
      }
      case '/answer':
        room.answer(token, body)
        sendJson(res, 200, snapshot(room.phoneState(token)))
        break
      case '/stop':
        room.stop(token, body)
        sendJson(res, 200, snapshot(room.phoneState(token)))
        break
      default:
        throw new Rejected(404, 'Not found')
    }
    recheckWaiting()
  })
}

function hostView({ room, address, origin }: LiveRoom): HostRoom {
  return {
    ...room.hostView(),
    url: origin,
    isAddressLost: !listAddresses().some((candidate) => candidate.address === address),
  }
}

async function openRoom(address: string): Promise<string> {
  if (live) throw new Rejected(409, 'A phone room is already open')
  if (!listAddresses().some((candidate) => candidate.address === address)) {
    throw new Rejected(409, 'That network address has gone. Choose another')
  }
  const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 })
  server.maxConnections = 200
  await new Promise<void>((resolve, reject) => {
    server.once('error', (error: NodeJS.ErrnoException) =>
      reject(
        new Rejected(
          409,
          error.code === 'EADDRINUSE'
            ? `Port ${options['phone-port']} is busy. Close the other program, or restart with --phone-port`
            : 'That network address cannot be used. Choose another'
        )
      )
    )
    server.listen(Number(options['phone-port']), address, resolve)
  })
  const origin = `http://${address}:${(server.address() as AddressInfo).port}`
  const room = new Room()
  live = { room, server, address, origin }
  server.on('request', phoneRoute(live))
  console.log(`Phone room open at ${origin}`)
  return room.issueHostKey()
}

function closeRoom() {
  if (!live) return
  const { server } = live
  live = null
  recheckWaiting()
  server.close()
  setTimeout(() => server.closeAllConnections(), CLOSING_MS)
  console.log('Phone room closed')
}

function requireHost(req: IncomingMessage): LiveRoom {
  const key = (req.headers.authorization ?? '').replace('Bearer ', '')
  if (!live?.room.isHostKey(key)) throw new Rejected(401, 'This window does not control the phone room')
  return live
}

const hostServer = createServer(
  handle(async (req, res, url) => {
    const { port } = hostServer.address() as AddressInfo
    const hosts = [`localhost:${port}`, `${LOOPBACK}:${port}`]
    if (!hosts.includes(req.headers.host ?? '')) throw new Rejected(421, 'Open the quiz on this computer')

    if (req.method === 'GET') {
      if (url.pathname === '/room/status') {
        sendJson(res, 200, { isOpen: live !== null, addresses: listAddresses() } satisfies HostStatus)
      } else if (url.pathname === '/room/state') {
        const current = requireHost(req)
        sendWhenChanged(res, url.searchParams.get('seen'), current.room.host, () =>
          live === current && isStillHost(req) ? hostView(current) : null
        )
      } else {
        sendFile(res, hostFiles.get(url.pathname), SECURITY_HEADERS)
      }
      return
    }
    if (req.method !== 'POST') throw new Rejected(405, 'Not allowed')

    const body = await readJson(req, hosts.map((host) => `http://${host}`), MAX_BODY_BYTES.host)
    switch (url.pathname) {
      case '/room/open':
        sendJson(res, 200, { key: await openRoom(String(body.address)) })
        return
      case '/room/take-over':
        if (!live) throw new Rejected(409, 'The phone room has closed')
        if (!live.room.isSameGame(parseHostUpdate(body))) {
          throw new Rejected(
            409,
            'This window does not have the quiz that the phones are playing, so the room was left as it is. Go back to the window running that quiz, or stop and restart the phone service to begin again.'
          )
        }
        sendJson(res, 200, { key: live.room.issueHostKey() })
        break
      case '/room/close':
        requireHost(req)
        closeRoom()
        sendJson(res, 200, {})
        return
      case '/room/update':
        sendHostReply(res, requireHost(req), ({ room }) => room.update(parseHostUpdate(body), Number(body.sequence)))
        break
      case '/room/entries':
        sendHostReply(res, requireHost(req), ({ room }) =>
          room.setEntriesOpen(String(body.questionId), body.isOpen === true, Number(body.sequence))
        )
        break
      case '/room/release':
        requireHost(req).room.release(String(body.seatId))
        sendJson(res, 200, {})
        break
      default:
        throw new Rejected(404, 'Not found')
    }
    recheckWaiting()
  })
)

function sendHostReply(res: ServerResponse, current: LiveRoom, act: (current: LiveRoom) => boolean) {
  const isAccepted = act(current)
  sendJson(res, 200, { isAccepted, ...snapshot(hostView(current)) } satisfies HostReply)
}

function isStillHost(req: IncomingMessage): boolean {
  try {
    requireHost(req)
    return true
  } catch {
    return false
  }
}

function shutDown() {
  hostServer.close()
  // Dropping the host first makes it keep the answers it has, where a closed room would clear them.
  hostServer.closeAllConnections()
  closeRoom()
  setTimeout(() => process.exit(0), CLOSING_MS)
}

hostServer.on('error', (error: NodeJS.ErrnoException) => {
  console.error(
    error.code === 'EADDRINUSE'
      ? `Port ${options.port} is busy. Quizmaster may already be running, or choose another with --port.`
      : error.message
  )
  process.exit(1)
})
hostServer.listen(Number(options.port), LOOPBACK, () => {
  const { port } = hostServer.address() as AddressInfo
  console.log(`Quizmaster is ready at http://localhost:${port}`)
  console.log('Phones cannot join until you open a phone room on the team setup page. Press Ctrl+C to stop.')
})
setInterval(recheckWaiting, RECHECK_MS).unref()
process.on('SIGINT', shutDown)
process.on('SIGTERM', shutDown)

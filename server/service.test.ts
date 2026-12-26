import assert from 'node:assert/strict'
import { request } from 'node:http'
import { after, before, beforeEach, test } from 'node:test'
import type { AnswerStage, BuzzerStage, PhoneStage } from '../src/room/protocol.ts'
import { startService } from './testService.ts'
import type { Service } from './testService.ts'

const TEAMS = ['Reds', 'Blues', 'Greens'].map((name, i) => ({ id: `team-${i}`, name, color: '#ef4444' }))
const QUESTION: AnswerStage = {
  type: 'answer',
  questionId: 'family-cheese',
  questionNumber: 1,
  totalQuestions: 9,
  category: 'Family',
  prompt: 'What is this?',
  options: null,
  isPicture: true,
  isRevealed: false,
  keptRevisions: null,
}
const CLUE: BuzzerStage = {
  type: 'buzzer',
  questionId: 'clue-1',
  questionNumber: 2,
  totalQuestions: 9,
  category: 'Catchphrase',
  prompt: 'Say what you see',
  canBuzz: true,
  openedTiles: [1],
  guessingTeamId: null,
  wrongTeamIds: [],
  isFinished: false,
}

interface Reply {
  status: number
  headers: Record<string, string | string[] | undefined>
  text: string
  body: any // eslint-disable-line @typescript-eslint/no-explicit-any
}

function call(base: string, path: string, { body, headers = {}, raw }: { body?: object; headers?: Record<string, string>; raw?: string } = {}) {
  const { hostname, port } = new URL(base)
  const payload = raw ?? (body && JSON.stringify(body))
  return new Promise<Reply>((resolve, reject) => {
    const req = request(
      {
        hostname: hostname === 'localhost' ? '127.0.0.1' : hostname,
        port,
        path,
        method: payload === undefined ? 'GET' : 'POST',
        headers: {
          Host: new URL(base).host,
          ...(payload !== undefined && { Origin: base, 'Content-Type': 'application/json' }),
          ...headers,
        },
      },
      (res) => {
        let text = ''
        res.on('data', (chunk) => (text += chunk))
        res.on('end', () => {
          const isJson = res.headers['content-type']?.startsWith('application/json')
          resolve({ status: res.statusCode!, headers: res.headers, text, body: isJson ? JSON.parse(text) : null })
        })
      }
    )
    req.on('error', reject)
    req.end(payload)
  })
}

let service: Service
let phoneUrl = ''
let code = ''
let auth: Record<string, string> = {}
let sequence = 0

const host = (path: string, body: object) => call(service.hostUrl, path, { body, headers: auth })
const describe = (stage: PhoneStage, handledBuzzId: string | null = null, teams = TEAMS, gameId = 'game-1') => ({ gameId, teams, stage, handledBuzzId })
const update = async (...game: Parameters<typeof describe>) => {
  const reply = await host('/room/update', { ...describe(...game), sequence: ++sequence })
  assert.equal(reply.status, 200, reply.text)
  return reply.body
}
const publish = async (...game: Parameters<typeof describe>) => {
  const reply = await update(...game)
  assert.equal(reply.isAccepted, true)
  return reply.state
}
const setEntriesOpen = async (isOpen: boolean) =>
  (await host('/room/entries', { questionId: QUESTION.questionId, isOpen, sequence: ++sequence })).body
const release = async (teamId: string) =>
  host('/room/release', { seatId: (await hostState()).seats.find((seat: { teamId: string }) => seat.teamId === teamId)?.id })
const hostState = async () => (await call(service.hostUrl, '/room/state', { headers: auth })).body.state
const hostEntries = async () => (await hostState()).entries[QUESTION.questionId]
const join = async (teamId: string) => {
  const reply = await call(phoneUrl, '/join', { body: { code, teamId } })
  assert.equal(reply.status, 200, reply.text)
  return { Cookie: String(reply.headers['set-cookie']).split(';')[0] }
}
const phoneState = async (cookie: Record<string, string>) => (await call(phoneUrl, '/state', { headers: cookie })).body.state
const send = (path: string, cookie: Record<string, string>, body: object) => call(phoneUrl, path, { body, headers: cookie })

before(async () => {
  service = await startService()
})
after(() => service.stop())

beforeEach(async () => {
  await host('/room/close', {})
  auth = {}
  const opened = await call(service.hostUrl, '/room/open', { body: { address: '127.0.0.1' } })
  auth = { Authorization: `Bearer ${opened.body.key}` }
  const state = await hostState()
  phoneUrl = state.url
  code = state.code
  await publish({ type: 'lobby' })
})

test('phones get only the join page and never the quiz, its answers or other files', async () => {
  assert.equal((await call(phoneUrl, '/')).status, 200)
  const bundle = (await call(service.hostUrl, '/')).text.match(/\/assets\/[^"]+\.js/)![0]
  assert.equal((await call(service.hostUrl, bundle)).status, 200)
  const hidden = [bundle, '/index.html', '/images/quiz/2025/family-cheese-answer.png', '/room/status', '/room/state', '/../package.json', '/%2e%2e/package.json', '/..%2fmain.ts', '//etc/passwd']
  for (const path of hidden) assert.equal((await call(phoneUrl, path)).status, 404, path)
  assert.equal((await call(service.hostUrl, '/../package.json')).status, 404)
  assert.equal((await call(phoneUrl, '/room/close', { body: {} })).status, 404)
})

test('only the quiz window on this computer can act as the host', async () => {
  const update = { ...describe({ type: 'lobby' }), sequence: ++sequence }
  assert.equal((await call(service.hostUrl, '/room/update', { body: update })).status, 401)
  assert.equal((await call(service.hostUrl, '/room/update', { body: update, headers: { ...auth, Origin: 'http://evil.example' } })).status, 403)
  assert.equal((await call(service.hostUrl, '/room/update', { body: update, headers: { ...auth, Origin: phoneUrl } })).status, 403)
  assert.equal((await call(service.hostUrl, '/', { headers: { Host: 'evil.example' } })).status, 421)
  assert.equal((await call(phoneUrl, '/', { headers: { Host: 'evil.example' } })).status, 421)

  const oldAuth = auth
  const { key } = (await call(service.hostUrl, '/room/take-over', { body: describe({ type: 'lobby' }) })).body
  auth = oldAuth
  assert.equal((await host('/room/release', {})).status, 401)
  auth = { Authorization: `Bearer ${key}` }
  assert.equal((await host('/room/release', {})).status, 200)
})

test('requests from other sites, wrong types and oversized or malformed bodies are refused', async () => {
  const cookie = await join('team-0')
  await publish(QUESTION)
  const { screen } = await phoneState(cookie)
  const answer = { roundId: screen.roundId, revision: 0, answer: 'Brie' }
  assert.equal((await call(phoneUrl, '/answer', { body: answer, headers: { ...cookie, Origin: 'http://evil.example' } })).status, 403)
  assert.equal((await call(phoneUrl, '/answer', { body: answer, headers: { ...cookie, 'Content-Type': 'text/plain' } })).status, 415)
  assert.equal((await call(phoneUrl, '/answer', { raw: '{', headers: cookie })).status, 400)
  assert.equal((await call(phoneUrl, '/answer', { raw: '[]', headers: cookie })).status, 400)
  assert.equal((await send('/answer', cookie, { ...answer, answer: 'x'.repeat(5000) })).status, 413)
  assert.equal((await send('/answer', cookie, { ...answer, answer: 'x'.repeat(121) })).status, 400)
  for (const bad of ['   ', 3, null, { a: 1 }]) assert.equal((await send('/answer', cookie, { ...answer, answer: bad })).status, 400)
  assert.deepEqual((await hostEntries()).answers, {})
})

test('the room code is needed and cannot be guessed quickly', async () => {
  const wrong = code === '000000' ? '000001' : '000000'
  for (let i = 0; i < 10; i++) assert.equal((await call(phoneUrl, '/lobby', { body: { code: wrong } })).status, 403)
  assert.equal((await call(phoneUrl, '/lobby', { body: { code: wrong } })).status, 429)
  assert.equal((await call(phoneUrl, '/lobby', { body: { code } })).status, 429)
})

test('a team has one phone until the host frees it', async () => {
  const first = await join('team-0')
  assert.equal((await call(phoneUrl, '/join', { body: { code, teamId: 'team-0' } })).status, 409)
  assert.equal((await call(phoneUrl, '/join', { body: { code, teamId: 'nobody' } })).status, 404)

  const second = await call(phoneUrl, '/join', { body: { code, teamId: 'team-1' }, headers: first })
  assert.equal(second.body.state.team.name, 'Reds')
  const [seat] = (await hostState()).seats
  assert.deepEqual([seat.teamId, seat.isConnected], ['team-0', true])

  await release('team-0')
  assert.equal((await call(phoneUrl, '/state', { headers: first })).status, 401)
  await join('team-0')
  await host('/room/release', { seatId: seat.id })
  assert.equal((await hostState()).seats.length, 1)

  await publish({ type: 'lobby' }, null, [TEAMS[1]])
  assert.deepEqual((await hostState()).seats, [])
})

test('answers are kept once, privately, and freeze on lock, reveal and navigation', async () => {
  const reds = await join('team-0')
  const blues = await join('team-1')
  await publish(QUESTION)
  const { roundId } = (await phoneState(reds)).screen

  assert.equal((await send('/answer', reds, { roundId, revision: 0, answer: ' Blue   Brie ' })).status, 200)
  assert.equal((await send('/answer', reds, { roundId, revision: 0, answer: 'Stale' })).status, 409)
  assert.equal((await send('/answer', reds, { roundId, revision: 1, answer: 'Edam' })).status, 200)
  assert.deepEqual((await hostEntries()).answers, { 'team-0': 'Edam' })

  const seenByBlues = (await call(phoneUrl, '/state', { headers: blues })).text
  for (const secret of ['Edam', 'family-cheese', 'team-0', 'Reds']) assert.ok(!seenByBlues.includes(secret), secret)

  const moved = await publish({ ...QUESTION, questionId: 'other', options: ['Emus'] })
  assert.deepEqual(moved.entries[QUESTION.questionId], { isOpen: false, canReopen: true, answers: { 'team-0': 'Edam' }, revisions: { 'team-0': 2 } })
  await publish(QUESTION)

  assert.equal((await setEntriesOpen(false)).state.entries[QUESTION.questionId].isOpen, false)
  assert.equal((await send('/answer', blues, { roundId, revision: 0, answer: 'Late' })).status, 409)
  await setEntriesOpen(true)
  assert.equal((await send('/answer', blues, { roundId, revision: 0, answer: 'Feta' })).status, 200)

  await publish({ ...QUESTION, questionId: 'next' })
  assert.equal((await send('/answer', blues, { roundId, revision: 1, answer: 'Late' })).status, 409)
  await publish(QUESTION)
  const returned = (await phoneState(blues)).screen
  assert.equal(returned.isOpen, false)
  assert.equal(returned.answer, 'Feta')

  await setEntriesOpen(true)
  const revealed = await publish({ ...QUESTION, isRevealed: true })
  assert.deepEqual(revealed.entries[QUESTION.questionId].answers, { 'team-0': 'Edam', 'team-1': 'Feta' })
  assert.equal(revealed.entries[QUESTION.questionId].canReopen, false)
  await publish(QUESTION)
  const reopened = await setEntriesOpen(true)
  assert.equal(reopened.isAccepted, false)
  assert.equal(reopened.state.entries[QUESTION.questionId].isOpen, false)
  assert.equal((await send('/answer', blues, { roundId, revision: 1, answer: 'Late' })).status, 409)

  const fresh = { isOpen: true, canReopen: true, answers: {}, revisions: {} }
  await publish({ type: 'lobby' })
  assert.deepEqual((await publish(QUESTION)).entries[QUESTION.questionId], fresh)
  await publish({ ...QUESTION, isRevealed: true })
  assert.deepEqual((await publish(QUESTION, null, TEAMS, 'game-2')).entries[QUESTION.questionId], fresh)
})

test('answers sent after the host carried on alone do not count', async () => {
  const reds = await join('team-0')
  const blues = await join('team-1')
  await publish(QUESTION)
  const { roundId } = (await phoneState(reds)).screen
  await send('/answer', reds, { roundId, revision: 0, answer: 'Emus' })
  const keptRevisions = (await hostEntries()).revisions
  await send('/answer', reds, { roundId, revision: 1, answer: 'Penguins' })
  await send('/answer', blues, { roundId, revision: 0, answer: 'Penguins' })

  const { entries } = await publish({ ...QUESTION, isRevealed: true, keptRevisions })
  assert.deepEqual(entries[QUESTION.questionId].answers, { 'team-0': 'Emus' })
  assert.equal((await phoneState(reds)).screen.answer, 'Emus')
  assert.equal((await phoneState(blues)).screen.answer, null)
})

test('older host messages arriving late change nothing', async () => {
  await publish(QUESTION)
  const late = ++sequence
  await publish({ ...QUESTION, isRevealed: true })
  const reply = await host('/room/entries', { questionId: QUESTION.questionId, isOpen: true, sequence: late })
  assert.equal(reply.body.isAccepted, false)
  assert.equal((await host('/room/update', { ...describe({ type: 'lobby' }), sequence: late })).body.isAccepted, false)
  assert.equal((await host('/room/update', describe({ type: 'lobby' }))).body.isAccepted, false)
  assert.equal((await hostEntries()).isOpen, false)
})

test('taking over needs the same game and leaves the room alone without it', async () => {
  const reds = await join('team-0')
  await publish(QUESTION)
  const { roundId } = (await phoneState(reds)).screen
  await send('/answer', reds, { roundId, revision: 0, answer: 'Edam' })

  const takeOver = (body: object) => call(service.hostUrl, '/room/take-over', { body })
  const wrongGames = [
    describe({ type: 'lobby' }),
    describe(QUESTION, null, []),
    describe(QUESTION, null, TEAMS, 'game-2'),
    describe({ ...QUESTION, questionId: 'next' }),
  ]
  for (const game of wrongGames) assert.equal((await takeOver(game)).status, 409)
  assert.equal((await takeOver({})).status, 400)
  const state = await hostState()
  assert.equal(state.seats.length, 1)
  assert.deepEqual(state.entries[QUESTION.questionId].answers, { 'team-0': 'Edam' })

  const { key } = (await takeOver(describe(QUESTION))).body
  assert.equal((await call(service.hostUrl, '/room/state', { headers: auth })).status, 401)
  auth = { Authorization: `Bearer ${key}` }
  assert.deepEqual((await hostEntries()).answers, { 'team-0': 'Edam' })
})

test('multiple choice takes only a listed option', async () => {
  const reds = await join('team-0')
  await publish({ ...QUESTION, options: ['Emus', 'Penguins'], isPicture: false })
  const { roundId } = (await phoneState(reds)).screen
  for (const answer of [2, -1, 0.5, '1']) assert.equal((await send('/answer', reds, { roundId, revision: 0, answer })).status, 400)
  assert.equal((await send('/answer', reds, { roundId, revision: 0, answer: 1 })).status, 200)
  assert.deepEqual((await hostEntries()).answers, { 'team-0': 'B. Penguins' })
})

test('the first STOP wins, holds until the host has it, and old ones are refused', async () => {
  const cookies = await Promise.all(TEAMS.map((team) => join(team.id)))
  await publish({ ...CLUE, canBuzz: false })
  const early = (await phoneState(cookies[0])).screen
  assert.equal((await send('/stop', cookies[0], early)).status, 409)

  await publish(CLUE)
  const { roundId, turn } = (await phoneState(cookies[0])).screen
  const replies = await Promise.all(cookies.map((cookie) => send('/stop', cookie, { roundId, turn })))
  assert.deepEqual(replies.map((reply) => reply.status).sort(), [200, 409, 409])
  const winner = replies.findIndex((reply) => reply.status === 200)
  const { buzz } = await hostState()
  assert.equal(buzz.teamId, TEAMS[winner].id)

  assert.deepEqual(buzz.openedTiles, [1])

  const conflicts = [CLUE, { ...CLUE, openedTiles: [1, 2] }, { ...CLUE, guessingTeamId: TEAMS[(winner + 1) % 3].id }, { ...CLUE, isFinished: true }, QUESTION]
  const { acceptedSequence } = await hostState()
  for (const stage of conflicts) {
    const refused = await update(stage)
    assert.equal(refused.isAccepted, false)
    assert.equal(refused.state.acceptedSequence, acceptedSequence)
    assert.equal(refused.state.buzz.id, buzz.id)
  }
  const loser = (winner + 1) % 3
  const waiting = (await phoneState(cookies[loser])).screen
  assert.equal(waiting.buzzer, 'other')
  assert.equal(waiting.guessingTeam, TEAMS[winner].name)
  assert.equal((await send('/stop', cookies[loser], { roundId, turn })).status, 409)

  await publish({ ...CLUE, guessingTeamId: buzz.teamId }, buzz.id)
  assert.equal((await hostState()).buzz, null)
  await publish({ ...CLUE, wrongTeamIds: [buzz.teamId] }, buzz.id)
  assert.equal((await send('/stop', cookies[loser], { roundId, turn })).status, 409)
  const next = (await phoneState(cookies[winner])).screen
  assert.equal(next.buzzer, 'wrong')
  assert.equal((await send('/stop', cookies[winner], next)).status, 409)
  assert.equal((await send('/stop', cookies[loser], next)).status, 200)
})

test('secrets stay out of the output and the room closes for everyone', async () => {
  const cookie = await join('team-0')
  const serials = [await call(phoneUrl, '/state', { headers: cookie }), await call(phoneUrl, '/state', { headers: cookie })].map((reply) => reply.body.serial)
  assert.ok(serials[1] > serials[0])
  const waiting = call(phoneUrl, `/state?seen=${(await call(phoneUrl, '/state', { headers: cookie })).body.tag}`, { headers: cookie })
  await host('/room/close', {})
  assert.deepEqual((await waiting).body.state, { isClosed: true })
  await assert.rejects(call(phoneUrl, '/'))

  const output = service.readOutput()
  for (const secret of [code, cookie.Cookie.split('=')[1], auth.Authorization.split(' ')[1]]) assert.ok(!output.includes(secret))
})

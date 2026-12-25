import { useCallback, useEffect, useRef, useState } from 'react'
import { Buzz, HostRoom, HostStatus, HostUpdate, PhoneStage, RoomTeam } from './protocol'

const KEY_STORAGE = 'quizmaster-phone-room-key'
const POLL_TIMEOUT_MS = 15_000
const REQUEST_TIMEOUT_MS = 5000
const RETRY_MS = 1000

const isServiceAvailable = document.querySelector('meta[name="quizmaster-phones"]') !== null

class RequestError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, key: string | null, body?: object, signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS)): Promise<T> {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(key && { Authorization: `Bearer ${key}` }) },
    body: body && JSON.stringify(body),
    signal,
  })
  const result = await response.json()
  if (!response.ok) throw new RequestError(response.status, result.error)
  return result
}

export interface PhoneRoom {
  isAvailable: boolean
  room: HostRoom | null
  isConnected: boolean
  isOpenElsewhere: boolean
  addresses: HostStatus['addresses']
  problem: string
  refresh: () => void
  open: (address: string) => void
  takeOver: () => void
  close: () => void
  release: (teamId: string) => void
  setEntriesOpen: (questionId: string, isOpen: boolean) => void
}

export function usePhoneRoom(teams: RoomTeam[], stage: PhoneStage, onBuzz: (buzz: Buzz) => void): PhoneRoom {
  const [key, setKey] = useState(() => (isServiceAvailable ? sessionStorage.getItem(KEY_STORAGE) : null))
  const [room, setRoom] = useState<HostRoom | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [status, setStatus] = useState<HostStatus>({ isOpen: false, addresses: [] })
  const [problem, setProblem] = useState('')
  const [handledBuzzId, setHandledBuzzId] = useState<string | null>(null)
  const onBuzzRef = useRef(onBuzz)
  const publishing = useRef(Promise.resolve())
  const update = JSON.stringify({
    teams: teams.map(({ id, name, color }) => ({ id, name, color })),
    stage,
    handledBuzzId,
  } satisfies HostUpdate)
  const latestUpdate = useRef(update)

  useEffect(() => {
    onBuzzRef.current = onBuzz
  }, [onBuzz])

  const refresh = useCallback(() => {
    request<HostStatus>('/room/status', null).then(setStatus, () =>
      setProblem('The phone service is not running. Start it again with “pnpm phones”.')
    )
  }, [])

  const forget = useCallback(() => {
    sessionStorage.removeItem(KEY_STORAGE)
    setKey(null)
    setRoom(null)
    setIsConnected(false)
    refresh()
  }, [refresh])

  useEffect(() => {
    if (isServiceAvailable && key === null) refresh()
  }, [key, refresh])

  useEffect(() => {
    if (key === null) return
    const stopped = new AbortController()

    const follow = async () => {
      let tag = ''
      let lastBuzzId: string | null = null
      while (!stopped.signal.aborted) {
        const giveUp = new AbortController()
        const timer = setTimeout(() => giveUp.abort(), POLL_TIMEOUT_MS)
        const stop = () => giveUp.abort()
        stopped.signal.addEventListener('abort', stop)
        try {
          const next = await request<{ tag: string; state: HostRoom }>(`/room/state?seen=${tag}`, key, undefined, giveUp.signal)
          if (stopped.signal.aborted) return
          tag = next.tag
          const { buzz } = next.state
          if (buzz && buzz.id !== lastBuzzId) {
            lastBuzzId = buzz.id
            onBuzzRef.current(buzz)
            setHandledBuzzId(buzz.id)
          }
          setRoom(next.state)
          setIsConnected(true)
        } catch (error) {
          if (stopped.signal.aborted) return
          if (error instanceof RequestError && error.status === 401) {
            setProblem('The phone room has closed or moved to another window.')
            forget()
            return
          }
          tag = ''
          setIsConnected(false)
          await new Promise((resolve) => setTimeout(resolve, RETRY_MS))
        } finally {
          clearTimeout(timer)
          stopped.signal.removeEventListener('abort', stop)
        }
      }
    }

    follow()
    return () => stopped.abort()
  }, [key, forget])

  useEffect(() => {
    latestUpdate.current = update
    if (key === null || !isConnected) return
    publishing.current = publishing.current.then(async () => {
      if (latestUpdate.current !== update) return
      await request('/room/update', key, JSON.parse(update)).catch((error) => {
        if (!(error instanceof RequestError)) setIsConnected(false)
      })
    })
  }, [update, key, isConnected])

  const act = (path: string, body: object) => {
    setProblem('')
    request(path, key, body).catch((error) =>
      setProblem(error instanceof RequestError ? error.message : 'The phone service did not answer. Try again.')
    )
  }

  const start = (path: string, body: object) => {
    setProblem('')
    request<{ key: string }>(path, null, body).then(
      (result) => {
        sessionStorage.setItem(KEY_STORAGE, result.key)
        setKey(result.key)
      },
      (error) => {
        setProblem(error instanceof RequestError ? error.message : 'The phone service did not answer. Try again.')
        refresh()
      }
    )
  }

  return {
    isAvailable: isServiceAvailable,
    room,
    isConnected,
    isOpenElsewhere: key === null && status.isOpen,
    addresses: status.addresses,
    problem,
    refresh,
    open: (address) => start('/room/open', { address }),
    takeOver: () => start('/room/take-over', {}),
    close: () => {
      setProblem('')
      request('/room/close', key, {}).catch(() => {}).finally(forget)
    },
    release: (teamId) => act('/room/release', { teamId }),
    setEntriesOpen: (questionId, isOpen) => act('/room/entries', { questionId, isOpen }),
  }
}

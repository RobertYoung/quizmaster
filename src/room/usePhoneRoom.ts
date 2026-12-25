import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Buzz, HostReply, HostRoom, HostStatus, HostUpdate, PhoneStage, RoomEntries, RoomTeam, Snapshot } from './protocol'

const KEY_STORAGE = 'quizmaster-phone-room-key'
const KEPT_STORAGE = 'quizmaster-kept-answers'
const POLL_TIMEOUT_MS = 15_000
const REQUEST_TIMEOUT_MS = 5000
const RETRY_MS = 1000
const WAITING_NOTICE_MS = 300
const NO_REPLY = 'The phone service did not answer. Try again.'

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

export interface RoomGame {
  gameId: string
  teams: RoomTeam[]
  stage: PhoneStage
}

export interface Move {
  stage: PhoneStage
  apply: () => void
}

type PlanMove = () => Move | null

export interface PhoneRoom {
  isAvailable: boolean
  room: HostRoom | null
  entries: RoomEntries | null
  isConnected: boolean
  isWaiting: boolean
  isUnconfirmed: boolean
  isOpenElsewhere: boolean
  addresses: HostStatus['addresses']
  problem: string
  refresh: () => void
  open: (address: string) => void
  takeOver: () => void
  close: () => void
  release: (seatId: string) => void
  setEntriesOpen: (questionId: string, isOpen: boolean) => void
  move: (plan: PlanMove) => void
  carryOn: () => void
  dismissProblem: () => void
}

export function usePhoneRoom(game: RoomGame, onBuzz: (buzz: Buzz) => void, readSavedGame: () => RoomGame): PhoneRoom {
  const [key, setKey] = useState(() => (isServiceAvailable ? sessionStorage.getItem(KEY_STORAGE) : null))
  const [room, setRoom] = useState<HostRoom | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [status, setStatus] = useState<HostStatus>({ isOpen: false, addresses: [] })
  const [problem, setProblem] = useState('')
  const [handledBuzzId, setHandledBuzzId] = useState<string | null>(null)
  const [keptEntries, setKeptEntries] = useState<Record<string, RoomEntries>>(() =>
    JSON.parse(sessionStorage.getItem(KEPT_STORAGE) ?? '{}')
  )
  const [isWaiting, setIsWaiting] = useState(false)
  const [unconfirmed, setUnconfirmed] = useState<{ plan: PlanMove } | null>(null)

  const describe = ({ gameId, teams, stage }: RoomGame): HostUpdate => ({
    gameId,
    teams: teams.map(({ id, name, color }) => ({ id, name, color })),
    stage:
      stage.type === 'answer'
        ? { ...stage, keptRevisions: keptEntries[`${gameId}/${stage.questionId}`]?.revisions ?? null }
        : stage,
    handledBuzzId,
  })
  const update = JSON.stringify(describe(game))
  const current = { key, room, isConnected, game, update, describe, onBuzz }
  const latest = useRef(current)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const poll = useRef<AbortController | null>(null)
  const published = useRef('')
  const sequence = useRef(0)
  const serial = useRef(0)
  const seenBuzzId = useRef('')
  const isMoving = useRef(false)

  useLayoutEffect(() => {
    latest.current = current
  })

  useEffect(() => sessionStorage.setItem(KEPT_STORAGE, JSON.stringify(keptEntries)), [keptEntries])

  // Host moves, STOPs and publishes run one at a time, so each is judged against the game the one before it left.
  const enqueue = useCallback((job: () => Promise<void> | void) => {
    queue.current = queue.current.then(job).catch((error) => console.error('Phone room:', error))
  }, [])

  const receive = useCallback(
    ({ serial: newSerial, state }: Snapshot<HostRoom>): boolean => {
      if (newSerial <= serial.current) return false
      serial.current = newSerial
      sequence.current = Math.max(sequence.current, state.sequence)
      flushSync(() => {
        setRoom(state)
        setIsConnected(true)
      })
      const { buzz } = state
      if (buzz && buzz.id !== seenBuzzId.current) {
        seenBuzzId.current = buzz.id
        enqueue(() =>
          flushSync(() => {
            latest.current.onBuzz(buzz)
            setHandledBuzzId(buzz.id)
          })
        )
      }
      return true
    },
    [enqueue]
  )

  const send = useCallback(
    async (path: string, body: object): Promise<boolean> => {
      const sentWith = latest.current.key
      try {
        const reply = await request<HostReply>(path, sentWith, { ...body, sequence: ++sequence.current })
        if (latest.current.key === sentWith) receive(reply)
        return reply.isAccepted
      } catch (error) {
        published.current = ''
        if (!(error instanceof RequestError)) {
          flushSync(() => setIsConnected(false))
          poll.current?.abort()
        }
        throw error
      }
    },
    [receive]
  )

  const publish = useCallback(
    async (next: string): Promise<boolean> => {
      const isAccepted = await send('/room/update', JSON.parse(next))
      if (isAccepted) published.current = next
      return isAccepted
    },
    [send]
  )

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
    setUnconfirmed(null)
    setKeptEntries({})
    refresh()
  }, [refresh])

  useEffect(() => {
    if (isServiceAvailable && key === null) refresh()
  }, [key, refresh])

  useEffect(() => {
    if (key === null) return
    let isStopped = false
    let finishFirstPoll = () => {}
    published.current = ''
    serial.current = 0
    const firstPoll = new Promise<void>((resolve) => (finishFirstPoll = resolve))
    enqueue(() => firstPoll)

    const follow = async () => {
      let tag = ''
      while (!isStopped) {
        const giveUp = new AbortController()
        poll.current = giveUp
        const timer = setTimeout(() => giveUp.abort(), tag === '' ? REQUEST_TIMEOUT_MS : POLL_TIMEOUT_MS)
        try {
          const next = await request<Snapshot<HostRoom>>(`/room/state?seen=${tag}`, key, undefined, giveUp.signal)
          if (isStopped) return
          if (receive(next)) tag = next.tag
        } catch (error) {
          if (isStopped) return
          if (error instanceof RequestError && error.status === 401) {
            flushSync(() => {
              setProblem('The phone room has closed or moved to another window.')
              forget()
            })
            return
          }
          tag = ''
          flushSync(() => setIsConnected(false))
          finishFirstPoll()
          await new Promise((resolve) => setTimeout(resolve, RETRY_MS))
        } finally {
          clearTimeout(timer)
          finishFirstPoll()
        }
      }
    }

    follow()
    return () => {
      isStopped = true
      poll.current?.abort()
      finishFirstPoll()
    }
  }, [key, enqueue, forget, receive])

  useEffect(() => {
    if (key === null || !isConnected) return
    enqueue(async () => {
      const { key, isConnected, update } = latest.current
      if (key === null || !isConnected || published.current === update) return
      await publish(update).catch(() => {})
    })
  }, [update, key, isConnected, enqueue, publish])

  const applyAlone = ({ apply }: Move) => {
    const { game, room } = latest.current
    flushSync(() => {
      if (game.stage.type === 'answer') {
        const { questionId } = game.stage
        const known = room?.entries?.questionId === questionId ? room.entries : { questionId, answers: {}, revisions: {} }
        setKeptEntries((kept) => ({
          [`${game.gameId}/${questionId}`]: { ...known, isOpen: false, canReopen: false },
          ...kept,
        }))
      }
      setUnconfirmed(null)
      apply()
    })
  }

  const move = (plan: PlanMove) => {
    if (key === null) {
      plan()?.apply()
      return
    }
    // The host pressed this without seeing what the last press did, so it may no longer be what they want.
    if (isMoving.current) return
    isMoving.current = true
    const timer = setTimeout(() => setIsWaiting(true), WAITING_NOTICE_MS)
    enqueue(async () => {
      try {
        const planned = plan()
        if (!planned) return
        const { key, isConnected, game, describe } = latest.current
        if (key === null || !isConnected) {
          applyAlone(planned)
          return
        }
        const isAccepted = await publish(JSON.stringify(describe({ ...game, stage: planned.stage })))
        flushSync(() => {
          setUnconfirmed(null)
          if (isAccepted) planned.apply()
        })
      } catch {
        setUnconfirmed({ plan })
      } finally {
        clearTimeout(timer)
        setIsWaiting(false)
        isMoving.current = false
      }
    })
  }

  const start = (path: string, body: object, onStarted: (key: string) => void) => {
    setProblem('')
    request<{ key: string }>(path, null, body).then(
      (result) => {
        sessionStorage.setItem(KEY_STORAGE, result.key)
        onStarted(result.key)
      },
      (error) => {
        setProblem(error instanceof RequestError ? error.message : NO_REPLY)
        refresh()
      }
    )
  }

  const { stage } = game
  const liveEntries = stage.type === 'answer' && room?.entries?.questionId === stage.questionId ? room.entries : null

  return {
    isAvailable: isServiceAvailable,
    room,
    entries: (stage.type === 'answer' && keptEntries[`${game.gameId}/${stage.questionId}`]) || liveEntries,
    isConnected,
    isWaiting,
    isUnconfirmed: unconfirmed !== null,
    isOpenElsewhere: key === null && status.isOpen,
    addresses: status.addresses,
    problem,
    refresh,
    open: (address) => start('/room/open', { address }, setKey),
    // This window may be showing an older game, so it reloads the saved one that the service has just matched.
    takeOver: () => start('/room/take-over', describe(readSavedGame()), () => window.location.reload()),
    close: () => {
      setProblem('')
      request('/room/close', key, {}).catch(() => {}).finally(forget)
    },
    release: (seatId) => {
      setProblem('')
      request('/room/release', key, { seatId }).catch((error) =>
        setProblem(error instanceof RequestError ? error.message : NO_REPLY)
      )
    },
    setEntriesOpen: (questionId, isOpen) => {
      setProblem('')
      enqueue(async () => {
        const isAccepted = await send('/room/entries', { questionId, isOpen }).catch(() => false)
        if (!isAccepted) setProblem(`Phones did not confirm, so entries may not be ${isOpen ? 'open' : 'locked'}. Try again.`)
      })
    },
    move,
    carryOn: () => {
      const plan = unconfirmed?.plan
      setUnconfirmed(null)
      enqueue(() => {
        const planned = plan?.()
        if (planned) applyAlone(planned)
      })
    },
    dismissProblem: () => setProblem(''),
  }
}

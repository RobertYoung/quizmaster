import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { PlacedAction } from '../context/quizState'
import { Buzz, HostReply, HostRoom, HostStatus, HostUpdate, PhoneStage, RoomEntries, RoomTeam, Snapshot } from './protocol'

const KEY_STORAGE = 'quizmaster-phone-room-key'
const KEPT_STORAGE = 'quizmaster-kept-answers'
const MOVE_STORAGE = 'quizmaster-unconfirmed-move'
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

type Outcome = 'accepted' | 'refused' | 'alone'

interface UnconfirmedMove {
  sequence: number
  settle: (outcome: Outcome) => void
}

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
  move: (asked: PlacedAction) => void
  carryOn: () => void
  dismissProblem: () => void
}

const entriesId = (gameId: string, questionId: string) => `${gameId}/${questionId}`

function findEntries(room: HostRoom | null, { gameId, stage }: RoomGame): RoomEntries | null {
  return (stage.type === 'answer' && room?.gameId === gameId && room.entries[stage.questionId]) || null
}

interface PhoneRoomOptions {
  game: RoomGame
  planMove: (asked: PlacedAction) => Move | null
  onBuzz: (buzz: Buzz) => void
  readSavedGame: () => RoomGame
}

export function usePhoneRoom({ game, planMove, onBuzz, readSavedGame }: PhoneRoomOptions): PhoneRoom {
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
  const [isUnconfirmed, setIsUnconfirmed] = useState(false)

  const describe = ({ gameId, teams, stage }: RoomGame): HostUpdate => ({
    gameId,
    teams: teams.map(({ id, name, color }) => ({ id, name, color })),
    stage:
      stage.type === 'answer'
        ? { ...stage, keptRevisions: keptEntries[entriesId(gameId, stage.questionId)]?.revisions ?? null }
        : stage,
    handledBuzzId,
  })
  const update = JSON.stringify(describe(game))
  const current = { key, room, isConnected, game, update, describe, planMove, onBuzz }
  const latest = useRef(current)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const poll = useRef<AbortController | null>(null)
  const published = useRef({ update: '' })
  const sequence = useRef(0)
  const serial = useRef(0)
  const seenBuzzId = useRef('')
  const isMoving = useRef(false)
  const unconfirmed = useRef<UnconfirmedMove | null>(null)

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
      if (unconfirmed.current && state.acceptedSequence >= unconfirmed.current.sequence) unconfirmed.current.settle('accepted')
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
      const mine = { update: '' }
      published.current = mine
      const isAccepted = await send('/room/update', JSON.parse(next))
      if (isAccepted) mine.update = next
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
    setKeptEntries({})
    unconfirmed.current?.settle('refused')
    refresh()
  }, [refresh])

  useEffect(() => {
    if (isServiceAvailable && key === null) refresh()
  }, [key, refresh])

  useEffect(() => {
    if (key === null) return
    let isStopped = false
    let finishFirstPoll = () => {}
    published.current = { update: '' }
    serial.current = 0
    const firstPoll = new Promise<void>((resolve) => (finishFirstPoll = resolve))
    enqueue(() => firstPoll)
    enqueue(() => {
      const saved = JSON.parse(sessionStorage.getItem(MOVE_STORAGE) ?? 'null')
      sessionStorage.removeItem(MOVE_STORAGE)
      const { room, planMove } = latest.current
      if (saved && room && room.acceptedSequence >= saved.sequence) flushSync(() => planMove(saved.asked)?.apply())
    })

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
      if (key === null || !isConnected || published.current.update === update) return
      await publish(update).catch(() => {})
    })
  }, [update, key, isConnected, enqueue, publish])

  const applyAlone = ({ apply }: Move) => {
    const { game, room } = latest.current
    flushSync(() => {
      if (game.stage.type === 'answer') {
        const known = findEntries(room, game) ?? { answers: {}, revisions: {} }
        const id = entriesId(game.gameId, game.stage.questionId)
        setKeptEntries((kept) => ({ [id]: { ...known, isOpen: false, canReopen: false }, ...kept }))
      }
      apply()
    })
  }

  // A lost reply does not say whether the phones moved on, so this asks again until it knows or the host carries on alone.
  const confirmMove = (asked: PlacedAction, stage: PhoneStage) =>
    new Promise<Outcome>((resolve) => {
      const { game, describe } = latest.current
      const next = JSON.stringify(describe({ ...game, stage }))
      const settle: UnconfirmedMove['settle'] = (outcome) => {
        unconfirmed.current = null
        sessionStorage.removeItem(MOVE_STORAGE)
        if (outcome === 'accepted') published.current = { update: next }
        resolve(outcome)
      }
      const mine = { sequence: sequence.current + 1, settle }
      unconfirmed.current = mine
      sessionStorage.setItem(MOVE_STORAGE, JSON.stringify({ sequence: mine.sequence, asked }))
      const ask = async () => {
        while (unconfirmed.current === mine) {
          try {
            const isAccepted = await publish(next)
            if (unconfirmed.current === mine) settle(isAccepted ? 'accepted' : 'refused')
          } catch {
            if (unconfirmed.current !== mine) return
            setIsUnconfirmed(true)
            await new Promise((wake) => setTimeout(wake, RETRY_MS))
          }
        }
      }
      ask()
    })

  const move = (asked: PlacedAction) => {
    if (key === null) {
      planMove(asked)?.apply()
      return
    }
    // The host pressed this without seeing what the last press did, so it may no longer be what they want.
    if (isMoving.current) return
    isMoving.current = true
    const timer = setTimeout(() => setIsWaiting(true), WAITING_NOTICE_MS)
    enqueue(async () => {
      try {
        const { key, isConnected, planMove } = latest.current
        const planned = planMove(asked)
        if (!planned) return
        const outcome = key !== null && isConnected ? await confirmMove(asked, planned.stage) : 'alone'
        if (outcome === 'alone') applyAlone(planned)
        if (outcome === 'accepted') flushSync(planned.apply)
      } finally {
        clearTimeout(timer)
        setIsWaiting(false)
        setIsUnconfirmed(false)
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

  return {
    isAvailable: isServiceAvailable,
    room,
    entries: (game.stage.type === 'answer' && keptEntries[entriesId(game.gameId, game.stage.questionId)]) || findEntries(room, game),
    isConnected,
    isWaiting,
    isUnconfirmed,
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
    carryOn: () => unconfirmed.current?.settle('alone'),
    dismissProblem: () => setProblem(''),
  }
}

import { randomBytes, randomInt, randomUUID } from 'node:crypto'
import { MAX_ANSWER_LENGTH } from '../src/room/protocol.ts'
import type { Buzz, HostRoom, HostUpdate, PhoneScreen, PhoneStage, PhoneState, RoomTeam } from '../src/room/protocol.ts'

const PRESENCE_MS = 6000
const FAILED_CODE_LIMIT = 10
const FAILED_CODE_WINDOW_MS = 60_000

export class Rejected extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

interface Presence {
  polls: number
  lastSeen: number
}

interface Seat {
  teamId: string
  token: string
  presence: Presence
}

interface Round {
  id: string
  isOpen: boolean
  isRevealed: boolean
  answers: Map<string, { value: string | number; revision: number }>
}

const isPresent = ({ polls, lastSeen }: Presence) => polls > 0 || Date.now() - lastSeen < PRESENCE_MS

export class Room {
  readonly code = randomInt(1_000_000).toString().padStart(6, '0')
  readonly host: Presence = { polls: 0, lastSeen: Date.now() }
  private hostKey = ''
  private teams: RoomTeam[] = []
  private stage: PhoneStage = { type: 'lobby' }
  private readonly seats = new Map<string, Seat>()
  private readonly rounds = new Map<string, Round>()
  private readonly failedCodes = new Map<string, { count: number; resetAt: number }>()
  private buzz: Buzz | null = null
  private turn = 0

  issueHostKey(): string {
    this.hostKey = randomBytes(24).toString('base64url')
    return this.hostKey
  }

  isHostKey(key: string): boolean {
    return this.hostKey !== '' && key === this.hostKey
  }

  update({ teams, stage, handledBuzzId }: HostUpdate) {
    const previousQuestionId = this.questionId
    const wasLocked = this.lockedBy !== null

    this.teams = teams
    const teamIds = new Set(teams.map((team) => team.id))
    for (const seat of this.seats.values()) {
      if (!teamIds.has(seat.teamId)) this.seats.delete(seat.token)
    }

    this.stage = stage
    const hasMoved = this.questionId !== previousQuestionId
    if (hasMoved && previousQuestionId !== null) {
      const previous = this.rounds.get(previousQuestionId)
      if (previous) previous.isOpen = false
    }
    if (stage.type === 'lobby') this.rounds.clear()
    if (this.questionId !== null && !this.rounds.has(this.questionId)) {
      this.rounds.set(this.questionId, { id: randomUUID(), isOpen: true, isRevealed: false, answers: new Map() })
    }
    if (stage.type === 'answer' && stage.isRevealed) {
      const round = this.currentRound()
      round.isOpen = false
      round.isRevealed = true
    }

    if (this.buzz && (hasMoved || this.buzz.id === handledBuzzId || !teamIds.has(this.buzz.teamId))) this.buzz = null
    if (hasMoved || (wasLocked && this.lockedBy === null)) this.turn++
  }

  setEntriesOpen(questionId: string, isOpen: boolean) {
    if (this.stage.type !== 'answer' || this.stage.questionId !== questionId) {
      throw new Rejected(409, 'The quiz has moved on')
    }
    const round = this.currentRound()
    if (isOpen && round.isRevealed) throw new Rejected(409, 'The answer has been shown')
    round.isOpen = isOpen
  }

  release(teamId: string) {
    for (const seat of this.seats.values()) {
      if (seat.teamId === teamId) this.seats.delete(seat.token)
    }
  }

  hostView(): Omit<HostRoom, 'url' | 'isAddressLost'> {
    const { stage } = this
    let entries: HostRoom['entries'] = null
    if (stage.type === 'answer') {
      const round = this.currentRound()
      const describe = (value: string | number) =>
        typeof value === 'number' ? `${String.fromCharCode(65 + value)}. ${stage.options?.[value] ?? ''}` : value
      entries = {
        questionId: stage.questionId,
        isOpen: round.isOpen,
        answers: Object.fromEntries([...round.answers].map(([teamId, { value }]) => [teamId, describe(value)])),
      }
    }
    return {
      code: this.code,
      seats: [...this.seats.values()].map(({ teamId, presence }) => ({ teamId, isConnected: isPresent(presence) })),
      entries,
      buzz: this.buzz,
    }
  }

  lobby(code: unknown, address: string) {
    this.checkCode(code, address)
    const taken = new Set([...this.seats.values()].map((seat) => seat.teamId))
    return this.teams.map(({ id, name, color }) => ({ id, name, color, isTaken: taken.has(id) }))
  }

  join(code: unknown, address: string, teamId: string): Seat {
    const team = this.lobby(code, address).find((candidate) => candidate.id === teamId)
    if (!team) throw new Rejected(404, 'That team is no longer playing')
    if (team.isTaken) throw new Rejected(409, 'Another phone already has that team')
    const seat: Seat = {
      teamId,
      token: randomBytes(24).toString('base64url'),
      presence: { polls: 0, lastSeen: Date.now() },
    }
    this.seats.set(seat.token, seat)
    return seat
  }

  seat(token: string): Seat | undefined {
    return this.seats.get(token)
  }

  phoneState(token: string): PhoneState | null {
    const seat = this.seats.get(token)
    const team = this.teams.find((candidate) => candidate.id === seat?.teamId)
    if (!team) return null
    return {
      team: { name: team.name, color: team.color },
      isPaused: !isPresent(this.host),
      screen: this.phoneScreen(team.id),
    }
  }

  answer(token: string, { roundId, revision, answer }: Record<string, unknown>) {
    const { teamId } = this.requirePlayer(token)
    const { stage } = this
    if (stage.type !== 'answer' || this.currentRound().id !== roundId) throw new Rejected(409, 'The quiz has moved on')
    const round = this.currentRound()
    if (!round.isOpen) throw new Rejected(409, 'Answers are locked')
    const currentRevision = round.answers.get(teamId)?.revision ?? 0
    if (revision !== currentRevision) throw new Rejected(409, 'Your answer has already changed')

    round.answers.set(teamId, { value: parseAnswer(answer, stage.options), revision: currentRevision + 1 })
  }

  stop(token: string, { roundId, turn }: Record<string, unknown>) {
    const { teamId } = this.requirePlayer(token)
    const { stage } = this
    if (stage.type !== 'buzzer' || this.currentRound().id !== roundId || turn !== this.turn) {
      throw new Rejected(409, 'Too late, the quiz has moved on')
    }
    if (this.lockedBy !== null) throw new Rejected(409, 'Another team got there first')
    if (!stage.canBuzz || stage.isFinished || stage.wrongTeamIds.includes(teamId)) {
      throw new Rejected(409, 'You cannot stop the clue yet')
    }
    this.buzz = { id: randomUUID(), questionId: stage.questionId, teamId }
  }

  private get questionId(): string | null {
    return 'questionId' in this.stage ? this.stage.questionId : null
  }

  private get lockedBy(): string | null {
    return this.buzz?.teamId ?? (this.stage.type === 'buzzer' ? this.stage.guessingTeamId : null)
  }

  private currentRound(): Round {
    return this.rounds.get(this.questionId!)!
  }

  private requirePlayer(token: string): Seat {
    const seat = this.seats.get(token)
    if (!seat) throw new Rejected(401, 'Join the quiz again')
    if (!isPresent(this.host)) throw new Rejected(409, 'The quiz is paused')
    return seat
  }

  private phoneScreen(teamId: string): PhoneScreen {
    const { stage } = this
    if (stage.type === 'answer') {
      const { questionNumber, totalQuestions, category, prompt, options, isPicture } = stage
      const { id: roundId, isOpen, answers } = this.currentRound()
      const own = answers.get(teamId)
      return {
        type: 'answer',
        roundId,
        questionNumber,
        totalQuestions,
        category,
        prompt,
        options,
        isPicture,
        isOpen,
        answer: own?.value ?? null,
        revision: own?.revision ?? 0,
      }
    }
    if (stage.type === 'buzzer') {
      const { questionNumber, totalQuestions, category, prompt } = stage
      const { lockedBy } = this
      let buzzer: Extract<PhoneScreen, { type: 'buzzer' }>['buzzer'] = 'wait'
      if (stage.isFinished) buzzer = 'over'
      else if (lockedBy !== null) buzzer = lockedBy === teamId ? 'you' : 'other'
      else if (stage.wrongTeamIds.includes(teamId)) buzzer = 'wrong'
      else if (stage.canBuzz) buzzer = 'ready'
      return {
        type: 'buzzer',
        roundId: this.currentRound().id,
        turn: this.turn,
        questionNumber,
        totalQuestions,
        category,
        prompt,
        buzzer,
        guessingTeam: this.teams.find((team) => team.id === lockedBy)?.name ?? null,
      }
    }
    return stage
  }

  private checkCode(code: unknown, address: string) {
    const now = Date.now()
    const failures = this.failedCodes.get(address)
    const count = failures && failures.resetAt > now ? failures.count : 0
    if (count >= FAILED_CODE_LIMIT) throw new Rejected(429, 'Too many tries. Wait a minute, then try again')
    if (code === this.code) return
    this.failedCodes.set(address, {
      count: count + 1,
      resetAt: count > 0 ? failures!.resetAt : now + FAILED_CODE_WINDOW_MS,
    })
    throw new Rejected(403, 'That code is not right. Check the big screen')
  }
}

function parseAnswer(answer: unknown, options: string[] | null): string | number {
  if (options) {
    if (!Number.isInteger(answer) || (answer as number) < 0 || (answer as number) >= options.length) {
      throw new Rejected(400, 'Choose one of the options')
    }
    return answer as number
  }
  const text = typeof answer === 'string' ? answer.replace(/\s+/g, ' ').trim() : ''
  if (text === '' || text.length > MAX_ANSWER_LENGTH) throw new Rejected(400, 'Type a short answer')
  return text
}

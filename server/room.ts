import { randomBytes, randomInt, randomUUID } from 'node:crypto'
import { MAX_ANSWER_LENGTH } from '../src/room/protocol.ts'
import type { Buzz, HostRoom, HostUpdate, PhoneScreen, PhoneStage, PhoneState, RoomEntries, RoomTeam } from '../src/room/protocol.ts'

const PRESENCE_MS = 6000
const MAX_REVISIONS = 100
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
  id: string
  teamId: string
  token: string
  presence: Presence
}

interface Round {
  id: string
  isOpen: boolean
  isRevealed: boolean
  options: string[] | null
  answers: Map<string, (string | number)[]>
}

const isPresent = ({ polls, lastSeen }: Presence) => polls > 0 || Date.now() - lastSeen < PRESENCE_MS

export class Room {
  readonly code = randomInt(1_000_000).toString().padStart(6, '0')
  readonly host: Presence = { polls: 0, lastSeen: Date.now() }
  private hostKey = ''
  private teams: RoomTeam[] = []
  private stage: PhoneStage = { type: 'lobby' }
  private gameId = ''
  private sequence = 0
  private acceptedSequence = 0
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

  update({ gameId, teams, stage, handledBuzzId }: HostUpdate, sequence: number): boolean {
    if (!this.advance(sequence)) return false
    // A STOP the host has not seen yet came first, so nothing it conflicts with may overtake it.
    if (this.buzz && this.buzz.id !== handledBuzzId && stage.type !== 'lobby') return false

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
    if (stage.type === 'lobby' || gameId !== this.gameId) this.rounds.clear()
    this.gameId = gameId
    if (this.questionId !== null && !this.rounds.has(this.questionId)) {
      this.rounds.set(this.questionId, { id: randomUUID(), isOpen: true, isRevealed: false, options: null, answers: new Map() })
    }
    if (stage.type === 'answer') this.currentRound().options = stage.options
    if (stage.type === 'answer' && stage.isRevealed) {
      const round = this.currentRound()
      round.isOpen = false
      round.isRevealed = true
    }
    if (stage.type === 'answer' && stage.keptRevisions) this.keepAnswers(stage.keptRevisions)

    this.acceptedSequence = sequence
    this.buzz = null
    if (hasMoved || (wasLocked && this.lockedBy === null)) this.turn++
    return true
  }

  setEntriesOpen(questionId: string, isOpen: boolean, sequence: number): boolean {
    if (!this.advance(sequence)) return false
    if (this.stage.type !== 'answer' || this.stage.questionId !== questionId) return false
    const round = this.currentRound()
    if (isOpen && round.isRevealed) return false
    round.isOpen = isOpen
    return true
  }

  isSameGame({ gameId, teams, stage }: HostUpdate): boolean {
    const describe = (id: string, players: RoomTeam[], shown: PhoneStage) =>
      JSON.stringify([id, players, { ...shown, canBuzz: undefined, keptRevisions: undefined }])
    return describe(gameId, teams, stage) === describe(this.gameId, this.teams, this.stage)
  }

  release(seatId: string) {
    for (const seat of this.seats.values()) {
      if (seat.id === seatId) this.seats.delete(seat.token)
    }
  }

  hostView(): Omit<HostRoom, 'url' | 'isAddressLost'> {
    return {
      code: this.code,
      gameId: this.gameId,
      sequence: this.sequence,
      acceptedSequence: this.acceptedSequence,
      seats: [...this.seats.values()].map(({ id, teamId, presence }) => ({ id, teamId, isConnected: isPresent(presence) })),
      entries: Object.fromEntries([...this.rounds].map(([questionId, round]) => [questionId, describeEntries(round)])),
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
      id: randomUUID(),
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
    if (!seat || !team) return null
    return {
      seatId: seat.id,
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
    const values = round.answers.get(teamId) ?? []
    if (revision !== values.length) throw new Rejected(409, 'Your answer has already changed')
    if (values.length >= MAX_REVISIONS) throw new Rejected(409, 'You have changed this answer too many times')

    round.answers.set(teamId, [...values, parseAnswer(answer, stage.options)])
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
    this.buzz = { id: randomUUID(), questionId: stage.questionId, teamId, openedTiles: stage.openedTiles }
  }

  private advance(sequence: number): boolean {
    if (!(sequence > this.sequence)) return false
    this.sequence = sequence
    return true
  }

  // The host carried on alone from these answers, so any a phone sent afterwards do not count.
  private keepAnswers(keptRevisions: Record<string, number>) {
    const round = this.currentRound()
    round.isOpen = false
    for (const [teamId, values] of round.answers) {
      const kept = values.slice(0, keptRevisions[teamId] ?? 0)
      if (kept.length > 0) round.answers.set(teamId, kept)
      else round.answers.delete(teamId)
    }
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
      const own = answers.get(teamId) ?? []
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
        answer: own.at(-1) ?? null,
        revision: own.length,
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

function describeEntries({ isOpen, isRevealed, options, answers }: Round): RoomEntries {
  const describe = (value: string | number) =>
    typeof value === 'number' ? `${String.fromCharCode(65 + value)}. ${options?.[value] ?? ''}` : value
  return {
    isOpen,
    canReopen: !isRevealed,
    answers: Object.fromEntries([...answers].map(([teamId, values]) => [teamId, describe(values.at(-1)!)])),
    revisions: Object.fromEntries([...answers].map(([teamId, values]) => [teamId, values.length])),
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

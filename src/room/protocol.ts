export interface RoomTeam {
  id: string
  name: string
  color: string
}

interface QuestionStage {
  questionId: string
  questionNumber: number
  totalQuestions: number
  category: string
  prompt: string
}

export interface AnswerStage extends QuestionStage {
  type: 'answer'
  options: string[] | null
  isPicture: boolean
  isRevealed: boolean
  keptRevisions: Record<string, number> | null
}

export interface BuzzerStage extends QuestionStage {
  type: 'buzzer'
  canBuzz: boolean
  openedTiles: number[]
  guessingTeamId: string | null
  wrongTeamIds: string[]
  isFinished: boolean
}

export type PhoneStage =
  | { type: 'lobby' }
  | { type: 'waiting'; title: string }
  | { type: 'finished' }
  | AnswerStage
  | BuzzerStage

export interface HostUpdate {
  gameId: string
  teams: RoomTeam[]
  stage: PhoneStage
  handledBuzzId: string | null
}

export interface RoomEntries {
  isOpen: boolean
  canReopen: boolean
  answers: Record<string, string>
  revisions: Record<string, number>
}

export interface Buzz {
  id: string
  questionId: string
  teamId: string
  openedTiles: number[]
}

export interface HostRoom {
  url: string
  code: string
  isAddressLost: boolean
  gameId: string
  sequence: number
  acceptedSequence: number
  seats: { id: string; teamId: string; isConnected: boolean }[]
  entries: Record<string, RoomEntries>
  buzz: Buzz | null
}

export interface Snapshot<State> {
  serial: number
  tag: string
  state: State
}

export interface HostReply extends Snapshot<HostRoom> {
  isAccepted: boolean
}

export interface HostStatus {
  isOpen: boolean
  addresses: { address: string; name: string }[]
}

export type PhoneScreen =
  | { type: 'lobby' }
  | { type: 'waiting'; title: string }
  | { type: 'finished' }
  | {
      type: 'answer'
      roundId: string
      questionNumber: number
      totalQuestions: number
      category: string
      prompt: string
      options: string[] | null
      isPicture: boolean
      isOpen: boolean
      answer: string | number | null
      revision: number
    }
  | {
      type: 'buzzer'
      roundId: string
      turn: number
      questionNumber: number
      totalQuestions: number
      category: string
      prompt: string
      buzzer: 'ready' | 'wait' | 'you' | 'other' | 'wrong' | 'over'
      guessingTeam: string | null
    }

export interface PhoneState {
  seatId: string
  team: { name: string; color: string }
  isPaused: boolean
  screen: PhoneScreen
}

export const MAX_ANSWER_LENGTH = 120

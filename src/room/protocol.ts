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
}

export interface BuzzerStage extends QuestionStage {
  type: 'buzzer'
  canBuzz: boolean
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
  teams: RoomTeam[]
  stage: PhoneStage
  handledBuzzId: string | null
}

export interface RoomEntries {
  questionId: string
  isOpen: boolean
  answers: Record<string, string>
}

export interface Buzz {
  id: string
  questionId: string
  teamId: string
}

export interface HostRoom {
  url: string
  code: string
  isAddressLost: boolean
  seats: { teamId: string; isConnected: boolean }[]
  entries: RoomEntries | null
  buzz: Buzz | null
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
  team: { name: string; color: string }
  isPaused: boolean
  screen: PhoneScreen
}

export const MAX_ANSWER_LENGTH = 120

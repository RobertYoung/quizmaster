export interface BaseQuestion {
  id: string
  categoryId: string
  questionNumber: number
  questionText: string
  answer: string
  points: number
  hint?: string
  funFact?: string
  sourceUrl?: string
  answerImageUrl?: string
  answerImageAlt?: string
}

export interface TextQuestion extends BaseQuestion {
  type: 'text'
  acceptableAnswers?: string[]
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple-choice'
  options: string[]
  correctOptionIndex: number
}

export interface PictureQuestion extends BaseQuestion {
  type: 'picture'
  imageUrl: string
  imageAlt?: string
  acceptableAnswers?: string[]
}

export interface CatchphraseQuestion extends BaseQuestion {
  type: 'catchphrase'
  imageUrl: string
  hideQuestion?: boolean
  acceptableAnswers?: string[]
  zoom?: {
    focusX: number
    focusY: number
    startScale: number
  }
}

export interface Tune {
  bpm: number
  melody: string
  chords: string
  isOomPah?: boolean
}

export interface SoundQuestion extends BaseQuestion {
  type: 'sound'
  tune: Tune
  acceptableAnswers?: string[]
}

export type Question = TextQuestion | MultipleChoiceQuestion | PictureQuestion | CatchphraseQuestion | SoundQuestion

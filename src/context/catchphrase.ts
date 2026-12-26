import { Question } from '../types'

export interface CatchphraseClue {
  openedTiles: number[]
  guessingTeamId: string | null
  wrongTeamIds: string[]
  finished: boolean
}

export type CatchphraseAction =
  | { type: 'OPEN_TILE'; tile: number }
  | { type: 'STOP'; teamId: string }
  | { type: 'CANCEL_STOP' }
  | { type: 'MARK_CORRECT' }
  | { type: 'MARK_WRONG'; teamCount: number }
  | { type: 'FINISH' }

export const TILES = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export const newClue: CatchphraseClue = {
  openedTiles: [],
  guessingTeamId: null,
  wrongTeamIds: [],
  finished: false,
}

export function cluePoints(maxPoints: number, clue: CatchphraseClue): number {
  return maxPoints - Math.max(0, clue.openedTiles.length - 1)
}

export function zoomScale(startScale: number, step: number): number {
  return startScale ** ((TILES.length - Math.max(1, step)) / (TILES.length - 1))
}

export function catchphraseReducer(clue: CatchphraseClue, action: CatchphraseAction): CatchphraseClue {
  if (clue.finished) return clue
  const isGuessing = clue.guessingTeamId !== null

  switch (action.type) {
    case 'OPEN_TILE':
      if (isGuessing || !TILES.includes(action.tile) || clue.openedTiles.includes(action.tile)) return clue
      return { ...clue, openedTiles: [...clue.openedTiles, action.tile], wrongTeamIds: [] }

    case 'STOP':
      if (isGuessing || clue.openedTiles.length === 0 || clue.wrongTeamIds.includes(action.teamId)) return clue
      return { ...clue, guessingTeamId: action.teamId }

    case 'CANCEL_STOP':
      return { ...clue, guessingTeamId: null }

    case 'MARK_CORRECT':
      return isGuessing ? { ...clue, guessingTeamId: null, finished: true } : clue

    case 'MARK_WRONG': {
      if (clue.guessingTeamId === null) return clue
      const wrongTeamIds = [...clue.wrongTeamIds, clue.guessingTeamId]
      return {
        ...clue,
        guessingTeamId: null,
        wrongTeamIds,
        finished: clue.openedTiles.length === TILES.length && wrongTeamIds.length >= action.teamCount,
      }
    }

    case 'FINISH':
      return isGuessing ? clue : { ...clue, finished: true }
  }
}

export const HIDDEN_QUESTION = 'Say what you see'

export function shownQuestionText(question: Question, isRevealed: boolean): string {
  return question.type === 'catchphrase' && question.hideQuestion && !isRevealed ? HIDDEN_QUESTION : question.questionText
}

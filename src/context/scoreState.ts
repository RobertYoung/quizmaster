import { LeaderboardEntry, Team, TeamScore } from '../types'

const STORAGE_KEY = 'quizmaster-score-state'

const TEAM_COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#22c55e', // green
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
]

export interface QuestionAward {
  teamId: string
  points: number
}

export interface ScoreState {
  teams: Team[]
  scores: Record<string, TeamScore>
  questionAwards: Record<string, QuestionAward[]> // questionId → awards
}

export type ScoreAction =
  | { type: 'ADD_TEAM'; payload: { name: string } }
  | { type: 'REMOVE_TEAM'; payload: string }
  | { type: 'UPDATE_SCORE'; payload: { teamId: string; categoryId: string; points: number } }
  | { type: 'TOGGLE_QUESTION_AWARD'; payload: { teamId: string; questionId: string; categoryId: string; points: number } }
  | { type: 'SET_QUESTION_WINNER'; payload: { teamId: string | null; questionId: string; categoryId: string; points: number } }
  | { type: 'CLEAR_SCORES' }
  | { type: 'RESET_SCORES' }
  | { type: 'RESTORE_STATE'; payload: ScoreState }

const noScore = (teamId: string): TeamScore => ({ teamId, categoryScores: {}, totalScore: 0 })

const initialState: ScoreState = {
  teams: [],
  scores: {},
  questionAwards: {},
}

export function readSavedScores(): ScoreState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed.teams) && typeof parsed.scores === 'object') {
        return {
          teams: parsed.teams,
          scores: parsed.scores,
          questionAwards: parsed.questionAwards ?? {},
        }
      }
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
  return initialState
}

export function scoreReducer(state: ScoreState, action: ScoreAction): ScoreState {
  switch (action.type) {
    case 'ADD_TEAM': {
      const id = `team-${Date.now()}`
      const color = TEAM_COLORS[state.teams.length % TEAM_COLORS.length]
      const newTeam: Team = { id, name: action.payload.name, color }
      return {
        ...state,
        teams: [...state.teams, newTeam],
        scores: { ...state.scores, [id]: noScore(id) },
      }
    }

    case 'REMOVE_TEAM': {
      const newTeams = state.teams.filter((t) => t.id !== action.payload)
      const { [action.payload]: _, ...newScores } = state.scores
      return { ...state, teams: newTeams, scores: newScores }
    }

    case 'UPDATE_SCORE': {
      const { teamId, categoryId, points } = action.payload
      const currentScore = state.scores[teamId]
      if (!currentScore) return state

      const newCategoryScores = {
        ...currentScore.categoryScores,
        [categoryId]: (currentScore.categoryScores[categoryId] ?? 0) + points,
      }

      const totalScore = Object.values(newCategoryScores).reduce((sum, s) => sum + s, 0)

      return {
        ...state,
        scores: {
          ...state.scores,
          [teamId]: {
            ...currentScore,
            categoryScores: newCategoryScores,
            totalScore,
          },
        },
      }
    }

    case 'TOGGLE_QUESTION_AWARD': {
      const { teamId, questionId, categoryId, points } = action.payload
      const currentScore = state.scores[teamId]
      if (!currentScore) return state

      const currentAwards = state.questionAwards[questionId] ?? []
      const existingAwardIndex = currentAwards.findIndex((a) => a.teamId === teamId)
      const isRevoking = existingAwardIndex !== -1

      // Update question awards
      const newAwards = isRevoking
        ? currentAwards.filter((a) => a.teamId !== teamId)
        : [...currentAwards, { teamId, points }]

      // Update category score (add or subtract)
      const pointsDelta = isRevoking ? -currentAwards[existingAwardIndex].points : points
      const newCategoryScores = {
        ...currentScore.categoryScores,
        [categoryId]: (currentScore.categoryScores[categoryId] ?? 0) + pointsDelta,
      }
      const totalScore = Object.values(newCategoryScores).reduce((sum, s) => sum + s, 0)

      return {
        ...state,
        questionAwards: {
          ...state.questionAwards,
          [questionId]: newAwards,
        },
        scores: {
          ...state.scores,
          [teamId]: {
            ...currentScore,
            categoryScores: newCategoryScores,
            totalScore,
          },
        },
      }
    }

    case 'SET_QUESTION_WINNER': {
      const { teamId, questionId, categoryId, points } = action.payload
      const toggle = (current: ScoreState, award: QuestionAward) =>
        scoreReducer(current, { type: 'TOGGLE_QUESTION_AWARD', payload: { ...award, questionId, categoryId } })
      const cleared = (state.questionAwards[questionId] ?? []).reduce(toggle, state)
      return teamId === null ? cleared : toggle(cleared, { teamId, points })
    }

    case 'CLEAR_SCORES':
      return {
        teams: state.teams,
        scores: Object.fromEntries(state.teams.map(({ id }) => [id, noScore(id)])),
        questionAwards: {},
      }

    case 'RESET_SCORES':
      localStorage.removeItem(STORAGE_KEY)
      return initialState

    case 'RESTORE_STATE':
      return action.payload

    default:
      return state
  }
}

export function saveScores(state: ScoreState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function rankTeams({ teams, scores }: ScoreState): LeaderboardEntry[] {
  const scored = teams.map((team) => ({ team, score: scores[team.id]?.totalScore ?? 0 })).sort((a, b) => b.score - a.score)
  return scored.map((entry) => ({ ...entry, rank: 1 + scored.filter((other) => other.score > entry.score).length }))
}

import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { LeaderboardEntry } from '../types'
import { QuestionAward, rankTeams, readSavedScores, saveScores, ScoreAction, scoreReducer, ScoreState } from './scoreState'

interface ScoreContextValue {
  state: ScoreState
  dispatch: React.Dispatch<ScoreAction>
  addTeam: (name: string) => void
  removeTeam: (id: string) => void
  awardPoints: (teamId: string, categoryId: string, points: number) => void
  toggleQuestionAward: (teamId: string, questionId: string, categoryId: string, points: number) => void
  setQuestionWinner: (teamId: string | null, questionId: string, categoryId: string, points: number) => void
  getQuestionAwards: (questionId: string) => QuestionAward[]
  getTeamScore: (teamId: string) => number
  getLeaderboard: () => LeaderboardEntry[]
}

const ScoreContext = createContext<ScoreContextValue | null>(null)

export function ScoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(scoreReducer, null, readSavedScores)

  useEffect(() => saveScores(state), [state])

  const addTeam = (name: string) => dispatch({ type: 'ADD_TEAM', payload: { name } })
  const removeTeam = (id: string) => dispatch({ type: 'REMOVE_TEAM', payload: id })
  const awardPoints = (teamId: string, categoryId: string, points: number) =>
    dispatch({ type: 'UPDATE_SCORE', payload: { teamId, categoryId, points } })
  const toggleQuestionAward = (teamId: string, questionId: string, categoryId: string, points: number) =>
    dispatch({ type: 'TOGGLE_QUESTION_AWARD', payload: { teamId, questionId, categoryId, points } })
  const setQuestionWinner = (teamId: string | null, questionId: string, categoryId: string, points: number) =>
    dispatch({ type: 'SET_QUESTION_WINNER', payload: { teamId, questionId, categoryId, points } })
  const getQuestionAwards = (questionId: string) => state.questionAwards[questionId] ?? []

  const getTeamScore = (teamId: string) => state.scores[teamId]?.totalScore ?? 0

  const getLeaderboard = () => rankTeams(state)

  return (
    <ScoreContext.Provider
      value={{
        state,
        dispatch,
        addTeam,
        removeTeam,
        awardPoints,
        toggleQuestionAward,
        setQuestionWinner,
        getQuestionAwards,
        getTeamScore,
        getLeaderboard,
      }}
    >
      {children}
    </ScoreContext.Provider>
  )
}

export function useScore() {
  const context = useContext(ScoreContext)
  if (!context) {
    throw new Error('useScore must be used within a ScoreProvider')
  }
  return context
}

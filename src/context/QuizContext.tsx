import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { describePosition, QuizAction, quizReducer, QuizState, readSavedQuiz, saveQuiz } from './quizState'

interface QuizContextValue extends ReturnType<typeof describePosition> {
  state: QuizState
  dispatch: React.Dispatch<QuizAction>
  selectQuestionSet: (id: string) => void
}

const QuizContext = createContext<QuizContextValue | null>(null)

export function QuizProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(quizReducer, null, readSavedQuiz)

  useEffect(() => saveQuiz(state), [state])

  const selectQuestionSet = (id: string) => {
    dispatch({ type: 'SELECT_QUESTION_SET', payload: id })
  }

  return (
    <QuizContext.Provider value={{ state, dispatch, ...describePosition(state), selectQuestionSet }}>
      {children}
    </QuizContext.Provider>
  )
}

export function useQuiz() {
  const context = useContext(QuizContext)
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider')
  }
  return context
}

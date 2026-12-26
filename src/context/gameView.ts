import { getQuestionSetById } from '../data/questions'
import { AudienceView, publicCategory, publicQuestion } from './audienceView'
import { describePosition, QuizState, readSavedQuiz } from './quizState'
import { rankTeams, readSavedScores, ScoreState } from './scoreState'

export type Page = 'home' | 'setup' | 'quiz' | 'pre-results' | 'results'

export interface Game {
  page: Page
  quiz: QuizState
  scores: ScoreState
}

const STORAGE_KEY = 'quizmaster-page-state'
const VALID_PAGES: Page[] = ['home', 'setup', 'quiz', 'pre-results', 'results']

export function readSavedPage(): Page {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && VALID_PAGES.includes(saved as Page)) {
      return saved as Page
    }
  } catch {
    // localStorage not available
  }
  return 'home'
}

export function savePage(page: Page) {
  localStorage.setItem(STORAGE_KEY, page)
}

export function readSavedGame(): Game {
  return { page: readSavedPage(), quiz: readSavedQuiz(), scores: readSavedScores() }
}

export function getGameView({ page, quiz, scores }: Game): AudienceView {
  const { currentCategory, currentQuestion, totalQuestions, currentQuestionNumber, currentClue, currentClueIndex } = describePosition(quiz)
  const { teams } = scores

  if (page === 'results') return { screen: 'results', leaderboard: rankTeams(scores) }
  if (page === 'pre-results' || quiz.status === 'finished') {
    return { screen: 'finished', totalQuestions, teamCount: teams.length }
  }
  if (page !== 'quiz' || quiz.status === 'setup' || !currentCategory || !currentQuestion) {
    const questionSet = getQuestionSetById(quiz.questionSetId)
    return { screen: 'welcome', setName: questionSet?.name ?? '', setIcon: questionSet?.icon ?? '', teams }
  }
  if (quiz.showingSectionIntro) return { screen: 'intro', category: publicCategory(currentCategory) }

  const awards = scores.questionAwards[currentQuestion.id] ?? []
  const isAnswerRevealed = currentClue?.finished ?? quiz.isAnswerRevealed
  return {
    screen: 'question',
    category: { name: currentCategory.name, icon: currentCategory.icon, color: currentCategory.color },
    question: publicQuestion(currentQuestion, isAnswerRevealed),
    questionNumber: currentQuestionNumber,
    totalQuestions,
    isAnswerRevealed,
    awards: isAnswerRevealed
      ? teams.flatMap((team) => awards.filter((a) => a.teamId === team.id).map(({ points }) => ({ team, points })))
      : [],
    clue: currentClue && {
      progress: currentClue,
      teams,
      startingTeamIndex: currentClueIndex,
      winnerTeamId: awards[0]?.teamId ?? null,
    },
  }
}

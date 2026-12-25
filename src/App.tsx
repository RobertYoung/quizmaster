import { CSSProperties, useState, useEffect } from 'react'
import { QuizProvider, useQuiz } from './context/QuizContext'
import { ScoreProvider, useScore } from './context/ScoreContext'
import { AudienceView, publicCategory, publicQuestion } from './context/audienceView'
import { usePresenter } from './context/usePresenter'
import { getQuestionSetById } from './data/questions'
import { phoneStage } from './room/phoneStage'
import { Buzz } from './room/protocol'
import { usePhoneRoom } from './room/usePhoneRoom'
import Home from './pages/Home'
import Setup from './pages/Setup'
import Quiz from './pages/Quiz'
import PreResults from './pages/PreResults'
import Results from './pages/Results'
import SettingsMenu from './components/settings/SettingsMenu'
import PresenterBar from './components/presenter/PresenterBar'
import PrivateNotes from './components/presenter/PrivateNotes'
import JoinDialog from './components/room/JoinDialog'
import PhoneSetup from './components/room/PhoneSetup'
import RoomBar from './components/room/RoomBar'

export type Page = 'home' | 'setup' | 'quiz' | 'pre-results' | 'results'

const STORAGE_KEY = 'quizmaster-page-state'
const VALID_PAGES: Page[] = ['home', 'setup', 'quiz', 'pre-results', 'results']

function getInitialPage(): Page {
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

function useGameView(page: Page): AudienceView {
  const { state, currentCategory, currentQuestion, totalQuestions, currentQuestionNumber, currentClue, currentClueIndex } = useQuiz()
  const { state: scoreState, getLeaderboard } = useScore()
  const { teams } = scoreState

  if (page === 'results') return { screen: 'results', leaderboard: getLeaderboard() }
  if (page === 'pre-results' || state.status === 'finished') {
    return { screen: 'finished', totalQuestions, teamCount: teams.length }
  }
  if (page !== 'quiz' || state.status === 'setup' || !currentCategory || !currentQuestion) {
    const questionSet = getQuestionSetById(state.questionSetId)
    return { screen: 'welcome', setName: questionSet?.name ?? '', setIcon: questionSet?.icon ?? '', teams }
  }
  if (state.showingSectionIntro) return { screen: 'intro', category: publicCategory(currentCategory) }

  const awards = scoreState.questionAwards[currentQuestion.id] ?? []
  const isAnswerRevealed = currentClue?.finished ?? state.isAnswerRevealed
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

function Game() {
  const [currentPage, setCurrentPage] = useState<Page>(getInitialPage)
  const [showScoreboard, setShowScoreboard] = useState(false)
  const [isJoinShown, setIsJoinShown] = useState(false)
  const { state, dispatch, currentQuestion } = useQuiz()
  const { state: scoreState, getLeaderboard } = useScore()
  const { teams } = scoreState
  const gameView = useGameView(currentPage)
  const isPlaying = gameView.screen === 'intro' || gameView.screen === 'question'

  const stopClue = (buzz: Buzz) => {
    if (currentPage !== 'quiz' || state.showingSectionIntro || currentQuestion?.id !== buzz.questionId) return
    dispatch({
      type: 'UPDATE_CATCHPHRASE',
      payload: { questionId: buzz.questionId, action: { type: 'STOP', teamId: buzz.teamId } },
    })
  }
  const phones = usePhoneRoom(teams, phoneStage(gameView, showScoreboard || isJoinShown), stopClue)
  const { room } = phones

  const getAudienceView = (): AudienceView => {
    if (room && (gameView.screen === 'welcome' || isJoinShown)) {
      const questionSet = getQuestionSetById(state.questionSetId)
      return {
        screen: 'join',
        setName: questionSet?.name ?? '',
        setIcon: questionSet?.icon ?? '',
        teams,
        join: { url: room.url, code: room.code, joinedTeamIds: room.seats.map((seat) => seat.teamId) },
      }
    }
    return isPlaying && showScoreboard ? { screen: 'scoreboard', leaderboard: getLeaderboard() } : gameView
  }
  const view = getAudienceView()
  const presenter = usePresenter(view)
  const { isPresenting } = presenter

  // Save page state to localStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currentPage)
  }, [currentPage])

  const goTo = (page: Page) => {
    setShowScoreboard(false)
    setCurrentPage(page)
    window.scrollTo(0, 0)
  }

  const handleRestart = () => {
    dispatch({ type: 'RESET_QUIZ' })
    goTo('home')
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onStart={() => goTo('setup')} />
      case 'setup':
        return (
          <Setup
            onStartQuiz={() => goTo('quiz')}
            onBack={() => goTo('home')}
            onPresent={isPresenting ? undefined : presenter.open}
            phoneSetup={phones.isAvailable && <PhoneSetup phones={phones} teams={teams} />}
          />
        )
      case 'quiz':
        return (
          <Quiz
            onFinish={() => goTo('pre-results')}
            showScoreboard={showScoreboard}
            setShowScoreboard={setShowScoreboard}
            isPresenting={isPresenting}
            onPresent={presenter.open}
            phones={phones}
            areNotesVisible={presenter.areNotesVisible}
          />
        )
      case 'pre-results':
        return (
          <PreResults
            totalQuestions={state.categories.reduce((sum, cat) => sum + cat.questions.length, 0)}
            teamCount={scoreState.teams.length}
            onRevealResults={() => goTo('results')}
          />
        )
      case 'results':
        return <Results leaderboard={getLeaderboard()} onRestart={handleRestart} />
      default:
        return <Home onStart={() => goTo('setup')} />
    }
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800"
      style={
        {
          '--room-bar-height': room ? '3rem' : '0rem',
          '--bars-height': `calc(${isPresenting ? '4rem' : '0rem'} + var(--room-bar-height))`,
        } as CSSProperties
      }
    >
      <SettingsMenu
        onResetGame={() => goTo('home')}
        onPresent={isPresenting ? undefined : presenter.open}
        onShowPhones={phones.isAvailable && currentPage !== 'setup' ? () => setIsJoinShown(true) : undefined}
      />
      <div className="sticky top-0 z-30">
        <PresenterBar presenter={presenter} view={view} />
        <RoomBar
          phones={phones}
          teamCount={teams.length}
          onShowJoin={currentPage === 'setup' ? undefined : () => setIsJoinShown(true)}
        />
      </div>
      {isJoinShown && (
        <JoinDialog onClose={() => setIsJoinShown(false)}>
          <PhoneSetup phones={phones} teams={teams} />
        </JoinDialog>
      )}
      <div className={isPresenting ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_24rem]' : ''}>
        <div className={isPresenting || room ? '[&_.min-h-screen]:min-h-[calc(100vh-var(--bars-height))]' : ''}>{renderPage()}</div>
        {isPresenting && <PrivateNotes presenter={presenter} page={currentPage} />}
      </div>
    </div>
  )
}

function App() {
  return (
    <QuizProvider>
      <ScoreProvider>
        <Game />
      </ScoreProvider>
    </QuizProvider>
  )
}

export default App

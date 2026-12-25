import { CSSProperties, useState, useEffect, useLayoutEffect, useRef } from 'react'
import { QuizProvider, useQuiz } from './context/QuizContext'
import { ScoreProvider, useScore } from './context/ScoreContext'
import { AudienceView } from './context/audienceView'
import { CatchphraseAction } from './context/catchphrase'
import { Game, getGameView, Page, readSavedGame, readSavedPage, savePage } from './context/gameView'
import { describePosition, getPlace, PerformAction, quizReducer } from './context/quizState'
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

function GameScreen() {
  const [currentPage, setCurrentPage] = useState<Page>(readSavedPage)
  const [showScoreboard, setShowScoreboard] = useState(false)
  const [isJoinShown, setIsJoinShown] = useState(false)
  const { state, dispatch } = useQuiz()
  const { state: scoreState, dispatch: scoreDispatch, getLeaderboard } = useScore()
  const { teams } = scoreState
  const game: Game = { page: currentPage, quiz: state, scores: scoreState }
  const gameView = getGameView(game)
  const isPlaying = gameView.screen === 'intro' || gameView.screen === 'question'
  const isCovered = showScoreboard || isJoinShown
  const latest = useRef({ game, isCovered })

  useLayoutEffect(() => {
    latest.current = { game, isCovered }
  })

  const stopClue = (buzz: Buzz) => {
    const { game } = latest.current
    const { currentQuestion, currentClue } = describePosition(game.quiz)
    if (game.page !== 'quiz' || game.quiz.showingSectionIntro || !currentClue || currentQuestion?.id !== buzz.questionId) return
    const { openedTiles, guessingTeamId } = currentClue
    // The clue moved on while this window was cut off from the phones, so the STOP belongs to an earlier board.
    if (guessingTeamId !== null || openedTiles.some((tile) => !buzz.openedTiles.includes(tile))) return
    const missedTiles = buzz.openedTiles.filter((tile) => !openedTiles.includes(tile))
    const actions: CatchphraseAction[] = [
      ...missedTiles.map((tile) => ({ type: 'OPEN_TILE' as const, tile })),
      { type: 'STOP', teamId: buzz.teamId },
    ]
    for (const action of actions) dispatch({ type: 'UPDATE_CATCHPHRASE', payload: { questionId: buzz.questionId, action } })
  }
  const phones = usePhoneRoom(
    { gameId: state.gameId, teams, stage: phoneStage(gameView, isCovered) },
    stopClue,
    () => {
      const saved = readSavedGame()
      return { gameId: saved.quiz.gameId, teams: saved.scores.teams, stage: phoneStage(getGameView(saved), false) }
    }
  )
  const { room } = phones

  const perform: PerformAction = (action, afterwards) => {
    if (isCovered) return
    const seen = getPlace(state)
    phones.move(() => {
      const { game, isCovered } = latest.current
      const next = quizReducer(game.quiz, action)
      if (isCovered || next === game.quiz || getPlace(game.quiz) !== seen) return null
      return {
        stage: phoneStage(getGameView({ ...game, quiz: next }), false),
        apply: () => {
          dispatch(action)
          afterwards?.(game.quiz)
        },
      }
    })
  }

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
  const isRoomBarShown = room !== null || (phones.problem !== '' && currentPage !== 'setup')

  useEffect(() => savePage(currentPage), [currentPage])

  const goTo = (page: Page) => {
    setShowScoreboard(false)
    setCurrentPage(page)
    window.scrollTo(0, 0)
  }

  const handleRestart = () => {
    dispatch({ type: 'RESET_QUIZ' })
    scoreDispatch({ type: 'CLEAR_SCORES' })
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
            perform={perform}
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
          '--room-bar-height': isRoomBarShown ? '3rem' : '0rem',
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
        {isRoomBarShown && (
          <RoomBar
            phones={phones}
            teamCount={teams.length}
            onShowJoin={currentPage === 'setup' ? undefined : () => setIsJoinShown(true)}
          />
        )}
      </div>
      {isJoinShown && (
        <JoinDialog onClose={() => setIsJoinShown(false)}>
          <PhoneSetup phones={phones} teams={teams} />
        </JoinDialog>
      )}
      <div className={isPresenting ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_24rem]' : ''}>
        <div className={isPresenting || isRoomBarShown ? '[&_.min-h-screen]:min-h-[calc(100vh-var(--bars-height))]' : ''}>{renderPage()}</div>
        {isPresenting && <PrivateNotes presenter={presenter} page={currentPage} />}
      </div>
    </div>
  )
}

function App() {
  return (
    <QuizProvider>
      <ScoreProvider>
        <GameScreen />
      </ScoreProvider>
    </QuizProvider>
  )
}

export default App

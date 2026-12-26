import { Dispatch, SetStateAction, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuiz } from '../context/QuizContext'
import { QuizAction } from '../context/quizState'
import { useScore } from '../context/ScoreContext'
import QuestionCard from '../components/quiz/QuestionCard'
import CatchphraseCard from '../components/quiz/CatchphraseCard'
import SoundClue from '../components/quiz/SoundClue'
import SectionIntro from '../components/quiz/SectionIntro'
import HostControls from '../components/navigation/HostControls'
import PhoneAnswers from '../components/room/PhoneAnswers'
import Scoreboard from '../components/scoring/Scoreboard'
import { CatchphraseAction, cluePoints } from '../context/catchphrase'
import { publicQuestion } from '../context/audienceView'
import { PhoneRoom } from '../room/usePhoneRoom'

interface QuizProps {
  onFinish: () => void
  showScoreboard: boolean
  setShowScoreboard: Dispatch<SetStateAction<boolean>>
  isPresenting: boolean
  onPresent: () => void
  phones: PhoneRoom
  perform: (action: QuizAction) => void
  areNotesVisible: boolean
}

export default function Quiz({ onFinish, showScoreboard, setShowScoreboard, isPresenting, onPresent, phones, perform, areNotesVisible }: QuizProps) {
  const { state, dispatch, currentCategory, currentQuestion, totalQuestions, currentQuestionNumber, currentClue, currentClueIndex } = useQuiz()
  const { state: scoreState, toggleQuestionAward, setQuestionWinner, getQuestionAwards } = useScore()

  useEffect(() => {
    if (state.status === 'setup') {
      dispatch({ type: 'START_QUIZ' })
    }
  }, [state.status, dispatch])

  useEffect(() => {
    if (state.status === 'finished') {
      onFinish()
    }
  }, [state.status, onFinish])

  const catchphraseId = currentQuestion?.type === 'catchphrase' ? currentQuestion.id : null
  const isZoom = currentQuestion?.type === 'catchphrase' && currentQuestion.zoom !== undefined
  const nextZoomStep = (currentClue?.openedTiles.length ?? 0) + 1

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if ((e.key === ' ' || e.key === 'Enter') && e.target instanceof Element && e.target.closest('button, a, summary')) return

      if (showScoreboard && e.key !== 's' && e.key !== 'f') {
        if (e.key === ' ') e.preventDefault()
        return
      }

      // Handle section intro navigation
      if (state.showingSectionIntro) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          perform({ type: 'DISMISS_SECTION_INTRO' })
        } else if (e.key === 'ArrowLeft') {
          perform({ type: 'PREVIOUS_QUESTION' })
        } else if (e.key === 's') {
          setShowScoreboard((prev) => !prev)
        }
        return
      }

      if (catchphraseId !== null) {
        const isRevealKey = isZoom ? e.key.toLowerCase() === 'z' : /^[1-9]$/.test(e.key)
        if (isRevealKey && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const tile = isZoom ? nextZoomStep : Number(e.key)
          perform({
            type: 'UPDATE_CATCHPHRASE',
            payload: { questionId: catchphraseId, action: { type: 'OPEN_TILE', tile } },
          })
        }
        if (e.key === ' ') return
      }

      switch (e.key) {
        case ' ':
          e.preventDefault()
          if (state.isAnswerRevealed) {
            perform({ type: 'HIDE_ANSWER' })
          } else {
            perform({ type: 'REVEAL_ANSWER' })
          }
          break
        case 'ArrowRight':
          perform({ type: 'NEXT_QUESTION' })
          break
        case 'ArrowLeft':
          perform({ type: 'PREVIOUS_QUESTION' })
          break
        case 's':
          setShowScoreboard((prev) => !prev)
          break
        case 'f':
          if (document.fullscreenElement) {
            document.exitFullscreen()
          } else {
            document.documentElement.requestFullscreen()
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.isAnswerRevealed, state.showingSectionIntro, catchphraseId, isZoom, nextZoomStep, showScoreboard, setShowScoreboard, perform])

  const handleTogglePoints = (teamId: string) => {
    if (currentCategory && currentQuestion) {
      toggleQuestionAward(teamId, currentQuestion.id, currentCategory.id, currentQuestion.points)
    }
  }

  const setClueWinner = (teamId: string | null) => {
    if (!currentQuestion || !currentCategory || !currentClue) return
    setQuestionWinner(teamId, currentQuestion.id, currentCategory.id, cluePoints(currentQuestion.points, currentClue))
  }

  const updateClue = (action: CatchphraseAction) => {
    if (!currentQuestion || !currentClue || currentClue.finished) return
    perform({ type: 'UPDATE_CATCHPHRASE', payload: { questionId: currentQuestion.id, action } })
  }

  const questionAwards = currentQuestion ? getQuestionAwards(currentQuestion.id) : []
  const awardedTeamIds = new Set(questionAwards.map((a) => a.teamId))

  if (!currentCategory) {
    return null
  }

  // Show section intro when entering a new category
  if (state.showingSectionIntro) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AnimatePresence mode="wait">
          <SectionIntro
            key={`section-${currentCategory.id}`}
            category={currentCategory}
            onStart={() => perform({ type: 'DISMISS_SECTION_INTRO' })}
            onShowScoreboard={() => setShowScoreboard((prev) => !prev)}
            isScoreboardOnTv={isPresenting && showScoreboard}
            onPrevious={() => perform({ type: 'PREVIOUS_QUESTION' })}
            canGoPrevious={state.currentCategoryIndex > 0}
            isCovered={showScoreboard}
          />
        </AnimatePresence>

        {/* Scoreboard Overlay */}
        <AnimatePresence>
          {showScoreboard && !isPresenting && (
            <Scoreboard onClose={() => setShowScoreboard(false)} />
          )}
        </AnimatePresence>
      </div>
    )
  }

  if (!currentQuestion) {
    return null
  }

  const isRevealed = currentClue?.finished ?? state.isAnswerRevealed
  const shownQuestion = isPresenting ? publicQuestion(currentQuestion, isRevealed) : currentQuestion

  return (
    <div className="min-h-screen flex flex-col pb-32">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-3xl">{currentCategory.icon}</span>
            <div>
              <h2 className="text-xl font-bold text-white">{currentCategory.name}</h2>
              <p className="text-sm text-slate-400">
                Question {currentQuestionNumber} of {totalQuestions}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {!isPresenting && (
              <button
                onClick={onPresent}
                className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Present on second screen
              </button>
            )}
            <button
              onClick={() => setShowScoreboard((prev) => !prev)}
              className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              {isPresenting && (showScoreboard ? 'Hide ' : 'Show ')}
              {isPresenting ? 'scoreboard on TV' : 'Scoreboard'} (S)
            </button>
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: currentCategory.color }}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 flex items-center justify-center ${currentClue ? 'p-4' : 'p-8'}`}>
        <fieldset disabled={showScoreboard} className={`min-w-0 w-full ${currentClue ? 'max-w-[110rem]' : 'max-w-5xl'}`}>
          <div style={{ zoom: isPresenting ? (currentClue ? 0.75 : 0.6) : undefined }}>
            <AnimatePresence mode="wait">
              {shownQuestion.type === 'catchphrase' && currentClue ? (
                <CatchphraseCard
                  key={shownQuestion.id}
                  question={shownQuestion}
                  clue={currentClue}
                  teams={scoreState.teams}
                  startingTeamIndex={currentClueIndex}
                  winnerTeamId={questionAwards[0]?.teamId ?? null}
                  onAction={updateClue}
                  onSetWinner={setClueWinner}
                />
              ) : (
                <QuestionCard
                  key={shownQuestion.id}
                  question={shownQuestion}
                  isAnswerRevealed={state.isAnswerRevealed}
                  categoryColor={currentCategory.color}
                  isWide={isPresenting}
                />
              )}
            </AnimatePresence>
          </div>

          {currentQuestion.type === 'sound' && (
            <SoundClue key={`sound-${currentQuestion.id}`} tune={currentQuestion.tune} isRevealed={state.isAnswerRevealed} />
          )}

          {phones.room && !currentClue && (
            <PhoneAnswers
              key={currentQuestion.id}
              phones={phones}
              questionId={currentQuestion.id}
              points={currentQuestion.points}
              teams={scoreState.teams}
              awardedTeamIds={awardedTeamIds}
              isAnswerRevealed={state.isAnswerRevealed}
              canSeeAnswers={state.isAnswerRevealed || (isPresenting && areNotesVisible)}
              isPresenting={isPresenting}
              onToggleAward={handleTogglePoints}
            />
          )}

          {/* Inline Team Scoring */}
          {!phones.room && !currentClue && state.isAnswerRevealed && scoreState.teams.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex flex-wrap justify-center gap-3"
            >
              <span className="w-full text-center text-slate-400 text-sm mb-2">
                Award {currentQuestion.points} points:
              </span>
              {scoreState.teams.map((team) => {
                const isAwarded = awardedTeamIds.has(team.id)
                return (
                  <button
                    key={team.id}
                    onClick={() => handleTogglePoints(team.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      isAwarded
                        ? 'bg-green-600 hover:bg-green-700 ring-2 ring-green-400'
                        : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: team.color }}
                    />
                    <span className="text-white font-medium">{team.name}</span>
                    {isAwarded && (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                )
              })}
            </motion.div>
          )}
        </fieldset>
      </main>

      {/* Host Controls */}
      <HostControls
        onReveal={() => perform({ type: 'REVEAL_ANSWER' })}
        onHide={() => perform({ type: 'HIDE_ANSWER' })}
        onNext={() => perform({ type: 'NEXT_QUESTION' })}
        onPrevious={() => perform({ type: 'PREVIOUS_QUESTION' })}
        isAnswerRevealed={state.isAnswerRevealed}
        isCovered={showScoreboard}
        canGoPrevious={currentQuestionNumber > 1 && (currentClue?.guessingTeamId ?? null) === null}
        canGoNext={currentClue?.finished ?? true}
        primaryShortcut={isZoom ? 'Z: Zoom out' : currentClue ? '1-9: Open tile' : currentQuestion.type === 'sound' ? 'P: Play, Space: Reveal' : undefined}
        centerControl={
          currentClue && (
            <button
              onClick={() => updateClue({ type: 'FINISH' })}
              disabled={showScoreboard || currentClue.finished || currentClue.guessingTeamId !== null}
              className="px-6 py-3 rounded-lg font-semibold bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white transition-colors"
            >
              {currentClue.finished ? 'Clue finished' : 'Finish unanswered'}
            </button>
          )
        }
      />

      {/* Scoreboard Overlay */}
      <AnimatePresence>
        {showScoreboard && !isPresenting && (
          <Scoreboard onClose={() => setShowScoreboard(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}

import { ReactNode } from 'react'
import { Page } from '../../context/gameView'
import { useQuiz } from '../../context/QuizContext'
import { useScore } from '../../context/ScoreContext'
import { Presenter } from '../../context/usePresenter'
import { Question } from '../../types'
import { keepShortcutKeysLocal } from './keepShortcutKeysLocal'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-slate-800 p-4">
      <h3 className="text-sm font-semibold text-slate-400 mb-1">{title}</h3>
      {children}
    </section>
  )
}

function SetupGuide({ presenter }: { presenter: Presenter }) {
  return (
    <>
      <h2 className="text-xl font-bold">Set up the TV</h2>
      <ol className="list-decimal pl-5 space-y-2 text-slate-200">
        <li>In your display settings, choose extend, not mirror.</li>
        <li>Drag the Quizmaster TV window onto the TV.</li>
        <li>Double-click it, or press F in it, to go full screen.</li>
        <li>Click back on this window to run the quiz.</li>
      </ol>
      <p className="text-sm text-amber-200">
        Quizmaster cannot tell which screen a window is on. Check that this window is not on the TV before you show your
        notes.
      </p>
      <button
        onClick={presenter.showNotes}
        disabled={!presenter.isConnected}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed px-4 py-3 rounded-lg font-semibold transition-colors"
      >
        Show private notes
      </button>
      {!presenter.isConnected && (
        <p className="text-sm text-slate-300">
          Notes stay hidden while the TV window is disconnected. Reopen it to carry on where you left off.
        </p>
      )}
    </>
  )
}

function AnswerNotes({ question }: { question: Question }) {
  const alternatives = question.type === 'multiple-choice' ? undefined : question.acceptableAnswers
  return (
    <>
      <p className="text-3xl font-bold text-amber-200 leading-tight break-words">{question.answer}</p>
      {question.type === 'multiple-choice' && (
        <p className="mt-1 text-slate-300">Option {String.fromCharCode(65 + question.correctOptionIndex)}</p>
      )}
      {alternatives && alternatives.length > 0 && (
        <p className="mt-2 text-slate-200">Also accept: {alternatives.join(', ')}</p>
      )}
      {question.hint && <p className="mt-2 text-slate-200">Hint: {question.hint}</p>}
      {question.funFact && <p className="mt-2 text-slate-300">{question.funFact}</p>}
      {question.answerImageUrl && (
        <img
          src={question.answerImageUrl}
          alt={question.answerImageAlt || 'Answer image'}
          className="mt-3 max-h-40 rounded-lg"
        />
      )}
      {question.sourceUrl && (
        <a
          href={question.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-2 text-sm text-slate-300 hover:text-white underline underline-offset-2"
        >
          Source ↗
        </a>
      )}
    </>
  )
}

function Notes({ page }: { page: Page }) {
  const { state, currentCategory, currentQuestion } = useQuiz()
  const { state: scoreState, getTeamScore } = useScore()
  const isPlaying = page === 'quiz' && currentQuestion !== null
  const nextInCategory = currentCategory?.questions[state.currentQuestionIndex + 1]
  const nextCategory = state.categories[state.currentCategoryIndex + 1]
  const nextQuestion = nextInCategory ?? nextCategory?.questions[0]

  return (
    <>
      {isPlaying && (
        <Section title={state.showingSectionIntro ? 'After this intro' : 'Private answer'}>
          {(state.showingSectionIntro || (currentQuestion.type === 'catchphrase' && currentQuestion.hideQuestion)) && (
            <p className="mb-2 font-medium">{currentQuestion.questionText}</p>
          )}
          <AnswerNotes question={currentQuestion} />
        </Section>
      )}
      <Section title="Scores">
        {scoreState.teams.length === 0 && <p className="text-slate-300">No teams yet</p>}
        <ul>
          {scoreState.teams.map((team) => (
            <li key={team.id} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: team.color }} />
              <span className="min-w-0 truncate">{team.name}</span>
              <span className="ml-auto font-bold">{getTeamScore(team.id)}</span>
            </li>
          ))}
        </ul>
      </Section>
      {isPlaying ? (
        <Section title={nextInCategory || !nextCategory ? 'Up next' : `Up next, in ${nextCategory.name}`}>
          <p>{nextQuestion?.questionText ?? 'End of the quiz'}</p>
        </Section>
      ) : (
        page !== 'pre-results' &&
        page !== 'results' && <p className="text-slate-300">Answers appear here once the quiz starts.</p>
      )}
    </>
  )
}

export default function PrivateNotes({ presenter, page }: { presenter: Presenter; page: Page }) {
  return (
    <aside
      aria-label="Private notes"
      onKeyDown={keepShortcutKeysLocal}
      className="p-4 pb-32 space-y-3 text-white bg-slate-900 lg:border-l border-slate-700 lg:sticky lg:top-[var(--bars-height)] lg:h-[calc(100vh-var(--bars-height))] overflow-y-auto"
    >
      {presenter.areNotesVisible ? <Notes page={page} /> : <SetupGuide presenter={presenter} />}
    </aside>
  )
}

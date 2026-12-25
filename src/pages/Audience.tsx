import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { AudienceView, QuestionView } from '../context/audienceView'
import { AudienceMessage, HEARTBEAT_MS, HostMessage, TIMEOUT_MS } from '../context/presenterChannel'
import CatchphraseCard from '../components/quiz/CatchphraseCard'
import QuestionCard from '../components/quiz/QuestionCard'
import JoinPanel from '../components/room/JoinPanel'
import SectionIntro from '../components/quiz/SectionIntro'
import Leaderboard from '../components/scoring/Leaderboard'
import PreResults from './PreResults'
import Results from './Results'

const STAGE_WIDTH = 1280
const STAGE_HEIGHT = 720
const POINTER_IDLE_MS = 3000

function useHostView(): AudienceView | null {
  const [view, setView] = useState<AudienceView | null>(null)

  useEffect(() => {
    const host = window.opener as Window | null
    if (!host) return
    let lastSeen = 0
    const send = (type: AudienceMessage['type']) => host.postMessage({ type }, window.location.origin)

    const handleMessage = (e: MessageEvent<HostMessage>) => {
      if (e.source !== host || e.origin !== window.location.origin || e.data?.type !== 'quizmaster-host-view') return
      lastSeen = Date.now()
      setView(e.data.view)
      send('quizmaster-audience-seen')
    }

    const heartbeat = () => {
      if (host.closed || Date.now() - lastSeen > TIMEOUT_MS) setView(null)
      if (!host.closed) send('quizmaster-audience-ready')
    }

    window.addEventListener('message', handleMessage)
    heartbeat()
    const timer = setInterval(heartbeat, HEARTBEAT_MS)
    return () => {
      clearInterval(timer)
      window.removeEventListener('message', handleMessage)
    }
  }, [])

  return view
}

function toggleFullscreen() {
  const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
  change.catch(() => {})
}

function useIsPointerActive(): boolean {
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    let timer = setTimeout(() => setIsActive(false), POINTER_IDLE_MS)
    const wake = () => {
      clearTimeout(timer)
      setIsActive(true)
      timer = setTimeout(() => setIsActive(false), POINTER_IDLE_MS)
    }
    window.addEventListener('pointermove', wake)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointermove', wake)
    }
  }, [])

  return isActive
}

function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const stage = ref.current
    if (!stage) return
    const fit = () =>
      setScale(Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / Math.max(STAGE_HEIGHT, stage.offsetHeight)))
    const observer = new ResizeObserver(fit)
    observer.observe(stage)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  return (
    <div
      ref={ref}
      className="absolute left-1/2 top-1/2 p-8 [&_.min-h-screen]:min-h-0"
      style={{ width: STAGE_WIDTH, transform: `translate(-50%, -50%) scale(${scale})` }}
    >
      {children}
    </div>
  )
}

function AudienceQuestion({ view }: { view: QuestionView }) {
  const { category, question, clue, awards } = view
  return (
    <>
      <header className="flex items-center gap-4 mb-4 text-white">
        <span className="text-4xl">{category.icon}</span>
        <p className="text-2xl font-bold">{category.name}</p>
        <p className="ml-auto text-2xl text-slate-300">
          Question {view.questionNumber} of {view.totalQuestions}
        </p>
      </header>
      {question.type === 'catchphrase' && clue ? (
        <CatchphraseCard
          question={question}
          clue={clue.progress}
          teams={clue.teams}
          startingTeamIndex={clue.startingTeamIndex}
          winnerTeamId={clue.winnerTeamId}
        />
      ) : (
        <QuestionCard
          question={question}
          isAnswerRevealed={view.isAnswerRevealed}
          categoryColor={category.color}
          isWide
        />
      )}
      {!clue && awards.length > 0 && (
        <ul aria-label="Points awarded" className="mt-6 flex flex-wrap justify-center gap-3 text-2xl font-bold text-white">
          {awards.map(({ team, points }) => (
            <li key={team.id} className="flex items-center gap-3 rounded-xl bg-slate-700 px-5 py-2">
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: team.color }} />
              {team.name} +{points}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function AudienceScreen({ view }: { view: AudienceView }) {
  switch (view.screen) {
    case 'welcome':
      return (
        <div className="text-center text-white">
          <h1 className="text-8xl font-bold mb-8">Quizmaster</h1>
          <p className="text-4xl text-slate-200 mb-10">
            {view.setIcon} {view.setName}
          </p>
          <ul className="flex flex-wrap justify-center gap-4 text-3xl font-semibold">
            {view.teams.map((team) => (
              <li key={team.id} className="flex items-center gap-3 rounded-xl bg-slate-700 px-6 py-3">
                <span className="w-5 h-5 rounded-full" style={{ backgroundColor: team.color }} />
                {team.name}
              </li>
            ))}
          </ul>
        </div>
      )
    case 'join':
      return (
        <div className="max-w-5xl mx-auto text-white">
          <h1 className="text-5xl font-bold text-center mb-10">
            {view.setIcon} {view.setName}
          </h1>
          <JoinPanel details={view.join} teams={view.teams} />
        </div>
      )
    case 'intro':
      return <SectionIntro category={view.category} />
    case 'question':
      return <AudienceQuestion view={view} />
    case 'scoreboard':
      return (
        <div className="max-w-3xl mx-auto">
          <h1 className="text-6xl font-bold text-white text-center mb-8">Scoreboard</h1>
          <Leaderboard entries={view.leaderboard} />
        </div>
      )
    case 'finished':
      return <PreResults totalQuestions={view.totalQuestions} teamCount={view.teamCount} />
    case 'results':
      return <Results leaderboard={view.leaderboard} />
  }
}

function viewKey(view: AudienceView): string {
  if (view.screen === 'question') return view.question.id
  if (view.screen === 'intro') return view.category.id
  return view.screen
}

export default function Audience() {
  const view = useHostView()
  const isPointerActive = useIsPointerActive()

  useEffect(() => {
    document.title = 'Quizmaster TV'
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey && !e.altKey) toggleFullscreen()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div
      onDoubleClick={toggleFullscreen}
      className={`fixed inset-0 overflow-hidden select-none bg-gradient-to-br from-slate-900 to-slate-800 ${
        isPointerActive ? '' : 'cursor-none'
      }`}
    >
      <Stage>
        {view ? (
          <motion.div key={viewKey(view)} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <AudienceScreen view={view} />
          </motion.div>
        ) : (
          <div className="text-center text-white">
            <h1 className="text-7xl font-bold mb-6">Quizmaster</h1>
            <p className="text-3xl text-slate-300">Waiting for the host</p>
            <p className="text-xl text-slate-400 mt-4">
              Open this window with “Present on second screen” in Quizmaster.
            </p>
          </div>
        )}
      </Stage>
      {isPointerActive && document.fullscreenEnabled && (
        <button
          onClick={toggleFullscreen}
          onDoubleClick={(e) => e.stopPropagation()}
          className="absolute bottom-4 right-4 px-4 py-2 rounded-lg bg-slate-950/80 text-white font-semibold"
        >
          Full screen (F)
        </button>
      )}
    </div>
  )
}

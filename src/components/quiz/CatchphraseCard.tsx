import { motion, MotionConfig } from 'framer-motion'
import { CatchphraseQuestion, Team } from '../../types'
import { CatchphraseAction, CatchphraseClue, cluePoints, shownQuestionText, TILES, zoomScale } from '../../context/catchphrase'

const EVERYONE: Team = { id: '', name: 'Everyone', color: '#f59e0b' }

interface CatchphraseCardProps {
  question: CatchphraseQuestion
  clue: CatchphraseClue
  teams: Team[]
  startingTeamIndex: number
  winnerTeamId: string | null
  onAction?: (action: CatchphraseAction) => void
  onSetWinner?: (teamId: string | null) => void
}

function TeamLabel({ team }: { team: Team }) {
  return (
    <span className="inline-flex items-center gap-2 min-w-0 max-w-full">
      <span className="w-4 h-4 rounded-full shrink-0 ring-2 ring-white/40" style={{ backgroundColor: team.color }} />
      <span className="truncate">{team.name}</span>
    </span>
  )
}

export default function CatchphraseCard({
  question,
  clue,
  teams,
  startingTeamIndex,
  winnerTeamId,
  onAction,
  onSetWinner,
}: CatchphraseCardProps) {
  const players = teams.length > 0 ? teams : [EVERYONE]
  const openedCount = clue.openedTiles.length
  const chooser = players[(startingTeamIndex + openedCount) % players.length]
  const caller = players.find((team) => team.id === clue.guessingTeamId)
  const winner = teams.find((team) => team.id === winnerTeamId)
  const points = cluePoints(question.points, clue)
  const allTilesOpen = openedCount === TILES.length
  const isGuessing = clue.guessingTeamId !== null
  const { zoom } = question
  const turnLabel = zoom ? 'Zoom turn' : 'Choose a tile'
  const isConcealed = openedCount === 0 && !clue.finished
  const zoomOut = () => onAction?.({ type: 'OPEN_TILE', tile: openedCount + 1 })
  const boardWidth = onAction
    ? 'w-full lg:self-start lg:w-[min(62vw,calc((100svh-20rem-var(--room-bar-height))*1.5))] max-lg:max-w-[calc((100svh-26rem-var(--room-bar-height))*1.5)] min-w-[min(100%,20rem)]'
    : 'w-[46rem]'
  const coverClass = `absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-4 text-amber-100 bg-teal-700 transition-opacity duration-300 motion-reduce:transition-none enabled:hover:brightness-125 focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-white ${
    isConcealed ? '' : 'opacity-0 pointer-events-none'
  }`

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        <h2 className="text-question font-bold text-white leading-tight text-center mb-4">{shownQuestionText(question, clue.finished)}</h2>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-8">
          <div
            data-testid="catchphrase-board"
            className={`relative aspect-[3/2] shrink-0 ${boardWidth} rounded-2xl overflow-hidden bg-slate-900 shadow-2xl ring-4 ${
              isGuessing ? 'ring-red-500' : 'ring-amber-300'
            }`}
          >
            <img
              src={question.imageUrl}
              alt={clue.finished ? question.answer : 'Hidden picture'}
              draggable={false}
              className="absolute inset-0 w-full h-full transition-transform duration-700 motion-reduce:transition-none"
              style={
                zoom && {
                  transform: `scale(${clue.finished ? 1 : zoomScale(zoom.startScale, openedCount)})`,
                  transformOrigin: `${zoom.focusX}% ${zoom.focusY}%`,
                }
              }
            />
            {zoom && !onAction ? (
              <div data-testid="zoom-cover" className={coverClass}>
                <span className="text-9xl">🔍</span>
              </div>
            ) : zoom ? (
              <button
                aria-label="Show close-up"
                disabled={!isConcealed}
                onClick={zoomOut}
                className={coverClass}
              >
                <span className="text-7xl md:text-9xl">🔍</span>
                <span className="text-2xl md:text-4xl font-black">Show close-up</span>
              </button>
            ) : (
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                {TILES.map((tile) => {
                  const isOpen = clue.finished || clue.openedTiles.includes(tile)
                  const tileClass = `flex items-center justify-center font-black text-6xl md:text-8xl text-amber-100 border-2 border-white/20 shadow-[0_0_0_1px_#0f172a] transition duration-300 motion-reduce:transition-none enabled:hover:brightness-125 focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-white ${
                    tile % 2 === 0 ? 'bg-rose-700' : 'bg-teal-700'
                  } ${isOpen ? 'opacity-0 scale-75 pointer-events-none' : ''}`
                  if (!onAction) {
                    return (
                      <div key={tile} data-testid={`tile-${tile}`} className={tileClass}>
                        {tile}
                      </div>
                    )
                  }
                  return (
                    <button
                      key={tile}
                      aria-label={`Tile ${tile}`}
                      disabled={isOpen || isGuessing}
                      onClick={() => onAction({ type: 'OPEN_TILE', tile })}
                      className={tileClass}
                    >
                      {tile}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="w-full lg:flex-1 lg:max-w-xl min-w-0 flex flex-col justify-center gap-3 text-white" aria-live="polite">
            {clue.finished ? (
              <>
                <div className="bg-emerald-600 rounded-xl p-4 shadow-xl">
                  <p className="text-emerald-100 text-lg">Answer</p>
                  <p className="text-answer font-bold leading-tight">{question.answer}</p>
                  {question.funFact && <p className="mt-2 text-lg md:text-xl">{question.funFact}</p>}
                  {question.sourceUrl && (
                    <a
                      href={question.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-2 text-emerald-100 hover:text-white text-sm underline underline-offset-2"
                    >
                      Source ↗
                    </a>
                  )}
                </div>
                {teams.length > 0 && (
                  <p data-testid="catchphrase-result" className="text-2xl font-bold text-center">
                    {winner ? `${winner.name}: +${points} points` : 'No points awarded'}
                  </p>
                )}
                {onSetWinner && teams.length > 0 && openedCount > 0 && (
                  <div>
                    <p className="text-slate-400 text-sm mb-2 text-center">Correct the {points} point award:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {teams.map((team) => (
                        <button
                          key={team.id}
                          aria-pressed={team.id === winnerTeamId}
                          onClick={() => onSetWinner(team.id === winnerTeamId ? null : team.id)}
                          className={`min-w-0 px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            team.id === winnerTeamId
                              ? 'bg-green-600 hover:bg-green-700 ring-2 ring-green-400'
                              : 'bg-slate-700 hover:bg-slate-600'
                          }`}
                        >
                          <TeamLabel team={team} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4 bg-slate-800 rounded-xl px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-slate-400 text-lg">
                      {caller ? 'Stop! Now guessing' : allTilesOpen ? 'Last chance' : turnLabel}
                    </p>
                    <p data-testid="catchphrase-turn" className="text-2xl md:text-3xl font-bold">
                      {!caller && allTilesOpen ? 'One guess per team' : <TeamLabel team={caller ?? chooser} />}
                    </p>
                  </div>
                  <p data-testid="catchphrase-points" className="shrink-0 text-center text-amber-300 leading-none">
                    <span className="block text-5xl md:text-6xl font-black">{points}</span>
                    <span className="text-lg">points</span>
                  </p>
                </div>

                {onAction && isGuessing && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => onAction({ type: 'MARK_CORRECT' })}
                      className="py-5 rounded-xl text-2xl font-bold bg-emerald-600 hover:bg-emerald-700 transition-colors"
                    >
                      ✓ Right
                    </button>
                    <button
                      onClick={() => onAction({ type: 'MARK_WRONG', teamCount: players.length })}
                      className="py-5 rounded-xl text-2xl font-bold bg-red-600 hover:bg-red-700 transition-colors"
                    >
                      ✗ Wrong
                    </button>
                    <button
                      onClick={() => onAction({ type: 'CANCEL_STOP' })}
                      className="col-span-2 py-3 rounded-xl font-semibold bg-slate-700 hover:bg-slate-600 transition-colors"
                    >
                      Cancel stop
                    </button>
                  </div>
                )}

                {!isGuessing && (
                  <div>
                    {onAction && zoom && !isConcealed && !allTilesOpen && (
                      <button
                        onClick={(e) => e.detail < 2 && zoomOut()}
                        className="w-full mb-2 py-2 rounded-xl text-xl font-bold bg-teal-700 hover:bg-teal-600 transition-colors"
                      >
                        Zoom out <span className="text-sm font-normal">({openedCount} of {TILES.length})</span>
                      </button>
                    )}
                    <p className="text-slate-300 text-lg mb-1">
                      {isConcealed
                        ? `Teams take turns to ${zoom ? 'zoom out from a close-up' : 'choose a numbered tile'}. The first look is worth ${question.points} points and each extra one costs a point. Any team can then shout “Stop!” to guess.`
                        : onAction
                          ? 'Who said stop?'
                          : 'Know it? Shout “Stop!” to guess.'}
                    </p>
                    {!onAction &&
                      players
                        .filter((team) => clue.wrongTeamIds.includes(team.id))
                        .map((team) => (
                          <p key={team.id} className="flex items-center gap-2 text-xl text-slate-400">
                            <TeamLabel team={team} />
                            <span className="shrink-0">✗ wrong</span>
                          </p>
                        ))}
                    {onAction && (
                      <div className="grid grid-cols-2 gap-2">
                        {players.map((team) => {
                          const isBlocked = clue.wrongTeamIds.includes(team.id)
                          return (
                            <button
                              key={team.id}
                              aria-label={`Stop: ${team.name}`}
                              disabled={openedCount === 0 || isBlocked}
                              onClick={() => onAction({ type: 'STOP', teamId: team.id })}
                              className="min-w-0 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-base md:text-lg font-bold border-2 border-red-400 bg-red-900 hover:bg-red-800 disabled:border-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                            >
                              <TeamLabel team={team} />
                              {isBlocked && <span className="shrink-0 text-sm font-normal">✗ wrong</span>}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  )
}

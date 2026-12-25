import { useState } from 'react'
import { PhoneRoom } from '../../room/usePhoneRoom'
import { Team } from '../../types'
import { keepShortcutKeysLocal } from '../presenter/keepShortcutKeysLocal'
import { releaseFocusAfterClick } from './releaseFocusAfterClick'

interface PhoneAnswersProps {
  phones: PhoneRoom
  questionId: string
  points: number
  teams: Team[]
  awardedTeamIds: Set<string>
  isAnswerRevealed: boolean
  canSeeAnswers: boolean
  isPresenting: boolean
  onToggleAward: (teamId: string) => void
}

export default function PhoneAnswers({
  phones,
  questionId,
  points,
  teams,
  awardedTeamIds,
  isAnswerRevealed,
  canSeeAnswers,
  isPresenting,
  onToggleAward,
}: PhoneAnswersProps) {
  const [wrongTeamIds, setWrongTeamIds] = useState<string[]>([])
  const { room, isConnected } = phones
  const entries = room?.entries?.questionId === questionId ? room.entries : null
  const answers = entries?.answers ?? {}
  const isOpen = isConnected && !isAnswerRevealed && (entries?.isOpen ?? true)
  const canMark = canSeeAnswers && !isOpen
  const joinedTeamIds = new Set(room?.seats.map((seat) => seat.teamId))
  const received = teams.filter((team) => team.id in answers).length

  const mark = (teamId: string, isRight: boolean) => {
    if (awardedTeamIds.has(teamId) !== isRight) onToggleAward(teamId)
    setWrongTeamIds((current) => (isRight ? current.filter((id) => id !== teamId) : [...current, teamId]))
  }

  return (
    <section
      aria-label="Phone answers"
      onKeyDown={keepShortcutKeysLocal}
      onClick={releaseFocusAfterClick}
      className="mt-6 rounded-xl bg-slate-800 p-4 text-white"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3">
        <h3 className="text-lg font-bold">
          {received} of {joinedTeamIds.size} {joinedTeamIds.size === 1 ? 'phone has' : 'phones have'} answered
        </h3>
        <span className="text-slate-300">{isOpen ? 'Entries open' : 'Entries locked'}</span>
        {entries && isConnected && !isAnswerRevealed && (isOpen || awardedTeamIds.size === 0) && (
          <button
            onClick={() => phones.setEntriesOpen(questionId, !isOpen)}
            className="ml-auto px-4 py-2 rounded-lg font-semibold bg-indigo-700 hover:bg-indigo-600 transition-colors"
          >
            {isOpen ? 'Lock entries' : 'Reopen entries'}
          </button>
        )}
      </div>
      <ul className="space-y-2">
        {teams.map((team) => {
          const isAwarded = awardedTeamIds.has(team.id)
          const isWrong = !isAwarded && wrongTeamIds.includes(team.id)
          const hasAnswer = team.id in answers
          return (
            <li key={team.id} aria-label={team.name} className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-700 px-4 py-2">
              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: team.color }} />
              <span className="font-semibold max-w-48 truncate">{team.name}</span>
              <span className={`flex-1 min-w-32 break-words ${hasAnswer && canSeeAnswers ? 'text-xl font-bold text-amber-200' : 'text-slate-300'}`}>
                {hasAnswer
                  ? canSeeAnswers
                    ? answers[team.id]
                    : 'Answer in'
                  : !joinedTeamIds.has(team.id)
                    ? 'No phone'
                    : isOpen
                      ? 'Thinking'
                      : 'No answer'}
              </span>
              {canMark && (
                <span className="flex gap-2">
                  <button
                    aria-label={`${team.name} right`}
                    aria-pressed={isAwarded}
                    onClick={() => mark(team.id, true)}
                    className={`px-4 py-2 rounded-lg font-bold transition-colors ${isAwarded ? 'bg-emerald-600 ring-2 ring-emerald-300' : 'bg-slate-600 hover:bg-emerald-700'}`}
                  >
                    ✓ {isAwarded ? `+${points}` : 'Right'}
                  </button>
                  <button
                    aria-label={`${team.name} wrong`}
                    aria-pressed={isWrong}
                    onClick={() => mark(team.id, false)}
                    className={`px-4 py-2 rounded-lg font-bold transition-colors ${isWrong ? 'bg-red-700 ring-2 ring-red-300' : 'bg-slate-600 hover:bg-red-700'}`}
                  >
                    ✗ Wrong
                  </button>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {!canMark && (
        <p className="mt-3 text-sm text-slate-300">
          {!isPresenting
            ? 'This screen is shared, so guesses appear here when you reveal the answer.'
            : canSeeAnswers
              ? 'Lock entries or reveal the answer to mark them.'
              : 'Guesses stay hidden until you show your private notes or reveal the answer.'}
        </p>
      )}
    </section>
  )
}

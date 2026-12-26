import { Team } from '../../types'
import QrCode from './QrCode'

export interface JoinDetails {
  url: string
  code: string
  joinedTeamIds: string[]
}

interface JoinPanelProps {
  details: JoinDetails
  teams: Team[]
  offlineTeamIds?: string[]
  onRelease?: (teamId: string) => void
}

export default function JoinPanel({ details, teams, offlineTeamIds = [], onRelease }: JoinPanelProps) {
  const { url, code, joinedTeamIds } = details
  return (
    <div className="flex flex-wrap items-center justify-center gap-8 text-white">
      <QrCode text={`${url}/#${code}`} className="w-72 rounded-xl" />
      <div className="flex-1 min-w-64 text-left">
        <p className="text-lg text-slate-300">Join the quiz Wi-Fi, then scan the code or go to</p>
        <p data-testid="join-address" className="text-2xl font-bold break-all">{url}</p>
        <p className="mt-3 text-lg text-slate-300">Room code</p>
        <p data-testid="join-code" className="text-5xl font-black tracking-widest text-amber-300">{code}</p>
        <ul aria-label="Teams joined" className="mt-4 space-y-2">
          {teams.map((team) => {
            const isJoined = joinedTeamIds.includes(team.id)
            return (
              <li key={team.id} className="flex items-center gap-3 text-lg">
                <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: team.color }} />
                <span className="min-w-0 truncate font-semibold">{team.name}</span>
                <span className={`shrink-0 ${isJoined ? 'text-emerald-300' : 'text-slate-400'}`}>
                  {isJoined ? (offlineTeamIds.includes(team.id) ? 'phone offline' : '✓ joined') : 'not joined'}
                </span>
                {isJoined && onRelease && (
                  <button
                    aria-label={`Free ${team.name}`}
                    onClick={() => onRelease(team.id)}
                    className="ml-auto shrink-0 px-3 py-1 rounded-lg text-base bg-slate-700 hover:bg-slate-600 transition-colors"
                  >
                    Free
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

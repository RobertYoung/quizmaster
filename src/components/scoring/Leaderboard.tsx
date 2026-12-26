import { motion } from 'framer-motion'
import { LeaderboardEntry } from '../../types'

export default function Leaderboard({ entries }: { entries: LeaderboardEntry[] }) {
  return entries.length > 0 ? (
    <div className="space-y-3">
      {entries.map((entry, index) => (
        <motion.div
          key={entry.team.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          className={`flex items-center justify-between p-4 rounded-xl ${
            entry.rank === 1 ? 'bg-amber-500/20 ring-2 ring-amber-500' : 'bg-slate-700'
          }`}
        >
          <div className="flex items-center gap-4">
            <span className={`text-2xl font-bold ${entry.rank === 1 ? 'text-amber-400' : 'text-slate-500'}`}>
              {entry.rank}
            </span>
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: entry.team.color }}
            />
            <span className="text-xl text-white font-medium">
              {entry.team.name}
            </span>
          </div>
          <span className={`text-2xl font-bold ${entry.rank === 1 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {entry.score}
          </span>
        </motion.div>
      ))}
    </div>
  ) : (
    <p className="text-slate-400 text-center py-8">No scores yet!</p>
  )
}

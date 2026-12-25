import { motion } from 'framer-motion'
import { useScore } from '../../context/ScoreContext'
import Leaderboard from './Leaderboard'

interface ScoreboardProps {
  onClose: () => void
}

export default function Scoreboard({ onClose }: ScoreboardProps) {
  const { getLeaderboard } = useScore()
  const leaderboard = getLeaderboard()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-slate-800 rounded-2xl p-8 max-w-lg w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-white">Scoreboard</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl transition-colors"
          >
            ✕
          </button>
        </div>

        <Leaderboard entries={leaderboard} />

        <p className="text-center text-slate-500 mt-6 text-sm">
          Press S or click outside to close
        </p>
      </motion.div>
    </motion.div>
  )
}

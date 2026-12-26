import { ReactNode } from 'react'

interface HostControlsProps {
  onReveal: () => void
  onHide: () => void
  onNext: () => void
  onPrevious: () => void
  isAnswerRevealed: boolean
  isCovered: boolean
  canGoPrevious: boolean
  canGoNext: boolean
  centerControl?: ReactNode
  primaryShortcut?: string
}

export default function HostControls({
  onReveal,
  onHide,
  onNext,
  onPrevious,
  isAnswerRevealed,
  isCovered,
  canGoPrevious,
  canGoNext,
  centerControl,
  primaryShortcut = 'Space: Reveal',
}: HostControlsProps) {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 bg-slate-800/80 backdrop-blur-sm border-t border-slate-700 p-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {/* Previous Button */}
        <button
          onClick={onPrevious}
          disabled={isCovered || !canGoPrevious}
          className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          <span>←</span>
          <span className="hidden sm:inline">Previous</span>
        </button>

        {/* Center Controls */}
        <div className="flex items-center gap-4">
          {centerControl ?? (
            <button
              onClick={isAnswerRevealed ? onHide : onReveal}
              disabled={isCovered}
              className={`disabled:opacity-40 disabled:cursor-not-allowed px-8 py-3 rounded-lg font-bold text-lg transition-colors ${
                isAnswerRevealed
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white'
              }`}
            >
              {isAnswerRevealed ? 'Hide Answer' : 'Reveal Answer'}
              <span className="ml-2 text-sm opacity-75">(Space)</span>
            </button>
          )}
        </div>

        {/* Next Button */}
        <button
          onClick={onNext}
          disabled={isCovered || !canGoNext}
          className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          <span className="hidden sm:inline">Next</span>
          <span>→</span>
        </button>
      </div>

      {/* Keyboard Shortcuts Help */}
      <div className="max-w-4xl mx-auto mt-3 flex justify-center gap-6 text-sm text-slate-500">
        {isCovered ? (
          <span>S: Hide the scoreboard to carry on</span>
        ) : (
          <>
            <span>{primaryShortcut}</span>
            <span>← →: Navigate</span>
            <span>S: Scoreboard</span>
          </>
        )}
        <span>F: Fullscreen</span>
      </div>
    </footer>
  )
}

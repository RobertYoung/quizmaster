import { useCallback, useEffect, useRef, useState } from 'react'
import { Tune } from '../../types'
import { playClip, stopClip } from '../../sound/tune'
import { releaseFocusAfterClick } from '../releaseFocusAfterClick'

export default function SoundClue({ tune, isRevealed }: { tune: Tune; isRevealed: boolean }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const wasRevealed = useRef(isRevealed)
  const button = useRef<HTMLButtonElement>(null)

  const play = useCallback((direction: 'forwards' | 'backwards') => void playClip(tune, direction, setIsPlaying), [tune])

  useEffect(() => {
    if (wasRevealed.current === isRevealed) return
    wasRevealed.current = isRevealed
    if (isRevealed) play('forwards')
    else stopClip()
  }, [isRevealed, play])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key.toLowerCase() !== 'p') return
      // While the scoreboard disables the question a click does nothing, so the key cannot start a clip, but the host must still be able to silence one.
      if (button.current?.matches(':disabled')) stopClip()
      else button.current?.click()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      stopClip()
    }
  }, [])

  return (
    <div className="mt-6 flex justify-center">
      <button
        ref={button}
        onClick={(e) => {
          releaseFocusAfterClick(e)
          if (isPlaying) stopClip()
          else play(isRevealed ? 'forwards' : 'backwards')
        }}
        className="bg-slate-700 hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-bold text-lg transition-colors"
      >
        {isPlaying ? '■ Stop' : isRevealed ? '▶ Play forwards' : '▶ Play backwards'}
        <span className="ml-2 text-sm opacity-75">(P)</span>
      </button>
    </div>
  )
}

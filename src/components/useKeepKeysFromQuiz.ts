import { useEffect, useRef } from 'react'

// The quiz listens for keys on the window, and must not move on behind an open menu or dialog.
export function useKeepKeysFromQuiz(isActive: boolean, onEscape?: () => void) {
  const onEscapeRef = useRef(onEscape)

  useEffect(() => {
    onEscapeRef.current = onEscape
  }, [onEscape])

  useEffect(() => {
    if (!isActive) return
    const handleKeyDown = (e: KeyboardEvent) => {
      e.stopImmediatePropagation()
      if (e.key === 'Escape') onEscapeRef.current?.()
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [isActive])
}

import { MouseEvent } from 'react'

// A clicked button keeps focus, so the next Space would press it again instead of revealing the answer.
export function releaseFocusAfterClick(e: MouseEvent) {
  if (e.detail > 0 && document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
}

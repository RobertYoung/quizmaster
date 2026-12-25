import { KeyboardEvent } from 'react'

// Space and Enter are game shortcuts, so pressing a focused presenter button must not also reveal something on the TV.
export function keepShortcutKeysLocal(e: KeyboardEvent) {
  if (e.key === ' ' || e.key === 'Enter') e.stopPropagation()
}

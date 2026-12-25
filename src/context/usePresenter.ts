import { useCallback, useEffect, useRef, useState } from 'react'
import { AudienceView } from './audienceView'
import { AUDIENCE_QUERY, AudienceMessage, HEARTBEAT_MS, HostMessage, TIMEOUT_MS } from './presenterChannel'

const STORAGE_KEY = 'quizmaster-presenting'
const WINDOW_NAME = 'quizmaster-audience'

function sendView(audience: Window | null, view: AudienceView) {
  const message: HostMessage = { type: 'quizmaster-host-view', view }
  audience?.postMessage(message, window.location.origin)
}

export interface Presenter {
  isPresenting: boolean
  isConnected: boolean
  isBlocked: boolean
  areNotesVisible: boolean
  open: () => void
  exit: () => void
  showNotes: () => void
  hideNotes: () => void
  dismissBlocked: () => void
}

export function usePresenter(view: AudienceView): Presenter {
  const [isPresenting, setIsPresenting] = useState(() => sessionStorage.getItem(STORAGE_KEY) === 'true')
  const [isConnected, setIsConnected] = useState(false)
  const [isBlocked, setIsBlocked] = useState(false)
  const [areNotesVisible, setAreNotesVisible] = useState(false)
  const audienceRef = useRef<Window | null>(null)
  const viewRef = useRef(view)

  useEffect(() => {
    viewRef.current = view
    if (isPresenting) sendView(audienceRef.current, view)
  }, [view, isPresenting])

  useEffect(() => {
    if (!isPresenting) return
    let lastSeen = 0

    const handleMessage = (e: MessageEvent<AudienceMessage>) => {
      if (e.origin !== window.location.origin) return
      const type = e.data?.type
      if (type !== 'quizmaster-audience-ready' && type !== 'quizmaster-audience-seen') return
      const audience = e.source as Window | null
      if (!audience || audience.closed || audience.opener !== window) return

      audienceRef.current = audience
      lastSeen = Date.now()
      setIsConnected(true)
      setIsBlocked(false)
      if (type === 'quizmaster-audience-ready') sendView(audience, viewRef.current)
    }

    // Both windows send on a timer because browsers slow timers down in whichever window is hidden.
    const heartbeat = setInterval(() => {
      const audience = audienceRef.current
      if (!audience || audience.closed || Date.now() - lastSeen > TIMEOUT_MS) {
        setIsConnected(false)
        setAreNotesVisible(false)
      }
      if (audience && !audience.closed) sendView(audience, viewRef.current)
    }, HEARTBEAT_MS)

    window.addEventListener('message', handleMessage)
    return () => {
      clearInterval(heartbeat)
      window.removeEventListener('message', handleMessage)
    }
  }, [isPresenting])

  const hideNotes = useCallback(() => setAreNotesVisible(false), [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hideNotes()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [hideNotes])

  const open = () => {
    if (isConnected && audienceRef.current && !audienceRef.current.closed) {
      audienceRef.current.focus()
      return
    }
    setAreNotesVisible(false)
    const audience = window.open(
      window.location.pathname + AUDIENCE_QUERY,
      WINDOW_NAME,
      'popup,width=1280,height=720'
    )
    setIsBlocked(!audience)
    if (!audience) return
    audienceRef.current = audience
    audience.focus()
    sessionStorage.setItem(STORAGE_KEY, 'true')
    setIsPresenting(true)
  }

  const exit = () => {
    audienceRef.current?.close()
    audienceRef.current = null
    sessionStorage.removeItem(STORAGE_KEY)
    setIsPresenting(false)
    setIsConnected(false)
    setIsBlocked(false)
    setAreNotesVisible(false)
  }

  return {
    isPresenting,
    isConnected,
    isBlocked,
    areNotesVisible,
    open,
    exit,
    showNotes: () => setAreNotesVisible(true),
    hideNotes,
    dismissBlocked: () => setIsBlocked(false),
  }
}

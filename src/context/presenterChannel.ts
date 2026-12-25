import { AudienceView } from './audienceView'

export const AUDIENCE_QUERY = '?audience'
export const HEARTBEAT_MS = 1000
export const TIMEOUT_MS = 4000

export type AudienceMessage = { type: 'quizmaster-audience-ready' } | { type: 'quizmaster-audience-seen' }
export type HostMessage = { type: 'quizmaster-host-view'; view: AudienceView }

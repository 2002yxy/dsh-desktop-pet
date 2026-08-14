import type { SessionListState, SessionSummary } from '@deepseek-ai/dsh-client-runtime/client'

export type PetActivityStatus = 'idle' | 'running' | 'attention' | 'completed'

export interface PetActivity {
  status: PetActivityStatus
  target: SessionSummary | undefined
  sessions: SessionSummary[]
}

const rank = (session: SessionSummary): number => {
  if (session.pendingInteraction !== undefined) return 3
  if (session.completed === true) return 2
  if (session.running) return 1
  return 0
}

/** Fold the session list into the pet's priority queue and visible state. */
export function petActivityOf(state: SessionListState): PetActivity {
  const sessions = state.ids
    .map(id => state.byId[id])
    .filter((session): session is SessionSummary => session !== undefined && rank(session) > 0)
    .sort((left, right) => rank(right) - rank(left) || right.updatedAt - left.updatedAt)
  const target = sessions[0]
  const status: PetActivityStatus = target?.pendingInteraction !== undefined
    ? 'attention'
    : target?.completed === true
      ? 'completed'
      : target?.running === true ? 'running' : 'idle'
  return { status, target, sessions }
}

/** Return the localized key for one activity state. */
export function statusLocaleKey(status: PetActivityStatus):
  'statusIdle' | 'statusRunning' | 'statusAttention' | 'statusCompleted' {
  switch (status) {
    case 'attention': return 'statusAttention'
    case 'completed': return 'statusCompleted'
    case 'running': return 'statusRunning'
    case 'idle': return 'statusIdle'
  }
}

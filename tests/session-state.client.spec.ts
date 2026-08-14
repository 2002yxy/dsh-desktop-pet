import { describe, expect, it } from 'vitest'
import type { SessionListState, SessionSummary } from '@deepseek-ai/dsh-client-runtime/client'
import { petActivityOf } from '../src/client/session-state.ts'

function session(
  id: string,
  patch: Partial<SessionSummary> = {},
): SessionSummary {
  return {
    id: id as SessionSummary['id'],
    displayTitle: id,
    running: false,
    blank: false,
    updatedAt: 1,
    ...patch,
  }
}

function list(rows: SessionSummary[]): SessionListState {
  return {
    ids: rows.map(row => row.id),
    byId: Object.fromEntries(rows.map(row => [row.id, row])),
    current: undefined,
    phase: 'ready',
    subagentsByParent: {},
    jobsBySession: {},
    currentAddress: undefined,
  }
}

describe('desktop-pet activity projection', () => {
  it('prioritizes interaction, completion, then running work', () => {
    const running = session('running', { running: true, updatedAt: 30 })
    const completed = session('completed', { completed: true, updatedAt: 20 })
    const attention = session('attention', {
      pendingInteraction: 'approval',
      updatedAt: 10,
    })
    const activity = petActivityOf(list([running, completed, attention]))
    expect(activity.status).toBe('attention')
    expect(activity.target?.id).toBe(attention.id)
    expect(activity.sessions.map(row => row.id)).toEqual([attention.id, completed.id, running.id])
  })

  it('uses the newest row when two sessions have the same priority', () => {
    const old = session('old', { running: true, updatedAt: 10 })
    const recent = session('recent', { running: true, updatedAt: 20 })
    expect(petActivityOf(list([old, recent])).target?.id).toBe(recent.id)
  })

  it('stays idle when no session needs attention', () => {
    const activity = petActivityOf(list([session('quiet')]))
    expect(activity).toMatchObject({ status: 'idle', sessions: [] })
    expect(activity.target).toBeUndefined()
  })
})

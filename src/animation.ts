/** Hatch Pet v1 atlas geometry and semantic animation contract. */

export const PET_ATLAS = { width: 1536, height: 1872, columns: 8, rows: 9, cellWidth: 192, cellHeight: 208 } as const

export const PET_ANIMATION_STATES = [
  'idle', 'running-right', 'running-left', 'waving', 'jumping',
  'failed', 'waiting', 'running', 'review',
] as const

export type PetAnimationState = typeof PET_ANIMATION_STATES[number]

export interface PetAnimationRow {
  readonly row: number
  readonly frames: number
  readonly durations: readonly number[]
}

export const PET_ANIMATIONS: Readonly<Record<PetAnimationState, PetAnimationRow>> = {
  idle: { row: 0, frames: 6, durations: [280, 110, 110, 140, 140, 320] },
  'running-right': { row: 1, frames: 8, durations: [120, 120, 120, 120, 120, 120, 120, 220] },
  'running-left': { row: 2, frames: 8, durations: [120, 120, 120, 120, 120, 120, 120, 220] },
  waving: { row: 3, frames: 4, durations: [140, 140, 140, 280] },
  jumping: { row: 4, frames: 5, durations: [140, 140, 140, 140, 280] },
  failed: { row: 5, frames: 8, durations: [140, 140, 140, 140, 140, 140, 140, 240] },
  waiting: { row: 6, frames: 6, durations: [150, 150, 150, 150, 150, 260] },
  running: { row: 7, frames: 6, durations: [120, 120, 120, 120, 120, 220] },
  review: { row: 8, frames: 6, durations: [150, 150, 150, 150, 150, 280] },
}

export type PetRuntimeActivity = 'idle' | 'running' | 'attention' | 'completed'

/** Map Harness activity into Hatch's semantic poses. */
export function animationStateForActivity(activity: PetRuntimeActivity): PetAnimationState {
  if (activity === 'running') return 'running'
  if (activity === 'attention') return 'waiting'
  if (activity === 'completed') return 'jumping'
  return 'idle'
}

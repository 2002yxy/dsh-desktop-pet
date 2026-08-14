/** Browser bridge for staging and observing custom-pet creation drafts. */

import type { CustomPet, CustomPetImage, PetMotion } from './store.ts'

const ENDPOINT = '/api/desktop-pet-drafts'

interface DraftStatusResponse {
  readonly id?: string
  readonly status?: 'staged' | 'processing' | 'ready' | 'failed' | 'missing'
  readonly error?: string
  readonly result?: {
    readonly id?: string
    readonly name?: string
    readonly description?: string
    readonly spritesheetDataUrl?: string
    readonly size?: number
    readonly motion?: PetMotion
  }
}

/** Stage validated source bytes under an unguessable id before opening the task draft. */
export async function stagePetSource(id: string, sessionId: string, image: CustomPetImage): Promise<void> {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    cache: 'no-store',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, sessionId, name: image.name, dataUrl: image.dataUrl }),
  })
  if (!response.ok) throw new Error(`desktop-pet source staging failed (${response.status})`)
}

/** Read one task-owned draft and narrow its install result for the persisted pet store. */
export async function readPetDraft(id: string): Promise<{
  status: 'pending' | 'ready' | 'failed'
  pet?: CustomPet
  error?: string
}> {
  const response = await fetch(`${ENDPOINT}?id=${encodeURIComponent(id)}`, {
    cache: 'no-store',
    credentials: 'same-origin',
  })
  if (response.status === 404) return { status: 'failed' }
  if (!response.ok) return { status: 'pending' }
  const body = await response.json() as DraftStatusResponse
  if (body.status === 'failed') return { status: 'failed', ...(body.error === undefined ? {} : { error: body.error }) }
  const result = body.result
  if (body.status !== 'ready' || result === undefined
    || result.id !== id || typeof result.name !== 'string'
    || typeof result.description !== 'string' || typeof result.spritesheetDataUrl !== 'string'
    || typeof result.size !== 'number'
    || (result.motion !== 'system' && result.motion !== 'full' && result.motion !== 'still')) {
    return { status: 'pending' }
  }
  return {
    status: 'ready',
    pet: {
      id,
      name: result.name,
      description: result.description,
      sprite: { name: `${result.name}.png`, dataUrl: result.spritesheetDataUrl, format: 'hatch-v1' },
      status: 'ready',
      size: result.size,
      motion: result.motion,
    },
  }
}

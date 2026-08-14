/** Built-in desktop-pet characters shared by the browser and native host. */

export const PET_PRESET_IDS = [
  'deepseek-whale',
  'yellow-heart',
  'whale-yellow-hug',
  'whale-thinking',
  'whale-white-hug',
] as const

export type PetPresetId = typeof PET_PRESET_IDS[number]

export const DEFAULT_PET_PRESET_ID = 'deepseek-whale' as const satisfies PetPresetId

export const PET_PRESET_FILE_BY_ID: Readonly<Record<PetPresetId, string>> = {
  'deepseek-whale': 'deepseek-whale-atlas.png',
  'yellow-heart': 'yellow-heart-atlas.png',
  'whale-yellow-hug': 'whale-yellow-hug-atlas.png',
  'whale-thinking': 'whale-thinking-atlas.png',
  'whale-white-hug': 'whale-white-hug-atlas.png',
}

/** Narrow untrusted bridge and route input to one packaged preset. */
export function isPetPresetId(value: unknown): value is PetPresetId {
  return typeof value === 'string' && (PET_PRESET_IDS as readonly string[]).includes(value)
}

/** Same-origin URL used by browser previews and the in-Harness fallback. */
export function petPresetAssetUrl(id: PetPresetId): string {
  return `/api/desktop-pet-assets/${PET_PRESET_FILE_BY_ID[id]}`
}

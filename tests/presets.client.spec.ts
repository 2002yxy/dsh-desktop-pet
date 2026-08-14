import { describe, expect, it } from 'vitest'
import { createPetStore } from '../src/client/store.ts'
import { PET_PRESET_IDS, petPresetAssetUrl } from '../src/presets.ts'

describe('desktop-pet presets', () => {
  it('ships five Hatch v1 animated sprite atlases', () => {
    expect(PET_PRESET_IDS).toEqual([
      'deepseek-whale',
      'yellow-heart',
      'whale-yellow-hug',
      'whale-thinking',
      'whale-white-hug',
    ])
    expect(petPresetAssetUrl('deepseek-whale')).toBe('/api/desktop-pet-assets/deepseek-whale-atlas.png')
    expect(petPresetAssetUrl('whale-thinking')).toBe('/api/desktop-pet-assets/whale-thinking-atlas.png')
  })

  it('switches presets, clears custom artwork, and can restore the default', () => {
    const instance = createPetStore().create()
    expect(instance.getSnapshot().enabled).toBe(true)
    expect(instance.getSnapshot().presetId).toBe('deepseek-whale')
    instance.actions.completeCustomPet({
      id: 'mine', name: 'mine', description: 'mine', status: 'ready', size: 80, motion: 'system',
      sprite: { name: 'mine.webp', dataUrl: 'data:image/webp;base64,AA==', format: 'hatch-v1' },
    })
    instance.actions.setPreset('yellow-heart')
    expect(instance.getSnapshot().presetId).toBe('yellow-heart')
    expect(instance.getSnapshot().customSprite).toBeUndefined()
    instance.actions.resetPet()
    expect(instance.getSnapshot().presetId).toBe('deepseek-whale')
    expect(instance.getSnapshot().customSprite).toBeUndefined()
  })
})

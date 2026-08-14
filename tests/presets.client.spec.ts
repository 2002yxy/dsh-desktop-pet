import { describe, expect, it } from 'vitest'
import { createPetStore } from '../src/client/store.ts'
import { PET_PRESET_IDS, petPresetAssetUrl } from '../src/presets.ts'

describe('desktop-pet presets', () => {
  it('ships the default whale plus four transparent raster characters', () => {
    expect(PET_PRESET_IDS).toEqual([
      'deepseek-whale',
      'yellow-heart',
      'whale-yellow-hug',
      'whale-thinking',
      'whale-white-hug',
    ])
    expect(petPresetAssetUrl('deepseek-whale')).toBeUndefined()
    expect(petPresetAssetUrl('whale-thinking')).toBe('/api/desktop-pet-assets/whale-thinking.png')
  })

  it('switches presets, clears custom artwork, and can restore the default', () => {
    const instance = createPetStore().create()
    expect(instance.getSnapshot().enabled).toBe(true)
    expect(instance.getSnapshot().presetId).toBe('deepseek-whale')
    instance.actions.setCustomImage({ name: 'mine.png', dataUrl: 'data:image/png;base64,AA==' })
    instance.actions.setPreset('yellow-heart')
    expect(instance.getSnapshot().presetId).toBe('yellow-heart')
    expect(instance.getSnapshot().customImage).toBeUndefined()
    instance.actions.resetPet()
    expect(instance.getSnapshot().presetId).toBe('deepseek-whale')
    expect(instance.getSnapshot().customImage).toBeUndefined()
  })
})

import { describe, expect, it } from 'vitest'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { PET_ANIMATIONS, PET_ANIMATION_STATES, PET_ATLAS } from '../src/animation.ts'
import { PET_PRESET_IDS, PET_PRESET_FILE_BY_ID } from '../src/presets.ts'

describe('Hatch v1 preset atlases', () => {
  it('keeps the exact 8x9 geometry and transparent unused cells', async () => {
    expect(PET_ANIMATION_STATES).toHaveLength(9)
    for (const id of PET_PRESET_IDS) {
      const image = sharp(fileURLToPath(new URL(`../native/assets/presets/${PET_PRESET_FILE_BY_ID[id]}`, import.meta.url)))
      await expect(image.metadata()).resolves.toMatchObject({
        format: 'png', width: PET_ATLAS.width, height: PET_ATLAS.height, hasAlpha: true,
      })
      for (const state of PET_ANIMATION_STATES) {
        const animation = PET_ANIMATIONS[state]
        expect(animation.frames).toBe(animation.durations.length)
        if (animation.frames === PET_ATLAS.columns) continue
        const { data } = await image.clone().extract({
          left: animation.frames * PET_ATLAS.cellWidth,
          top: animation.row * PET_ATLAS.cellHeight,
          width: (PET_ATLAS.columns - animation.frames) * PET_ATLAS.cellWidth,
          height: PET_ATLAS.cellHeight,
        }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
        let maxAlpha = 0
        let transparentRgbResidue = 0
        for (let offset = 0; offset < data.length; offset += 4) {
          maxAlpha = Math.max(maxAlpha, data[offset + 3] ?? 0)
          if ((data[offset + 3] ?? 0) === 0
            && ((data[offset] ?? 0) !== 0 || (data[offset + 1] ?? 0) !== 0 || (data[offset + 2] ?? 0) !== 0)) {
            transparentRgbResidue++
          }
        }
        expect(maxAlpha).toBe(0)
        expect(transparentRgbResidue).toBe(0)
      }
    }
  })
})

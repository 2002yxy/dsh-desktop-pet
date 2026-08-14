import { FishLogo } from '@deepseek-ai/dsh-client-ui-primitives'
import { DEFAULT_PET_PRESET_ID, petPresetAssetUrl, type PetPresetId } from '../presets.ts'
import type { CustomPetImage } from './store.ts'
import css from './PetVisual.module.css'

/** Render the exact shipped DeepSeek whale mark or the user's validated raster. */
export function PetVisual({ customImage, presetId = DEFAULT_PET_PRESET_ID, size }: {
  customImage: CustomPetImage | undefined
  presetId?: PetPresetId
  size: number
}) {
  const artworkSize = Math.round(size * 0.62)
  if (customImage !== undefined) return <img className={css.raster} src={customImage.dataUrl} alt="" />
  const presetUrl = petPresetAssetUrl(presetId)
  return presetUrl === undefined
    ? <FishLogo className={css.whale} size={artworkSize} />
    : <img className={css.raster} src={presetUrl} alt="" />
}

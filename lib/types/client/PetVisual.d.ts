import { type PetPresetId } from '../presets.ts';
import type { CustomPetImage } from './store.ts';
/** Render the exact shipped DeepSeek whale mark or the user's validated raster. */
export declare function PetVisual({ customImage, presetId, size }: {
    customImage: CustomPetImage | undefined;
    presetId?: PetPresetId;
    size: number;
}): import("react").JSX.Element;
//# sourceMappingURL=PetVisual.d.ts.map
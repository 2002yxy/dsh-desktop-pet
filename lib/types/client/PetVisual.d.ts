import { type PetAnimationState } from '../animation.ts';
import { type PetPresetId } from '../presets.ts';
import type { CustomPetImage, CustomPetSprite, PetMotion } from './store.ts';
/** Play one Hatch v1 atlas; source previews are the only remaining static path. */
export declare function PetVisual({ customSprite, previewImage, presetId, state, motion, }: {
    customSprite?: CustomPetSprite | undefined;
    previewImage?: CustomPetImage | undefined;
    presetId?: PetPresetId;
    state?: PetAnimationState;
    motion?: PetMotion;
}): import("react").JSX.Element;
//# sourceMappingURL=PetVisual.d.ts.map
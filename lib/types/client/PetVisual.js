import { jsx as _jsx } from "react/jsx-runtime";
import { FishLogo } from '@deepseek-ai/dsh-client-ui-primitives';
import { DEFAULT_PET_PRESET_ID, petPresetAssetUrl } from "../presets.js";
import css from './PetVisual.module.css';
/** Render the exact shipped DeepSeek whale mark or the user's validated raster. */
export function PetVisual({ customImage, presetId = DEFAULT_PET_PRESET_ID, size }) {
    const artworkSize = Math.round(size * 0.62);
    if (customImage !== undefined)
        return _jsx("img", { className: css.raster, src: customImage.dataUrl, alt: "" });
    const presetUrl = petPresetAssetUrl(presetId);
    return presetUrl === undefined
        ? _jsx(FishLogo, { className: css.whale, size: artworkSize })
        : _jsx("img", { className: css.raster, src: presetUrl, alt: "" });
}
//# sourceMappingURL=PetVisual.js.map
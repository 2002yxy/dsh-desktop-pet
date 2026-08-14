import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { PET_ANIMATIONS } from "../animation.js";
import { DEFAULT_PET_PRESET_ID, petPresetAssetUrl } from "../presets.js";
import css from './PetVisual.module.css';
/** Play one Hatch v1 atlas; source previews are the only remaining static path. */
export function PetVisual({ customSprite, previewImage, presetId = DEFAULT_PET_PRESET_ID, state = 'idle', motion = 'system', }) {
    const [frame, setFrame] = useState(0);
    const [reduceMotion, setReduceMotion] = useState(false);
    const animation = PET_ANIMATIONS[state];
    const source = customSprite?.dataUrl ?? petPresetAssetUrl(presetId);
    const still = motion === 'still' || (motion === 'system' && reduceMotion);
    useEffect(() => {
        if (motion !== 'system' || typeof window.matchMedia !== 'function')
            return;
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => { setReduceMotion(query.matches); };
        update();
        query.addEventListener('change', update);
        return () => { query.removeEventListener('change', update); };
    }, [motion]);
    useEffect(() => {
        setFrame(0);
        if (still)
            return;
        let current = 0;
        let timer = 0;
        const advance = () => {
            timer = window.setTimeout(() => {
                current = (current + 1) % animation.frames;
                setFrame(current);
                advance();
            }, animation.durations[current] ?? 140);
        };
        advance();
        return () => { window.clearTimeout(timer); };
    }, [animation, still]);
    const style = useMemo(() => ({
        backgroundImage: `url(${JSON.stringify(source)})`,
        backgroundPosition: `${frame / 7 * 100}% ${animation.row / 8 * 100}%`,
    }), [animation.row, frame, source]);
    if (previewImage !== undefined)
        return _jsx("img", { className: css.preview, src: previewImage.dataUrl, alt: "" });
    return _jsx("span", { className: css.sprite, style: style, role: "img", "aria-label": "" });
}
//# sourceMappingURL=PetVisual.js.map
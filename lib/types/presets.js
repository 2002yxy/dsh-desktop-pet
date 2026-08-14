/** Built-in desktop-pet characters shared by the browser and native host. */
export const PET_PRESET_IDS = [
    'deepseek-whale',
    'yellow-heart',
    'whale-yellow-hug',
    'whale-thinking',
    'whale-white-hug',
];
export const DEFAULT_PET_PRESET_ID = 'deepseek-whale';
export const PET_PRESET_FILE_BY_ID = {
    'yellow-heart': 'yellow-heart.png',
    'whale-yellow-hug': 'whale-yellow-hug.png',
    'whale-thinking': 'whale-thinking.png',
    'whale-white-hug': 'whale-white-hug.png',
};
/** Narrow untrusted bridge and route input to one packaged preset. */
export function isPetPresetId(value) {
    return typeof value === 'string' && PET_PRESET_IDS.includes(value);
}
/** Same-origin URL used by browser previews and the in-Harness fallback. */
export function petPresetAssetUrl(id) {
    if (id === DEFAULT_PET_PRESET_ID)
        return undefined;
    return `/api/desktop-pet-assets/${PET_PRESET_FILE_BY_ID[id]}`;
}
//# sourceMappingURL=presets.js.map
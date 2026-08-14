/** Built-in desktop-pet characters shared by the browser and native host. */
export declare const PET_PRESET_IDS: readonly ["deepseek-whale", "yellow-heart", "whale-yellow-hug", "whale-thinking", "whale-white-hug"];
export type PetPresetId = typeof PET_PRESET_IDS[number];
export declare const DEFAULT_PET_PRESET_ID: "deepseek-whale";
export declare const PET_PRESET_FILE_BY_ID: Readonly<Record<Exclude<PetPresetId, 'deepseek-whale'>, string>>;
/** Narrow untrusted bridge and route input to one packaged preset. */
export declare function isPetPresetId(value: unknown): value is PetPresetId;
/** Same-origin URL used by browser previews and the in-Harness fallback. */
export declare function petPresetAssetUrl(id: PetPresetId): string | undefined;
//# sourceMappingURL=presets.d.ts.map
/** Host half for the desktop-pet plugin and its optional macOS companion. */
import type { Context } from '@deepseek-ai/cordis';
export declare const inject: string[];
/** Own the native helper and same-origin browser bridge for this Host fiber. */
export declare function apply(ctx: Context): void;
export type { NativePetActivity, NativePetCapability, NativePetCommand } from './native-contract.ts';
export type { PetPresetId } from './presets.ts';
//# sourceMappingURL=index.d.ts.map
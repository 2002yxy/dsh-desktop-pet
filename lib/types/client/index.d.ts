import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
import { type PetLocaleKey } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** Desktop-pet settings, state, and accessibility copy. */
        pet: PetLocaleKey;
    }
}
/** Services required by the two slot contributions. */
export declare const inject: string[];
/** Register the desktop pet and its feature-owned settings page. */
export declare function apply(ctx: ClientContext): void;
export type { PetActivity, PetActivityStatus } from './session-state.ts';
export type { CustomPetImage, PetMotion, PetState } from './store.ts';
export type { PetPresetId } from '../presets.ts';
//# sourceMappingURL=index.d.ts.map
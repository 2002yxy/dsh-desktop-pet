import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots';
import type { InjectFace } from '@deepseek-ai/dsh-client-ui-slots';
import { type createPetStore, type CustomPetImage } from './store.ts';
export type PetSettingsTabProps = Omit<PropsRuntime<'settings.plugins.tab'>, 'close'> & {
    close?: () => void;
} & PropsLocale<'pet'> & PropsStore<ReturnType<typeof createPetStore>> & InjectFace<PetSettingsInjected>;
/** Task-draft choreography supplied by the browser plugin apply world. */
export interface PetSettingsInjected {
    startCreator: (image: CustomPetImage) => Promise<{
        id: string;
        sessionId: string;
    }>;
}
/** Desktop-pet settings page contributed to Settings > Plugins. */
export declare function PetSettingsTab({ actions, close, startCreator, t, useStore }: PetSettingsTabProps): import("react").JSX.Element;
//# sourceMappingURL=PetSettingsTab.d.ts.map
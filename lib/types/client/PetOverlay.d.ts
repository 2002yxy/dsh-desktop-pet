import type { SessionSummary } from '@deepseek-ai/dsh-client-runtime/client';
import type { InjectFace, PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots';
import type { createPetStore } from './store.ts';
/** Registration-side actions that cross from the shell into the pet. */
export interface PetOverlayInjected {
    openSession: (id: SessionSummary['id']) => void;
}
export type PetOverlayProps = PropsRuntime<'shell.overlay'> & PropsLocale<'pet'> & PropsStore<ReturnType<typeof createPetStore>> & InjectFace<PetOverlayInjected>;
/** Frame-wide draggable desktop pet and its compact task tray. */
export declare function PetOverlay({ actions, openSession, t, useSessions, useStore }: PetOverlayProps): import("react").JSX.Element | null;
//# sourceMappingURL=PetOverlay.d.ts.map
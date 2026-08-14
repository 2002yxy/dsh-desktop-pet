/** Browser bridge for staging and observing custom-pet creation drafts. */
import type { CustomPet, CustomPetImage } from './store.ts';
/** Stage validated source bytes under an unguessable id before opening the task draft. */
export declare function stagePetSource(id: string, sessionId: string, image: CustomPetImage): Promise<void>;
/** Read one task-owned draft and narrow its install result for the persisted pet store. */
export declare function readPetDraft(id: string): Promise<{
    status: 'pending' | 'ready' | 'failed';
    pet?: CustomPet;
    error?: string;
}>;
//# sourceMappingURL=pet-workflow.d.ts.map
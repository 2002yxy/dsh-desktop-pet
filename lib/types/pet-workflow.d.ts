/** Host-owned custom-pet staging, image processing, and model-facing installation tool. */
import type { Context } from '@deepseek-ai/cordis';
export type PetWorkflowMotion = 'system' | 'full' | 'still';
export type PetWorkflowStatus = 'staged' | 'processing' | 'ready' | 'failed';
export interface PetWorkflowResult {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly dataUrl: string;
    readonly size: number;
    readonly motion: PetWorkflowMotion;
}
/** Register the packaged skill, staging route, and task-scoped inspection/install tools. */
export declare function registerPetWorkflow(ctx: Context, resolveTaskContext?: (sessionId: string) => Context | undefined): () => void;
//# sourceMappingURL=pet-workflow.d.ts.map
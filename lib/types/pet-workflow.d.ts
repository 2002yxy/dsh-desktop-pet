/** Host-owned custom-pet staging, image processing, and model-facing installation tool. */
import { Buffer } from 'node:buffer';
import type { Context } from '@deepseek-ai/cordis';
export type PetWorkflowMotion = 'system' | 'full' | 'still';
export type PetWorkflowStatus = 'staged' | 'processing' | 'rendered' | 'ready' | 'failed';
export type PetRenderMode = 'generated-3d' | 'local-2.5d';
export interface PetWorkflowResult {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly spritesheetDataUrl: string;
    readonly size: number;
    readonly motion: PetWorkflowMotion;
    readonly renderMode: PetRenderMode;
}
export interface PetAtlasGenerator {
    generate(source: Buffer, sourceName: string): Promise<{
        atlas: Buffer;
        renderMode: PetRenderMode;
    }>;
}
/** Compile one uploaded image into a deterministic nine-state 2.5D Hatch atlas without a remote image model. */
export declare function composeLocalPetAtlas(source: Buffer): Promise<Buffer>;
/** Deterministically turn a 3x3 semantic pose sheet into Hatch's exact 8x9 atlas. */
export declare function composeHatchAtlas(poseSheet: Buffer): Promise<Buffer>;
/** Reject blank active frames or painted unused cells before a pet can be installed. */
export declare function validateHatchAtlas(atlas: Buffer): Promise<void>;
/** Select remote 3D-style generation when configured, otherwise compile a local 2.5D atlas. */
export declare function createPetAtlasGenerator(ctx: Context): PetAtlasGenerator;
/** Register the packaged skill, staging route, and task-scoped inspection/install tools. */
export declare function registerPetWorkflow(ctx: Context, resolveTaskContext?: (sessionId: string) => Context | undefined, generator?: PetAtlasGenerator): () => void;
//# sourceMappingURL=pet-workflow.d.ts.map
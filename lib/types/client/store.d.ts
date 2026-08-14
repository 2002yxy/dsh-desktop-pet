import { type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client';
import { type PetPresetId } from '../presets.ts';
/** Stored custom image after validation at the file-input boundary. */
export interface CustomPetImage {
    name: string;
    dataUrl: string;
}
export type PetMotion = 'system' | 'full' | 'still';
/** One user-created character throughout its staged, installed, or failed lifecycle. */
export interface CustomPet {
    id: string;
    name: string;
    description: string;
    image: CustomPetImage;
    status: 'creating' | 'ready' | 'failed';
    size: number;
    motion: PetMotion;
    taskSessionId?: string;
    error?: string;
}
/** Root-scoped, browser-persisted desktop-pet preferences. */
export interface PetState {
    schemaVersion: 2;
    enabled: boolean;
    size: number;
    x: number;
    y: number;
    motion: PetMotion;
    presetId?: PetPresetId;
    customImage?: CustomPetImage;
    customPets: CustomPet[];
    activeCustomPetId?: string;
}
type PetActions = {
    setEnabled: (draft: PetState, enabled: boolean) => void;
    setSize: (draft: PetState, size: number) => void;
    setPosition: (draft: PetState, x: number, y: number) => void;
    setMotion: (draft: PetState, motion: PetMotion) => void;
    setPreset: (draft: PetState, presetId: PetPresetId) => void;
    setCustomImage: (draft: PetState, image: CustomPetImage) => void;
    addCustomPet: (draft: PetState, pet: CustomPet) => void;
    completeCustomPet: (draft: PetState, pet: CustomPet) => void;
    failCustomPet: (draft: PetState, id: string, error: string) => void;
    selectCustomPet: (draft: PetState, id: string) => void;
    resetPet: (draft: PetState) => void;
};
/** Declare the shared settings/overlay store. */
export declare function createPetStore(): EngineStoreHandle<PetState, PetActions>;
export {};
//# sourceMappingURL=store.d.ts.map
import { defineStore } from '@deepseek-ai/dsh-client-runtime/client';
import { DEFAULT_PET_PRESET_ID } from "../presets.js";
/** Older persisted preferences predate the custom-pet collection. */
export function customPetsOf(state) {
    return Array.isArray(state.customPets) ? state.customPets : [];
}
const DEFAULT_X = 0.92;
const DEFAULT_Y = 0.86;
/** Clamp a normalized viewport coordinate. */
const normalized = (value) => Math.min(1, Math.max(0, value));
/** Declare the shared settings/overlay store. */
export function createPetStore() {
    return defineStore({
        init: () => ({
            schemaVersion: 3,
            enabled: true,
            size: 80,
            x: DEFAULT_X,
            y: DEFAULT_Y,
            motion: 'system',
            presetId: DEFAULT_PET_PRESET_ID,
            customPets: [],
        }),
        persist: 'dsh.ui.pet.v1',
        actions: {
            setEnabled: (draft, enabled) => { draft.enabled = enabled; },
            setSize: (draft, size) => {
                draft.size = Math.min(120, Math.max(56, Math.round(size)));
                const active = customPetsOf(draft).find(pet => pet.id === draft.activeCustomPetId);
                if (active !== undefined)
                    active.size = draft.size;
            },
            setPosition: (draft, x, y) => {
                draft.x = normalized(x);
                draft.y = normalized(y);
            },
            setMotion: (draft, motion) => {
                draft.motion = motion;
                const active = customPetsOf(draft).find(pet => pet.id === draft.activeCustomPetId);
                if (active !== undefined)
                    active.motion = motion;
            },
            setPreset: (draft, presetId) => {
                draft.presetId = presetId;
                delete draft.activeCustomPetId;
                delete draft.customSprite;
            },
            addCustomPet: (draft, pet) => {
                draft.customPets = [...customPetsOf(draft).filter(item => item.id !== pet.id), pet];
            },
            completeCustomPet: (draft, pet) => {
                draft.customPets = [...customPetsOf(draft).filter(item => item.id !== pet.id), pet];
                draft.activeCustomPetId = pet.id;
                if (pet.sprite === undefined)
                    delete draft.customSprite;
                else
                    draft.customSprite = pet.sprite;
                draft.size = pet.size;
                draft.motion = pet.motion;
            },
            failCustomPet: (draft, id, error) => {
                const pet = customPetsOf(draft).find(item => item.id === id);
                if (pet === undefined)
                    return;
                pet.status = 'failed';
                pet.error = error;
            },
            selectCustomPet: (draft, id) => {
                const pet = customPetsOf(draft).find(item => item.id === id && item.status === 'ready');
                if (pet === undefined)
                    return;
                draft.activeCustomPetId = pet.id;
                if (pet.sprite === undefined)
                    delete draft.customSprite;
                else
                    draft.customSprite = pet.sprite;
                draft.size = pet.size;
                draft.motion = pet.motion;
            },
            resetPet: (draft) => {
                draft.presetId = DEFAULT_PET_PRESET_ID;
                delete draft.activeCustomPetId;
                delete draft.customSprite;
            },
        },
    });
}
//# sourceMappingURL=store.js.map
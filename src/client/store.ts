import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client'
import { DEFAULT_PET_PRESET_ID, type PetPresetId } from '../presets.ts'

/** Stored custom image after validation at the file-input boundary. */
export interface CustomPetImage {
  name: string
  dataUrl: string
}

export type PetMotion = 'system' | 'full' | 'still'

/** One user-created character throughout its staged, installed, or failed lifecycle. */
export interface CustomPet {
  id: string
  name: string
  description: string
  image: CustomPetImage
  status: 'creating' | 'ready' | 'failed'
  size: number
  motion: PetMotion
  taskSessionId?: string
  error?: string
}

/** Root-scoped, browser-persisted desktop-pet preferences. */
export interface PetState {
  schemaVersion: 2
  enabled: boolean
  size: number
  x: number
  y: number
  motion: PetMotion
  presetId?: PetPresetId
  customImage?: CustomPetImage
  customPets: CustomPet[]
  activeCustomPetId?: string
}

type PetActions = {
  setEnabled: (draft: PetState, enabled: boolean) => void
  setSize: (draft: PetState, size: number) => void
  setPosition: (draft: PetState, x: number, y: number) => void
  setMotion: (draft: PetState, motion: PetMotion) => void
  setPreset: (draft: PetState, presetId: PetPresetId) => void
  setCustomImage: (draft: PetState, image: CustomPetImage) => void
  addCustomPet: (draft: PetState, pet: CustomPet) => void
  completeCustomPet: (draft: PetState, pet: CustomPet) => void
  failCustomPet: (draft: PetState, id: string, error: string) => void
  selectCustomPet: (draft: PetState, id: string) => void
  resetPet: (draft: PetState) => void
}

const DEFAULT_X = 0.92
const DEFAULT_Y = 0.86

/** Clamp a normalized viewport coordinate. */
const normalized = (value: number): number => Math.min(1, Math.max(0, value))

/** Declare the shared settings/overlay store. */
export function createPetStore(): EngineStoreHandle<PetState, PetActions> {
  return defineStore({
    init: (): PetState => ({
      schemaVersion: 2,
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
      setEnabled: (draft, enabled: boolean) => { draft.enabled = enabled },
      setSize: (draft, size: number) => {
        draft.size = Math.min(120, Math.max(56, Math.round(size)))
        const active = draft.customPets.find(pet => pet.id === draft.activeCustomPetId)
        if (active !== undefined) active.size = draft.size
      },
      setPosition: (draft, x: number, y: number) => {
        draft.x = normalized(x)
        draft.y = normalized(y)
      },
      setMotion: (draft, motion: PetMotion) => {
        draft.motion = motion
        const active = draft.customPets.find(pet => pet.id === draft.activeCustomPetId)
        if (active !== undefined) active.motion = motion
      },
      setPreset: (draft, presetId: PetPresetId) => {
        draft.presetId = presetId
        delete draft.activeCustomPetId
        delete draft.customImage
      },
      setCustomImage: (draft, image: CustomPetImage) => {
        draft.customImage = image
        delete draft.activeCustomPetId
      },
      addCustomPet: (draft, pet: CustomPet) => {
        draft.customPets = [...draft.customPets.filter(item => item.id !== pet.id), pet]
      },
      completeCustomPet: (draft, pet: CustomPet) => {
        draft.customPets = [...draft.customPets.filter(item => item.id !== pet.id), pet]
        draft.activeCustomPetId = pet.id
        draft.customImage = pet.image
        draft.size = pet.size
        draft.motion = pet.motion
      },
      failCustomPet: (draft, id: string, error: string) => {
        const pet = draft.customPets.find(item => item.id === id)
        if (pet === undefined) return
        pet.status = 'failed'
        pet.error = error
      },
      selectCustomPet: (draft, id: string) => {
        const pet = draft.customPets.find(item => item.id === id && item.status === 'ready')
        if (pet === undefined) return
        draft.activeCustomPetId = pet.id
        draft.customImage = pet.image
        draft.size = pet.size
        draft.motion = pet.motion
      },
      resetPet: (draft) => {
        draft.presetId = DEFAULT_PET_PRESET_ID
        delete draft.activeCustomPetId
        delete draft.customImage
      },
    },
  })
}

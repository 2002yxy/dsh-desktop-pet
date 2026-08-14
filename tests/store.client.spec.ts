// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest'
import { createPetStore, type CustomPet } from '../src/client/store.ts'

const pet: CustomPet = {
  id: 'pet-1',
  name: '小绿',
  description: '完成制作的角色',
  sprite: { name: 'pet.webp', dataUrl: 'data:image/webp;base64,AAAA', format: 'hatch-v1' },
  status: 'ready',
  size: 92,
  motion: 'full',
}

beforeEach(() => { localStorage.clear() })

describe('desktop-pet store', () => {
  it('keeps creating pets in the list and selects the installed result', () => {
    const store = createPetStore().create()
    store.actions.addCustomPet({ ...pet, status: 'creating' })
    expect(store.store.getSnapshot().customPets).toMatchObject([{ id: 'pet-1', status: 'creating' }])

    store.actions.completeCustomPet(pet)
    expect(store.store.getSnapshot()).toMatchObject({
      activeCustomPetId: 'pet-1',
      customSprite: pet.sprite,
      size: 92,
      motion: 'full',
    })
  })

  it('stores size and motion per selected custom character', () => {
    const store = createPetStore().create()
    store.actions.completeCustomPet(pet)
    store.actions.setSize(104)
    store.actions.setMotion('still')
    expect(store.store.getSnapshot().customPets[0]).toMatchObject({ size: 104, motion: 'still' })
    store.actions.setPreset('deepseek-whale')
    expect(store.store.getSnapshot().activeCustomPetId).toBeUndefined()
  })

  it('upgrades persisted preferences that predate custom pets on first write', () => {
    localStorage.setItem('dsh.ui.pet.v1.legacy-pet-state', JSON.stringify({
      schemaVersion: 2,
      enabled: true,
      size: 80,
      x: 0.92,
      y: 0.86,
      motion: 'system',
      presetId: 'deepseek-whale',
    }))
    const store = createPetStore().create('legacy-pet-state')

    expect(() => { store.actions.addCustomPet({ ...pet, status: 'creating' }) }).not.toThrow()
    expect(store.getSnapshot().customPets).toMatchObject([{ id: 'pet-1', status: 'creating' }])
  })
})

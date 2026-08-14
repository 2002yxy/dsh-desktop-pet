// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest'
import { createPetStore, type CustomPet } from '../src/client/store.ts'

const pet: CustomPet = {
  id: 'pet-1',
  name: '小绿',
  description: '完成制作的角色',
  image: { name: 'pet.png', dataUrl: 'data:image/png;base64,AAAA' },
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
      customImage: pet.image,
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
})

import { describe, expect, it } from 'vitest'
import {
  MAX_PET_IMAGE_BYTES, PetImageError, validatePetImage,
} from '../src/client/image-file.ts'

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
const webp = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
])
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])
const gif = new TextEncoder().encode('GIF89a')
const avif = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66])
const bmp = new Uint8Array([0x42, 0x4d, 0, 0])

describe('desktop-pet image boundary', () => {
  it('accepts matching common web-image signatures', async () => {
    await expect(validatePetImage(new File([png], 'pet.png', { type: 'image/png' }))).resolves.toBeUndefined()
    await expect(validatePetImage(new File([webp], 'pet.webp', { type: 'image/webp' }))).resolves.toBeUndefined()
    await expect(validatePetImage(new File([jpeg], 'pet.jpg', { type: 'image/jpeg' }))).resolves.toBeUndefined()
    await expect(validatePetImage(new File([gif], 'pet.gif', { type: 'image/gif' }))).resolves.toBeUndefined()
    await expect(validatePetImage(new File([avif], 'pet.avif', { type: 'image/avif' }))).resolves.toBeUndefined()
    await expect(validatePetImage(new File([bmp], 'pet.bmp', { type: 'image/bmp' }))).resolves.toBeUndefined()
  })

  it('rejects SVG and mislabeled bytes', async () => {
    await expect(validatePetImage(new File(['<svg/>'], 'pet.svg', { type: 'image/svg+xml' })))
      .rejects.toMatchObject({ code: 'invalidType' } satisfies Partial<PetImageError>)
    await expect(validatePetImage(new File(['not a png'], 'pet.png', { type: 'image/png' })))
      .rejects.toMatchObject({ code: 'invalidFile' } satisfies Partial<PetImageError>)
    await expect(validatePetImage(new File(['not a jpeg'], 'pet.jpg', { type: 'image/jpeg' })))
      .rejects.toMatchObject({ code: 'invalidFile' } satisfies Partial<PetImageError>)
  })

  it('rejects payloads above the persistence limit', async () => {
    const file = new File([new Uint8Array(MAX_PET_IMAGE_BYTES + 1)], 'large.png', { type: 'image/png' })
    await expect(validatePetImage(file)).rejects.toMatchObject({ code: 'tooLarge' } satisfies Partial<PetImageError>)
  })
})

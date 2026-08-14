// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useSyncExternalStore } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PetSettingsTab } from '../src/client/PetSettingsTab.tsx'
import { zh } from '../src/client/locales.ts'
import { createPetStore } from '../src/client/store.ts'

afterEach(cleanup)

describe('PetSettingsTab', () => {
  it('opens the custom-pet maker and the per-pet settings dialogs', () => {
    const instance = createPetStore().create('settings-dialog-test')
    const useStore = <T,>(selector: (state: ReturnType<typeof instance.getSnapshot>) => T): T => (
      useSyncExternalStore(listener => instance.subscribe(listener), () => selector(instance.getSnapshot()))
    )
    render(<PetSettingsTab
      actions={instance.actions}
      close={vi.fn()}
      startCreator={vi.fn()}
      t={key => zh[key as keyof typeof zh]}
      useSessions={vi.fn() as never}
      useStore={useStore}
      useWorkspaces={vi.fn() as never}
    />)

    fireEvent.click(screen.getByRole('button', { name: zh.customPet }))
    expect(screen.getByRole('dialog', { name: zh.uploadTitle })).toBeTruthy()
    expect(screen.getAllByText(zh.chooseImage)).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: zh.close }))

    fireEvent.click(screen.getByRole('button', { name: zh.petSettings }))
    expect(screen.getByRole('dialog', { name: zh.petSettings })).toBeTruthy()
  })

  it('closes settings after the creation query is staged successfully', async () => {
    const instance = createPetStore().create('settings-create-test')
    const useStore = <T,>(selector: (state: ReturnType<typeof instance.getSnapshot>) => T): T => (
      useSyncExternalStore(listener => instance.subscribe(listener), () => selector(instance.getSnapshot()))
    )
    const close = vi.fn()
    const startCreator = vi.fn().mockResolvedValue({ id: 'pet-created', sessionId: 'session-created' })
    const view = render(<PetSettingsTab
      actions={instance.actions}
      close={close}
      startCreator={startCreator}
      t={key => zh[key as keyof typeof zh]}
      useSessions={vi.fn() as never}
      useStore={useStore}
      useWorkspaces={vi.fn() as never}
    />)

    fireEvent.click(screen.getByRole('button', { name: zh.customPet }))
    const input = view.container.querySelector<HTMLInputElement>('input[type="file"]')
    expect(input).not.toBeNull()
    const png = new File([
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]),
    ], 'pet.png', { type: 'image/png' })
    fireEvent.change(input!, { target: { files: [png] } })
    const createButton = screen.getByRole('button', { name: zh.makePet })
    await waitFor(() => { expect(createButton.hasAttribute('disabled')).toBe(false) })
    fireEvent.click(createButton)

    await waitFor(() => { expect(startCreator).toHaveBeenCalledOnce() })
    expect(close).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog', { name: zh.uploadTitle })).toBeNull()
    expect(instance.getSnapshot().customPets).toMatchObject([{
      id: 'pet-created',
      status: 'creating',
      taskSessionId: 'session-created',
    }])
  })
})

// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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
      startCreator={vi.fn()}
      t={key => zh[key as keyof typeof zh]}
      useSessions={vi.fn() as never}
      useStore={useStore}
      useWorkspaces={vi.fn() as never}
    />)

    fireEvent.click(screen.getByRole('button', { name: zh.customPet }))
    expect(screen.getByRole('dialog', { name: zh.uploadTitle })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: zh.close }))

    fireEvent.click(screen.getByRole('button', { name: zh.petSettings }))
    expect(screen.getByRole('dialog', { name: zh.petSettings })).toBeTruthy()
  })
})

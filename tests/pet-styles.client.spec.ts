import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('../src/client/PetOverlay.module.css', import.meta.url)), 'utf8')
const settingsCss = readFileSync(fileURLToPath(new URL('../src/client/PetSettingsTab.module.css', import.meta.url)), 'utf8')
const settingsSource = readFileSync(fileURLToPath(new URL('../src/client/PetSettingsTab.tsx', import.meta.url)), 'utf8')
const visualCss = readFileSync(fileURLToPath(new URL('../src/client/PetVisual.module.css', import.meta.url)), 'utf8')
const overlaySource = readFileSync(fileURLToPath(new URL('../src/client/PetOverlay.tsx', import.meta.url)), 'utf8')

function declarationBlock(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'u').exec(css)?.[1] ?? ''
}

describe('desktop-pet transparent artwork contract', () => {
  it('keeps the draggable pet free of a card, border, and focus ring', () => {
    const pet = declarationBlock('.pet')
    expect(pet).toMatch(/border:\s*0;/u)
    expect(pet).toMatch(/background:\s*transparent;/u)
    expect(pet).not.toMatch(/border-radius:/u)
    expect(declarationBlock('.pet:focus-visible')).toMatch(/outline:\s*none;/u)
  })

  it('plays a Hatch atlas and maps hover and drag to semantic pose rows', () => {
    expect(visualCss).toMatch(/background-size:\s*800% 900%/u)
    expect(overlaySource).toContain("hovering ? 'waving'")
    expect(overlaySource).toContain("? 'running-left'")
    expect(overlaySource).toContain("? 'running-right'")
    expect(css).toMatch(/data-drag-direction='left'[\s\S]*?rotate\(-9deg\)/u)
    expect(css).toMatch(/data-drag-direction='right'[\s\S]*?rotate\(9deg\)/u)
  })
})

describe('desktop-pet settings layout contract', () => {
  it('uses a vertical character list and keeps secondary controls in dialogs', () => {
    expect(settingsCss).toMatch(/\.presetList\s*\{[\s\S]*?flex-direction:\s*column;/u)
    expect(settingsSource).toContain("title={t('uploadTitle')}")
    expect(settingsSource).toContain("title={t('petSettings')}")
    expect(settingsSource).not.toContain("t('presetHint')")
    expect(settingsSource).not.toContain("t('settingsIntro')")
    expect(settingsSource).not.toContain("t('resetPosition')")
    expect(settingsSource.match(/t\('enabled'\)/gu)).toHaveLength(1)
  })
})

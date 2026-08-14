import { useRef, useState } from 'react'
import { Button, IconSettingsOutline16 } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots'
import type { InjectFace } from '@deepseek-ai/dsh-client-ui-slots'
import { PetImageError, readPetImage, type PetImageErrorCode } from './image-file.ts'
import { PetVisual } from './PetVisual.tsx'
import { customPetsOf, type createPetStore, type CustomPet, type CustomPetImage, type PetMotion } from './store.ts'
import { DEFAULT_PET_PRESET_ID, type PetPresetId } from '../presets.ts'
import type { PetLocaleKey } from './locales.ts'
import css from './PetSettingsTab.module.css'
import { PetModal } from './PetModal.tsx'

const PRESET_LABEL_BY_ID: Readonly<Record<PetPresetId, PetLocaleKey>> = {
  'deepseek-whale': 'defaultWhale',
  'yellow-heart': 'presetNailong',
  'whale-yellow-hug': 'presetNaihuang',
  'whale-thinking': 'presetJinglong',
  'whale-white-hug': 'presetNaijing',
}

const PRESETS = Object.entries(PRESET_LABEL_BY_ID) as [PetPresetId, PetLocaleKey][]

const PRESET_DESCRIPTION_BY_ID: Readonly<Record<PetPresetId, PetLocaleKey>> = {
  'deepseek-whale': 'defaultWhaleDescription',
  'yellow-heart': 'presetNailongDescription',
  'whale-yellow-hug': 'presetNaihuangDescription',
  'whale-thinking': 'presetJinglongDescription',
  'whale-white-hug': 'presetNaijingDescription',
}

export type PetSettingsTabProps =
  Omit<PropsRuntime<'settings.plugins.tab'>, 'close'>
  & { close?: () => void }
  & PropsLocale<'pet'>
  & PropsStore<ReturnType<typeof createPetStore>>
  & InjectFace<PetSettingsInjected>

/** Task-draft choreography supplied by the browser plugin apply world. */
export interface PetSettingsInjected {
  startCreator: (image: CustomPetImage) => Promise<{ id: string; sessionId: string }>
}

/** Desktop-pet settings page contributed to Settings > Plugins. */
export function PetSettingsTab({ actions, close, startCreator, t, useStore }: PetSettingsTabProps) {
  const state = useStore(value => value)
  const activePresetId = state.presetId ?? DEFAULT_PET_PRESET_ID
  const inputRef = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState<{ key: PetImageErrorCode | 'creationFailed'; error: boolean }>()
  const [uploadOpen, setUploadOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [draftImage, setDraftImage] = useState<CustomPetImage>()
  const [creating, setCreating] = useState(false)

  const upload = async (file: File | undefined): Promise<void> => {
    if (file === undefined) return
    try {
      setDraftImage(await readPetImage(file))
      setNotice(undefined)
    } catch (error) {
      const key = error instanceof PetImageError ? error.code : 'readFailed'
      setNotice({ key, error: true })
    } finally {
      if (inputRef.current !== null) inputRef.current.value = ''
    }
  }

  const create = async (): Promise<void> => {
    if (draftImage === undefined || creating) return
    setCreating(true)
    setNotice(undefined)
    try {
      const result = await startCreator(draftImage)
      const pet: CustomPet = {
        id: result.id,
        name: draftImage.name.replace(/\.[^.]+$/u, '') || t('customPet'),
        description: t('creatingDescription'),
        sourceImage: draftImage,
        status: 'creating',
        size: state.size,
        motion: state.motion,
        taskSessionId: result.sessionId,
      }
      actions.addCustomPet(pet)
      setUploadOpen(false)
      setDraftImage(undefined)
      close?.()
    } catch {
      setNotice({ key: 'creationFailed', error: true })
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className={css.section}>
      <div className={css.heading}>
        <div className={css.headingTitle}>
          <h3>{t('settingsTitle')}</h3>
          <label className={css.compactSwitch}>
            <input
              type="checkbox"
              aria-label={t('enabled')}
              checked={state.enabled}
              onChange={(event) => { actions.setEnabled(event.currentTarget.checked) }}
            />
            <span className={css.switch} aria-hidden="true" />
          </label>
        </div>
        <div className={css.headingActions}>
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('customPet')}
            title={t('customPet')}
            onClick={() => { setUploadOpen(true); setNotice(undefined) }}
          >
            {t('customize')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={css.iconButton}
            icon={<IconSettingsOutline16 size={14} />}
            aria-label={t('petSettings')}
            title={t('petSettings')}
            onClick={() => { setSettingsOpen(true) }}
          />
        </div>
      </div>

      <section className={css.presetCard}>
        <div className={css.presetList}>
          {PRESETS.map(([presetId, label]) => {
            const selected = state.customSprite === undefined && presetId === activePresetId
            return (
              <div key={presetId} className={css.presetRow} data-selected={selected ? 'true' : undefined}>
                <span className={css.presetArtwork}>
                  <PetVisual presetId={presetId} motion={state.motion} />
                </span>
                <span className={css.presetCopy}>
                  <strong>{t(label)}</strong>
                  <span>{t(PRESET_DESCRIPTION_BY_ID[presetId])}</span>
                </span>
                <Button
                  variant={selected ? 'primary' : 'ghost'}
                  size="sm"
                  disabled={selected}
                  aria-pressed={selected}
                  onClick={() => { actions.setPreset(presetId); setNotice(undefined) }}
                >
                  {t(selected ? 'selected' : 'select')}
                </Button>
              </div>
            )
          })}
          {customPetsOf(state).map((pet) => {
            const selected = pet.status === 'ready' && state.activeCustomPetId === pet.id
            return (
              <div key={pet.id} className={css.presetRow} data-selected={selected ? 'true' : undefined}>
                <span className={css.presetArtwork}>
                  <PetVisual customSprite={pet.sprite} previewImage={pet.status === 'ready' ? undefined : pet.sourceImage} motion={state.motion} />
                </span>
                <span className={css.presetCopy}>
                  <strong>{pet.name}</strong>
                  <span>{pet.status === 'creating' ? t('creatingDescription') : pet.status === 'failed' ? pet.error ?? t('creationFailed') : pet.description}</span>
                </span>
                {pet.status === 'creating' ? <span className={css.status}>{t('creating')}</span> : pet.status === 'failed' ? <span className={css.status} data-error="true">{t('failed')}</span> : (
                  <Button
                    variant={selected ? 'primary' : 'ghost'}
                    size="sm"
                    disabled={selected}
                    aria-pressed={selected}
                    onClick={() => { actions.selectCustomPet(pet.id); setNotice(undefined) }}
                  >
                    {t(selected ? 'selected' : 'select')}
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <input
        ref={inputRef}
        id="dsh-pet-upload"
        className={css.fileInput}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp,image/avif,image/bmp"
        onChange={(event) => { void upload(event.currentTarget.files?.[0]) }}
      />

      <PetModal
        open={uploadOpen}
        onClose={() => { setUploadOpen(false) }}
        title={t('uploadTitle')}
        closeLabel={t('close')}
        className={css.modal ?? ''}
        footer={(
          <>
            <Button variant="outline" disabled={creating} onClick={() => { inputRef.current?.click() }}>
              {t(draftImage === undefined ? 'chooseImage' : 'replace')}
            </Button>
            <Button variant="primary" disabled={draftImage === undefined || creating} onClick={() => { void create() }}>
              {t(creating ? 'creating' : 'makePet')}
            </Button>
          </>
        )}
      >
        <button type="button" className={css.uploadZone} onClick={() => { inputRef.current?.click() }}>
          <span className={css.uploadPreview}>
            <PetVisual previewImage={draftImage} presetId={activePresetId} />
          </span>
          <strong>{t('chooseImage')}</strong>
          <span>{t('uploadFormats')}</span>
        </button>
        <p className={css.notice} data-error={notice?.error ? 'true' : undefined} aria-live="polite">
          {notice === undefined ? '' : t(notice.key)}
        </p>
      </PetModal>

      <PetModal
        open={settingsOpen}
        onClose={() => { setSettingsOpen(false) }}
        title={t('petSettings')}
        closeLabel={t('close')}
        className={css.modal ?? ''}
        footer={<Button variant="primary" onClick={() => { setSettingsOpen(false) }}>{t('done')}</Button>}
      >
        <div className={css.settingsBody}>
          <label className={css.field}>
            <span className={css.fieldHeading}>
              <strong>{t('size')}</strong>
              <span>{t('sizeValue', { size: state.size })}</span>
            </span>
            <input
              type="range"
              min="56"
              max="120"
              step="4"
              value={state.size}
              onChange={(event) => { actions.setSize(Number(event.currentTarget.value)) }}
            />
          </label>
          <label className={css.field}>
            <span className={css.fieldHeading}><strong>{t('motion')}</strong></span>
            <select
              value={state.motion}
              onChange={(event) => { actions.setMotion(event.currentTarget.value as PetMotion) }}
            >
              <option value="system">{t('motionSystem')}</option>
              <option value="full">{t('motionFull')}</option>
              <option value="still">{t('motionStill')}</option>
            </select>
          </label>
        </div>
      </PetModal>
    </div>
  )
}

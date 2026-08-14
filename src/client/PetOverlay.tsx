import {
  useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent,
} from 'react'
import type { SessionSummary } from '@deepseek-ai/dsh-client-runtime/client'
import type {
  InjectFace, PropsLocale, PropsRuntime, PropsStore,
} from '@deepseek-ai/dsh-client-ui-slots'
import { IconCheckOutline14 } from '@deepseek-ai/dsh-client-ui-primitives'
import { PetVisual } from './PetVisual.tsx'
import { detectNativePet, syncNativePet } from './native-bridge.ts'
import { readPetDraft } from './pet-workflow.ts'
import { DEFAULT_PET_PRESET_ID } from '../presets.ts'
import { animationStateForActivity, type PetAnimationState } from '../animation.ts'
import { petActivityOf, statusLocaleKey, type PetActivityStatus } from './session-state.ts'
import { customPetsOf, type createPetStore } from './store.ts'
import css from './PetOverlay.module.css'

/** Registration-side actions that cross from the shell into the pet. */
export interface PetOverlayInjected {
  openSession: (id: SessionSummary['id']) => void
}

export type PetOverlayProps =
  PropsRuntime<'shell.overlay'>
  & PropsLocale<'pet'>
  & PropsStore<ReturnType<typeof createPetStore>>
  & InjectFace<PetOverlayInjected>

interface DragState { x: number; y: number }

function rowStatus(session: SessionSummary): PetActivityStatus {
  if (session.pendingInteraction !== undefined) return 'attention'
  if (session.completed === true) return 'completed'
  return session.running ? 'running' : 'idle'
}

/** Frame-wide draggable desktop pet and its compact task tray. */
export function PetOverlay({ actions, openSession, t, useSessions, useStore }: PetOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const movedRef = useRef(false)
  const dragRef = useRef<DragState>()
  const stopDragListenersRef = useRef<() => void>(() => undefined)
  const sessions = useSessions(state => state)
  const activity = useMemo(() => petActivityOf(sessions), [sessions])
  const settings = useStore(state => state)
  const [drag, setDrag] = useState<DragState>()
  const [dragDirection, setDragDirection] = useState<'left' | 'right'>()
  const [hovering, setHovering] = useState(false)
  const [trayOpen, setTrayOpen] = useState(false)
  const [nativeMode, setNativeMode] = useState<'checking' | 'native' | 'web'>('checking')
  const position = drag ?? { x: settings.x, y: settings.y }

  useEffect(() => {
    const pending = customPetsOf(settings).filter(pet => pet.status === 'creating')
    if (pending.length === 0) return
    let live = true
    const poll = async (): Promise<void> => {
      for (const draft of pending) {
        const result = await readPetDraft(draft.id)
        if (!live) return
        if (result.status === 'ready' && result.pet !== undefined) actions.completeCustomPet(result.pet)
        else if (result.status === 'failed') actions.failCustomPet(draft.id, result.error ?? t('creationFailed'))
      }
    }
    void poll()
    const timer = window.setInterval(() => { void poll() }, 1500)
    return () => {
      live = false
      window.clearInterval(timer)
    }
  }, [actions, settings.customPets, t])

  useEffect(() => {
    let live = true
    void detectNativePet().then((capability) => {
      if (live) setNativeMode(capability.available ? 'native' : 'web')
    })
    return () => { live = false }
  }, [])

  useEffect(() => {
    if (nativeMode !== 'native') return
    void syncNativePet({
      type: 'asset',
      presetId: settings.presetId ?? DEFAULT_PET_PRESET_ID,
      ...(settings.customSprite === undefined ? {} : { customSpritesheetDataUrl: settings.customSprite.dataUrl }),
    })
  }, [nativeMode, settings.customSprite, settings.presetId])

  useEffect(() => {
    if (nativeMode !== 'native') return
    void syncNativePet({
      type: 'state',
      enabled: settings.enabled,
      size: settings.size,
      motion: settings.motion,
      activity: activity.status,
      activityCount: activity.sessions.length,
    })
  }, [activity.sessions.length, activity.status, nativeMode, settings.enabled, settings.motion, settings.size])

  useEffect(() => {
    if (!trayOpen) return
    const close = (event: PointerEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) setTrayOpen(false)
    }
    const keydown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setTrayOpen(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', keydown)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', keydown)
    }
  }, [trayOpen])

  useEffect(() => () => { stopDragListenersRef.current() }, [])

  if (!settings.enabled || nativeMode !== 'web') return null

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    const bounds = rootRef.current?.getBoundingClientRect()
    if (bounds === undefined || bounds.width === 0 || bounds.height === 0) return
    const origin = {
      pointerId: event.pointerId,
      pointerX: event.clientX,
      pointerY: event.clientY,
      x: settings.x,
      y: settings.y,
      width: bounds.width,
      height: bounds.height,
    }
    movedRef.current = false
    dragRef.current = undefined
    setDragDirection(undefined)
    stopDragListenersRef.current()

    const move = (pointerEvent: PointerEvent): void => {
      if (pointerEvent.pointerId !== origin.pointerId) return
      const dx = pointerEvent.clientX - origin.pointerX
      const dy = pointerEvent.clientY - origin.pointerY
      if (Math.hypot(dx, dy) > 4) movedRef.current = true
      if (Math.abs(dx) > 3) setDragDirection(dx < 0 ? 'left' : 'right')
      const halfX = settings.size / (2 * origin.width)
      const halfY = settings.size / (2 * origin.height)
      const next = {
        x: Math.min(1 - halfX, Math.max(halfX, origin.x + dx / origin.width)),
        y: Math.min(1 - halfY, Math.max(halfY, origin.y + dy / origin.height)),
      }
      dragRef.current = next
      setDrag(next)
    }
    const finish = (pointerEvent: PointerEvent): void => {
      if (pointerEvent.pointerId !== origin.pointerId) return
      const finalPosition = dragRef.current
      if (finalPosition !== undefined) actions.setPosition(finalPosition.x, finalPosition.y)
      dragRef.current = undefined
      setDrag(undefined)
      setDragDirection(undefined)
      stopDragListenersRef.current()
    }
    stopDragListenersRef.current = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', finish)
      stopDragListenersRef.current = () => undefined
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
  }
  const onPetClick = (): void => {
    if (movedRef.current) return
    if (activity.target !== undefined) openSession(activity.target.id)
    else setTrayOpen(value => !value)
  }

  const statusLabel = t(statusLocaleKey(activity.status))
  const visualState: PetAnimationState = dragDirection === 'left'
    ? 'running-left'
    : dragDirection === 'right' ? 'running-right' : hovering ? 'waving' : animationStateForActivity(activity.status)
  return (
    <div ref={rootRef} className={css.root} data-pet-root>
      <div
        className={css.anchor}
        data-horizontal={position.x > 0.5 ? 'right' : 'left'}
        data-vertical={position.y > 0.5 ? 'top' : 'bottom'}
        style={{ left: `${position.x * 100}%`, top: `${position.y * 100}%`, '--dsh-pet-size': `${settings.size}px` } as CSSProperties}
      >
        {trayOpen ? (
          <section className={css.tray} aria-label={t('trayTitle')}>
            <div className={css.trayHeader}>
              <strong>{t('trayTitle')}</strong>
              <span>{activity.sessions.length}</span>
            </div>
            {activity.sessions.length === 0 ? <p className={css.empty}>{t('trayEmpty')}</p> : (
              <ul className={css.sessions}>
                {activity.sessions.map((session) => {
                  const status = rowStatus(session)
                  return (
                    <li key={session.id}>
                      <button type="button" onClick={() => { openSession(session.id); setTrayOpen(false) }}>
                        <span className={css.sessionDot} data-status={status} />
                        <span className={css.sessionText}>
                          <strong>{session.displayTitle}</strong>
                          <span>{t(statusLocaleKey(status))}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        ) : null}
        <div
          className={css.petCluster}
          data-status={activity.status}
          data-motion={settings.motion}
          data-drag-direction={dragDirection ?? 'none'}
        >
          {activity.sessions.length > 0 ? (
            <button
              type="button"
              className={css.activity}
              aria-label={`${t('activityLabel')}: ${statusLabel}`}
              title={statusLabel}
              onClick={() => { setTrayOpen(value => !value) }}
            >
              {activity.status === 'completed'
                ? <IconCheckOutline14 size={12} />
                : activity.sessions.length}
            </button>
          ) : null}
          <button
            type="button"
            className={css.pet}
            aria-label={`${t('petLabel')}: ${statusLabel}`}
            title={statusLabel}
            onPointerDown={onPointerDown}
            onClick={onPetClick}
            onMouseEnter={() => { setHovering(true) }}
            onMouseLeave={() => { setHovering(false) }}
          >
            <span className={css.artwork}>
              <PetVisual
                customSprite={settings.customSprite}
                presetId={settings.presetId ?? DEFAULT_PET_PRESET_ID}
                state={visualState}
                motion={settings.motion}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

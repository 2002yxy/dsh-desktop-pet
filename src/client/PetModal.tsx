import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { IconCloseOutline16 } from '@deepseek-ai/dsh-client-ui-primitives'
import css from './PetModal.module.css'

/** Community-plugin-owned modal that stays above the Harness Settings surface. */
export function PetModal({
  open,
  onClose,
  title,
  closeLabel,
  children,
  footer,
  className = '',
}: {
  open: boolean
  onClose: () => void
  title: string
  closeLabel: string
  children?: ReactNode
  footer?: ReactNode
  className?: string
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    if (dialog === null) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (typeof dialog.close === 'function' && dialog.open) dialog.close()
    }
  }, [open, onClose])

  if (!open) return null

  const closeFromBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className={`${css.dialog} ${className}`}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={closeFromBackdrop}
    >
      <div className={css.content}>
        <div className={css.header}>
          <h2>{title}</h2>
          <button type="button" aria-label={closeLabel} onClick={onClose}>
            <IconCloseOutline16 size={14} />
          </button>
        </div>
        {children === undefined ? null : <div className={css.body}>{children}</div>}
      </div>
      {footer === undefined ? null : <div className={css.footer}>{footer}</div>}
    </dialog>
  )
}

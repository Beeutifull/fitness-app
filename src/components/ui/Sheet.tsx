import { type ReactNode, useEffect } from 'react'
import { cn } from '@/lib/utils'

export interface SheetProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

export function Sheet({ open, onClose, title, children, className }: SheetProps) {
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={cn(
          'w-full max-w-2xl rounded-t-2xl bg-[var(--color-surface)] border-t border-[var(--color-border)] pb-6 safe-bottom animate-in',
          className,
        )}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-[var(--color-border)]" />
        {title ? (
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-full text-[var(--color-text-dim)] active:bg-[var(--color-surface-2)]"
              aria-label="Zatvori"
            >
              ×
            </button>
          </div>
        ) : null}
        <div className="px-4 pt-2">{children}</div>
      </div>
    </div>
  )
}

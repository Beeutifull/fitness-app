import { cn, clamp } from '@/lib/utils'

export interface ProgressBarProps {
  value: number
  max?: number
  label?: string
  rightLabel?: string
  tone?: 'brand' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
}

const toneClasses: Record<Required<ProgressBarProps>['tone'], string> = {
  brand: 'bg-[var(--color-brand)]',
  success: 'bg-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]',
  danger: 'bg-[var(--color-danger)]',
  info: 'bg-[var(--color-info)]',
}

export function ProgressBar({
  value,
  max = 100,
  label,
  rightLabel,
  tone = 'brand',
  className,
}: ProgressBarProps) {
  const pct = clamp((value / max) * 100, 0, 100)
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {(label || rightLabel) && (
        <div className="flex justify-between text-xs text-[var(--color-text-dim)]">
          {label ? <span>{label}</span> : <span />}
          {rightLabel ? <span className="tabular-nums">{rightLabel}</span> : null}
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-2)]"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div
          className={cn('h-full rounded-full transition-[width]', toneClasses[tone])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

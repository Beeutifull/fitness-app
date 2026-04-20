import { cn } from '@/lib/utils'

export interface Segment<T extends string> {
  value: T
  label: string
}

export interface SegmentedControlProps<T extends string> {
  value: T
  onChange: (value: T) => void
  segments: readonly Segment<T>[]
  label?: string
  className?: string
  size?: 'sm' | 'md'
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  segments,
  label,
  className,
  size = 'md',
}: SegmentedControlProps<T>) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <span className="text-sm font-medium text-[var(--color-text-dim)]">{label}</span>
      ) : null}
      <div
        className={cn(
          'inline-flex rounded-xl bg-[var(--color-surface-2)] p-1',
          size === 'sm' ? 'text-xs' : 'text-sm',
        )}
        role="tablist"
      >
        {segments.map((s) => {
          const active = s.value === value
          return (
            <button
              key={s.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(s.value)}
              className={cn(
                'flex-1 whitespace-nowrap rounded-lg font-medium transition-colors',
                size === 'sm' ? 'px-3 h-7' : 'px-4 h-9',
                active
                  ? 'bg-[var(--color-brand)] text-white'
                  : 'text-[var(--color-text-dim)] active:bg-[var(--color-border)]',
              )}
            >
              {s.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

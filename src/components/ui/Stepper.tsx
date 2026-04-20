import { cn } from '@/lib/utils'

export interface StepperProps {
  steps: number
  current: number
  className?: string
}

export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <div className={cn('flex items-center gap-1', className)} aria-label="Koraci">
      {Array.from({ length: steps }).map((_, i) => {
        const completed = i < current
        const active = i === current
        return (
          <div
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors',
              completed
                ? 'bg-[var(--color-brand)]'
                : active
                ? 'bg-[var(--color-brand)]/60'
                : 'bg-[var(--color-surface-2)]',
            )}
          />
        )
      })}
    </div>
  )
}

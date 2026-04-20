import { type HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean
  interactive?: boolean
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { padded = true, interactive, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]',
        padded && 'p-4',
        interactive && 'active:bg-[var(--color-surface-2)] cursor-pointer transition-colors',
        className,
      )}
      {...props}
    />
  )
})

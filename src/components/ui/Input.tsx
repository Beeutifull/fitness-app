import { type InputHTMLAttributes, forwardRef, useId } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  rightAdornment?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, rightAdornment, className, id, ...props },
  ref,
) {
  const reactId = useId()
  const inputId = id ?? reactId
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--color-text-dim)]"
        >
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-12 w-full rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] px-4 text-[var(--color-text)] outline-none focus:border-[var(--color-brand)] transition-colors placeholder:text-[var(--color-text-faint)]',
            rightAdornment && 'pr-12',
            error && 'border-[var(--color-danger)]',
            className,
          )}
          {...props}
        />
        {rightAdornment ? (
          <span className="absolute right-3 text-sm text-[var(--color-text-dim)] pointer-events-none">
            {rightAdornment}
          </span>
        ) : null}
      </div>
      {error ? (
        <span className="text-xs text-[var(--color-danger)]">{error}</span>
      ) : hint ? (
        <span className="text-xs text-[var(--color-text-faint)]">{hint}</span>
      ) : null}
    </div>
  )
})

import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
type Size = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
  loading?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-[var(--color-brand)] text-white active:bg-[var(--color-brand-dim)] disabled:bg-[var(--color-surface-2)] disabled:text-[var(--color-text-faint)]',
  secondary:
    'bg-[var(--color-surface-2)] text-[var(--color-text)] active:bg-[var(--color-border)] disabled:text-[var(--color-text-faint)]',
  ghost:
    'bg-transparent text-[var(--color-text)] active:bg-[var(--color-surface-2)] disabled:text-[var(--color-text-faint)]',
  danger:
    'bg-[var(--color-danger)] text-white active:opacity-80 disabled:bg-[var(--color-surface-2)]',
  success:
    'bg-[var(--color-success)] text-black active:opacity-80 disabled:bg-[var(--color-surface-2)] disabled:text-[var(--color-text-faint)]',
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-base',
  lg: 'h-14 px-5 text-lg',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth,
    loading,
    disabled,
    className,
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled ?? loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors select-none tracking-tight',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden
          className="inline-block size-4 rounded-full border-2 border-current border-r-transparent animate-spin"
        />
      ) : null}
      {children}
    </button>
  )
})

import { forwardRef, useId } from 'react'
import { cn } from '@/lib/utils'

export interface NumberInputProps {
  value: number | ''
  onChange: (value: number | '') => void
  label?: string
  hint?: string
  error?: string
  min?: number
  max?: number
  step?: number
  unit?: string
  decimals?: number
  placeholder?: string
  disabled?: boolean
  className?: string
  id?: string
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  function NumberInput(
    {
      value,
      onChange,
      label,
      hint,
      error,
      min,
      max,
      step = 1,
      unit,
      decimals = 0,
      placeholder,
      disabled,
      className,
      id,
    },
    ref,
  ) {
    const reactId = useId()
    const inputId = id ?? reactId

    const clampAndRound = (n: number) => {
      let v = n
      if (min !== undefined && v < min) v = min
      if (max !== undefined && v > max) v = max
      return decimals > 0
        ? Number(v.toFixed(decimals))
        : Math.round(v)
    }

    const increment = () => {
      const current = typeof value === 'number' ? value : (min ?? 0)
      onChange(clampAndRound(current + step))
    }
    const decrement = () => {
      const current = typeof value === 'number' ? value : (min ?? 0)
      onChange(clampAndRound(current - step))
    }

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
        <div
          className={cn(
            'flex h-14 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] overflow-hidden focus-within:border-[var(--color-brand)] transition-colors',
            error && 'border-[var(--color-danger)]',
          )}
        >
          <button
            type="button"
            onClick={decrement}
            disabled={
              disabled ||
              (min !== undefined && typeof value === 'number' && value <= min)
            }
            className="w-14 text-2xl text-[var(--color-text-dim)] active:bg-[var(--color-border)] disabled:opacity-30"
            aria-label="Smanji"
          >
            −
          </button>
          <div className="flex flex-1 items-center">
            <input
              ref={ref}
              id={inputId}
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step={step}
              disabled={disabled}
              placeholder={placeholder}
              value={value}
              onChange={(e) => {
                const raw = e.target.value
                if (raw === '') {
                  onChange('')
                  return
                }
                const n = Number(raw)
                if (Number.isFinite(n)) onChange(n)
              }}
              onBlur={(e) => {
                const raw = e.target.value
                if (raw === '') return
                const n = Number(raw)
                if (Number.isFinite(n)) onChange(clampAndRound(n))
              }}
              className={cn(
                'w-full h-full bg-transparent text-center text-xl font-semibold tabular-nums text-[var(--color-text)] outline-none',
                className,
              )}
            />
            {unit ? (
              <span className="pr-3 text-sm text-[var(--color-text-dim)]">{unit}</span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={increment}
            disabled={
              disabled ||
              (max !== undefined && typeof value === 'number' && value >= max)
            }
            className="w-14 text-2xl text-[var(--color-text-dim)] active:bg-[var(--color-border)] disabled:opacity-30"
            aria-label="Povećaj"
          >
            +
          </button>
        </div>
        {error ? (
          <span className="text-xs text-[var(--color-danger)]">{error}</span>
        ) : hint ? (
          <span className="text-xs text-[var(--color-text-faint)]">{hint}</span>
        ) : null}
      </div>
    )
  },
)

import { type ReactNode } from 'react'
import { cn, clamp } from '@/lib/utils'

export interface RingProgressProps {
  value: number
  max?: number
  size?: number
  strokeWidth?: number
  tone?: 'brand' | 'success' | 'warning' | 'danger' | 'info'
  children?: ReactNode
  className?: string
}

const toneColorVar: Record<Required<RingProgressProps>['tone'], string> = {
  brand: 'var(--color-brand)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-danger)',
  info: 'var(--color-info)',
}

export function RingProgress({
  value,
  max = 100,
  size = 120,
  strokeWidth = 10,
  tone = 'brand',
  children,
  className,
}: RingProgressProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const pct = clamp((value / max) * 100, 0, 100)
  const offset = circumference - (pct / 100) * circumference

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-surface-2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={toneColorVar[tone]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 400ms ease' }}
        />
      </svg>
      {children ? (
        <div className="absolute inset-0 flex items-center justify-center text-center">
          {children}
        </div>
      ) : null}
    </div>
  )
}

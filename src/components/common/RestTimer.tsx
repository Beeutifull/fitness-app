import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'

export interface RestTimerProps {
  seconds: number
  onComplete: () => void
  onSkip: () => void
  exerciseName?: string
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

export function RestTimer({ seconds, onComplete, onSkip, exerciseName }: RestTimerProps) {
  const [remaining, setRemaining] = useState(seconds)
  const firedRef = useRef(false)

  useEffect(() => {
    firedRef.current = false
    setRemaining(seconds)
  }, [seconds])

  useEffect(() => {
    if (remaining <= 0) return
    const id = window.setTimeout(() => setRemaining((r) => r - 1), 1000)
    return () => window.clearTimeout(id)
  }, [remaining])

  useEffect(() => {
    if (remaining === 0 && !firedRef.current) {
      firedRef.current = true
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([150, 80, 150])
        } catch {
          // iOS Safari ignores
        }
      }
      onComplete()
    }
  }, [remaining, onComplete])

  const done = remaining === 0
  const pct = Math.max(0, Math.min(1, remaining / Math.max(seconds, 1)))

  return (
    <div
      className={cn(
        'sticky top-0 z-30 flex items-center gap-3 px-4 py-3 shadow-lg safe-top',
        done ? 'bg-[var(--color-success)] text-black' : 'bg-[var(--color-brand)] text-white',
      )}
    >
      <div
        className="absolute inset-0 origin-left transition-transform duration-1000 bg-black/20 pointer-events-none"
        style={{ transform: `scaleX(${1 - pct})` }}
      />
      <div className="relative flex flex-1 items-center gap-3">
        <span className="text-2xl">{done ? '✅' : '⏱'}</span>
        <div className="flex flex-col">
          <span className="text-xs opacity-80">
            {done ? 'Pauza gotova' : 'Pauza'}
            {exerciseName ? ` • ${exerciseName}` : ''}
          </span>
          <span className="text-2xl font-bold tabular-nums">{formatTime(remaining)}</span>
        </div>
      </div>
      <div className="relative">
        <Button
          size="sm"
          variant={done ? 'success' : 'ghost'}
          className={cn(done ? '' : 'text-white')}
          onClick={onSkip}
        >
          {done ? 'Dalje' : 'Preskoči'}
        </Button>
      </div>
    </div>
  )
}

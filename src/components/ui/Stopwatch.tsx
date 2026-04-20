import { useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { cn } from '@/lib/utils'

export interface StopwatchProps {
  onApply: (seconds: number) => void
  disabled?: boolean
  className?: string
}

function formatTime(seconds: number): string {
  const mm = Math.floor(seconds / 60)
  const ss = seconds % 60
  return `${mm}:${String(ss).padStart(2, '0')}`
}

export function Stopwatch({ onApply, disabled, className }: StopwatchProps) {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const startRef = useRef(0)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setElapsed(Math.max(0, Math.floor((Date.now() - startRef.current) / 1000)))
    }, 200)
    return () => window.clearInterval(id)
  }, [running])

  const start = () => {
    startRef.current = Date.now() - elapsed * 1000
    setRunning(true)
  }
  const stop = () => setRunning(false)
  const reset = () => {
    setElapsed(0)
    setRunning(false)
  }
  const apply = () => {
    onApply(elapsed)
    reset()
  }

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] p-3',
        className,
      )}
    >
      <div
        className={cn(
          'flex-1 text-center text-3xl font-bold tabular-nums tracking-tight',
          running && 'text-[var(--color-brand)]',
        )}
      >
        {formatTime(elapsed)}
      </div>
      <div className="flex items-center gap-2">
        {!running ? (
          <Button size="sm" onClick={start} disabled={disabled}>
            {elapsed > 0 ? 'Nastavi' : 'Start'}
          </Button>
        ) : (
          <Button size="sm" variant="danger" onClick={stop}>
            Stop
          </Button>
        )}
        {elapsed > 0 && !running && (
          <>
            <Button size="sm" variant="ghost" onClick={reset}>
              Reset
            </Button>
            <Button size="sm" variant="success" onClick={apply}>
              Upiši
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  NumberInput,
  ProgressBar,
  Sheet,
} from '@/components/ui'
import { RestTimer } from '@/components/common/RestTimer'
import { db } from '@/db/database'
import { useTodayWorkout, useWorkoutSets } from '@/db/hooks'
import { SPLIT_LABELS } from '@/lib/plan/templates'
import { cn } from '@/lib/utils'
import type { ExerciseSet } from '@/db/types'

type NumOrEmpty = number | ''

export default function WorkoutLog() {
  const navigate = useNavigate()
  const workout = useTodayWorkout()
  const sets = useWorkoutSets(workout?.id)
  const [selectedSetId, setSelectedSetId] = useState<number | null>(null)
  const [restActive, setRestActive] = useState<{
    seconds: number
    exerciseName?: string
    key: number
  } | null>(null)
  const [finishing, setFinishing] = useState(false)

  const groups = useMemo(() => {
    if (!sets) return []
    const map = new Map<string, ExerciseSet[]>()
    for (const s of sets) {
      const key = `${s.order}-${s.exerciseId}`
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(s)
    }
    return Array.from(map.values()).sort((a, b) => a[0].order - b[0].order)
  }, [sets])

  const completedCount = sets?.filter((s) => s.completed).length ?? 0
  const totalCount = sets?.length ?? 0
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const handleSetSave = async (
    setId: number,
    data: {
      weightKg: number
      reps: number
      rpe?: number
      completed: boolean
      restSec?: number
      exerciseName?: string
    },
  ) => {
    const patch: Partial<ExerciseSet> = {
      weightKg: data.weightKg,
      reps: data.reps,
      rpe: data.rpe,
      completed: data.completed,
      completedAt: data.completed ? new Date().toISOString() : undefined,
    }
    await db.exerciseSets.update(setId, patch)
    setSelectedSetId(null)
    if (data.completed && data.restSec && data.restSec > 0) {
      setRestActive({
        seconds: data.restSec,
        exerciseName: data.exerciseName,
        key: Date.now(),
      })
    }
  }

  const handleFinish = async () => {
    if (!workout?.id) return
    setFinishing(true)
    try {
      await db.workouts.update(workout.id, {
        completedAt: new Date().toISOString(),
        startedAt: workout.startedAt ?? new Date().toISOString(),
      })
      navigate('/workout', { replace: true })
    } finally {
      setFinishing(false)
    }
  }

  const handleStart = async () => {
    if (!workout?.id || workout.startedAt) return
    await db.workouts.update(workout.id, {
      startedAt: new Date().toISOString(),
    })
  }

  if (workout === undefined || sets === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="size-8 rounded-full border-2 border-[var(--color-brand)] border-r-transparent animate-spin" />
      </div>
    )
  }

  if (!workout) {
    return (
      <div className="p-4">
        <Button variant="ghost" onClick={() => navigate('/workout')}>
          ← Nazad
        </Button>
        <Card className="mt-4">
          <p className="text-sm text-[var(--color-text-dim)]">
            Nema treninga za današnji dan.
          </p>
        </Card>
      </div>
    )
  }

  const selectedSet = selectedSetId
    ? sets.find((s) => s.id === selectedSetId) ?? null
    : null

  return (
    <div className="flex min-h-dvh flex-col">
      {restActive && (
        <RestTimer
          key={restActive.key}
          seconds={restActive.seconds}
          exerciseName={restActive.exerciseName}
          onComplete={() => undefined}
          onSkip={() => setRestActive(null)}
        />
      )}

      <div className="p-4 flex flex-col gap-4 safe-x pb-24">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/workout')}>
            ← Nazad
          </Button>
          {workout.startedAt && !workout.completedAt && (
            <Badge tone="brand">U toku</Badge>
          )}
          {workout.completedAt && <Badge tone="success">Završen</Badge>}
        </div>

        <header>
          <h1 className="text-2xl font-bold">{SPLIT_LABELS[workout.splitType]}</h1>
          <p className="mt-1 text-xs text-[var(--color-text-dim)]">
            Nedelja {workout.week}
            {workout.notes ? ` • ${workout.notes}` : ''}
          </p>
        </header>

        <div>
          <ProgressBar
            value={progress}
            label={`${completedCount} od ${totalCount} setova`}
            rightLabel={`${Math.round(progress)}%`}
          />
        </div>

        {!workout.startedAt && (
          <Button fullWidth onClick={handleStart}>
            Pokreni trening
          </Button>
        )}

        <div className="space-y-3">
          {groups.map((group) => {
            const first = group[0]
            const done = group.filter((s) => s.completed).length
            return (
              <Card
                key={`${first.order}-${first.exerciseId}`}
                padded={false}
                className="p-3"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium">{first.exerciseName}</h3>
                    <p className="text-xs text-[var(--color-text-dim)]">
                      Target: {first.targetReps}
                      {first.targetWeightKg
                        ? ` @ ${first.targetWeightKg} kg`
                        : ' (BW)'}
                      {first.restSec ? ` • ${first.restSec}s pauza` : ''}
                    </p>
                    {first.notes && (
                      <p className="mt-1 text-[11px] text-[var(--color-warning)]">
                        ⚠️ {first.notes}
                      </p>
                    )}
                  </div>
                  <span className="text-xs tabular-nums text-[var(--color-text-dim)] shrink-0">
                    {done}/{group.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {group.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSetId(s.id ?? null)}
                      className={cn(
                        'flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
                        s.completed
                          ? 'bg-[var(--color-success)]/10 text-[var(--color-success)] active:bg-[var(--color-success)]/20'
                          : 'bg-[var(--color-surface-2)] active:bg-[var(--color-border)]',
                      )}
                    >
                      <span className="font-mono tabular-nums">
                        Set {s.setNumber}
                      </span>
                      <span className="tabular-nums text-right">
                        {s.completed
                          ? `${s.weightKg || 0} kg × ${s.reps}${
                              s.rpe ? ` @ RPE ${s.rpe}` : ''
                            }`
                          : 'Upiši'}
                      </span>
                    </button>
                  ))}
                </div>
              </Card>
            )
          })}
        </div>

        <div className="sticky bottom-24">
          <Button
            fullWidth
            variant="success"
            loading={finishing}
            onClick={handleFinish}
            disabled={completedCount === 0}
          >
            {workout.completedAt ? 'Već završen' : 'Završi trening'}
          </Button>
        </div>
      </div>

      {selectedSet && (
        <SetEditor
          set={selectedSet}
          onClose={() => setSelectedSetId(null)}
          onSave={handleSetSave}
        />
      )}
    </div>
  )
}

function SetEditor({
  set,
  onClose,
  onSave,
}: {
  set: ExerciseSet
  onClose: () => void
  onSave: (
    setId: number,
    data: {
      weightKg: number
      reps: number
      rpe?: number
      completed: boolean
      restSec?: number
      exerciseName?: string
    },
  ) => Promise<void>
}) {
  const [kg, setKg] = useState<NumOrEmpty>(
    set.weightKg || set.targetWeightKg || '',
  )
  const [reps, setReps] = useState<NumOrEmpty>(set.reps || '')
  const [rpe, setRpe] = useState<number | null>(set.rpe ?? null)
  const [saving, setSaving] = useState(false)

  const save = async (asCompleted: boolean) => {
    if (set.id === undefined) return
    setSaving(true)
    try {
      await onSave(set.id, {
        weightKg: typeof kg === 'number' ? kg : 0,
        reps: typeof reps === 'number' ? reps : 0,
        rpe: rpe ?? undefined,
        completed: asCompleted,
        restSec: set.restSec,
        exerciseName: set.exerciseName,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={`Set ${set.setNumber} — ${set.exerciseName}`}
    >
      <div className="space-y-4 pb-4">
        <p className="text-xs text-[var(--color-text-dim)]">
          Target: {set.targetReps}
          {set.targetWeightKg ? ` @ ${set.targetWeightKg} kg` : ''}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <NumberInput
            label="Težina"
            value={kg}
            onChange={setKg}
            min={0}
            max={500}
            step={2.5}
            decimals={1}
            unit="kg"
          />
          <NumberInput
            label="Reps"
            value={reps}
            onChange={setReps}
            min={0}
            max={100}
            unit="reps"
          />
        </div>

        <div>
          <span className="text-sm font-medium text-[var(--color-text-dim)]">
            RPE (opciono)
          </span>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {[null, 6, 7, 8, 9, 10].map((r) => {
              const active = rpe === r
              const label = r === null ? '—' : String(r)
              return (
                <button
                  key={String(r)}
                  type="button"
                  onClick={() => setRpe(r)}
                  className={cn(
                    'h-10 rounded-lg text-sm font-semibold tabular-nums transition-colors',
                    active
                      ? 'bg-[var(--color-brand)] text-white'
                      : 'bg-[var(--color-surface-2)] text-[var(--color-text-dim)] active:bg-[var(--color-border)]',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>
          <p className="mt-1 text-[11px] text-[var(--color-text-faint)]">
            6 = lako (4+ RIR) · 8 = teško (2 RIR) · 10 = otkaz
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            fullWidth
            loading={saving}
            onClick={() => save(false)}
          >
            Sačuvaj (ne završeno)
          </Button>
          <Button
            fullWidth
            loading={saving}
            disabled={typeof kg !== 'number' || typeof reps !== 'number'}
            onClick={() => save(true)}
          >
            {set.completed ? 'Ažuriraj' : 'Završi set'}
          </Button>
        </div>
      </div>
    </Sheet>
  )
}

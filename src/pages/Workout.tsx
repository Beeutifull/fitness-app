import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card } from '@/components/ui'

import {
  useHasPlan,
  useLatestAssessment,
  useProfile,
  useTodayWorkout,
  useWorkoutSets,
} from '@/db/hooks'
import { clearPlan, generatePlan, savePlan } from '@/lib/plan/generator'
import { SPLIT_LABELS } from '@/lib/plan/templates'
import { overallLevelFromScore } from '@/lib/formulas'
import type { ExerciseSet, Workout as WorkoutEntity } from '@/db/types'

export default function Workout() {
  const profile = useProfile()
  const assessment = useLatestAssessment()
  const hasPlan = useHasPlan()
  const todayWorkout = useTodayWorkout()
  const [busy, setBusy] = useState(false)

  if (!profile) return null

  const handleGenerate = async () => {
    if (!assessment) return
    setBusy(true)
    try {
      const level = assessment.compositeScore
        ? overallLevelFromScore(assessment.compositeScore)
        : 'beginner'
      const plan = generatePlan({
        startDate: new Date(),
        weeks: 8,
        level,
        bodyweightKg: profile.weightKg,
      })
      await savePlan(plan)
    } finally {
      setBusy(false)
    }
  }

  const handleRegenerate = async () => {
    const ok = window.confirm(
      'Obrisaće postojeći plan (i sve logovane setove iz plana). Nastavi?',
    )
    if (!ok) return
    setBusy(true)
    try {
      await clearPlan()
      await handleGenerate()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2">
        <h1 className="text-3xl font-bold tracking-tight">Trening</h1>
      </header>

      {!assessment ? (
        <Card>
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold">Prvo: uradi assessment</h3>
              <p className="mt-1 text-sm text-[var(--color-text-dim)]">
                Plan treninga se generiše iz tvojih rezultata — sklekovi, zgibovi, McGill
                core, bike test, merenja.
              </p>
            </div>
            <Link to="/assessment">
              <Button fullWidth>Uradi assessment</Button>
            </Link>
          </div>
        </Card>
      ) : !hasPlan ? (
        <Card>
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold">Generiši 8-nedeljni plan</h3>
              <p className="mt-1 text-sm text-[var(--color-text-dim)]">
                6 dana nedeljno (Push A / Pull A / Legs A / Push B / Pull B / Legs B +
                odmor). Startne težine iz tvog assessment-a. Nedelja 5 je deload.
              </p>
            </div>
            <Button fullWidth loading={busy} onClick={handleGenerate}>
              Generiši plan
            </Button>
          </div>
        </Card>
      ) : todayWorkout ? (
        <TodayWorkoutView workout={todayWorkout} onRegenerate={handleRegenerate} busy={busy} />
      ) : (
        <RestDayView onRegenerate={handleRegenerate} busy={busy} />
      )}
    </div>
  )
}

function RestDayView({
  onRegenerate,
  busy,
}: {
  onRegenerate: () => void
  busy: boolean
}) {
  return (
    <>
      <Card>
        <h3 className="font-semibold">Danas je odmor 💆</h3>
        <p className="mt-1 text-sm text-[var(--color-text-dim)]">
          Aktivan odmor — lagan bicikl 30-45min ili šetnja. Stretching + mobilnost.
        </p>
      </Card>
      <Button variant="ghost" size="sm" onClick={onRegenerate} disabled={busy}>
        Regeneriši plan
      </Button>
    </>
  )
}

function TodayWorkoutView({
  workout,
  onRegenerate,
  busy,
}: {
  workout: WorkoutEntity
  onRegenerate: () => void
  busy: boolean
}) {
  const sets = useWorkoutSets(workout.id)

  const exerciseGroups = useMemo(() => {
    if (!sets) return []
    const byKey = new Map<string, ExerciseSet[]>()
    for (const s of sets) {
      const key = `${s.order}-${s.exerciseId}`
      if (!byKey.has(key)) byKey.set(key, [])
      byKey.get(key)!.push(s)
    }
    return Array.from(byKey.values()).sort(
      (a, b) => a[0].order - b[0].order,
    )
  }, [sets])

  const completedCount = sets?.filter((s) => s.completed).length ?? 0
  const totalCount = sets?.length ?? 0
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <>
      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold">{SPLIT_LABELS[workout.splitType]}</h2>
              <Badge tone="brand">Ned {workout.week}</Badge>
            </div>
            {workout.notes && (
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                {workout.notes}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-[var(--color-text-dim)]">Napredak</p>
            <p className="text-lg font-bold tabular-nums">{progress}%</p>
          </div>
        </div>
      </Card>

      <div className="space-y-2">
        {exerciseGroups.map((group) => {
          const first = group[0]
          const done = group.filter((s) => s.completed).length
          return (
            <Link
              key={`${first.order}-${first.exerciseId}`}
              to={`/exercise/${first.exerciseId}`}
              className="block"
            >
              <Card padded={false} interactive className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-[var(--color-text-faint)] tabular-nums">
                        {String(first.order + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-medium truncate">{first.exerciseName}</h3>
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                      {group.length} × {first.targetReps}
                      {first.targetWeightKg
                        ? ` @ ${first.targetWeightKg} kg`
                        : ' (bodyweight)'}
                      {first.restSec ? ` • ${first.restSec}s pauza` : ''}
                    </p>
                    {first.notes && (
                      <p className="mt-1 text-[11px] text-[var(--color-warning)]">
                        ⚠️ {first.notes}
                      </p>
                    )}
                  </div>
                  <div className="text-right text-xs tabular-nums shrink-0">
                    <span
                      className={
                        done === group.length
                          ? 'text-[var(--color-success)]'
                          : 'text-[var(--color-text-dim)]'
                      }
                    >
                      {done}/{group.length}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>

      <Link to="/workout/log">
        <Button fullWidth>
          {workout.completedAt ? 'Pogledaj trening' : 'Počni trening'}
        </Button>
      </Link>

      <Button variant="ghost" size="sm" onClick={onRegenerate} disabled={busy}>
        Regeneriši plan
      </Button>
    </>
  )
}

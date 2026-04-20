import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  NumberInput,
  ProgressBar,
  RingProgress,
} from '@/components/ui'
import {
  ensureTodayDay,
  useLatestAssessment,
  useProfile,
  useTodayDay,
  useTodayTotals,
  useTodayWorkout,
} from '@/db/hooks'
import { db } from '@/db/database'
import { SPLIT_LABELS } from '@/lib/plan/templates'
import { useState } from 'react'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 6) return 'Dobro veče'
  if (h < 12) return 'Dobro jutro'
  if (h < 18) return 'Dobar dan'
  return 'Dobro veče'
}

function formatLongDate(): string {
  const d = new Date()
  return d.toLocaleDateString('sr-Latn', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export default function Home() {
  const profile = useProfile()
  const totals = useTodayTotals()
  const day = useTodayDay()
  const todayWorkout = useTodayWorkout()
  const assessment = useLatestAssessment()

  if (!profile) return null

  const calPct = Math.min(100, Math.round(((totals?.kcal ?? 0) / profile.calorieTarget) * 100))
  const proteinPct = Math.min(
    100,
    Math.round(((totals?.protein ?? 0) / profile.proteinG) * 100),
  )
  const waterPct = Math.min(
    100,
    Math.round(((day?.waterMl ?? 0) / profile.waterMl) * 100),
  )
  const stepsPct = Math.min(
    100,
    Math.round(((day?.stepsCount ?? 0) / profile.stepsTarget) * 100),
  )

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight">{greeting()} 👋</h1>
        <p className="text-sm text-[var(--color-text-dim)] capitalize">
          {formatLongDate()}
        </p>
      </header>

      {!assessment && (
        <Card className="border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🎯</span>
            <div className="flex-1">
              <h3 className="font-semibold">Uradi assessment</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Bez toga plan treninga ne može da se generiše.
              </p>
              <Link to="/assessment" className="mt-2 inline-block">
                <Button size="sm">Počni</Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-4">
          <RingProgress value={calPct} size={110} strokeWidth={10} tone="brand">
            <div>
              <p className="text-[10px] text-[var(--color-text-dim)]">Kalorije</p>
              <p className="text-xl font-bold tabular-nums">{calPct}%</p>
            </div>
          </RingProgress>
          <div className="flex-1 space-y-1.5">
            <QuickStat
              label="Uneto"
              value={Math.round(totals?.kcal ?? 0)}
              target={profile.calorieTarget}
              unit="kcal"
            />
            <QuickStat
              label="Ostalo"
              value={Math.max(0, profile.calorieTarget - Math.round(totals?.kcal ?? 0))}
              target={profile.calorieTarget}
              unit="kcal"
              showProgress={false}
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card padded={false} className="p-3">
          <p className="text-xs text-[var(--color-text-dim)]">Protein</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {Math.round(totals?.protein ?? 0)}
            <span className="text-xs text-[var(--color-text-faint)]">
              /{profile.proteinG}g
            </span>
          </p>
          <div className="mt-2">
            <ProgressBar value={totals?.protein ?? 0} max={profile.proteinG} tone="success" />
          </div>
          <p className="mt-1 text-[10px] text-[var(--color-text-faint)]">{proteinPct}%</p>
        </Card>
        <Card padded={false} className="p-3">
          <p className="text-xs text-[var(--color-text-dim)]">Voda</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {((day?.waterMl ?? 0) / 1000).toFixed(2)}
            <span className="text-xs text-[var(--color-text-faint)]">
              /{(profile.waterMl / 1000).toFixed(1)}L
            </span>
          </p>
          <div className="mt-2">
            <ProgressBar value={day?.waterMl ?? 0} max={profile.waterMl} tone="info" />
          </div>
          <p className="mt-1 text-[10px] text-[var(--color-text-faint)]">{waterPct}%</p>
        </Card>
      </div>

      <WaterQuickActions currentMl={day?.waterMl ?? 0} />

      <StepsCard currentSteps={day?.stepsCount ?? 0} target={profile.stepsTarget} pct={stepsPct} />

      {todayWorkout ? (
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--color-text-dim)]">Današnji trening</p>
              <h3 className="mt-0.5 font-semibold">
                {SPLIT_LABELS[todayWorkout.splitType]}
              </h3>
              <div className="mt-1 flex gap-2">
                <Badge tone="brand">Nedelja {todayWorkout.week}</Badge>
                {todayWorkout.completedAt ? (
                  <Badge tone="success">Završen</Badge>
                ) : todayWorkout.startedAt ? (
                  <Badge tone="info">U toku</Badge>
                ) : null}
              </div>
            </div>
            <Link to="/workout/log">
              <Button size="sm">
                {todayWorkout.completedAt ? 'Pogledaj' : todayWorkout.startedAt ? 'Nastavi' : 'Počni'}
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <Card>
          <p className="text-xs text-[var(--color-text-dim)]">Današnji trening</p>
          <p className="mt-1 font-semibold">Odmor 💆</p>
          <p className="mt-1 text-xs text-[var(--color-text-dim)]">
            Aktivan odmor — lagan bicikl ili šetnja.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 pt-2">
        <Link to="/food/add">
          <Button variant="secondary" fullWidth>
            + Hrana
          </Button>
        </Link>
        <Link to="/food/scan">
          <Button variant="secondary" fullWidth>
            📷 Barcode
          </Button>
        </Link>
      </div>
    </div>
  )
}

function QuickStat({
  label,
  value,
  target,
  unit,
  showProgress = true,
}: {
  label: string
  value: number
  target: number
  unit: string
  showProgress?: boolean
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs text-[var(--color-text-dim)]">
        <span>{label}</span>
        <span className="tabular-nums text-[var(--color-text)]">
          {value.toLocaleString('sr-Latn')} {unit}
        </span>
      </div>
      {showProgress && (
        <div className="mt-1">
          <ProgressBar value={value} max={target} tone="brand" />
        </div>
      )}
    </div>
  )
}

function WaterQuickActions({ currentMl }: { currentMl: number }) {
  const addWater = async (ml: number) => {
    const dayId = await ensureTodayDay()
    const day = await db.days.get(dayId)
    if (!day) return
    const next = Math.max(0, (day.waterMl ?? 0) + ml)
    await db.days.update(dayId, { waterMl: next })
  }

  const resetWater = async () => {
    const dayId = await ensureTodayDay()
    await db.days.update(dayId, { waterMl: 0 })
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-[var(--color-text-dim)]">Brzi unos vode</p>
          <p className="mt-0.5 text-sm text-[var(--color-text-dim)] tabular-nums">
            Trenutno: {(currentMl / 1000).toFixed(2)} L
          </p>
        </div>
        <button
          type="button"
          onClick={resetWater}
          className="text-[10px] text-[var(--color-text-faint)] active:text-[var(--color-danger)]"
        >
          Reset
        </button>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        <Button variant="secondary" size="sm" onClick={() => addWater(250)}>
          +250ml
        </Button>
        <Button variant="secondary" size="sm" onClick={() => addWater(500)}>
          +500ml
        </Button>
        <Button variant="secondary" size="sm" onClick={() => addWater(750)}>
          +750ml
        </Button>
        <Button variant="ghost" size="sm" onClick={() => addWater(-250)}>
          −250ml
        </Button>
      </div>
    </Card>
  )
}

function StepsCard({
  currentSteps,
  target,
  pct,
}: {
  currentSteps: number
  target: number
  pct: number
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState<number | ''>(currentSteps)

  const addSteps = async (delta: number) => {
    const dayId = await ensureTodayDay()
    const day = await db.days.get(dayId)
    if (!day) return
    const next = Math.max(0, (day.stepsCount ?? 0) + delta)
    await db.days.update(dayId, { stepsCount: next })
  }

  const setExact = async () => {
    if (typeof value !== 'number') return
    const dayId = await ensureTodayDay()
    await db.days.update(dayId, { stepsCount: Math.max(0, value) })
    setEditing(false)
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-[var(--color-text-dim)]">Koraci</p>
          <p className="mt-0.5 text-2xl font-bold tabular-nums">
            {currentSteps.toLocaleString('sr-Latn')}
            <span className="text-xs font-normal text-[var(--color-text-faint)]">
              {' '}/ {target.toLocaleString('sr-Latn')}
            </span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[var(--color-text-faint)]">{pct}%</p>
        </div>
      </div>
      <div className="mt-2">
        <ProgressBar value={currentSteps} max={target} tone="brand" />
      </div>
      {editing ? (
        <div className="mt-3 flex gap-2">
          <NumberInput
            value={value}
            onChange={setValue}
            min={0}
            max={100000}
            step={500}
            unit=""
          />
          <Button onClick={setExact}>OK</Button>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-4 gap-2">
          <Button variant="secondary" size="sm" onClick={() => addSteps(1000)}>
            +1k
          </Button>
          <Button variant="secondary" size="sm" onClick={() => addSteps(2500)}>
            +2.5k
          </Button>
          <Button variant="secondary" size="sm" onClick={() => addSteps(5000)}>
            +5k
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setValue(currentSteps); setEditing(true) }}>
            Unesi
          </Button>
        </div>
      )}
    </Card>
  )
}

import { Link } from 'react-router-dom'
import { Badge, Button, Card, ProgressBar } from '@/components/ui'
import {
  useProfile,
  useTodayMeals,
  useTodayTotals,
} from '@/db/hooks'
import { db } from '@/db/database'
import { formatGrams, formatKcal } from '@/lib/utils'
import type { Meal, MealType } from '@/db/types'

const MEAL_LABEL: Record<MealType, string> = {
  breakfast: 'Doručak',
  lunch: 'Ručak',
  dinner: 'Večera',
  snack: 'Užina',
  preworkout: 'Pre treninga',
  postworkout: 'Posle treninga',
  other: 'Ostalo',
}

function formatTimeShort(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function Food() {
  const profile = useProfile()
  const totals = useTodayTotals()
  const meals = useTodayMeals()

  if (!profile) return null

  const kcalLeft = Math.max(0, profile.calorieTarget - (totals?.kcal ?? 0))
  const proteinLeft = Math.max(0, profile.proteinG - (totals?.protein ?? 0))

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2 flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Hrana</h1>
        <div className="flex gap-2">
          <Link to="/recipes">
            <Button size="sm" variant="secondary">
              📖 Recepti
            </Button>
          </Link>
          <Link to="/food/add">
            <Button size="sm">+ Dodaj</Button>
          </Link>
        </div>
      </header>

      <Card>
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs text-[var(--color-text-dim)]">Ostalo danas</p>
            <p className="text-3xl font-bold tabular-nums">{formatKcal(kcalLeft)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-[var(--color-text-dim)]">Uneto</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatKcal(totals?.kcal ?? 0)}
              <span className="text-sm text-[var(--color-text-faint)]">
                {' '}/ {formatKcal(profile.calorieTarget)}
              </span>
            </p>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar
            value={totals?.kcal ?? 0}
            max={profile.calorieTarget}
            tone={
              (totals?.kcal ?? 0) > profile.calorieTarget ? 'danger' : 'brand'
            }
          />
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <MacroMini
          label="Protein"
          value={totals?.protein ?? 0}
          target={profile.proteinG}
          tone="success"
          accent={proteinLeft > 0 ? `−${formatGrams(proteinLeft)}` : 'OK'}
        />
        <MacroMini
          label="Masti"
          value={totals?.fat ?? 0}
          target={profile.fatG}
          tone="warning"
        />
        <MacroMini
          label="UH"
          value={totals?.carbs ?? 0}
          target={profile.carbsG}
          tone="info"
        />
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-[var(--color-text-dim)] uppercase tracking-wide">
          Današnji obroci
        </h2>
        {!meals || meals.length === 0 ? (
          <Card>
            <p className="text-sm text-[var(--color-text-dim)]">
              Nema obroka za danas. Dodaj prvi.
            </p>
          </Card>
        ) : (
          meals.map((m) => <MealRow key={m.id} meal={m} />)
        )}
      </section>
    </div>
  )
}

function MacroMini({
  label,
  value,
  target,
  tone,
  accent,
}: {
  label: string
  value: number
  target: number
  tone: 'success' | 'warning' | 'info'
  accent?: string
}) {
  const pct = target > 0 ? Math.round((value / target) * 100) : 0
  return (
    <Card padded={false} className="p-3">
      <p className="text-xs text-[var(--color-text-dim)]">{label}</p>
      <p className="mt-0.5 text-xl font-bold tabular-nums">
        {Math.round(value)}
        <span className="text-xs font-normal text-[var(--color-text-faint)]">
          /{Math.round(target)}g
        </span>
      </p>
      <div className="mt-2">
        <ProgressBar value={value} max={target} tone={tone} />
      </div>
      {accent && (
        <p className="mt-1 text-[10px] text-[var(--color-text-faint)]">{accent}</p>
      )}
      <p className="mt-0.5 text-[10px] text-[var(--color-text-faint)] tabular-nums">
        {pct}%
      </p>
    </Card>
  )
}

function MealRow({ meal }: { meal: Meal }) {
  const handleDelete = async () => {
    if (meal.id === undefined) return
    const ok = window.confirm(`Obrisati ${MEAL_LABEL[meal.mealType]}?`)
    if (!ok) return
    await db.meals.delete(meal.id)
  }

  return (
    <Card padded={false} className="p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Badge tone="brand">{MEAL_LABEL[meal.mealType]}</Badge>
            <span className="text-xs text-[var(--color-text-faint)] tabular-nums">
              {formatTimeShort(meal.eatenAt)}
            </span>
          </div>
          {meal.items.length > 0 && (
            <ul className="mt-2 space-y-0.5 text-sm">
              {meal.items.slice(0, 4).map((it, i) => (
                <li
                  key={i}
                  className="flex justify-between text-[var(--color-text-dim)]"
                >
                  <span className="truncate pr-2">
                    {it.customName ?? 'Proizvod'}{' '}
                    <span className="text-[var(--color-text-faint)]">
                      {Math.round(it.quantityGrams)}g
                    </span>
                  </span>
                  <span className="tabular-nums">{Math.round(it.kcal)} kcal</span>
                </li>
              ))}
              {meal.items.length > 4 && (
                <li className="text-xs text-[var(--color-text-faint)]">
                  +{meal.items.length - 4} još
                </li>
              )}
            </ul>
          )}
          <div className="mt-2 flex gap-3 text-xs text-[var(--color-text-dim)] tabular-nums">
            <span>{Math.round(meal.totalKcal)} kcal</span>
            <span className="text-[var(--color-success)]">
              P {Math.round(meal.totalProteinG)}
            </span>
            <span className="text-[var(--color-warning)]">
              M {Math.round(meal.totalFatG)}
            </span>
            <span className="text-[var(--color-info)]">
              UH {Math.round(meal.totalCarbsG)}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDelete}
          className="text-xs text-[var(--color-text-faint)] active:text-[var(--color-danger)] shrink-0"
          aria-label="Obriši obrok"
        >
          ✕
        </button>
      </div>
    </Card>
  )
}

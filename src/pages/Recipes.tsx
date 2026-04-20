import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, SegmentedControl } from '@/components/ui'
import { RECIPES, type Recipe } from '@/lib/food/recipes'
import { todayIsoDate } from '@/lib/utils'
import { db } from '@/db/database'
import { ensureTodayDay } from '@/db/hooks'
import type { MealType } from '@/db/types'

const MEAL_LABEL: Record<MealType, string> = {
  breakfast: 'Doručak',
  lunch: 'Ručak',
  dinner: 'Večera',
  snack: 'Užina',
  preworkout: 'Pre treninga',
  postworkout: 'Posle treninga',
  other: 'Ostalo',
}

type Filter = 'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack'

export default function Recipes() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState<Recipe | null>(null)
  const [adding, setAdding] = useState(false)

  const filtered = useMemo(
    () => (filter === 'all' ? RECIPES : RECIPES.filter((r) => r.mealType === filter)),
    [filter],
  )

  const handleAdd = async (recipe: Recipe) => {
    setAdding(true)
    try {
      const dayId = await ensureTodayDay()
      const date = todayIsoDate()
      const eatenAt = new Date().toISOString()
      await db.meals.add({
        dayId,
        date,
        eatenAt,
        mealType: recipe.mealType,
        items: [
          {
            customName: recipe.name,
            quantityGrams: recipe.ingredients.reduce((s, i) => s + i.grams, 0),
            kcal: recipe.kcal,
            proteinG: recipe.proteinG,
            fatG: recipe.fatG,
            carbsG: recipe.carbsG,
            fiberG: 0,
          },
        ],
        totalKcal: recipe.kcal,
        totalProteinG: recipe.proteinG,
        totalFatG: recipe.fatG,
        totalCarbsG: recipe.carbsG,
        totalFiberG: 0,
      })
      navigate('/food', { replace: true })
    } finally {
      setAdding(false)
    }
  }

  if (selected) {
    return (
      <div className="p-4 space-y-4 safe-top safe-x pb-24">
        <Button variant="ghost" onClick={() => setSelected(null)}>
          ← Nazad
        </Button>

        <div>
          <h1 className="text-2xl font-bold">{selected.name}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="brand">{MEAL_LABEL[selected.mealType]}</Badge>
            <Badge tone="info">⏱ {selected.prepTimeMin} min</Badge>
            <Badge tone="neutral">{selected.servings} porcija</Badge>
          </div>
        </div>

        <Card>
          <div className="grid grid-cols-4 gap-2 text-center text-sm">
            <div>
              <p className="text-[10px] text-[var(--color-text-dim)]">kcal</p>
              <p className="font-bold tabular-nums">{selected.kcal}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--color-text-dim)]">P</p>
              <p className="font-bold tabular-nums text-[var(--color-success)]">
                {selected.proteinG}g
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--color-text-dim)]">M</p>
              <p className="font-bold tabular-nums text-[var(--color-warning)]">
                {selected.fatG}g
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--color-text-dim)]">UH</p>
              <p className="font-bold tabular-nums text-[var(--color-info)]">
                {selected.carbsG}g
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold mb-2">Sastojci</h3>
          <ul className="space-y-1 text-sm">
            {selected.ingredients.map((ing, i) => (
              <li
                key={i}
                className="flex justify-between text-[var(--color-text-dim)]"
              >
                <span className="pr-2">{ing.name}</span>
                <span className="tabular-nums shrink-0">{ing.grams} g</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="font-semibold mb-2">Uputstvo</h3>
          <ol className="space-y-2 text-sm text-[var(--color-text-dim)] list-decimal list-inside">
            {selected.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </Card>

        <div className="sticky bottom-0 bg-[var(--color-bg)]/95 pt-3 pb-2 safe-bottom">
          <Button fullWidth loading={adding} onClick={() => handleAdd(selected)}>
            Dodaj u {MEAL_LABEL[selected.mealType]}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4 safe-top safe-x pb-24">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/food')}>
          ← Nazad
        </Button>
      </div>

      <header>
        <h1 className="text-2xl font-bold tracking-tight">Recepti</h1>
        <p className="mt-1 text-sm text-[var(--color-text-dim)]">
          Brzi, visokoproteinski recepti ({'<'} 15 min priprema)
        </p>
      </header>

      <SegmentedControl
        value={filter}
        onChange={setFilter}
        segments={[
          { value: 'all', label: 'Sve' },
          { value: 'breakfast', label: 'Doručak' },
          { value: 'lunch', label: 'Ručak' },
          { value: 'dinner', label: 'Večera' },
          { value: 'snack', label: 'Užina' },
        ]}
      />

      <div className="space-y-2">
        {filtered.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setSelected(r)}
            className="block w-full text-left"
          >
            <Card padded={false} interactive className="p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">{r.name}</h3>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Badge tone="brand">{MEAL_LABEL[r.mealType]}</Badge>
                    <Badge tone="neutral">⏱ {r.prepTimeMin} min</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--color-text-dim)] tabular-nums">
                    {r.kcal} kcal • P {r.proteinG}g • M {r.fatG}g • UH {r.carbsG}g
                  </p>
                </div>
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  Input,
  NumberInput,
  SegmentedControl,
} from '@/components/ui'
import { db } from '@/db/database'
import { useRecentFoods } from '@/db/hooks'
import {
  cacheFoodIfNew,
  lookupByBarcode,
  pickMealType,
  searchOFF,
} from '@/lib/food/openFoodFacts'
import { cn, todayIsoDate } from '@/lib/utils'
import type { Food, MealItem, MealType } from '@/db/types'
import { ensureTodayDay } from '@/db/hooks'

type Tab = 'search' | 'recent' | 'manual'

const MEAL_SEGMENTS: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Doručak' },
  { value: 'lunch', label: 'Ručak' },
  { value: 'dinner', label: 'Večera' },
  { value: 'snack', label: 'Užina' },
  { value: 'preworkout', label: 'Pre tren.' },
  { value: 'postworkout', label: 'Posle tren.' },
]

export default function FoodAdd() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const scannedBarcode = params.get('barcode')

  const [tab, setTab] = useState<Tab>('search')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Food[]>([])
  const [searching, setSearching] = useState(false)
  const [selected, setSelected] = useState<Food | null>(null)
  const [quantityG, setQuantityG] = useState<number | ''>(100)
  const [mealType, setMealType] = useState<MealType>(pickMealType())
  const [saving, setSaving] = useState(false)

  const [manualName, setManualName] = useState('')
  const [manualKcal, setManualKcal] = useState<number | ''>('')
  const [manualProtein, setManualProtein] = useState<number | ''>('')
  const [manualFat, setManualFat] = useState<number | ''>('')
  const [manualCarbs, setManualCarbs] = useState<number | ''>('')

  const recent = useRecentFoods(20)
  const searchTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    if (!scannedBarcode) return
    ;(async () => {
      const food = await lookupByBarcode(scannedBarcode)
      if (food) setSelected(food)
      else {
        alert(`Barcode ${scannedBarcode} nije pronađen u bazi. Dodaj ručno.`)
        setTab('manual')
      }
    })()
  }, [scannedBarcode])

  useEffect(() => {
    if (tab !== 'search') return
    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current)
    }
    if (query.trim().length < 2) {
      setResults([])
      return
    }
    setSearching(true)
    searchTimeoutRef.current = window.setTimeout(async () => {
      const res = await searchOFF(query, 20)
      setResults(res)
      setSearching(false)
    }, 400)
  }, [query, tab])

  const handleManualCreate = () => {
    if (!manualName || typeof manualKcal !== 'number') return
    const food: Food = {
      source: 'manual',
      name: manualName,
      kcal100: manualKcal,
      protein100: typeof manualProtein === 'number' ? manualProtein : 0,
      fat100: typeof manualFat === 'number' ? manualFat : 0,
      carbs100: typeof manualCarbs === 'number' ? manualCarbs : 0,
      fiber100: 0,
      favorite: false,
      createdAt: new Date().toISOString(),
    }
    setSelected({ ...food })
  }

  const handleAdd = async () => {
    if (!selected || typeof quantityG !== 'number' || quantityG <= 0) return
    setSaving(true)
    try {
      const foodId = await cacheFoodIfNew(selected)
      const dayId = await ensureTodayDay()
      const factor = quantityG / 100

      const item: MealItem = {
        foodId,
        customName: selected.name,
        quantityGrams: quantityG,
        kcal: selected.kcal100 * factor,
        proteinG: selected.protein100 * factor,
        fatG: selected.fat100 * factor,
        carbsG: selected.carbs100 * factor,
        fiberG: selected.fiber100 * factor,
      }

      const date = todayIsoDate()
      const eatenAt = new Date().toISOString()

      await db.meals.add({
        dayId,
        date,
        eatenAt,
        mealType,
        items: [item],
        totalKcal: item.kcal,
        totalProteinG: item.proteinG,
        totalFatG: item.fatG,
        totalCarbsG: item.carbsG,
        totalFiberG: item.fiberG,
      })

      navigate('/food', { replace: true })
    } finally {
      setSaving(false)
    }
  }

  if (selected) {
    const factor = typeof quantityG === 'number' ? quantityG / 100 : 1
    return (
      <div className="flex min-h-dvh flex-col p-4 gap-4 safe-top safe-x pb-24">
        <div>
          <Button variant="ghost" onClick={() => setSelected(null)}>
            ← Promeni
          </Button>
        </div>

        <Card>
          <h2 className="text-xl font-bold">{selected.name}</h2>
          {selected.brand && (
            <p className="text-sm text-[var(--color-text-dim)]">{selected.brand}</p>
          )}
          <div className="mt-2 grid grid-cols-4 gap-2 text-xs">
            <div>
              <p className="text-[var(--color-text-faint)]">kcal/100g</p>
              <p className="font-bold tabular-nums">{Math.round(selected.kcal100)}</p>
            </div>
            <div>
              <p className="text-[var(--color-text-faint)]">P</p>
              <p className="font-bold tabular-nums text-[var(--color-success)]">
                {selected.protein100.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-[var(--color-text-faint)]">M</p>
              <p className="font-bold tabular-nums text-[var(--color-warning)]">
                {selected.fat100.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-[var(--color-text-faint)]">UH</p>
              <p className="font-bold tabular-nums text-[var(--color-info)]">
                {selected.carbs100.toFixed(1)}
              </p>
            </div>
          </div>
        </Card>

        <NumberInput
          label="Količina"
          value={quantityG}
          onChange={setQuantityG}
          min={1}
          max={5000}
          step={10}
          unit="g"
          hint={
            typeof quantityG === 'number'
              ? `${Math.round(selected.kcal100 * factor)} kcal • P ${(selected.protein100 * factor).toFixed(1)}g`
              : undefined
          }
        />

        {selected.servingSizeG && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setQuantityG(selected.servingSizeG!)}
          >
            Porcija {selected.servingLabel ?? `${selected.servingSizeG}g`}
          </Button>
        )}

        <div>
          <span className="text-sm font-medium text-[var(--color-text-dim)]">Obrok</span>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {MEAL_SEGMENTS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setMealType(s.value)}
                className={cn(
                  'h-10 rounded-lg text-sm font-medium transition-colors',
                  mealType === s.value
                    ? 'bg-[var(--color-brand)] text-white'
                    : 'bg-[var(--color-surface-2)] text-[var(--color-text-dim)] active:bg-[var(--color-border)]',
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sticky bottom-0 bg-[var(--color-bg)]/95 backdrop-blur pt-3 pb-2 safe-bottom">
          <Button
            fullWidth
            loading={saving}
            onClick={handleAdd}
            disabled={typeof quantityG !== 'number' || quantityG <= 0}
          >
            Dodaj u {MEAL_SEGMENTS.find((s) => s.value === mealType)?.label ?? 'obrok'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col p-4 gap-4 safe-top safe-x pb-24">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/food')}>
          ← Nazad
        </Button>
        <Button size="sm" variant="secondary" onClick={() => navigate('/food/scan')}>
          📷 Skeniraj
        </Button>
      </div>

      <SegmentedControl
        value={tab}
        onChange={setTab}
        segments={[
          { value: 'search', label: 'Pretraga' },
          { value: 'recent', label: 'Nedavno' },
          { value: 'manual', label: 'Ručno' },
        ]}
      />

      {tab === 'search' && (
        <>
          <Input
            placeholder="Traži (npr. jogurt, pileće grudi)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {searching && (
            <p className="text-xs text-[var(--color-text-faint)]">Pretraga...</p>
          )}
          <div className="space-y-2">
            {results.map((f, idx) => (
              <button
                key={`${f.barcode ?? f.name}-${idx}`}
                type="button"
                onClick={() => setSelected(f)}
                className="block w-full text-left"
              >
                <Card padded={false} interactive className="p-3">
                  <h3 className="font-medium truncate">{f.name}</h3>
                  {f.brand && (
                    <p className="text-xs text-[var(--color-text-faint)] truncate">
                      {f.brand}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-[var(--color-text-dim)] tabular-nums">
                    {Math.round(f.kcal100)} kcal • P {f.protein100.toFixed(1)} • M{' '}
                    {f.fat100.toFixed(1)} • UH {f.carbs100.toFixed(1)} (/100g)
                  </p>
                </Card>
              </button>
            ))}
            {!searching && query.trim().length >= 2 && results.length === 0 && (
              <p className="text-sm text-[var(--color-text-dim)] text-center py-4">
                Nema rezultata. Probaj skener ili ručni unos.
              </p>
            )}
          </div>
        </>
      )}

      {tab === 'recent' && (
        <div className="space-y-2">
          {recent && recent.length > 0 ? (
            recent.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelected(f)}
                className="block w-full text-left"
              >
                <Card padded={false} interactive className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{f.name}</h3>
                      <p className="text-xs text-[var(--color-text-dim)] tabular-nums">
                        {Math.round(f.kcal100)} kcal/100g • P {f.protein100.toFixed(1)}
                      </p>
                    </div>
                    {f.source !== 'off' && <Badge tone="neutral">{f.source}</Badge>}
                  </div>
                </Card>
              </button>
            ))
          ) : (
            <p className="text-sm text-[var(--color-text-dim)] text-center py-4">
              Još nisi dodao nijednu hranu.
            </p>
          )}
        </div>
      )}

      {tab === 'manual' && (
        <>
          <Input
            label="Naziv"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            placeholder="npr. Domaća pita"
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Kalorije / 100g"
              value={manualKcal}
              onChange={setManualKcal}
              min={0}
              max={900}
              unit="kcal"
            />
            <NumberInput
              label="Protein / 100g"
              value={manualProtein}
              onChange={setManualProtein}
              min={0}
              max={100}
              step={0.1}
              decimals={1}
              unit="g"
            />
            <NumberInput
              label="Masti / 100g"
              value={manualFat}
              onChange={setManualFat}
              min={0}
              max={100}
              step={0.1}
              decimals={1}
              unit="g"
            />
            <NumberInput
              label="UH / 100g"
              value={manualCarbs}
              onChange={setManualCarbs}
              min={0}
              max={100}
              step={0.1}
              decimals={1}
              unit="g"
            />
          </div>
          <Button
            fullWidth
            onClick={handleManualCreate}
            disabled={!manualName || typeof manualKcal !== 'number'}
          >
            Nastavi
          </Button>
        </>
      )}
    </div>
  )
}

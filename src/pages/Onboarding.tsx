import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  NumberInput,
  SegmentedControl,
  Select,
  Stepper,
} from '@/components/ui'
import { db, PROFILE_ID } from '@/db/database'
import type { ActivityLevel, Profile, Sex } from '@/db/types'
import { calcMacroTargets } from '@/lib/formulas'
import { cn, formatKcal, formatGrams, formatLiters, formatKg } from '@/lib/utils'

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentarno (kancelarija, bez treninga)' },
  { value: 'light', label: 'Lagano (1-3 treninga nedeljno)' },
  { value: 'moderate', label: 'Umereno (3-5 treninga nedeljno)' },
  { value: 'active', label: 'Aktivno (6-7 treninga nedeljno)' },
  { value: 'very_active', label: 'Vrlo aktivno (2 treninga dnevno)' },
]

const INJURY_OPTIONS: { value: string; label: string }[] = [
  { value: 'ACL-left', label: 'ACL levo koleno' },
  { value: 'ACL-right', label: 'ACL desno koleno' },
  { value: 'meniscus-left', label: 'Meniskus levo' },
  { value: 'meniscus-right', label: 'Meniskus desno' },
  { value: 'lower-back', label: 'Donji deo leđa' },
  { value: 'shoulder-left', label: 'Levo rame' },
  { value: 'shoulder-right', label: 'Desno rame' },
  { value: 'wrist', label: 'Zglob (ručni)' },
  { value: 'elbow', label: 'Lakat' },
]

const DIET_OPTIONS: { value: string; label: string }[] = [
  { value: 'whey-bloat', label: 'Whey me nadima' },
  { value: 'lactose', label: 'Laktoza intolerancija' },
  { value: 'gluten', label: 'Izbegavam gluten' },
  { value: 'dairy', label: 'Bez mlečnih proizvoda' },
  { value: 'vegetarian', label: 'Vegetarijanac' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'nuts', label: 'Alergija na orašaste plodove' },
  { value: 'seafood', label: 'Bez morskih plodova' },
]

const TOTAL_STEPS = 4

type NumOrEmpty = number | ''

export default function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)

  const [sex, setSex] = useState<Sex>('male')
  const [age, setAge] = useState<NumOrEmpty>(34)
  const [heightCm, setHeightCm] = useState<NumOrEmpty>(193)
  const [weightKg, setWeightKg] = useState<NumOrEmpty>(100)

  const [goalWeightKg, setGoalWeightKg] = useState<NumOrEmpty>('')
  const [goalDate, setGoalDate] = useState<string>('2026-06-15')
  const [aggressive, setAggressive] = useState(true)
  const [activity, setActivity] = useState<ActivityLevel>('active')

  const [injuries, setInjuries] = useState<string[]>(['ACL-left'])
  const [dietaryNotes, setDietaryNotes] = useState<string[]>(['whey-bloat'])

  useEffect(() => {
    if (typeof weightKg === 'number' && goalWeightKg === '') {
      setGoalWeightKg(Math.max(50, Math.round((weightKg - 8) * 10) / 10))
    }
  }, [weightKg, goalWeightKg])

  const preview = useMemo(() => {
    if (
      typeof heightCm !== 'number' ||
      typeof weightKg !== 'number' ||
      typeof age !== 'number'
    )
      return null
    return calcMacroTargets({
      sex,
      weightKg,
      heightCm,
      ageYears: age,
      activity,
      aggressive,
    })
  }, [sex, weightKg, heightCm, age, activity, aggressive])

  const canProceed = (): boolean => {
    if (step === 0) {
      return (
        typeof age === 'number' &&
        age >= 14 &&
        age <= 100 &&
        typeof heightCm === 'number' &&
        heightCm >= 120 &&
        heightCm <= 230 &&
        typeof weightKg === 'number' &&
        weightKg >= 35 &&
        weightKg <= 250
      )
    }
    if (step === 1) {
      return (
        typeof goalWeightKg === 'number' &&
        goalWeightKg >= 35 &&
        goalWeightKg <= 250 &&
        Boolean(goalDate) &&
        new Date(goalDate) > new Date()
      )
    }
    return true
  }

  const weekCount = useMemo(() => {
    if (!goalDate) return 0
    const diff = new Date(goalDate).getTime() - Date.now()
    return Math.max(0, Math.round(diff / (7 * 24 * 60 * 60 * 1000)))
  }, [goalDate])

  const weeklyFatLoss =
    typeof weightKg === 'number' && typeof goalWeightKg === 'number' && weekCount > 0
      ? (weightKg - goalWeightKg) / weekCount
      : 0

  const handleSubmit = async () => {
    if (
      !preview ||
      typeof age !== 'number' ||
      typeof heightCm !== 'number' ||
      typeof weightKg !== 'number' ||
      typeof goalWeightKg !== 'number'
    )
      return
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const profile: Profile = {
        id: PROFILE_ID,
        sex,
        ageYears: age,
        heightCm,
        weightKg,
        goalWeightKg,
        goalDate,
        aggressiveMode: aggressive,
        activityLevel: activity,
        calorieTarget: preview.calories,
        proteinG: preview.proteinG,
        fatG: preview.fatG,
        carbsG: preview.carbsG,
        waterMl: preview.waterMl,
        stepsTarget: 10000,
        injuries,
        dietaryNotes,
        onboardedAt: now,
        createdAt: now,
        updatedAt: now,
      }
      await db.profile.put(profile)
      navigate('/assessment', { replace: true })
    } finally {
      setSaving(false)
    }
  }

  const toggle = (arr: string[], v: string): string[] =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]

  return (
    <div className="flex min-h-dvh flex-col p-4 gap-6 safe-top safe-x">
      <header className="pt-4">
        <Stepper steps={TOTAL_STEPS} current={step} />
        <h1 className="mt-4 text-2xl font-bold tracking-tight">
          {step === 0 && 'Osnovni podaci'}
          {step === 1 && 'Cilj i plan'}
          {step === 2 && 'Zdravstvene napomene'}
          {step === 3 && 'Pregled i potvrda'}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-dim)]">
          Korak {step + 1} od {TOTAL_STEPS}
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-4">
        {step === 0 && (
          <>
            <SegmentedControl
              label="Pol"
              value={sex}
              onChange={setSex}
              segments={[
                { value: 'male', label: 'Muško' },
                { value: 'female', label: 'Žensko' },
              ]}
            />
            <NumberInput
              label="Godine"
              value={age}
              onChange={setAge}
              min={14}
              max={100}
              unit="god"
            />
            <NumberInput
              label="Visina"
              value={heightCm}
              onChange={setHeightCm}
              min={120}
              max={230}
              unit="cm"
            />
            <NumberInput
              label="Trenutna težina"
              value={weightKg}
              onChange={setWeightKg}
              min={35}
              max={250}
              step={0.1}
              decimals={1}
              unit="kg"
            />
          </>
        )}

        {step === 1 && (
          <>
            <NumberInput
              label="Ciljna težina"
              value={goalWeightKg}
              onChange={setGoalWeightKg}
              min={35}
              max={250}
              step={0.1}
              decimals={1}
              unit="kg"
              hint={
                typeof weightKg === 'number' && typeof goalWeightKg === 'number'
                  ? `Razlika: ${formatKg(weightKg - goalWeightKg)}`
                  : undefined
              }
            />
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-[var(--color-text-dim)]">
                Ciljni datum
              </span>
              <input
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                className="h-12 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] px-4 text-[var(--color-text)] outline-none focus:border-[var(--color-brand)]"
              />
              {weekCount > 0 && (
                <span className="text-xs text-[var(--color-text-faint)]">
                  Za {weekCount} {weekCount === 1 ? 'nedelju' : 'nedelja'} — potreban gubitak{' '}
                  {weeklyFatLoss.toFixed(2)} kg/nedeljno
                </span>
              )}
            </label>

            <SegmentedControl
              label="Intenzitet"
              value={aggressive ? 'aggressive' : 'moderate'}
              onChange={(v) => setAggressive(v === 'aggressive')}
              segments={[
                { value: 'moderate', label: 'Umereni' },
                { value: 'aggressive', label: 'Agresivni' },
              ]}
            />

            <Select
              label="Nivo aktivnosti"
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityLevel)}
              options={ACTIVITY_OPTIONS}
            />

            {weeklyFatLoss > 1.2 && (
              <Card className="border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10">
                <div className="flex items-start gap-2">
                  <span className="text-lg">⚠️</span>
                  <div className="text-sm">
                    <p className="font-semibold text-[var(--color-warning)]">
                      Agresivan tempo: {weeklyFatLoss.toFixed(2)} kg/nedeljno
                    </p>
                    <p className="mt-1 text-[var(--color-text-dim)]">
                      Preko 1% telesne mase nedeljno povećava rizik gubitka mišića. OK je, samo budi
                      svestan.
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-[var(--color-text-dim)]">
                Povrede i ograničenja
              </span>
              <div className="flex flex-wrap gap-2">
                {INJURY_OPTIONS.map((opt) => {
                  const active = injuries.includes(opt.value)
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setInjuries((p) => toggle(p, opt.value))}
                      className={cn(
                        'h-10 rounded-xl border px-4 text-sm font-medium transition-colors',
                        active
                          ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/15 text-[var(--color-brand)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-text-dim)]',
                      )}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-[var(--color-text-dim)]">
                Ishrana i alergije
              </span>
              <div className="flex flex-wrap gap-2">
                {DIET_OPTIONS.map((opt) => {
                  const active = dietaryNotes.includes(opt.value)
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDietaryNotes((p) => toggle(p, opt.value))}
                      className={cn(
                        'h-10 rounded-xl border px-4 text-sm font-medium transition-colors',
                        active
                          ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/15 text-[var(--color-brand)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-text-dim)]',
                      )}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {injuries.some((i) => i.startsWith('ACL')) && (
              <Card className="border-[var(--color-info)]/40 bg-[var(--color-info)]/10">
                <p className="text-sm text-[var(--color-text-dim)]">
                  <span className="font-semibold text-[var(--color-info)]">ACL zabeležen.</span>{' '}
                  Plan će izbegavati duboke čučnjeve pod teretom, pivoting i skokove. Bicikl i
                  kontrolisane mašinske vežbe će biti prioritet.
                </p>
              </Card>
            )}
          </>
        )}

        {step === 3 && preview && (
          <>
            <Card>
              <h3 className="text-sm font-medium text-[var(--color-text-dim)]">Dnevne kalorije</h3>
              <p className="mt-1 text-3xl font-bold tabular-nums">
                {formatKcal(preview.calories)}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-faint)]">
                Deficit: −{preview.deficitKcal} kcal/dan
              </p>
            </Card>

            <div className="grid grid-cols-3 gap-2">
              <Card padded={false} className="p-3 text-center">
                <p className="text-xs text-[var(--color-text-dim)]">Protein</p>
                <p className="mt-1 text-xl font-bold tabular-nums">
                  {formatGrams(preview.proteinG)}
                </p>
              </Card>
              <Card padded={false} className="p-3 text-center">
                <p className="text-xs text-[var(--color-text-dim)]">Masti</p>
                <p className="mt-1 text-xl font-bold tabular-nums">
                  {formatGrams(preview.fatG)}
                </p>
              </Card>
              <Card padded={false} className="p-3 text-center">
                <p className="text-xs text-[var(--color-text-dim)]">UH</p>
                <p className="mt-1 text-xl font-bold tabular-nums">
                  {formatGrams(preview.carbsG)}
                </p>
              </Card>
            </div>

            <Card>
              <div className="flex justify-between items-center">
                <span className="text-sm text-[var(--color-text-dim)]">Voda</span>
                <span className="text-lg font-semibold tabular-nums">
                  {formatLiters(preview.waterMl / 1000)}
                </span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-[var(--color-text-dim)]">Dnevni koraci</span>
                <span className="text-lg font-semibold tabular-nums">10 000</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-[var(--color-text-dim)]">Ciljna težina</span>
                <span className="text-lg font-semibold tabular-nums">
                  {typeof goalWeightKg === 'number' ? formatKg(goalWeightKg) : '—'}
                </span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-[var(--color-text-dim)]">Tempo</span>
                <span className="text-lg font-semibold tabular-nums">
                  {weeklyFatLoss.toFixed(2)} kg/ned
                </span>
              </div>
            </Card>

            {(injuries.length > 0 || dietaryNotes.length > 0) && (
              <Card>
                {injuries.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-[var(--color-text-dim)] mb-1.5">Povrede</p>
                    <div className="flex flex-wrap gap-1.5">
                      {injuries.map((i) => {
                        const opt = INJURY_OPTIONS.find((o) => o.value === i)
                        return (
                          <Badge key={i} tone="warning">
                            {opt?.label ?? i}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                )}
                {dietaryNotes.length > 0 && (
                  <div>
                    <p className="text-xs text-[var(--color-text-dim)] mb-1.5">Ishrana</p>
                    <div className="flex flex-wrap gap-1.5">
                      {dietaryNotes.map((i) => {
                        const opt = DIET_OPTIONS.find((o) => o.value === i)
                        return (
                          <Badge key={i} tone="info">
                            {opt?.label ?? i}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                )}
              </Card>
            )}

            <p className="text-xs text-[var(--color-text-faint)] text-center">
              Brojke ćemo prilagođavati nedeljno na osnovu stvarnog napretka.
            </p>
          </>
        )}
      </div>

      <div className="sticky bottom-0 flex gap-3 bg-[var(--color-bg)]/95 pt-3 pb-2 backdrop-blur safe-bottom">
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
            Nazad
          </Button>
        )}
        {step < TOTAL_STEPS - 1 ? (
          <Button fullWidth disabled={!canProceed()} onClick={() => setStep((s) => s + 1)}>
            Dalje
          </Button>
        ) : (
          <Button fullWidth loading={saving} onClick={handleSubmit} disabled={!preview}>
            Sačuvaj i počni
          </Button>
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Badge, Button, Card, NumberInput, Sheet } from '@/components/ui'
import { useProfile } from '@/db/hooks'
import { db } from '@/db/database'
import { downloadBackup, importDatabase, resetDatabase } from '@/db/export'
import { calcMacroTargets } from '@/lib/formulas'
import { formatKg } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'

type NumOrEmpty = number | ''

export default function Profile() {
  const profile = useProfile()
  const navigate = useNavigate()
  const [edit, setEdit] = useState(false)
  const [importing, setImporting] = useState(false)

  const handleExport = async () => {
    try {
      await downloadBackup()
    } catch (e) {
      alert(`Greška: ${e}`)
    }
  }

  const handleImport = async (file: File) => {
    setImporting(true)
    try {
      const ok = window.confirm(
        'Import će dodati na postojeće podatke. Nastavi?',
      )
      if (!ok) {
        setImporting(false)
        return
      }
      await importDatabase(file, false)
      alert('Import uspešan')
    } catch (e) {
      alert(`Greška: ${e}`)
    } finally {
      setImporting(false)
    }
  }

  const handleReset = async () => {
    const ok = window.confirm(
      'OPASNO: Brišemo SVE podatke (profil, planove, merenja, fotografije). Nema povratka. Sigurno?',
    )
    if (!ok) return
    await resetDatabase()
    navigate('/onboarding', { replace: true })
  }

  const handleRedoAssessment = () => {
    navigate('/assessment')
  }

  if (!profile) return null

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2">
        <h1 className="text-3xl font-bold tracking-tight">Profil</h1>
      </header>

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold">Osnovno</h3>
            <div className="mt-2 space-y-1 text-sm text-[var(--color-text-dim)]">
              <p>{profile.sex === 'male' ? 'Muško' : 'Žensko'} • {profile.ageYears} god</p>
              <p>
                {profile.heightCm} cm • {formatKg(profile.weightKg)}
              </p>
            </div>
          </div>
          <Button size="sm" variant="ghost" onClick={() => setEdit(true)}>
            Izmeni
          </Button>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold mb-2">Cilj</h3>
        <div className="space-y-1 text-sm text-[var(--color-text-dim)]">
          <div className="flex justify-between">
            <span>Ciljna težina</span>
            <span className="tabular-nums text-[var(--color-text)]">
              {formatKg(profile.goalWeightKg)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Datum</span>
            <span className="tabular-nums text-[var(--color-text)]">{profile.goalDate}</span>
          </div>
          <div className="flex justify-between">
            <span>Plan</span>
            <Badge tone={profile.aggressiveMode ? 'warning' : 'info'}>
              {profile.aggressiveMode ? 'Agresivni' : 'Umereni'}
            </Badge>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold mb-2">Dnevni targeti</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-[var(--color-text-dim)]">Kalorije</p>
            <p className="font-bold tabular-nums">{profile.calorieTarget} kcal</p>
          </div>
          <div>
            <p className="text-[var(--color-text-dim)]">Voda</p>
            <p className="font-bold tabular-nums">
              {(profile.waterMl / 1000).toFixed(1)} L
            </p>
          </div>
          <div>
            <p className="text-[var(--color-text-dim)]">Protein</p>
            <p className="font-bold tabular-nums text-[var(--color-success)]">
              {profile.proteinG} g
            </p>
          </div>
          <div>
            <p className="text-[var(--color-text-dim)]">Masti</p>
            <p className="font-bold tabular-nums text-[var(--color-warning)]">
              {profile.fatG} g
            </p>
          </div>
          <div>
            <p className="text-[var(--color-text-dim)]">UH</p>
            <p className="font-bold tabular-nums text-[var(--color-info)]">
              {profile.carbsG} g
            </p>
          </div>
          <div>
            <p className="text-[var(--color-text-dim)]">Koraci</p>
            <p className="font-bold tabular-nums">{profile.stepsTarget}</p>
          </div>
        </div>
      </Card>

      {profile.injuries.length > 0 && (
        <Card>
          <h3 className="font-semibold mb-2">Povrede</h3>
          <div className="flex flex-wrap gap-1.5">
            {profile.injuries.map((i) => (
              <Badge key={i} tone="warning">
                {i}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {profile.dietaryNotes.length > 0 && (
        <Card>
          <h3 className="font-semibold mb-2">Ishrana</h3>
          <div className="flex flex-wrap gap-1.5">
            {profile.dietaryNotes.map((i) => (
              <Badge key={i} tone="info">
                {i}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h3 className="font-semibold mb-3">Akcije</h3>
        <div className="space-y-2">
          <Button fullWidth variant="secondary" onClick={handleRedoAssessment}>
            🔄 Ponovi assessment
          </Button>
          <Button fullWidth variant="secondary" onClick={handleExport}>
            💾 Export podataka (JSON)
          </Button>
          <label className="block">
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  void handleImport(file)
                  e.target.value = ''
                }
              }}
            />
            <Button
              fullWidth
              variant="secondary"
              loading={importing}
              type="button"
              onClick={(e) => {
                const input = (
                  e.currentTarget
                    .closest('label')
                    ?.querySelector('input[type=file]') as HTMLInputElement | null
                )
                input?.click()
              }}
            >
              📥 Import JSON
            </Button>
          </label>
          <Button fullWidth variant="danger" onClick={handleReset}>
            🗑️ Obriši SVE i počni ispočetka
          </Button>
        </div>
      </Card>

      {edit && profile.id !== undefined && (
        <EditBasicsSheet
          onClose={() => setEdit(false)}
          profileId={profile.id}
          initial={{
            ageYears: profile.ageYears,
            heightCm: profile.heightCm,
            weightKg: profile.weightKg,
            goalWeightKg: profile.goalWeightKg,
          }}
          sex={profile.sex}
          activityLevel={profile.activityLevel}
          aggressive={profile.aggressiveMode}
        />
      )}
    </div>
  )
}

function EditBasicsSheet({
  onClose,
  profileId,
  initial,
  sex,
  activityLevel,
  aggressive,
}: {
  onClose: () => void
  profileId: number
  initial: {
    ageYears: number
    heightCm: number
    weightKg: number
    goalWeightKg: number
  }
  sex: 'male' | 'female'
  activityLevel:
    | 'sedentary'
    | 'light'
    | 'moderate'
    | 'active'
    | 'very_active'
  aggressive: boolean
}) {
  const [age, setAge] = useState<NumOrEmpty>(initial.ageYears)
  const [heightCm, setHeightCm] = useState<NumOrEmpty>(initial.heightCm)
  const [weightKg, setWeightKg] = useState<NumOrEmpty>(initial.weightKg)
  const [goalWeightKg, setGoalWeightKg] = useState<NumOrEmpty>(initial.goalWeightKg)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (
      typeof age !== 'number' ||
      typeof heightCm !== 'number' ||
      typeof weightKg !== 'number' ||
      typeof goalWeightKg !== 'number'
    )
      return
    setSaving(true)
    try {
      const targets = calcMacroTargets({
        sex,
        weightKg,
        heightCm,
        ageYears: age,
        activity: activityLevel,
        aggressive,
      })
      await db.profile.update(profileId, {
        ageYears: age,
        heightCm,
        weightKg,
        goalWeightKg,
        calorieTarget: targets.calories,
        proteinG: targets.proteinG,
        fatG: targets.fatG,
        carbsG: targets.carbsG,
        waterMl: targets.waterMl,
        updatedAt: new Date().toISOString(),
      })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open onClose={onClose} title="Izmena osnovnog">
      <div className="space-y-3 pb-4">
        <NumberInput label="Godine" value={age} onChange={setAge} min={14} max={100} unit="god" />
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
        <NumberInput
          label="Ciljna težina"
          value={goalWeightKg}
          onChange={setGoalWeightKg}
          min={35}
          max={250}
          step={0.1}
          decimals={1}
          unit="kg"
        />
        <p className="text-xs text-[var(--color-text-faint)]">
          Makro targeti se automatski preračunavaju.
        </p>
        <Button fullWidth loading={saving} onClick={handleSave}>
          Sačuvaj
        </Button>
      </div>
    </Sheet>
  )
}

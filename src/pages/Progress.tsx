import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  NumberInput,
  SegmentedControl,
  Sheet,
} from '@/components/ui'
import { db } from '@/db/database'
import { useLiveQuery } from 'dexie-react-hooks'
import { useProfile } from '@/db/hooks'
import { calcNavyBFP } from '@/lib/formulas'
import { compressImage } from '@/lib/image'
import { todayIsoDate } from '@/lib/utils'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  CircumferenceField,
  Measurement,
  ProgressPhoto,
  ProgressPhotoView,
} from '@/db/types'

type Tab = 'charts' | 'measurements' | 'photos'

type NumOrEmpty = number | ''

const VIEW_LABEL: Record<ProgressPhotoView, string> = {
  front: 'Prednja',
  side: 'Bočna',
  back: 'Zadnja',
}

export default function Progress() {
  const profile = useProfile()
  const [tab, setTab] = useState<Tab>('charts')
  const [sheetOpen, setSheetOpen] = useState(false)

  const weightMeasurements = useLiveQuery(
    () =>
      db.measurements
        .where('kind')
        .equals('weight')
        .sortBy('date'),
    [],
  )
  const bfpMeasurements = useLiveQuery(
    () =>
      db.measurements
        .where('kind')
        .equals('bfPercent')
        .sortBy('date'),
    [],
  )
  const waistMeasurements = useLiveQuery(
    async () => {
      const all = await db.measurements.where('kind').equals('circumference').toArray()
      return all
        .filter((m) => m.field === 'waistNavel')
        .sort((a, b) => a.date.localeCompare(b.date))
    },
    [],
  )

  const allMeasurements = useLiveQuery(
    async () => db.measurements.orderBy('date').reverse().limit(50).toArray(),
    [],
  )

  const photos = useLiveQuery(
    async () => db.progressPhotos.orderBy('date').reverse().limit(30).toArray(),
    [],
  )

  if (!profile) return null

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2 flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Progres</h1>
        <Button size="sm" onClick={() => setSheetOpen(true)}>
          + Merenje
        </Button>
      </header>

      <SegmentedControl
        value={tab}
        onChange={setTab}
        segments={[
          { value: 'charts', label: 'Grafici' },
          { value: 'measurements', label: 'Merenja' },
          { value: 'photos', label: 'Foto' },
        ]}
      />

      {tab === 'charts' && (
        <ChartsPane
          weights={weightMeasurements}
          bfp={bfpMeasurements}
          waist={waistMeasurements}
          goalWeightKg={profile.goalWeightKg}
        />
      )}
      {tab === 'measurements' && (
        <MeasurementsPane measurements={allMeasurements} />
      )}
      {tab === 'photos' && <PhotosPane photos={photos} />}

      {sheetOpen && (
        <AddMeasurementSheet
          onClose={() => setSheetOpen(false)}
          sex={profile.sex}
          heightCm={profile.heightCm}
          currentWeightKg={profile.weightKg}
          profileId={profile.id!}
        />
      )}
    </div>
  )
}

function ChartsPane({
  weights,
  bfp,
  waist,
  goalWeightKg,
}: {
  weights: Measurement[] | undefined
  bfp: Measurement[] | undefined
  waist: Measurement[] | undefined
  goalWeightKg: number
}) {
  const weightData = useMemo(
    () =>
      (weights ?? [])
        .filter((m) => typeof m.valueKg === 'number')
        .map((m) => ({ date: m.date, value: m.valueKg as number })),
    [weights],
  )
  const bfpData = useMemo(
    () =>
      (bfp ?? [])
        .filter((m) => typeof m.valuePercent === 'number')
        .map((m) => ({ date: m.date, value: m.valuePercent as number })),
    [bfp],
  )
  const waistData = useMemo(
    () =>
      (waist ?? [])
        .filter((m) => typeof m.valueCm === 'number')
        .map((m) => ({ date: m.date, value: m.valueCm as number })),
    [waist],
  )

  const hasAny = weightData.length + bfpData.length + waistData.length > 0

  if (!hasAny) {
    return (
      <Card>
        <p className="text-sm text-[var(--color-text-dim)]">
          Još nema merenja. Dodaj prvo merenje — svako nedeljno praćenje pomaže da
          vidiš trend.
        </p>
      </Card>
    )
  }

  return (
    <>
      {weightData.length > 0 && (
        <Card>
          <div className="flex items-baseline justify-between">
            <h3 className="font-semibold">Težina</h3>
            <div className="text-xs text-[var(--color-text-dim)] tabular-nums">
              {weightData.length > 0 && (
                <>
                  {weightData[weightData.length - 1].value.toFixed(1)} kg (cilj{' '}
                  {goalWeightKg.toFixed(1)})
                </>
              )}
            </div>
          </div>
          <div className="mt-2 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="var(--color-text-dim)" fontSize={10} />
                <YAxis
                  stroke="var(--color-text-dim)"
                  fontSize={10}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-brand)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {waistData.length > 0 && (
        <Card>
          <div className="flex items-baseline justify-between">
            <h3 className="font-semibold">Obim struka</h3>
            <div className="text-xs text-[var(--color-text-dim)] tabular-nums">
              {waistData[waistData.length - 1].value.toFixed(1)} cm
            </div>
          </div>
          <div className="mt-2 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={waistData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="var(--color-text-dim)" fontSize={10} />
                <YAxis
                  stroke="var(--color-text-dim)"
                  fontSize={10}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-info)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {bfpData.length > 0 && (
        <Card>
          <div className="flex items-baseline justify-between">
            <h3 className="font-semibold">BF% (Navy)</h3>
            <div className="text-xs text-[var(--color-text-dim)] tabular-nums">
              {bfpData[bfpData.length - 1].value.toFixed(1)}%
            </div>
          </div>
          <div className="mt-2 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bfpData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="var(--color-text-dim)" fontSize={10} />
                <YAxis
                  stroke="var(--color-text-dim)"
                  fontSize={10}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-success)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </>
  )
}

function MeasurementsPane({
  measurements,
}: {
  measurements: Measurement[] | undefined
}) {
  if (!measurements || measurements.length === 0) {
    return (
      <Card>
        <p className="text-sm text-[var(--color-text-dim)]">
          Nema unetih merenja.
        </p>
      </Card>
    )
  }
  const handleDelete = async (id?: number) => {
    if (id === undefined) return
    const ok = window.confirm('Obrisati merenje?')
    if (!ok) return
    await db.measurements.delete(id)
  }

  return (
    <div className="space-y-2">
      {measurements.map((m) => (
        <Card key={m.id} padded={false} className="p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--color-text-faint)]">{m.date}</p>
              <p className="mt-0.5 font-medium">
                <MeasurementLabel m={m} />
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tabular-nums">
                <MeasurementValue m={m} />
              </span>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="text-xs text-[var(--color-text-faint)] active:text-[var(--color-danger)]"
              >
                ✕
              </button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

function MeasurementLabel({ m }: { m: Measurement }) {
  if (m.kind === 'weight') return <>Težina</>
  if (m.kind === 'bfPercent') return <>BF% ({m.method ?? 'method'})</>
  if (m.kind === 'circumference') return <>Obim — {m.field}</>
  if (m.kind === 'skinfold') return <>Skinfold — {m.field}</>
  return <>{m.kind}</>
}

function MeasurementValue({ m }: { m: Measurement }) {
  if (m.valueKg !== undefined) return <>{m.valueKg.toFixed(1)} kg</>
  if (m.valueCm !== undefined) return <>{m.valueCm.toFixed(1)} cm</>
  if (m.valuePercent !== undefined) return <>{m.valuePercent.toFixed(1)} %</>
  if (m.valueMm !== undefined) return <>{m.valueMm.toFixed(1)} mm</>
  return <>—</>
}

function PhotosPane({ photos }: { photos: ProgressPhoto[] | undefined }) {
  const [view, setView] = useState<ProgressPhotoView>('front')
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (file: File) => {
    setUploading(true)
    try {
      const blob = await compressImage(file, 1600, 0.8)
      await db.progressPhotos.add({
        date: todayIsoDate(),
        view,
        blob,
      })
    } catch (e) {
      alert(`Greška pri obradi slike: ${e}`)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id?: number) => {
    if (id === undefined) return
    const ok = window.confirm('Obrisati fotografiju?')
    if (!ok) return
    await db.progressPhotos.delete(id)
  }

  return (
    <>
      <Card>
        <div className="space-y-3">
          <div>
            <p className="text-xs text-[var(--color-text-dim)]">
              Preporučeno: jednom nedeljno u istom osvetljenju i pozi.
            </p>
            <SegmentedControl
              className="mt-2"
              value={view}
              onChange={setView}
              segments={[
                { value: 'front', label: 'Prednja' },
                { value: 'side', label: 'Bočna' },
                { value: 'back', label: 'Zadnja' },
              ]}
            />
          </div>
          <label className="block">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  void handleUpload(file)
                  e.target.value = ''
                }
              }}
            />
            <span className="block">
              <Button fullWidth loading={uploading} type="button" onClick={(e) => {
                e.preventDefault()
                const input = (e.currentTarget.closest('label')?.querySelector('input[type=file]') as HTMLInputElement | null)
                input?.click()
              }}>
                📷 Dodaj fotografiju ({VIEW_LABEL[view]})
              </Button>
            </span>
          </label>
        </div>
      </Card>

      {(!photos || photos.length === 0) ? (
        <Card>
          <p className="text-sm text-[var(--color-text-dim)]">
            Još nema fotografija.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((p) => (
            <PhotoTile key={p.id} photo={p} onDelete={() => handleDelete(p.id)} />
          ))}
        </div>
      )}
    </>
  )
}

function PhotoTile({
  photo,
  onDelete,
}: {
  photo: ProgressPhoto
  onDelete: () => void
}) {
  const url = useMemo(() => URL.createObjectURL(photo.blob), [photo.blob])
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[var(--color-surface-2)]">
      <img src={url} alt={`${photo.view} ${photo.date}`} className="h-full w-full object-cover" />
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
        <p className="text-[10px] text-white tabular-nums">{photo.date}</p>
        <Badge tone="brand" className="mt-0.5">
          {VIEW_LABEL[photo.view]}
        </Badge>
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 text-white text-xs"
        aria-label="Obriši"
      >
        ✕
      </button>
    </div>
  )
}

function AddMeasurementSheet({
  onClose,
  sex,
  heightCm,
  currentWeightKg,
  profileId,
}: {
  onClose: () => void
  sex: 'male' | 'female'
  heightCm: number
  currentWeightKg: number
  profileId: number
}) {
  const [weight, setWeight] = useState<NumOrEmpty>(currentWeightKg)
  const [neck, setNeck] = useState<NumOrEmpty>('')
  const [waist, setWaist] = useState<NumOrEmpty>('')
  const [hips, setHips] = useState<NumOrEmpty>('')
  const [chest, setChest] = useState<NumOrEmpty>('')
  const [bicepL, setBicepL] = useState<NumOrEmpty>('')
  const [bicepR, setBicepR] = useState<NumOrEmpty>('')
  const [thighL, setThighL] = useState<NumOrEmpty>('')
  const [thighR, setThighR] = useState<NumOrEmpty>('')
  const [saving, setSaving] = useState(false)

  const navyBFP =
    typeof waist === 'number' && typeof neck === 'number'
      ? calcNavyBFP(sex, heightCm, waist, neck, typeof hips === 'number' ? hips : undefined)
      : null

  const handleSave = async () => {
    if (typeof weight !== 'number') return
    setSaving(true)
    try {
      const date = todayIsoDate()
      await db.measurements.add({ date, kind: 'weight', valueKg: weight })
      await db.profile.update(profileId, {
        weightKg: weight,
        updatedAt: new Date().toISOString(),
      })

      const circs: Array<[CircumferenceField, NumOrEmpty]> = [
        ['neck', neck],
        ['waistNavel', waist],
        ['hips', hips],
        ['chest', chest],
        ['bicepL', bicepL],
        ['bicepR', bicepR],
        ['thighL', thighL],
        ['thighR', thighR],
      ]
      for (const [field, value] of circs) {
        if (typeof value === 'number') {
          await db.measurements.add({
            date,
            kind: 'circumference',
            field,
            valueCm: value,
          })
        }
      }

      if (navyBFP !== null) {
        await db.measurements.add({
          date,
          kind: 'bfPercent',
          method: 'navy',
          valuePercent: navyBFP,
        })
      }

      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open onClose={onClose} title="Novo merenje">
      <div className="space-y-3 pb-4">
        <NumberInput
          label="Težina"
          value={weight}
          onChange={setWeight}
          min={35}
          max={250}
          step={0.1}
          decimals={1}
          unit="kg"
        />
        <div className="grid grid-cols-2 gap-3">
          <NumberInput
            label="Vrat"
            value={neck}
            onChange={setNeck}
            min={25}
            max={60}
            step={0.5}
            decimals={1}
            unit="cm"
          />
          <NumberInput
            label="Struk"
            value={waist}
            onChange={setWaist}
            min={50}
            max={180}
            step={0.5}
            decimals={1}
            unit="cm"
          />
          <NumberInput
            label="Kukovi"
            value={hips}
            onChange={setHips}
            min={60}
            max={180}
            step={0.5}
            decimals={1}
            unit="cm"
          />
          <NumberInput
            label="Grudi"
            value={chest}
            onChange={setChest}
            min={60}
            max={200}
            step={0.5}
            decimals={1}
            unit="cm"
          />
          <NumberInput
            label="Biceps L"
            value={bicepL}
            onChange={setBicepL}
            min={20}
            max={60}
            step={0.5}
            decimals={1}
            unit="cm"
          />
          <NumberInput
            label="Biceps D"
            value={bicepR}
            onChange={setBicepR}
            min={20}
            max={60}
            step={0.5}
            decimals={1}
            unit="cm"
          />
          <NumberInput
            label="Bedro L"
            value={thighL}
            onChange={setThighL}
            min={35}
            max={90}
            step={0.5}
            decimals={1}
            unit="cm"
          />
          <NumberInput
            label="Bedro D"
            value={thighR}
            onChange={setThighR}
            min={35}
            max={90}
            step={0.5}
            decimals={1}
            unit="cm"
          />
        </div>
        {navyBFP !== null && (
          <div className="rounded-xl bg-[var(--color-brand)]/10 border border-[var(--color-brand)]/30 p-3">
            <p className="text-xs text-[var(--color-text-dim)]">
              Navy BF% (auto-izračunato)
            </p>
            <p className="mt-0.5 text-2xl font-bold tabular-nums text-[var(--color-brand)]">
              {navyBFP.toFixed(1)}%
            </p>
          </div>
        )}
        <Button
          fullWidth
          loading={saving}
          onClick={handleSave}
          disabled={typeof weight !== 'number'}
        >
          Sačuvaj merenje
        </Button>
      </div>
    </Sheet>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  NumberInput,
  SegmentedControl,
  Stepper,
  Stopwatch,
} from '@/components/ui'
import { db } from '@/db/database'
import { useProfile } from '@/db/hooks'
import { todayIsoDate } from '@/lib/utils'
import {
  calcNavyBFP,
  classifyAssessment,
  overallLevelFromScore,
} from '@/lib/formulas'
import type {
  Assessment as AssessmentEntity,
  CircumferenceField,
  FitnessLevel,
} from '@/db/types'

type NumOrEmpty = number | ''

const STEPS = [
  { id: 'intro', title: 'Pre početka' },
  { id: 'strength', title: 'Snaga i izdržljivost' },
  { id: 'mcgill', title: 'McGill Core baterija' },
  { id: 'cardio', title: 'Kardio i koleno' },
  { id: 'measure', title: 'Merenja tela' },
  { id: 'review', title: 'Pregled i klasifikacija' },
] as const

const TOTAL = STEPS.length

const LEVEL_LABEL: Record<FitnessLevel, string> = {
  beginner: 'Početnik',
  intermediate: 'Srednji',
  advanced: 'Napredni',
}

const LEVEL_TONE: Record<FitnessLevel, 'warning' | 'info' | 'success'> = {
  beginner: 'warning',
  intermediate: 'info',
  advanced: 'success',
}

export default function Assessment() {
  const navigate = useNavigate()
  const profile = useProfile()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)

  // Strength / endurance
  const [pushUpMax, setPushUpMax] = useState<NumOrEmpty>('')
  const [pullUpMax, setPullUpMax] = useState<NumOrEmpty>('')
  const [squatBw60s, setSquatBw60s] = useState<NumOrEmpty>('')
  const [plankSec, setPlankSec] = useState<NumOrEmpty>('')
  const [wallSitSec, setWallSitSec] = useState<NumOrEmpty>('')

  // McGill
  const [mcgillFlexor, setMcgillFlexor] = useState<NumOrEmpty>('')
  const [mcgillExtensor, setMcgillExtensor] = useState<NumOrEmpty>('')
  const [sidePlankL, setSidePlankL] = useState<NumOrEmpty>('')
  const [sidePlankR, setSidePlankR] = useState<NumOrEmpty>('')

  // Cardio + knee
  const [bikeWatts, setBikeWatts] = useState<NumOrEmpty>('')
  const [bikeHR, setBikeHR] = useState<NumOrEmpty>('')
  const [kneePain, setKneePain] = useState<'none' | 'mild' | 'moderate' | 'severe'>(
    'mild',
  )
  const [givingWay, setGivingWay] = useState<'yes' | 'no'>('no')
  const [ankleL, setAnkleL] = useState<NumOrEmpty>('')
  const [ankleR, setAnkleR] = useState<NumOrEmpty>('')

  // Measurements
  const [weight, setWeight] = useState<NumOrEmpty>('')
  const [neck, setNeck] = useState<NumOrEmpty>('')
  const [waist, setWaist] = useState<NumOrEmpty>('')
  const [chest, setChest] = useState<NumOrEmpty>('')
  const [hips, setHips] = useState<NumOrEmpty>('')
  const [bicepL, setBicepL] = useState<NumOrEmpty>('')
  const [bicepR, setBicepR] = useState<NumOrEmpty>('')
  const [thighL, setThighL] = useState<NumOrEmpty>('')
  const [thighR, setThighR] = useState<NumOrEmpty>('')

  useEffect(() => {
    if (profile && weight === '') setWeight(profile.weightKg)
  }, [profile, weight])

  const navyBFP = useMemo(() => {
    if (!profile || typeof waist !== 'number' || typeof neck !== 'number') return null
    return calcNavyBFP(
      profile.sex,
      profile.heightCm,
      waist,
      neck,
      typeof hips === 'number' ? hips : undefined,
    )
  }, [profile, waist, neck, hips])

  const assessmentResults = useMemo(
    () => ({
      pushUpMax: typeof pushUpMax === 'number' ? pushUpMax : undefined,
      plankSec: typeof plankSec === 'number' ? plankSec : undefined,
      wallSitSec: typeof wallSitSec === 'number' ? wallSitSec : undefined,
      pullUpMax: typeof pullUpMax === 'number' ? pullUpMax : undefined,
      squatBw60s: typeof squatBw60s === 'number' ? squatBw60s : undefined,
      mcgillFlexorSec: typeof mcgillFlexor === 'number' ? mcgillFlexor : undefined,
      mcgillExtensorSec:
        typeof mcgillExtensor === 'number' ? mcgillExtensor : undefined,
      mcgillSidePlankLeftSec:
        typeof sidePlankL === 'number' ? sidePlankL : undefined,
      mcgillSidePlankRightSec:
        typeof sidePlankR === 'number' ? sidePlankR : undefined,
      bike5MinAvgWatts: typeof bikeWatts === 'number' ? bikeWatts : undefined,
      bike5MinFinalHR: typeof bikeHR === 'number' ? bikeHR : undefined,
      knees: {
        pain: kneePain,
        givingWay6mo: givingWay === 'yes',
      },
      ankleDorsiflexionLCm: typeof ankleL === 'number' ? ankleL : undefined,
      ankleDorsiflexionRCm: typeof ankleR === 'number' ? ankleR : undefined,
    }),
    [
      pushUpMax,
      plankSec,
      wallSitSec,
      pullUpMax,
      squatBw60s,
      mcgillFlexor,
      mcgillExtensor,
      sidePlankL,
      sidePlankR,
      bikeWatts,
      bikeHR,
      kneePain,
      givingWay,
      ankleL,
      ankleR,
    ],
  )

  const classification = useMemo(() => {
    if (!profile) return null
    return classifyAssessment(
      assessmentResults,
      profile.sex,
      profile.ageYears,
      profile.weightKg,
    )
  }, [assessmentResults, profile])

  const overallLevel = classification
    ? overallLevelFromScore(classification.compositeScore)
    : null

  const handleSave = async () => {
    if (!profile?.id || !classification || typeof weight !== 'number') return
    setSaving(true)
    try {
      const date = todayIsoDate()
      const assessment: AssessmentEntity = {
        date,
        weightKg: weight,
        heightCm: profile.heightCm,
        results: assessmentResults,
        circumferences: {
          neck: typeof neck === 'number' ? neck : undefined,
          chest: typeof chest === 'number' ? chest : undefined,
          waistNavel: typeof waist === 'number' ? waist : undefined,
          hips: typeof hips === 'number' ? hips : undefined,
          bicepL: typeof bicepL === 'number' ? bicepL : undefined,
          bicepR: typeof bicepR === 'number' ? bicepR : undefined,
          thighL: typeof thighL === 'number' ? thighL : undefined,
          thighR: typeof thighR === 'number' ? thighR : undefined,
        },
        navyBfPercent: navyBFP ?? undefined,
        classification: classification.classification,
        compositeScore: classification.compositeScore,
      }
      await db.assessments.put(assessment)
      await db.profile.update(profile.id, {
        weightKg: weight,
        updatedAt: new Date().toISOString(),
      })
      await db.measurements.add({
        date,
        kind: 'weight',
        valueKg: weight,
      })
      if (navyBFP != null) {
        await db.measurements.add({
          date,
          kind: 'bfPercent',
          method: 'navy',
          valuePercent: navyBFP,
        })
      }
      const circs: Array<[CircumferenceField, NumOrEmpty]> = [
        ['neck', neck],
        ['chest', chest],
        ['waistNavel', waist],
        ['hips', hips],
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
      navigate('/', { replace: true })
    } finally {
      setSaving(false)
    }
  }

  if (!profile) return null

  const hasACL = profile.injuries.some((i) => i.startsWith('ACL'))

  return (
    <div className="flex min-h-dvh flex-col gap-6 p-4 safe-top safe-x">
      <header className="pt-4">
        <Stepper steps={TOTAL} current={step} />
        <h1 className="mt-4 text-2xl font-bold tracking-tight">
          {STEPS[step].title}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-dim)]">
          Korak {step + 1} od {TOTAL}
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-4">
        {step === 0 && (
          <>
            <Card>
              <h3 className="font-semibold">Šta će se desiti</h3>
              <p className="mt-2 text-sm text-[var(--color-text-dim)] leading-relaxed">
                Prolazimo kroz seriju jednostavnih testova koji mere tvoj trenutni nivo
                snage, izdržljivosti, core stabilnosti, kardio kapaciteta i telesnih
                obima. Rezultati određuju tvoje početne težine u teretani i tempo
                progresije.
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-[var(--color-text-dim)]">
                <li>💪 Snaga — sklekovi, zgibovi, čučnjevi</li>
                <li>⏱️ Izdržljivost — plank, wall sit</li>
                <li>🧘 Core — McGill baterija (4 testa)</li>
                <li>🚴 Kardio — 5 min max na stacionarnom biciklu</li>
                <li>📏 Merenja — struk, vrat, kukovi (Navy BF%)</li>
              </ul>
              <p className="mt-3 text-xs text-[var(--color-text-faint)]">
                Trajanje: ~30-40 minuta sa svim testovima. Možeš preskočiti bilo koji
                test ostavljanjem praznog polja.
              </p>
            </Card>

            {hasACL && (
              <Card className="border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10">
                <div className="flex items-start gap-2">
                  <span className="text-lg">⚠️</span>
                  <div className="text-sm">
                    <p className="font-semibold text-[var(--color-warning)]">
                      ACL upozorenje
                    </p>
                    <p className="mt-1 text-[var(--color-text-dim)]">
                      Squat test radi do paralele (bez dublje pozicije) i STANI odmah ako
                      osetiš bol. Preskoči test ako nisi siguran.
                    </p>
                  </div>
                </div>
              </Card>
            )}

            <Card>
              <h3 className="font-semibold">Pripremi</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-text-dim)]">
                <li>🏃 Dobar warm-up (5 min bicikl ili brza šetnja)</li>
                <li>💧 Čašu vode</li>
                <li>📐 Metar (za obime vrata i struka)</li>
                <li>🚴 Stacionarni bicikl (ako testiraš kardio)</li>
              </ul>
            </Card>
          </>
        )}

        {step === 1 && (
          <>
            <Card>
              <h3 className="font-semibold">Sklekovi do otkaza</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Kontinualni tempo, ruke u širini ramena, grudi ~7 cm iznad poda. Broj do
                prve pauze duže od 2 sekunde.
              </p>
              <div className="mt-3">
                <NumberInput
                  value={pushUpMax}
                  onChange={setPushUpMax}
                  min={0}
                  max={200}
                  unit="reps"
                />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Zgibovi (pull-up) max</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Dead hang → brada preko šipke → full ekstenzija. Bez kipping-a. Ako je 0,
                možeš uneti 0.
              </p>
              <div className="mt-3">
                <NumberInput
                  value={pullUpMax}
                  onChange={setPullUpMax}
                  min={0}
                  max={50}
                  unit="reps"
                />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Bodyweight squat 60 sec</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Max čučnjeva za 60 sek do paralele. {hasACL && 'ACL: STANI na bol, ne forsiraj dublje.'}
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <NumberInput
                  value={squatBw60s}
                  onChange={setSquatBw60s}
                  min={0}
                  max={100}
                  unit="reps"
                />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Plank (prone)</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Laktovi ispod ramena, telo u pravoj liniji. Drži dok ne izgubiš formu.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <NumberInput
                  value={plankSec}
                  onChange={setPlankSec}
                  min={0}
                  max={1800}
                  unit="sec"
                />
                <Stopwatch onApply={(s) => setPlankSec(s)} />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Wall sit (60° fleksije)</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Leđa uz zid, kolena ~90°, stopala u širini kukova. Drži što duže.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <NumberInput
                  value={wallSitSec}
                  onChange={setWallSitSec}
                  min={0}
                  max={900}
                  unit="sec"
                />
                <Stopwatch onApply={(s) => setWallSitSec(s)} />
              </div>
            </Card>
          </>
        )}

        {step === 2 && (
          <>
            <Card className="border-[var(--color-info)]/40 bg-[var(--color-info)]/10">
              <p className="text-sm text-[var(--color-text-dim)]">
                Sva 4 testa se rade sa 5 min pauze između. Cilj: core izdržljivost u sve
                4 ravni.
              </p>
            </Card>

            <Card>
              <h3 className="font-semibold">Fleksorski hold (60° sedeći)</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Sedi sa trupom pod uglom 60° od poda, noge savijene 90°, ruke na grudima.
                Drži.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <NumberInput
                  value={mcgillFlexor}
                  onChange={setMcgillFlexor}
                  min={0}
                  max={600}
                  unit="sec"
                />
                <Stopwatch onApply={(s) => setMcgillFlexor(s)} />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Biering-Sørensen (ekstenzor)</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Licem nadole na klupi, gornji deo tela preko ivice, drži horizontalno.
                Neko mora da ti fiksira noge.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <NumberInput
                  value={mcgillExtensor}
                  onChange={setMcgillExtensor}
                  min={0}
                  max={600}
                  unit="sec"
                />
                <Stopwatch onApply={(s) => setMcgillExtensor(s)} />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Bočni plank — LEVI</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Oslonac na levom laktu, telo u pravoj liniji, gornja noga preko donje.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <NumberInput
                  value={sidePlankL}
                  onChange={setSidePlankL}
                  min={0}
                  max={600}
                  unit="sec"
                />
                <Stopwatch onApply={(s) => setSidePlankL(s)} />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Bočni plank — DESNI</h3>
              <div className="mt-3 flex flex-col gap-2">
                <NumberInput
                  value={sidePlankR}
                  onChange={setSidePlankR}
                  min={0}
                  max={600}
                  unit="sec"
                />
                <Stopwatch onApply={(s) => setSidePlankR(s)} />
              </div>
            </Card>
          </>
        )}

        {step === 3 && (
          <>
            <Card>
              <h3 className="font-semibold">5-min max bicikl</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                5 min warm-up, pa 5 min maksimalno održiv napor. Upiši PROSEK watt-a ako
                imaš monitor (ili brzi ekvivalent: brzina × otpor).
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <NumberInput
                  label="Prosek watts"
                  value={bikeWatts}
                  onChange={setBikeWatts}
                  min={0}
                  max={600}
                  unit="W"
                />
                <NumberInput
                  label="Završni HR"
                  value={bikeHR}
                  onChange={setBikeHR}
                  min={60}
                  max={220}
                  unit="bpm"
                />
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Stanje kolena {hasACL && '(ACL)'}</h3>
              <div className="mt-3 flex flex-col gap-3">
                <SegmentedControl
                  label="Bol tokom aktivnosti"
                  value={kneePain}
                  onChange={setKneePain}
                  segments={[
                    { value: 'none', label: 'Nema' },
                    { value: 'mild', label: 'Blag' },
                    { value: 'moderate', label: 'Umeren' },
                    { value: 'severe', label: 'Jak' },
                  ]}
                />
                <SegmentedControl
                  label="Giving-way epizode u zadnjih 6 meseci"
                  value={givingWay}
                  onChange={setGivingWay}
                  segments={[
                    { value: 'no', label: 'Ne' },
                    { value: 'yes', label: 'Da' },
                  ]}
                />
                {givingWay === 'yes' && hasACL && (
                  <p className="text-xs text-[var(--color-warning)]">
                    ⚠️ Giving-way u poslednjih 6 meseci → klasifikujem te kao "non-coper".
                    Plan će izbegavati slobodne unilateralne leg vežbe prve 2 nedelje.
                  </p>
                )}
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold">Ankle dorsifleksija (knee-to-wall)</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Stopalo perpendikularno zidu, koleno ka zidu bez podizanja pete. Meri
                razmak prsti-zid.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <NumberInput
                  label="Levo"
                  value={ankleL}
                  onChange={setAnkleL}
                  min={0}
                  max={25}
                  step={0.5}
                  decimals={1}
                  unit="cm"
                />
                <NumberInput
                  label="Desno"
                  value={ankleR}
                  onChange={setAnkleR}
                  min={0}
                  max={25}
                  step={0.5}
                  decimals={1}
                  unit="cm"
                />
              </div>
            </Card>
          </>
        )}

        {step === 4 && (
          <>
            <Card>
              <h3 className="font-semibold">Težina i osnovna merenja</h3>
              <p className="mt-1 text-xs text-[var(--color-text-dim)]">
                Najbolje jutarnje merenje natašte.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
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
                <NumberInput
                  label="Vrat (ispod Adamove jab.)"
                  value={neck}
                  onChange={setNeck}
                  min={25}
                  max={60}
                  step={0.5}
                  decimals={1}
                  unit="cm"
                />
                <NumberInput
                  label="Struk (nivo pupka)"
                  value={waist}
                  onChange={setWaist}
                  min={50}
                  max={180}
                  step={0.5}
                  decimals={1}
                  unit="cm"
                />
                <NumberInput
                  label="Kukovi (najšire)"
                  value={hips}
                  onChange={setHips}
                  min={60}
                  max={180}
                  step={0.5}
                  decimals={1}
                  unit="cm"
                />
              </div>
              {navyBFP != null && (
                <div className="mt-4 rounded-xl bg-[var(--color-brand)]/10 border border-[var(--color-brand)]/30 p-3">
                  <p className="text-xs text-[var(--color-text-dim)]">
                    Navy BF% (izračunato)
                  </p>
                  <p className="mt-0.5 text-2xl font-bold tabular-nums text-[var(--color-brand)]">
                    {navyBFP.toFixed(1)}%
                  </p>
                </div>
              )}
            </Card>

            <Card>
              <h3 className="font-semibold">Dodatni obimi (opciono)</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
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
            </Card>
          </>
        )}

        {step === 5 && classification && (
          <>
            {overallLevel && (
              <Card>
                <p className="text-sm text-[var(--color-text-dim)]">Ukupan nivo</p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-3xl font-bold">
                    {LEVEL_LABEL[overallLevel]}
                  </span>
                  <Badge tone={LEVEL_TONE[overallLevel]}>
                    Score {classification.compositeScore.toFixed(2)} / 3
                  </Badge>
                </div>
              </Card>
            )}

            <Card>
              <h3 className="font-semibold mb-3">Klasifikacija po testovima</h3>
              <div className="flex flex-col gap-2 text-sm">
                <ResultRow
                  label="Sklekovi"
                  value={pushUpMax}
                  unit="reps"
                  level={classification.classification.pushUpMax}
                />
                <ResultRow
                  label="Zgibovi"
                  value={pullUpMax}
                  unit="reps"
                  level={classification.classification.pullUpMax}
                />
                <ResultRow
                  label="Squat 60s"
                  value={squatBw60s}
                  unit="reps"
                  level={classification.classification.squatBw60s}
                />
                <ResultRow
                  label="Plank"
                  value={plankSec}
                  unit="sec"
                  level={classification.classification.plankSec}
                />
                <ResultRow
                  label="Wall sit"
                  value={wallSitSec}
                  unit="sec"
                  level={classification.classification.wallSitSec}
                />
                <ResultRow
                  label="McGill flexor"
                  value={mcgillFlexor}
                  unit="sec"
                  level={classification.classification.mcgillFlexorSec}
                />
                <ResultRow
                  label="Biering-Sørensen"
                  value={mcgillExtensor}
                  unit="sec"
                  level={classification.classification.mcgillExtensorSec}
                />
                <ResultRow
                  label="Side plank L"
                  value={sidePlankL}
                  unit="sec"
                  level={classification.classification.mcgillSidePlankLeftSec}
                />
                <ResultRow
                  label="Side plank D"
                  value={sidePlankR}
                  unit="sec"
                  level={classification.classification.mcgillSidePlankRightSec}
                />
                <ResultRow
                  label="Bike 5-min"
                  value={bikeWatts}
                  unit="W"
                  level={classification.classification.bike5MinAvgWatts}
                />
              </div>
            </Card>

            {navyBFP != null && typeof weight === 'number' && (
              <Card>
                <h3 className="font-semibold mb-2">Telesna kompozicija</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-[var(--color-text-dim)]">Težina</p>
                    <p className="text-xl font-bold tabular-nums">
                      {weight.toFixed(1)} kg
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--color-text-dim)]">Navy BF%</p>
                    <p className="text-xl font-bold tabular-nums text-[var(--color-brand)]">
                      {navyBFP.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </Card>
            )}

            <p className="text-xs text-[var(--color-text-faint)] text-center">
              Assessment će biti sačuvan i iskorišćen za generisanje plana treninga sa
              preciznim početnim težinama.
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
        {step < TOTAL - 1 ? (
          <Button fullWidth onClick={() => setStep((s) => s + 1)}>
            {step === 0 ? 'Počni' : 'Dalje'}
          </Button>
        ) : (
          <Button
            fullWidth
            loading={saving}
            onClick={handleSave}
            disabled={typeof weight !== 'number'}
          >
            Sačuvaj assessment
          </Button>
        )}
      </div>
    </div>
  )
}

function ResultRow({
  label,
  value,
  unit,
  level,
}: {
  label: string
  value: NumOrEmpty
  unit: string
  level?: FitnessLevel
}) {
  const hasValue = typeof value === 'number'
  return (
    <div className="flex items-center justify-between">
      <span className="text-[var(--color-text-dim)]">{label}</span>
      <div className="flex items-center gap-2">
        <span className="tabular-nums font-medium">
          {hasValue ? `${value} ${unit}` : '—'}
        </span>
        {level ? (
          <Badge tone={LEVEL_TONE[level]}>{LEVEL_LABEL[level]}</Badge>
        ) : null}
      </div>
    </div>
  )
}

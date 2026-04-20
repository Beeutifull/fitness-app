import type {
  ActivityLevel,
  AssessmentResults,
  FitnessLevel,
  Sex,
} from '@/db/types'

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

/**
 * Mifflin-St Jeor BMR.
 * Muškarci: 10*kg + 6.25*cm - 5*god + 5
 * Žene:     10*kg + 6.25*cm - 5*god - 161
 */
export function calcBMR(sex: Sex, weightKg: number, heightCm: number, ageYears: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears
  return Math.round(base + (sex === 'male' ? 5 : -161))
}

export function calcTDEE(bmr: number, activity: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_FACTORS[activity])
}

export interface MacroTargets {
  calories: number
  proteinG: number
  fatG: number
  carbsG: number
  waterMl: number
  deficitKcal: number
}

export interface MacroInput {
  sex: Sex
  weightKg: number
  heightCm: number
  ageYears: number
  activity: ActivityLevel
  aggressive: boolean
  proteinPerKg?: number
  fatPerKg?: number
}

/**
 * Izračunaj dnevne makroe za cut.
 * Agresivni mod: deficit ~1200-1300 kcal/dan, fat 0.7 g/kg, protein 2.4 g/kg.
 * Konzervativni mod: deficit ~1000 kcal, fat 0.9 g/kg, protein 2.2 g/kg.
 */
export function calcMacroTargets({
  sex,
  weightKg,
  heightCm,
  ageYears,
  activity,
  aggressive,
  proteinPerKg,
  fatPerKg,
}: MacroInput): MacroTargets {
  const bmr = calcBMR(sex, weightKg, heightCm, ageYears)
  const tdee = calcTDEE(bmr, activity)

  const proteinG = Math.round(weightKg * (proteinPerKg ?? (aggressive ? 2.4 : 2.2)))
  const fatG = Math.round(weightKg * (fatPerKg ?? (aggressive ? 0.7 : 0.9)))

  const deficit = aggressive ? 1250 : 1000
  const calories = Math.max(bmr + 200, tdee - deficit)

  const proteinKcal = proteinG * 4
  const fatKcal = fatG * 9
  const carbsKcal = Math.max(0, calories - proteinKcal - fatKcal)
  const carbsG = Math.round(carbsKcal / 4)

  const waterMl = Math.round(weightKg * 40)

  return {
    calories,
    proteinG,
    fatG,
    carbsG,
    waterMl,
    deficitKcal: tdee - calories,
  }
}

/**
 * Navy method BF% za muškarce (metrički, cm).
 * BF% = 495 / (1.0324 - 0.19077*log10(waist - neck) + 0.15456*log10(height)) - 450
 * Za žene: 495 / (1.29579 - 0.35004*log10(waist + hip - neck) + 0.22100*log10(height)) - 450
 */
export function calcNavyBFP(
  sex: Sex,
  heightCm: number,
  waistCm: number,
  neckCm: number,
  hipCm?: number,
): number | null {
  if (sex === 'female' && (hipCm === undefined || hipCm <= 0)) return null
  const log10 = Math.log10
  if (sex === 'male') {
    if (waistCm <= neckCm) return null
    const bd = 1.0324 - 0.19077 * log10(waistCm - neckCm) + 0.15456 * log10(heightCm)
    if (bd <= 0) return null
    return Math.round((495 / bd - 450) * 10) / 10
  } else {
    const combined = waistCm + (hipCm ?? 0) - neckCm
    if (combined <= 0) return null
    const bd = 1.29579 - 0.35004 * log10(combined) + 0.221 * log10(heightCm)
    if (bd <= 0) return null
    return Math.round((495 / bd - 450) * 10) / 10
  }
}

/**
 * Klasifikacija push-up rezultata za muškarca 30-39 (ACSM norme).
 */
export function classifyPushUp(reps: number, age: number, sex: Sex): FitnessLevel {
  // Za sada samo muški 30-39; kasnije ekspanzija na druge grupe.
  void age
  void sex
  if (reps >= 27) return 'advanced'
  if (reps >= 15) return 'intermediate'
  return 'beginner'
}

export function classifyPlank(sec: number): FitnessLevel {
  if (sec >= 120) return 'advanced'
  if (sec >= 60) return 'intermediate'
  return 'beginner'
}

export function classifyWallSit(sec: number): FitnessLevel {
  if (sec >= 90) return 'advanced'
  if (sec >= 60) return 'intermediate'
  return 'beginner'
}

export function classifyPullUp(reps: number): FitnessLevel {
  if (reps >= 8) return 'advanced'
  if (reps >= 4) return 'intermediate'
  return 'beginner'
}

export function classifySquat60s(reps: number): FitnessLevel {
  if (reps >= 40) return 'advanced'
  if (reps >= 22) return 'intermediate'
  return 'beginner'
}

export function classifyMcGillFlexor(sec: number): FitnessLevel {
  if (sec >= 150) return 'advanced'
  if (sec >= 90) return 'intermediate'
  return 'beginner'
}

export function classifyMcGillExtensor(sec: number): FitnessLevel {
  if (sec >= 150) return 'advanced'
  if (sec >= 90) return 'intermediate'
  return 'beginner'
}

export function classifyMcGillSidePlank(sec: number): FitnessLevel {
  if (sec >= 100) return 'advanced'
  if (sec >= 60) return 'intermediate'
  return 'beginner'
}

export function classifyBikeWatts(watts: number, weightKg: number): FitnessLevel {
  const wattsPerKg = watts / weightKg
  if (wattsPerKg >= 3.5) return 'advanced'
  if (wattsPerKg >= 2.5) return 'intermediate'
  return 'beginner'
}

const SCORE_MAP: Record<FitnessLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
}

export function classifyAssessment(
  results: AssessmentResults,
  sex: Sex,
  age: number,
  weightKg: number,
): {
  classification: Partial<Record<keyof AssessmentResults, FitnessLevel>>
  compositeScore: number
} {
  const classification: Partial<Record<keyof AssessmentResults, FitnessLevel>> = {}
  const scores: number[] = []

  if (results.pushUpMax !== undefined) {
    classification.pushUpMax = classifyPushUp(results.pushUpMax, age, sex)
    scores.push(SCORE_MAP[classification.pushUpMax])
  }
  if (results.plankSec !== undefined) {
    classification.plankSec = classifyPlank(results.plankSec)
    scores.push(SCORE_MAP[classification.plankSec])
  }
  if (results.wallSitSec !== undefined) {
    classification.wallSitSec = classifyWallSit(results.wallSitSec)
    scores.push(SCORE_MAP[classification.wallSitSec])
  }
  if (results.pullUpMax !== undefined) {
    classification.pullUpMax = classifyPullUp(results.pullUpMax)
    scores.push(SCORE_MAP[classification.pullUpMax])
  }
  if (results.squatBw60s !== undefined) {
    classification.squatBw60s = classifySquat60s(results.squatBw60s)
    scores.push(SCORE_MAP[classification.squatBw60s])
  }
  if (results.mcgillFlexorSec !== undefined) {
    classification.mcgillFlexorSec = classifyMcGillFlexor(results.mcgillFlexorSec)
    scores.push(SCORE_MAP[classification.mcgillFlexorSec])
  }
  if (results.mcgillExtensorSec !== undefined) {
    classification.mcgillExtensorSec = classifyMcGillExtensor(results.mcgillExtensorSec)
    scores.push(SCORE_MAP[classification.mcgillExtensorSec])
  }
  if (results.mcgillSidePlankLeftSec !== undefined) {
    classification.mcgillSidePlankLeftSec = classifyMcGillSidePlank(
      results.mcgillSidePlankLeftSec,
    )
    scores.push(SCORE_MAP[classification.mcgillSidePlankLeftSec])
  }
  if (results.mcgillSidePlankRightSec !== undefined) {
    classification.mcgillSidePlankRightSec = classifyMcGillSidePlank(
      results.mcgillSidePlankRightSec,
    )
    scores.push(SCORE_MAP[classification.mcgillSidePlankRightSec])
  }
  if (results.bike5MinAvgWatts !== undefined) {
    classification.bike5MinAvgWatts = classifyBikeWatts(results.bike5MinAvgWatts, weightKg)
    scores.push(SCORE_MAP[classification.bike5MinAvgWatts])
  }

  const compositeScore = scores.length
    ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100
    : 0

  return { classification, compositeScore }
}

export function overallLevelFromScore(score: number): FitnessLevel {
  if (score >= 2.5) return 'advanced'
  if (score >= 1.7) return 'intermediate'
  return 'beginner'
}

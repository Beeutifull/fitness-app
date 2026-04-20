export type Sex = 'male' | 'female'

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active'

export interface Profile {
  id?: number
  sex: Sex
  ageYears: number
  birthDate?: string
  heightCm: number
  weightKg: number
  goalWeightKg: number
  goalDate: string
  aggressiveMode: boolean
  activityLevel: ActivityLevel
  calorieTarget: number
  proteinG: number
  fatG: number
  carbsG: number
  waterMl: number
  stepsTarget: number
  injuries: string[]
  dietaryNotes: string[]
  onboardedAt?: string
  createdAt: string
  updatedAt: string
}

export interface Day {
  id?: number
  date: string
  stepsCount: number
  waterMl: number
  weightKgMorning?: number
  notes?: string
}

export type WorkoutSplit =
  | 'push-a'
  | 'pull-a'
  | 'legs-a'
  | 'push-b'
  | 'pull-b'
  | 'legs-b'
  | 'cardio-hiit'
  | 'cardio-zone2'
  | 'rest'
  | 'custom'

export interface Workout {
  id?: number
  dayId: number
  date: string
  plannedDate: string
  startedAt?: string
  completedAt?: string
  splitType: WorkoutSplit
  week: number
  rpeOverall?: number
  notes?: string
}

export interface ExerciseSet {
  id?: number
  workoutId: number
  exerciseId: string
  exerciseName: string
  order: number
  setNumber: number
  targetReps?: string
  targetWeightKg?: number
  weightKg: number
  reps: number
  rpe?: number
  restSec?: number
  isWarmup: boolean
  completed: boolean
  completedAt?: string
  notes?: string
}

export type MealType =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'preworkout'
  | 'postworkout'
  | 'other'

export interface MealItem {
  foodId?: number
  customName?: string
  quantityGrams: number
  kcal: number
  proteinG: number
  fatG: number
  carbsG: number
  fiberG: number
}

export interface Meal {
  id?: number
  dayId: number
  date: string
  eatenAt: string
  mealType: MealType
  items: MealItem[]
  totalKcal: number
  totalProteinG: number
  totalFatG: number
  totalCarbsG: number
  totalFiberG: number
  notes?: string
}

export type FoodSource = 'off' | 'usda' | 'manual' | 'custom' | 'recipe'

export interface Food {
  id?: number
  barcode?: string
  source: FoodSource
  sourceId?: string
  name: string
  brand?: string
  kcal100: number
  protein100: number
  fat100: number
  carbs100: number
  fiber100: number
  sugar100?: number
  saturated100?: number
  servingSizeG?: number
  servingLabel?: string
  favorite: boolean
  createdAt: string
}

export type CircumferenceField =
  | 'neck'
  | 'chest'
  | 'waistNavel'
  | 'hips'
  | 'thighL'
  | 'thighR'
  | 'calfL'
  | 'calfR'
  | 'bicepL'
  | 'bicepR'
  | 'forearmL'
  | 'forearmR'

export type SkinfoldSite =
  | 'chest'
  | 'midaxillary'
  | 'tricep'
  | 'subscapular'
  | 'abdomen'
  | 'suprailiac'
  | 'thigh'

export type MeasurementKind = 'weight' | 'circumference' | 'skinfold' | 'bfPercent'

export interface Measurement {
  id?: number
  date: string
  kind: MeasurementKind
  field?: CircumferenceField | SkinfoldSite | 'total'
  valueKg?: number
  valueCm?: number
  valueMm?: number
  valuePercent?: number
  method?: 'navy' | 'skinfold7' | 'skinfold3' | 'bia' | 'dexa'
  notes?: string
}

export type ProgressPhotoView = 'front' | 'side' | 'back'

export interface ProgressPhoto {
  id?: number
  date: string
  view: ProgressPhotoView
  blob: Blob
  notes?: string
}

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced'

export interface AssessmentResults {
  pushUpMax?: number
  pushUp60s?: number
  plankSec?: number
  wallSitSec?: number
  pullUpMax?: number
  squatBw60s?: number
  mcgillFlexorSec?: number
  mcgillExtensorSec?: number
  mcgillSidePlankLeftSec?: number
  mcgillSidePlankRightSec?: number
  bike5MinAvgWatts?: number
  bike5MinFinalHR?: number
  knees: {
    pain: 'none' | 'mild' | 'moderate' | 'severe'
    givingWay6mo: boolean
  }
  ankleDorsiflexionLCm?: number
  ankleDorsiflexionRCm?: number
}

export interface AssessmentCircumferences {
  neck?: number
  chest?: number
  waistNavel?: number
  hips?: number
  thighL?: number
  thighR?: number
  calfL?: number
  calfR?: number
  bicepL?: number
  bicepR?: number
}

export interface Assessment {
  id?: number
  date: string
  weightKg: number
  heightCm: number
  results: AssessmentResults
  circumferences?: AssessmentCircumferences
  navyBfPercent?: number
  classification: Partial<Record<keyof AssessmentResults, FitnessLevel>>
  compositeScore?: number
  notes?: string
}

export type ExerciseLevel = 'beginner' | 'intermediate' | 'expert'
export type ExerciseForce = 'push' | 'pull' | 'static'
export type ExerciseMechanic = 'compound' | 'isolation'

export interface ExerciseCatalogItem {
  id?: number
  externalId: string
  name: string
  primaryMuscles: string[]
  secondaryMuscles: string[]
  equipment?: string
  level: ExerciseLevel
  force?: ExerciseForce
  mechanic?: ExerciseMechanic
  category: string
  instructions: string[]
  images: string[]
  gifUrl?: string
  aclSafe: boolean
  aclNote?: string
}

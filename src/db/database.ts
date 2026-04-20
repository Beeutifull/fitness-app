import Dexie, { type Table } from 'dexie'
import type {
  Assessment,
  Day,
  ExerciseCatalogItem,
  ExerciseSet,
  Food,
  Meal,
  Measurement,
  Profile,
  ProgressPhoto,
  Workout,
} from './types'

export const PROFILE_ID = 1

export class FitnessDB extends Dexie {
  profile!: Table<Profile, number>
  days!: Table<Day, number>
  workouts!: Table<Workout, number>
  exerciseSets!: Table<ExerciseSet, number>
  meals!: Table<Meal, number>
  foods!: Table<Food, number>
  measurements!: Table<Measurement, number>
  progressPhotos!: Table<ProgressPhoto, number>
  assessments!: Table<Assessment, number>
  exercisesCatalog!: Table<ExerciseCatalogItem, number>

  constructor() {
    super('fitness-app')
    this.version(1).stores({
      profile: '++id',
      days: '++id, &date',
      workouts: '++id, dayId, date, plannedDate, week, splitType, [date+splitType]',
      exerciseSets:
        '++id, workoutId, exerciseId, [workoutId+order], [workoutId+setNumber], [exerciseId+completedAt]',
      meals: '++id, dayId, date, eatenAt, mealType, [date+mealType]',
      foods: '++id, barcode, name, source, favorite',
      measurements: '++id, date, kind, [date+kind+field]',
      progressPhotos: '++id, date, view, [date+view]',
      assessments: '++id, &date',
      exercisesCatalog:
        '++id, &externalId, name, level, equipment, category, *primaryMuscles, aclSafe',
    })
  }
}

export const db = new FitnessDB()

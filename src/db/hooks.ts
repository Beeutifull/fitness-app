import { useLiveQuery } from 'dexie-react-hooks'
import { db, PROFILE_ID } from './database'
import { todayIsoDate } from '@/lib/utils'
import type { Day } from './types'

export function useProfile() {
  return useLiveQuery(async () => {
    const p = await db.profile.get(PROFILE_ID)
    return p ?? null
  }, [])
}

export function useDay(date: string) {
  return useLiveQuery(() => db.days.where('date').equals(date).first(), [date])
}

export function useTodayDay() {
  return useLiveQuery(() => db.days.where('date').equals(todayIsoDate()).first(), [])
}

export function useTodayMeals() {
  return useLiveQuery(async () => {
    const day = await db.days.where('date').equals(todayIsoDate()).first()
    if (!day?.id) return []
    return db.meals.where('dayId').equals(day.id).sortBy('eatenAt')
  }, [])
}

export function useTodayWorkout() {
  return useLiveQuery(async () => {
    const day = await db.days.where('date').equals(todayIsoDate()).first()
    if (!day?.id) return null
    return db.workouts.where('dayId').equals(day.id).first()
  }, [])
}

export function useLatestAssessment() {
  return useLiveQuery(
    () => db.assessments.orderBy('date').reverse().first(),
    [],
  )
}

export function useHasPlan() {
  return useLiveQuery(async () => (await db.workouts.count()) > 0, [])
}

export function useWorkoutSets(workoutId: number | undefined) {
  return useLiveQuery(async () => {
    if (workoutId === undefined) return []
    return db.exerciseSets
      .where('workoutId')
      .equals(workoutId)
      .sortBy('order')
  }, [workoutId])
}

export interface DailyTotals {
  kcal: number
  protein: number
  fat: number
  carbs: number
  fiber: number
  waterMl: number
  stepsCount: number
}

export function useTodayTotals(): DailyTotals | undefined {
  return useLiveQuery(async () => {
    const day = await db.days.where('date').equals(todayIsoDate()).first()
    const base: DailyTotals = {
      kcal: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      waterMl: day?.waterMl ?? 0,
      stepsCount: day?.stepsCount ?? 0,
    }
    if (!day?.id) return base
    const meals = await db.meals.where('dayId').equals(day.id).toArray()
    for (const m of meals) {
      base.kcal += m.totalKcal
      base.protein += m.totalProteinG
      base.fat += m.totalFatG
      base.carbs += m.totalCarbsG
      base.fiber += m.totalFiberG
    }
    return base
  }, [])
}

export function useRecentFoods(limit = 10) {
  return useLiveQuery(async () => {
    return db.foods.orderBy('createdAt').reverse().limit(limit).toArray()
  }, [limit])
}

export function useFavoriteFoods() {
  return useLiveQuery(async () => {
    return db.foods.where('favorite').equals(1).toArray()
  }, [])
}

export function useCatalogExercise(templateId: string | undefined) {
  return useLiveQuery(async () => {
    if (!templateId) return null
    const { TEMPLATE_TO_FEDB } = await import('@/lib/exercises/mapping')
    const mappedId = TEMPLATE_TO_FEDB[templateId]
    if (!mappedId) return null
    const found = await db.exercisesCatalog
      .where('externalId')
      .equals(mappedId)
      .first()
    return found ?? null
  }, [templateId])
}

export function useRecentMeasurements(kind: 'weight' | 'circumference' | 'bfPercent', limit = 30) {
  return useLiveQuery(
    () =>
      db.measurements
        .where('kind')
        .equals(kind)
        .reverse()
        .limit(limit)
        .sortBy('date'),
    [kind, limit],
  )
}

export async function ensureDay(date: string): Promise<number> {
  const existing = await db.days.where('date').equals(date).first()
  if (existing?.id !== undefined) return existing.id
  const partial: Day = { date, stepsCount: 0, waterMl: 0 }
  return db.days.add(partial)
}

export async function ensureTodayDay(): Promise<number> {
  return ensureDay(todayIsoDate())
}

import { db } from '@/db/database'
import { ensureDay } from '@/db/hooks'
import type { FitnessLevel, WorkoutSplit } from '@/db/types'
import { TEMPLATES, WEEKLY_ORDER } from './templates'
import { computeStartingWeight } from './startingWeights'

export interface PlannedExercise {
  exerciseId: string
  exerciseName: string
  order: number
  sets: number
  targetReps: string
  targetWeightKg: number
  restSec: number
  isWarmup: boolean
  notes?: string
}

export interface PlannedWorkout {
  plannedDate: string
  week: number
  splitType: WorkoutSplit
  exercises: PlannedExercise[]
  notes?: string
}

export interface GeneratePlanParams {
  startDate: Date
  weeks: number
  level: FitnessLevel
  bodyweightKg: number
}

function formatYYYYMMDD(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Accumulation → deload → intensification progression.
 *  Week 1: 1.00 × baseSets (RPE 7)
 *  Week 2: 1.10
 *  Week 3: 1.20
 *  Week 4: 1.25 (peak)
 *  Week 5: 0.60 (DELOAD, −40%)
 *  Week 6: 1.00
 *  Week 7: 1.10
 *  Week 8: 1.15 (peak / test)
 */
function volumeMultiplierForWeek(week: number): number {
  const table: Record<number, number> = {
    1: 1.0,
    2: 1.1,
    3: 1.2,
    4: 1.25,
    5: 0.6,
    6: 1.0,
    7: 1.1,
    8: 1.15,
  }
  return table[week] ?? 1.0
}

export function generatePlan(params: GeneratePlanParams): PlannedWorkout[] {
  const { startDate, weeks, level } = params
  const workouts: PlannedWorkout[] = []
  const start = new Date(startDate)
  start.setHours(0, 0, 0, 0)

  for (let week = 1; week <= weeks; week++) {
    const mult = volumeMultiplierForWeek(week)
    const isDeload = week === 5

    for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
      const date = new Date(start)
      date.setDate(start.getDate() + (week - 1) * 7 + dayIdx)
      const iso = formatYYYYMMDD(date)
      const splitType = WEEKLY_ORDER[dayIdx]

      if (splitType === 'rest' || splitType === 'custom') {
        workouts.push({
          plannedDate: iso,
          week,
          splitType,
          exercises: [],
          notes: isDeload ? 'Deload nedelja — maksimalna rekuperacija' : 'Aktivan odmor — lagani bicikl ili šetnja',
        })
        continue
      }

      if (splitType === 'cardio-hiit' || splitType === 'cardio-zone2') {
        continue
      }

      const template = TEMPLATES[splitType]
      if (!template) continue

      const exercises: PlannedExercise[] = template.exercises.map((ex, idx) => {
        const sets = Math.max(1, Math.round(ex.baseSets * mult))
        const startingWeight = computeStartingWeight(ex.id, level)
        const deloadedWeight = isDeload && startingWeight > 0
          ? Math.round(startingWeight * 0.7)
          : startingWeight
        return {
          exerciseId: ex.id,
          exerciseName: ex.name,
          order: idx,
          sets,
          targetReps: ex.repsRange,
          targetWeightKg: deloadedWeight,
          restSec: ex.restSec,
          isWarmup: ex.category === 'prehab',
          notes: ex.aclNote ?? ex.notes,
        }
      })

      const weekNote = isDeload
        ? 'DELOAD: lakše težine, RPE 6. Fokus na tehniku i recovery.'
        : week <= 4
        ? `Nedelja ${week}/4 akumulacija — RPE ${6 + week}`
        : `Nedelja ${week - 5}/3 intenzifikacija — RPE ${7 + (week - 5)}`

      workouts.push({
        plannedDate: iso,
        week,
        splitType,
        exercises,
        notes: weekNote,
      })
    }
  }

  return workouts
}

export async function savePlan(plan: PlannedWorkout[]): Promise<number> {
  let savedCount = 0
  await db.transaction('rw', db.days, db.workouts, db.exerciseSets, async () => {
    for (const w of plan) {
      if (w.exercises.length === 0) continue
      const dayId = await ensureDay(w.plannedDate)
      const workoutId = await db.workouts.add({
        dayId,
        date: w.plannedDate,
        plannedDate: w.plannedDate,
        splitType: w.splitType,
        week: w.week,
        notes: w.notes,
      })
      for (const ex of w.exercises) {
        for (let setNum = 1; setNum <= ex.sets; setNum++) {
          await db.exerciseSets.add({
            workoutId: workoutId as number,
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            order: ex.order,
            setNumber: setNum,
            targetReps: ex.targetReps,
            targetWeightKg: ex.targetWeightKg,
            weightKg: 0,
            reps: 0,
            isWarmup: ex.isWarmup,
            completed: false,
            restSec: ex.restSec,
            notes: ex.notes,
          })
        }
      }
      savedCount++
    }
  })
  return savedCount
}

export async function clearPlan(): Promise<void> {
  await db.transaction('rw', db.workouts, db.exerciseSets, async () => {
    await db.exerciseSets.clear()
    await db.workouts.clear()
  })
}

export async function hasGeneratedPlan(): Promise<boolean> {
  const count = await db.workouts.count()
  return count > 0
}

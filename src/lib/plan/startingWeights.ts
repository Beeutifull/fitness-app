import type { FitnessLevel } from '@/db/types'

const TABLE: Record<string, Partial<Record<FitnessLevel, number>>> = {
  'barbell-bench-press': { beginner: 40, intermediate: 60, advanced: 80 },
  'incline-db-press': { beginner: 12, intermediate: 22, advanced: 32 },
  'seated-db-shoulder-press': { beginner: 10, intermediate: 18, advanced: 26 },
  'cable-crossover': { beginner: 10, intermediate: 14, advanced: 20 },
  'db-lateral-raise': { beginner: 5, intermediate: 8, advanced: 12 },
  'db-lateral-raise-high': { beginner: 5, intermediate: 8, advanced: 12 },
  'triceps-pushdown': { beginner: 20, intermediate: 30, advanced: 45 },
  'overhead-triceps-ext': { beginner: 12, intermediate: 20, advanced: 30 },

  'lat-pulldown': { beginner: 40, intermediate: 60, advanced: 80 },
  'lat-pulldown-neutral': { beginner: 40, intermediate: 60, advanced: 80 },
  'chest-supported-row': { beginner: 25, intermediate: 45, advanced: 65 },
  'single-arm-db-row': { beginner: 16, intermediate: 28, advanced: 40 },
  'face-pull': { beginner: 18, intermediate: 28, advanced: 40 },
  'barbell-curl': { beginner: 20, intermediate: 32, advanced: 45 },
  'hammer-curl': { beginner: 8, intermediate: 14, advanced: 22 },
  'incline-db-curl': { beginner: 7, intermediate: 12, advanced: 18 },
  'preacher-curl': { beginner: 15, intermediate: 25, advanced: 35 },

  'leg-press': { beginner: 80, intermediate: 140, advanced: 200 },
  'goblet-box-squat': { beginner: 12, intermediate: 20, advanced: 32 },
  'reverse-lunge-db': { beginner: 8, intermediate: 14, advanced: 22 },
  'leg-extension-partial': { beginner: 20, intermediate: 35, advanced: 55 },
  'lying-leg-curl': { beginner: 20, intermediate: 35, advanced: 55 },
  'standing-calf-raise': { beginner: 40, intermediate: 70, advanced: 110 },
  'seated-calf-raise': { beginner: 30, intermediate: 55, advanced: 90 },

  'standing-overhead-press': { beginner: 30, intermediate: 45, advanced: 60 },
  'incline-bench-press': { beginner: 30, intermediate: 50, advanced: 70 },
  'machine-chest-press': { beginner: 30, intermediate: 55, advanced: 80 },
  'cable-rear-delt-fly': { beginner: 8, intermediate: 14, advanced: 22 },
  'close-grip-bench': { beginner: 30, intermediate: 50, advanced: 70 },

  'trap-bar-deadlift': { beginner: 60, intermediate: 100, advanced: 140 },
  'pendlay-row': { beginner: 40, intermediate: 60, advanced: 85 },
  'seated-cable-row': { beginner: 35, intermediate: 60, advanced: 85 },

  'barbell-hip-thrust': { beginner: 50, intermediate: 90, advanced: 140 },
  'romanian-deadlift': { beginner: 40, intermediate: 70, advanced: 110 },
  'seated-leg-curl': { beginner: 25, intermediate: 45, advanced: 65 },
  'back-extension-45': { beginner: 0, intermediate: 10, advanced: 20 },
  'cable-kickback': { beginner: 8, intermediate: 14, advanced: 22 },
}

export function computeStartingWeight(
  exerciseId: string,
  level: FitnessLevel,
): number {
  return TABLE[exerciseId]?.[level] ?? 0
}

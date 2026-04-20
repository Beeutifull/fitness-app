/**
 * Mapping između template ID-jeva (iz plan/templates.ts) i free-exercise-db ID-jeva.
 * Free-exercise-db ID-jevi su slugovi u SnakeCase_format (yuhonas/free-exercise-db).
 * Neki ID-jevi mogu ne postojati u aktuelnoj bazi — catalog loader radi fallback na
 * pretragu po imenu.
 */
export const TEMPLATE_TO_FEDB: Record<string, string> = {
  'barbell-bench-press': 'Barbell_Bench_Press_-_Medium_Grip',
  'incline-db-press': 'Incline_Dumbbell_Press',
  'seated-db-shoulder-press': 'Seated_Dumbbell_Press',
  'cable-crossover': 'Cable_Crossover',
  'db-lateral-raise': 'Side_Lateral_Raise',
  'db-lateral-raise-high': 'Side_Lateral_Raise',
  'triceps-pushdown': 'Triceps_Pushdown',
  'overhead-triceps-ext': 'Cable_Rope_Overhead_Triceps_Extension',

  'lat-pulldown': 'Wide-Grip_Lat_Pulldown',
  'lat-pulldown-neutral': 'Lat_Pulldown',
  'chest-supported-row': 'T-Bar_Row_with_Handle',
  'single-arm-db-row': 'One-Arm_Dumbbell_Row',
  'face-pull': 'Face_Pull',
  'barbell-curl': 'Barbell_Curl',
  'hammer-curl': 'Hammer_Curls',
  'incline-db-curl': 'Incline_Dumbbell_Curl',
  'preacher-curl': 'Preacher_Curl',

  'leg-press': 'Leg_Press',
  'goblet-box-squat': 'Dumbbell_Squat',
  'reverse-lunge-db': 'Dumbbell_Lunges',
  'leg-extension-partial': 'Leg_Extensions',
  'lying-leg-curl': 'Lying_Leg_Curls',
  'standing-calf-raise': 'Standing_Barbell_Calf_Raise',
  'seated-calf-raise': 'Seated_Calf_Raise',
  'plank-weighted': 'Plank',

  'standing-overhead-press': 'Standing_Military_Press',
  'incline-bench-press': 'Barbell_Incline_Bench_Press_-_Medium-Grip',
  'machine-chest-press': 'Machine_Bench_Press',
  'cable-rear-delt-fly': 'Reverse_Machine_Flyes',
  'close-grip-bench': 'Close-Grip_Barbell_Bench_Press',

  'trap-bar-deadlift': 'Trap_Bar_Deadlift',
  'pendlay-row': 'Bent_Over_Barbell_Row',
  'seated-cable-row': 'Seated_Cable_Rows',

  'barbell-hip-thrust': 'Barbell_Glute_Bridge',
  'romanian-deadlift': 'Romanian_Deadlift',
  'seated-leg-curl': 'Seated_Leg_Curl',
  'back-extension-45': 'Back_Extensions',
  'cable-kickback': 'Glute_Kickback',
  'pallof-press': 'Pallof_Press',

  // Prehab
  'glute-bridge': 'Glute_Bridge',
  'banded-clamshell': 'Clamshells',
  'banded-lateral-walk': 'Monster_Walk',
  'terminal-knee-extension': 'Terminal_Knee_Extension',
  'wall-sit-60': 'Wall_Sit',
}

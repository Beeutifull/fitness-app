import { db } from '@/db/database'
import type { ExerciseCatalogItem, ExerciseLevel, ExerciseForce, ExerciseMechanic } from '@/db/types'
import { TEMPLATE_TO_FEDB } from './mapping'

const JSON_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json'
const IMAGE_CDN = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises'

interface FreeExerciseDbItem {
  id: string
  name: string
  force: ExerciseForce | null
  level: ExerciseLevel
  mechanic: ExerciseMechanic | null
  equipment: string | null
  primaryMuscles: string[]
  secondaryMuscles: string[]
  instructions: string[]
  category: string
  images: string[]
}

const ACL_UNSAFE_PATTERNS = [
  'jump',
  'box jump',
  'depth jump',
  'plyo',
  'bulgarian split squat',
  'walking lunge',
  'forward lunge',
  'pistol squat',
  'sissy squat',
  'back squat', // heavy variant not ACL-friendly; box squat OK but may share name
  'deadlift', // conventional; trap bar variant is usable
]

function isAclSafe(ex: FreeExerciseDbItem): boolean {
  const n = ex.name.toLowerCase()
  for (const pat of ACL_UNSAFE_PATTERNS) {
    if (n.includes(pat)) {
      if (pat === 'back squat' && n.includes('box')) continue
      if (pat === 'deadlift' && (n.includes('trap') || n.includes('romanian') || n.includes('stiff'))) continue
      return false
    }
  }
  return true
}

function aclNoteFor(ex: FreeExerciseDbItem): string | undefined {
  if (isAclSafe(ex)) return undefined
  return 'Nije preporučeno sa pokidanim ACL-om. Traži zamenu u planu.'
}

export async function isCatalogLoaded(): Promise<boolean> {
  return (await db.exercisesCatalog.count()) > 0
}

export async function loadCatalogIfNeeded(): Promise<number> {
  const count = await db.exercisesCatalog.count()
  if (count > 0) return count

  const res = await fetch(JSON_URL)
  if (!res.ok) {
    throw new Error(`Fetch exercise catalog failed: ${res.status}`)
  }
  const payload = (await res.json()) as
    | { exercises: FreeExerciseDbItem[] }
    | FreeExerciseDbItem[]
  const items = Array.isArray(payload) ? payload : payload.exercises

  const entries: ExerciseCatalogItem[] = items.map((it) => ({
    externalId: it.id,
    name: it.name,
    primaryMuscles: it.primaryMuscles,
    secondaryMuscles: it.secondaryMuscles,
    equipment: it.equipment ?? undefined,
    level: it.level,
    force: it.force ?? undefined,
    mechanic: it.mechanic ?? undefined,
    category: it.category,
    instructions: it.instructions,
    images: it.images.map((p) => `${IMAGE_CDN}/${p}`),
    aclSafe: isAclSafe(it),
    aclNote: aclNoteFor(it),
  }))

  await db.exercisesCatalog.bulkPut(entries)
  return entries.length
}

export async function findCatalogByTemplateId(
  templateId: string,
): Promise<ExerciseCatalogItem | undefined> {
  const mappedId = TEMPLATE_TO_FEDB[templateId]
  if (mappedId) {
    const byId = await db.exercisesCatalog
      .where('externalId')
      .equals(mappedId)
      .first()
    if (byId) return byId
  }
  return undefined
}

export async function searchCatalogByName(
  query: string,
  limit = 20,
): Promise<ExerciseCatalogItem[]> {
  const q = query.toLowerCase().trim()
  if (!q) return []
  const all = await db.exercisesCatalog.limit(5000).toArray()
  return all.filter((e) => e.name.toLowerCase().includes(q)).slice(0, limit)
}

export async function catalogCount(): Promise<number> {
  return db.exercisesCatalog.count()
}

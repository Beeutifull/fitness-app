import { db } from '@/db/database'
import type { Food } from '@/db/types'

const V2_BASE = 'https://world.openfoodfacts.org/api/v2'
const SEARCH_BASE = 'https://world.openfoodfacts.org/cgi/search.pl'

const FIELDS = [
  'product_name',
  'product_name_sr',
  'product_name_en',
  'brands',
  'code',
  'id',
  'nutriments',
  'serving_size',
  'serving_quantity',
  'image_thumb_url',
].join(',')

interface OFFNutriments {
  'energy-kcal_100g'?: number
  energy_100g?: number
  energy_unit?: string
  proteins_100g?: number
  fat_100g?: number
  carbohydrates_100g?: number
  fiber_100g?: number
  sugars_100g?: number
  'saturated-fat_100g'?: number
}

interface OFFProduct {
  code?: string
  id?: string
  product_name?: string
  product_name_sr?: string
  product_name_en?: string
  brands?: string
  serving_size?: string
  serving_quantity?: number
  nutriments?: OFFNutriments
  image_thumb_url?: string
}

function kcalFromNutriments(n: OFFNutriments | undefined): number {
  if (!n) return 0
  if (n['energy-kcal_100g']) return n['energy-kcal_100g']
  if (n.energy_100g) {
    const unit = (n.energy_unit || 'kJ').toLowerCase()
    return unit === 'kcal' ? n.energy_100g : Math.round(n.energy_100g / 4.184)
  }
  return 0
}

function productToFood(p: OFFProduct, barcode?: string): Food {
  const n = p.nutriments ?? {}
  return {
    barcode: barcode ?? p.code,
    source: 'off',
    sourceId: p.id ?? p.code,
    name:
      p.product_name_sr ||
      p.product_name ||
      p.product_name_en ||
      'Nepoznat proizvod',
    brand: p.brands,
    kcal100: kcalFromNutriments(n),
    protein100: n.proteins_100g ?? 0,
    fat100: n.fat_100g ?? 0,
    carbs100: n.carbohydrates_100g ?? 0,
    fiber100: n.fiber_100g ?? 0,
    sugar100: n.sugars_100g,
    saturated100: n['saturated-fat_100g'],
    servingSizeG: p.serving_quantity,
    servingLabel: p.serving_size,
    favorite: false,
    createdAt: new Date().toISOString(),
  }
}

export async function lookupByBarcode(barcode: string): Promise<Food | null> {
  const cached = await db.foods.where('barcode').equals(barcode).first()
  if (cached) return cached

  const url = `${V2_BASE}/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const data = (await res.json()) as { status?: number; product?: OFFProduct }
    if (data.status !== 1 || !data.product) return null
    const food = productToFood(data.product, barcode)
    const id = await db.foods.add(food)
    return { ...food, id: id as number }
  } catch {
    return null
  }
}

export async function searchOFF(query: string, limit = 20): Promise<Food[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []
  const params = new URLSearchParams({
    search_terms: trimmed,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: String(limit),
    fields: FIELDS,
  })
  try {
    const res = await fetch(`${SEARCH_BASE}?${params.toString()}`)
    if (!res.ok) return []
    const data = (await res.json()) as { products?: OFFProduct[] }
    return (data.products ?? []).map((p) => productToFood(p))
  } catch {
    return []
  }
}

export async function cacheFoodIfNew(food: Food): Promise<number> {
  if (food.barcode) {
    const existing = await db.foods.where('barcode').equals(food.barcode).first()
    if (existing?.id !== undefined) return existing.id
  }
  return (await db.foods.add(food)) as number
}

export function pickMealType(): 'breakfast' | 'lunch' | 'dinner' | 'snack' {
  const h = new Date().getHours()
  if (h < 10) return 'breakfast'
  if (h < 15) return 'lunch'
  if (h < 20) return 'dinner'
  return 'snack'
}

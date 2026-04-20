export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function formatKg(kg: number, fractionDigits = 1): string {
  return `${kg.toFixed(fractionDigits)} kg`
}

export function formatKcal(kcal: number): string {
  return `${Math.round(kcal)} kcal`
}

export function formatGrams(g: number, fractionDigits = 0): string {
  return `${g.toFixed(fractionDigits)} g`
}

export function formatLiters(liters: number, fractionDigits = 2): string {
  return `${liters.toFixed(fractionDigits)} l`
}

export function todayIsoDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

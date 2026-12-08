import { SEED_DATA } from '../data/seed.js'

const KEY = 'saa-data-v1'

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.animals)) return parsed
    }
  } catch {
    // corrupted storage: fall through to seed
  }
  const seed = structuredClone(SEED_DATA)
  saveData(seed)
  return seed
}

export function saveData(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function resetToSeed() {
  const seed = structuredClone(SEED_DATA)
  saveData(seed)
  return seed
}

export function ageBucket(ageYears) {
  if (ageYears < 1) return 'young'
  if (ageYears <= 7) return 'adult'
  return 'senior'
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 10000)}`
}

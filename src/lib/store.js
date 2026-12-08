import { SEED_DATA, SEED_VERSION } from '../data/seed.js'

const KEY = 'saa-data-v1'

function withVersion(data) {
  return { ...data, seedVersion: SEED_VERSION }
}

// Merge newly seeded entries into a returning browser's saved snapshot.
// Only entries whose id is missing are added, so the user's own edits and
// deletions of other entries are kept. (Trade-off: if the user deleted a
// seed entry, a version bump re-adds it; and seed-side text fixes to an
// already-stored entry do not propagate — handle those case by case.)
function mergeSeed(stored) {
  const seed = structuredClone(SEED_DATA)
  const merged = { ...stored }
  for (const key of ['animals', 'feedingPoints', 'tnr', 'medical', 'followups']) {
    const storedList = Array.isArray(stored[key]) ? stored[key] : []
    const storedIds = new Set(storedList.map((x) => x && x.id))
    merged[key] = [...storedList, ...seed[key].filter((x) => !storedIds.has(x.id))]
  }
  return withVersion(merged)
}

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.animals)) {
        if (parsed.seedVersion === SEED_VERSION) return parsed
        const merged = mergeSeed(parsed)
        saveData(merged)
        return merged
      }
    }
  } catch {
    // corrupted storage: fall through to seed
  }
  const seed = withVersion(structuredClone(SEED_DATA))
  saveData(seed)
  return seed
}

export function saveData(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function resetToSeed() {
  const seed = withVersion(structuredClone(SEED_DATA))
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

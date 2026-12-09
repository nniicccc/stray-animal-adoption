// Cloud data layer — Amplify Gen 2 Data (AppSync + DynamoDB) + Auth (Cognito).
//
// Source of truth is the cloud. localStorage ('saa-data-v1') is only a READ
// cache: it renders instantly on first paint and is the fallback when the
// cloud is unreachable. The only localStorage write is writeCache(), called
// from App after data changes that already succeeded in the cloud.
//
// Auth modes: reads use the public API key (default); every write passes
// { authMode: 'userPool' } and is allowed only for the Cognito "Admin"
// group (see amplify/data/resource.ts). A signed-out visitor's write fails
// with an auth error, which the caller surfaces.
//
// Notes:
// - DynamoDB rejects empty strings, so clean() drops ''/undefined on
//   optional fields before every write. Required strings are validated by
//   the forms, not here.
// - DynamoDB items cap at 400 KB: a photo data URL counts toward it, so
//   uploaded photos must stay small (see the photo hint in i18n.js).
// - Seed ids are passed explicitly on create ('wuyi', 'sample-1', …) so
//   cloud records keep the same ids as src/data/seed.js.
import { generateClient } from 'aws-amplify/data'
import { fetchAuthSession, getCurrentUser } from 'aws-amplify/auth'
import { SEED_DATA, SEED_VERSION } from '../data/seed.js'

const client = generateClient()
const CACHE_KEY = 'saa-data-v1'
const READ = { authMode: 'apiKey' }
const WRITE = { authMode: 'userPool' }

const MODELS = {
  animals: 'Animal',
  feedingPoints: 'FeedingPoint',
  tnr: 'TnrRecord',
  medical: 'MedicalRecord',
  followups: 'Followup',
}

// ---- mapping: cloud record <-> app record (drop Amplify bookkeeping) ----
function toApp(record) {
  if (!record) return record
  const { createdAt, updatedAt, ...rest } = record
  return rest
}

// Drop undefined, null and empty-string values (DynamoDB rejects '').
// The id and required fields are always kept by the caller.
function clean(record) {
  const out = {}
  for (const [k, v] of Object.entries(record)) {
    if (v === undefined || v === null || v === '') continue
    out[k] = v
  }
  return out
}

function checkErrors(errors, what) {
  if (errors && errors.length) {
    throw new Error(`${what}: ${errors.map((e) => e.message).join('; ')}`)
  }
}

// ---- localStorage read cache (fallback only) ----
function withVersion(data) {
  return { ...data, seedVersion: SEED_VERSION }
}

export function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.animals)) return withVersion(parsed)
    }
  } catch {
    // corrupted cache: fall through to seed
  }
  return withVersion(structuredClone(SEED_DATA))
}

export function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    // quota exceeded (e.g. large photo data URLs): cache is best-effort
  }
}

// ---- cloud reads ----
async function listAll(modelName) {
  let items = []
  let nextToken = undefined
  do {
    const result = await client.models[modelName].list({ ...READ, nextToken })
    checkErrors(result.errors, `list ${modelName}`)
    items = items.concat((result.data || []).map(toApp))
    nextToken = result.nextToken
  } while (nextToken)
  return items
}

export async function loadData() {
  try {
    const [animals, feedingPoints, tnr, medical, followups] = await Promise.all([
      listAll('Animal'),
      listAll('FeedingPoint'),
      listAll('TnrRecord'),
      listAll('MedicalRecord'),
      listAll('Followup'),
    ])
    const data = withVersion({ animals, feedingPoints, tnr, medical, followups })
    writeCache(data)
    return data
  } catch (err) {
    console.warn('Cloud data unreachable, using local cache:', err)
    return loadCache()
  }
}

// ---- cloud writes (Admin only) ----
export async function upsertAnimalRecord(record, isNew) {
  const input = clean(record)
  const op = isNew
    ? client.models.Animal.create(input, WRITE)
    : client.models.Animal.update(input, WRITE)
  const { data, errors } = await op
  checkErrors(errors, 'save animal')
  if (!data) throw new Error('save animal: no data returned')
  return toApp(data)
}

export async function deleteAnimalRecord(id) {
  const { errors } = await client.models.Animal.delete({ id }, WRITE)
  checkErrors(errors, 'delete animal')
}

function diffList(prevList, nextList) {
  const prevById = new Map(prevList.map((x) => [x.id, x]))
  const nextById = new Map(nextList.map((x) => [x.id, x]))
  const created = nextList.filter((x) => !prevById.has(x.id))
  const deleted = prevList.filter((x) => !nextById.has(x.id))
  const updated = nextList.filter((x) => {
    const p = prevById.get(x.id)
    return p && JSON.stringify(p) !== JSON.stringify(x)
  })
  return { created, deleted, updated }
}

// Apply a whole-data change (volunteer board) as minimal cloud mutations.
export async function syncVolunteerData(prev, next) {
  for (const key of Object.keys(MODELS)) {
    const model = MODELS[key]
    const { created, deleted, updated } = diffList(prev[key] || [], next[key] || [])
    for (const item of created) {
      const { data, errors } = await client.models[model].create(clean(item), WRITE)
      checkErrors(errors, `create ${model}`)
      if (!data) throw new Error(`create ${model}: no data returned`)
    }
    for (const item of updated) {
      const { data, errors } = await client.models[model].update(clean(item), WRITE)
      checkErrors(errors, `update ${model}`)
      if (!data) throw new Error(`update ${model}: no data returned`)
    }
    for (const item of deleted) {
      const { errors } = await client.models[model].delete({ id: item.id }, WRITE)
      checkErrors(errors, `delete ${model}`)
    }
  }
}

// Seed the cloud from src/data/seed.js, but only when the Animal table is
// empty — never overwrites existing cloud data. Run once from /admin after
// the backend is deployed and Nic is signed in as Admin.
export async function seedCloudIfEmpty() {
  const existing = await listAll('Animal')
  if (existing.length > 0) {
    return { seeded: false, reason: `cloud already has ${existing.length} animals` }
  }
  const counts = {}
  for (const key of Object.keys(MODELS)) {
    const model = MODELS[key]
    counts[key] = 0
    for (const item of SEED_DATA[key]) {
      const { data, errors } = await client.models[model].create(clean(item), WRITE)
      checkErrors(errors, `seed ${model} ${item.id}`)
      if (!data) throw new Error(`seed ${model} ${item.id}: no data returned`)
      counts[key] += 1
    }
  }
  return { seeded: true, counts }
}

// ---- admin status ----
export async function getAdminStatus() {
  try {
    const user = await getCurrentUser()
    const session = await fetchAuthSession()
    const groups = session.tokens?.idToken?.payload['cognito:groups'] || []
    return {
      signedIn: true,
      email: user.signInDetails?.loginId || user.username,
      isAdmin: groups.includes('Admin'),
    }
  } catch {
    return { signedIn: false, email: null, isAdmin: false }
  }
}

export function ageBucket(ageYears) {
  if (ageYears < 1) return 'young'
  if (ageYears <= 7) return 'adult'
  return 'senior'
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 10000)}`
}

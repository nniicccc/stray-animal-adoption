// Rule-based adopter matching. No LLM, no API calls.
// Weights are public and shown in the UI. Total = 100 points, clamped to
// 0..100, then reported as a percentage.
//
// Weights:
//   species preference match .......... +30
//   age preference match .............. +20
//   size preference match ............. +15
//   activity level match .............. +15
//   housing fits animal size .......... +10
//   experience fits animal needs ...... +10
//   (subtotal 100)
// Deductions:
//   children at home + animal not good with children ..... -20
//   other pets at home + animal not good with pets ....... -10
//   away 8+ h/day + high-activity animal ................. -15
//   away 8+ h/day + young animal (<1 yr) ................. -10
//   shared housing + large dog ........................... -10

export const WEIGHTS = [
  { key: 'species', points: 30 },
  { key: 'age', points: 20 },
  { key: 'size', points: 15 },
  { key: 'activity', points: 15 },
  { key: 'housing', points: 10 },
  { key: 'experience', points: 10 },
]

export const DEDUCTIONS = [
  { key: 'children', points: -20 },
  { key: 'otherPets', points: -10 },
  { key: 'hoursAwayActivity', points: -15 },
  { key: 'hoursAwayYoung', points: -10 },
  { key: 'sharedLargeDog', points: -10 },
]

function ageBucket(ageYears) {
  if (ageYears < 1) return 'young'
  if (ageYears <= 7) return 'adult'
  return 'senior'
}

// answers: { species, age, size, activity, housing, homeSize, experience,
//             hoursAway, children, otherPets }
// Returns { score (0..100), reasons: [{ key, points, label }] } — labels are
// i18n keys resolved by the caller.
export function scoreAnimal(animal, a) {
  const reasons = []
  let score = 0

  // Species +30
  if (!a.species || a.species === 'any' || a.species === animal.species) {
    score += 30
    reasons.push({ key: 'species', points: 30 })
  } else {
    reasons.push({ key: 'species', points: 0 })
  }

  // Age +20
  if (!a.age || a.age === 'any' || a.age === ageBucket(animal.ageYears)) {
    score += 20
    reasons.push({ key: 'age', points: 20 })
  } else {
    reasons.push({ key: 'age', points: 0 })
  }

  // Size +15
  if (!a.size || a.size === 'any' || a.size === animal.size) {
    score += 15
    reasons.push({ key: 'size', points: 15 })
  } else {
    reasons.push({ key: 'size', points: 0 })
  }

  // Activity +15
  if (!a.activity || a.activity === 'any' || a.activity === animal.activityLevel) {
    score += 15
    reasons.push({ key: 'activity', points: 15 })
  } else {
    reasons.push({ key: 'activity', points: 0 })
  }

  // Housing fits size +10: large dogs need a house with yard or >=80 m²;
  // medium dogs need >=50 m² or a house; cats/small animals fit anywhere.
  const needsSpace = animal.species === 'dog' && animal.size !== 'small'
  const bigDog = animal.species === 'dog' && animal.size === 'large'
  let housingOk = true
  if (bigDog && a.housing !== 'house' && Number(a.homeSize || 0) < 80) housingOk = false
  if (needsSpace && !bigDog && a.housing === 'shared' && Number(a.homeSize || 0) < 50) housingOk = false
  if (housingOk) {
    score += 10
    reasons.push({ key: 'housing', points: 10 })
  } else {
    reasons.push({ key: 'housing', points: 0 })
  }

  // Experience +10: shy / high-needs animals (young, or not good with
  // children/pets) benefit from prior experience.
  const needsExperience = animal.ageYears < 1 || !animal.goodWithChildren || !animal.goodWithPets
  if (!needsExperience || a.experience === 'some' || a.experience === 'lots') {
    score += 10
    reasons.push({ key: 'experience', points: 10 })
  } else {
    reasons.push({ key: 'experience', points: 0 })
  }

  // Deductions
  if (a.children && !animal.goodWithChildren) {
    score -= 20
    reasons.push({ key: 'children', points: -20 })
  }
  if (a.otherPets && !animal.goodWithPets) {
    score -= 10
    reasons.push({ key: 'otherPets', points: -10 })
  }
  if (Number(a.hoursAway || 0) >= 8 && animal.activityLevel === 'high') {
    score -= 15
    reasons.push({ key: 'hoursAwayActivity', points: -15 })
  }
  if (Number(a.hoursAway || 0) >= 8 && animal.ageYears < 1) {
    score -= 10
    reasons.push({ key: 'hoursAwayYoung', points: -10 })
  }
  if (a.housing === 'shared' && animal.species === 'dog' && animal.size === 'large') {
    score -= 10
    reasons.push({ key: 'sharedLargeDog', points: -10 })
  }

  return { score: Math.max(0, Math.min(100, score)), reasons }
}

export function rankAnimals(animals, answers) {
  return animals
    .filter((a) => a.status === 'available')
    .map((animal) => ({ animal, ...scoreAnimal(animal, answers) }))
    .sort((x, y) => y.score - x.score)
}

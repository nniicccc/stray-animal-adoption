// Amplify Gen 2 data schema — models match src/data/seed.js exactly.
// Public read for everyone (API key); create/update/delete for the Cognito
// "Admin" group only (Nic). No other services: AppSync + DynamoDB + Cognito
// free tiers only. API key expires after 365 days (max); rotate by
// redeploying before then — see DEPLOY.md.
import { type ClientSchema, a, defineData } from '@aws-amplify/backend'

const publicReadAdminWrite = (allow: any) => [
  allow.publicApiKey().to(['read']),
  allow.group('Admin'),
]

const schema = a.schema({
  // id is the seed id ('wuyi', 'youan', 'sample-1' …) — passed explicitly
  // on create so the cloud records keep the same ids as the seed data.
  Animal: a.model({
    sample: a.boolean().required(),
    name: a.string().required(),
    nameEn: a.string(),
    species: a.string().required(),
    ageYears: a.float().required(),
    sex: a.string().required(),
    size: a.string().required(),
    status: a.string().required(),
    intakeDate: a.string().required(),
    location: a.string().required(),
    temperament: a.string().array().required(),
    temperamentEn: a.string().array(),
    healthNotes: a.string(),
    healthNotesEn: a.string(),
    spayNeuter: a.boolean(),
    vaccine: a.boolean(),
    story: a.string(),
    storyEn: a.string(),
    // Photo is a static path ('/animals/wuyi.jpg') or a data URL. DynamoDB
    // items cap at 400 KB, so keep uploaded photos small (see store.js).
    photo: a.string(),
    activityLevel: a.string(),
    goodWithChildren: a.boolean(),
    goodWithPets: a.boolean(),
  }).authorization(publicReadAdminWrite),
  FeedingPoint: a.model({
    name: a.string().required(),
    nameEn: a.string(),
    area: a.string().required(),
    schedule: a.string().required(),
    lastFed: a.string().required(),
  }).authorization(publicReadAdminWrite),
  TnrRecord: a.model({
    animalId: a.string().required(),
    animalName: a.string().required(),
    stage: a.string().required(),
  }).authorization(publicReadAdminWrite),
  MedicalRecord: a.model({
    animalId: a.string().required(),
    animalName: a.string().required(),
    date: a.string().required(),
    treatment: a.string().required(),
    treatmentEn: a.string(),
    vet: a.string(),
    cost: a.float().required(),
    notes: a.string(),
  }).authorization(publicReadAdminWrite),
  Followup: a.model({
    animalId: a.string().required(),
    animalName: a.string().required(),
    adopter: a.string().required(),
    adopterEn: a.string(),
    dueDate: a.string().required(),
    status: a.string().required(),
  }).authorization(publicReadAdminWrite),
})

export type Schema = ClientSchema<typeof schema>

export const data = defineData({
  schema,
  authorizationModes: {
    // Reads are the default path (every page load); writes pass
    // { authMode: 'userPool' } explicitly (see src/lib/store.js).
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: { expiresInDays: 365 },
  },
})

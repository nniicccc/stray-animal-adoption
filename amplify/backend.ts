// Amplify Gen 2 backend — Auth (Cognito) + Data (AppSync + DynamoDB).
// Free tiers only. Deployed by `npx ampx pipeline-deploy` inside the
// Amplify build (see amplify.jsonc) — no AWS credentials in this repo.
import { defineBackend } from '@aws-amplify/backend'
import { auth } from './auth/resource'
import { data } from './data/resource'

const backend = defineBackend({ auth, data })

const { cfnUserPool, cfnIdentityPool } = backend.auth.resources.cfnResources

// Admin-only accounts: no public self sign-up. Nic's account is created in
// the Cognito console and added to the Admin group (see DEPLOY.md).
cfnUserPool.adminCreateUserConfig = { allowAdminCreateUserOnly: true }

// No guest identities: public reads use the AppSync API key, not the
// identity pool, so unauthenticated IAM access is off.
cfnIdentityPool.allowUnauthenticatedIdentities = false

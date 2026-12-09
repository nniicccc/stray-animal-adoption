// Amplify Gen 2 auth — email login, Admin group only.
// No public self sign-up: accounts are created by an admin in the Cognito
// console and added to the Admin group (see DEPLOY.md). Only Admin members
// can write data; everyone can read it (API key, see data/resource.ts).
import { defineAuth } from '@aws-amplify/backend'

export const auth = defineAuth({
  loginWith: { email: true },
  groups: ['Admin'],
})

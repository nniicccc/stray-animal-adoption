# Deploying on AWS Amplify — 部署到 AWS Amplify

Deploy path for M2: **Amplify console, no card, no CLI, no AWS credentials.**
The Gen 3 CLI deploy (`aws amplifygen3 deploy`) needs AWS credentials and is
intentionally **not** used here. The repo already contains `amplify.jsonc`
(Gen 3 shape) so the console build picks up the right settings automatically.

## Prerequisites

- GitHub repo: **nniicccc/stray-animal-adoption**, branch **main**, with this
  project at the repo root (this folder's contents pushed to the root).
- **Deploy path for M2: Amplify Basic, no card.** Per the project plan, the
  relaunched Amplify Basic tier ($0/month) signs up with a GitHub / Google /
  Apple / Amazon account and does **not** require a credit card. The exact
  console entry point must be verified live at deploy time — do **not**
  assume the traditional AWS console sign-in works without a card: a
  traditional AWS account requires card verification, and that route is
  **refused for this project**. If any step of the signup/deploy asks for a
  credit card, **STOP immediately** and report it; do not enter card details.

## Steps (Amplify console, no-card path — verify live)

1. Open Amplify Basic signup and sign up with the **GitHub account
   `nniicccc`** (no card). If the page instead demands an AWS account with
   card verification, stop — see above.
2. **Create new app → Host web app → GitHub**. Authorize Amplify to access
   the GitHub account and select repository
   `nniicccc/stray-animal-adoption`, branch `main`.
3. **Build settings**: Amplify auto-detects Vite. Confirm the build settings
   match `amplify.jsonc` in the repo root:
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - `spa_fallback: /index.html` is set in `amplify.jsonc` so deep links
     (`/animals`, `/match`, …) serve the app instead of 404ing.
4. **Save and deploy**. Amplify builds the app and gives it a URL like
   `https://main.<app-id>.amplifyapp.com`.
5. Verify: open the URL, check the home page renders, switch language
   (中文/EN), open an animal detail page directly by URL (SPA fallback),
   run the matching quiz. Note: all data is localStorage demo data — the
   sample banner is expected.
6. Every push to `main` redeploys automatically. Pull-request previews are
   off by default; enable them in the console only if wanted.

## Backend — Amplify Gen 2 (Data + Auth)

The app now has a Gen 2 backend (`amplify/` in the repo root): Cognito
user pool (email login, `Admin` group) + AppSync API backed by DynamoDB
(models: `Animal`, `FeedingPoint`, `TnrRecord`, `MedicalRecord`,
`Followup`). Public read via API key; only `Admin` members can write.
Free tiers only — no RDS, no Lambda, nothing paid.

How it deploys: the Amplify build (see `amplify.jsonc`) runs, in order,
`npx ampx pipeline-deploy` (deploys/updates the backend),
`npx ampx generate outputs` (writes `amplify_outputs.json`, never
committed) and `npm run build`. One push to `main` deploys both.

### One-time console prerequisites (before the first backend build)

1. **Environment variables** — in the Amplify console, open the app →
   environment variables (or `aws amplifygen3 var set`): set
   `AMPLIFY_APP_ID` to this Amplify app's ID and `AMPLIFY_BRANCH` to
   `main`. Without these, `pipeline-deploy` / `generate outputs` fail.
2. **Build role policy** — attach the AWS managed policy
   `AmplifyBackendDeployFullAccess` to the Amplify app's environment IAM
   role. Without it the backend deploy fails with
   `AccessDeniedException`. This is the only permission change the backend
   needs.
3. **Admin user** — in the Cognito console, open the user pool created by
   the backend (name starts with `amplify-`), create a user for
   `nicholasnicholasho@gmail.com` (admin-create, temporary password), then
   add that user to the `Admin` group. Self sign-up is disabled on purpose
   (`allowAdminCreateUserOnly`), so this console step is the only way an
   account exists.

### First run after the backend deploys

4. Open `https://stray-animal-adoption.amplify.app/admin` and sign in with
   the admin account (first sign-in asks for a new password — the
   Authenticator handles that step). The page shows whether the account is
   in the `Admin` group.
5. Click **初始化云端数据 / Seed cloud data** once. It writes the 8 seed
   animals (五一, 佑安 + 6 samples, same ids as `src/data/seed.js`) and
   the volunteer lists — but only if the cloud Animal table is empty, so
   it can never overwrite existing data. Reload the home page: it should
   show 8 animals / 6 available from the cloud.
6. Verify: sign out, reload — public pages still work (API-key read);
   edit/delete buttons are hidden until an admin signs in again.

### Notes

- **API key expiry**: the public API key is created with `expiresInDays:
  365` (the maximum). It expires about a year after the first backend
  deploy — redeploy before then to rotate it (a redeploy creates a fresh
  key). If reads suddenly fail with an auth error after ~1 year, this is
  the cause.
- **Rollback**: reverting the frontend does not roll back the backend
  (the database keeps its data). Schema changes are additive — never
  delete a model that still has data without a migration plan.
- **Local builds**: `npm run build` needs `amplify_outputs.json` in the
  repo root (it is gitignored). The Amplify build generates the real one;
  for a local build check, a placeholder with the same shape is enough —
  local runs cannot reach the cloud.

## What is NOT done here (later milestones)

- **No custom domain** configured in this milestone.
- **No Gen 3 CLI deploy**: `aws amplifygen3 create` / `deploy` were not run
  because no AWS credentials exist in the build environment. If credentials
  are added later, the same `amplify.jsonc` works with the CLI.
- **No Postgres**: the backend uses Gen 2 Data (DynamoDB), not Postgres.
  The earlier "Postgres + auth" plan was superseded — Gen 2 Data is the
  competition's Amplify-native backend and stays in the free tier.

## Rollback

In the Amplify console, open the app → Deployments → pick an earlier
successful deployment → **Redeploy this version**.

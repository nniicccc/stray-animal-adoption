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

## What is NOT done here (later milestones)

- **No backend yet**: M2 stores everything in the browser's localStorage.
  Postgres + auth is a later milestone; when it lands, the app will get an
  Amplify Gen 3 backend block in `amplify.jsonc` and the data-honesty note
  in the README will be updated.
- **No custom domain** configured in this milestone.
- **No Gen 3 CLI deploy**: `aws amplifygen3 create` / `deploy` were not run
  because no AWS credentials exist in the build environment. If credentials
  are added later, the same `amplify.jsonc` works with the CLI.

## Rollback

In the Amplify console, open the app → Deployments → pick an earlier
successful deployment → **Redeploy this version**.

# Stray Animal Adoption — 流浪动物领养平台

A stray-animal adoption matching and rescue collaboration platform, built for the
**AWS Amplify "Your Ideas" hackathon ($100,000, #social-good)** — money project #54.

[中文](#中文)

## What it is

- **Animal profiles**: browse, search and filter animals; view details; add / edit / delete. Fields include species, age, sex, size, temperament tags, health notes, spay/neuter and vaccine status, rescue story, status (available / pending / adopted), intake date and location. Photos can be uploaded (stored with the animal record in the cloud; keep them small — one record caps at about 400 KB) or an inline-SVG placeholder is shown.
- **Adopter questionnaire + rule-based matching**: answer questions about housing, experience, hours away, children, other pets and activity preference. Each available animal is scored with **transparent, published rule weights** (species +30, age +20, size +15, activity +15, housing +10, experience +10; deductions for children/pets/time-away mismatches) and ranked with a match % and the reasons for the score. No LLM, no API calls.
- **Volunteer board**: feeding points with last-fed status, TNR (trap–neuter–return) progress tracker, medical records log, and adoption follow-ups with due dates.
- **Dashboard**: counts of available/adopted animals, feeding points, TNR completions and due follow-ups.
- **Bilingual**: full Chinese-first UI with an EN toggle (all strings translated).

## Data honesty — please read

**Data lives in the cloud (Amplify Gen 2 backend: AppSync + DynamoDB +
Cognito).** Anyone can read it; only a signed-in admin (Cognito "Admin"
group) can add, edit or delete. The browser's `localStorage` is only a read
cache and a fallback when the cloud is unreachable. The 6 seed animals are
clearly marked **示例 / SAMPLE** (names like 示例-阿橘) with plausible
Guangzhou rescue details. They are **demo records, not real rescue cases
and not the owner's real animals**. A banner on every page says so until
real cases are added (M3). Two real cases are live: 五一 (Wuyi) and 佑安
(Youan), both marked as real (`sample: false`) with their own photos.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build on http://localhost:4173
```

Requires Node.js 18+ (developed on Node 24).

## Deploy on AWS Amplify (free tier)

See [DEPLOY.md](DEPLOY.md) for the exact console steps, including the
backend prerequisites (environment variables `AMPLIFY_APP_ID` /
`AMPLIFY_BRANCH`, the `AmplifyBackendDeployFullAccess` policy on the build
role, and the Cognito admin user in the `Admin` group). In short: connect
the GitHub repo `nniicccc/stray-animal-adoption` (branch `main`) in the
Amplify console; each build first deploys the Gen 2 backend
(`npx ampx pipeline-deploy`), generates `amplify_outputs.json`
(`npx ampx generate outputs`), then builds the frontend with `npm ci` +
`npm run build`, publishing `dist/`. `amplify.jsonc` in the repo root holds
the Gen 3 build settings (`deploy.install` / `deploy.build` /
`output_directory: dist`) plus `spa_fallback: /index.html` for client-side
routing. The Gen 3 CLI deploy path is intentionally not used here (it needs
AWS credentials).

## Tech

- Vite 6 + React 18 + react-router-dom 6
- Amplify Gen 2 backend: Data (AppSync + DynamoDB) + Auth (Cognito user
  pool, email login, `Admin` group); public read via API key, Admin-only
  write; `aws-amplify` client + `@aws-amplify/ui-react` Authenticator
- No external images, no CDN fonts — all assets are local or inline SVG
- No emoji as UI icons (inline SVG only)
- Mobile-responsive

## Skill evidence note

This app was scaffolded following the project's `aws-amplify` skill
(Gen 3 references: `getting-started.md`, `core-app.md`, `core-routes.md`):
Vite needs no adapter; `amplify.jsonc` carries the deploy block and
`spa_fallback` (never a `/*` route, which would also answer JS/CSS assets).
The backend follows the skill's Gen 2 references (`gen2.md`,
`gen2-data-schema.md`, `gen2-auth-backend.md`, `gen2-auth-web.md`,
`gen2-data-client.md`, `gen2-frontend-config.md`, `gen2-hosting.md`) and the
official "Deploy with an Amplify Gen 2 backend" guide (Gen 3 hosting +
`ampx pipeline-deploy` inside the build, `ampx generate outputs` before
the frontend build). No `aws amplifygen3` command was run — no AWS
credentials exist in this environment, and the deploy goes through the
Amplify console per DEPLOY.md.

## License

MIT — see [LICENCE](LICENCE).

---

## 中文

为 **AWS Amplify "Your Ideas" 黑客松（$100,000，#social-good）** 而建的流浪动物领养匹配与救助协作平台（赚钱项目 #54）。

### 功能

- **动物档案**：浏览、搜索、筛选动物；查看详情；新增 / 编辑 / 删除。字段包括种类、年龄、性别、体型、性格标签、健康情况、绝育与疫苗状态、救助故事、状态（可领养 / 待定中 / 已领养）、收容日期与地点。照片可上传（随档案一同保存到云端；请用小图，单条记录上限约 400 KB），无照片时显示内置 SVG 占位图。
- **领养问卷 + 规则匹配**：回答住房、经验、离家时长、有无小孩/其他宠物、活动量偏好等问题，系统用**公开透明的规则权重**为每只可领养动物打分并排序（种类 +30、年龄 +20、体型 +15、活动量 +15、住房 +10、经验 +10；小孩/宠物/离家时间不匹配扣分），给出匹配度百分比与得分原因。不用大模型，不调任何 API。
- **志愿者协作板**：喂食点与上次喂食状态、TNR（诱捕-绝育-放归）进度、医疗记录、领养回访（带到期日）。
- **首页仪表盘**：可领养/已领养数量、喂食点、TNR 完成数、待回访数。
- **双语**：中文优先，附完整英文切换。

### 数据说明（请读）

**数据存于云端（Amplify Gen 2 后端：AppSync + DynamoDB + Cognito）**，人人可读；只有登录的管理员（Cognito「Admin」组）可以新增、编辑或删除。本机浏览器的 `localStorage` 只作读取缓存与云端不可达时的后备。6 只种子动物全部明确标注**示例 / SAMPLE**（如 示例-阿橘），为虚构的广州救助场景，**不是真实救助案例，也不是主人的真实动物**。每页顶部横幅都会说明，直到加入真实案例为止（M3）。已有 2 只真实案例上线：五一 与 佑安，均标为真实（`sample: false`），附各自照片。

### 本地运行

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 生产构建输出到 dist/
npm run preview  # 在 http://localhost:4173 预览生产构建
```

需要 Node.js 18+（开发环境为 Node 24）。

### 部署到 AWS Amplify（免费层）

见 [DEPLOY.md](DEPLOY.md) 的具体控制台步骤，包括后端的先决条件（环境变量 `AMPLIFY_APP_ID` / `AMPLIFY_BRANCH`、构建角色的 `AmplifyBackendDeployFullAccess` 策略、Cognito 管理员账号与 `Admin` 组）。简述：在 Amplify 控制台连接 GitHub 仓库 `nniicccc/stray-animal-adoption`（分支 `main`），每次构建先部署 Gen 2 后端（`npx ampx pipeline-deploy`），生成 `amplify_outputs.json`（`npx ampx generate outputs`），再用 `npm ci` + `npm run build` 构建前端，发布 `dist/`。仓库根目录的 `amplify.jsonc` 保存 Gen 3 构建配置与 `spa_fallback: /index.html`（供客户端路由使用）。Gen 3 CLI 部署路径因需要 AWS 凭证而有意不采用。

### 技术

- Vite 6 + React 18 + react-router-dom 6
- Amplify Gen 2 后端：Data（AppSync + DynamoDB）+ Auth（Cognito 用户池，邮箱登录，`Admin` 组）；API key 公开可读，仅 Admin 可写；`aws-amplify` 客户端 + `@aws-amplify/ui-react` Authenticator
- 无外部图片、无 CDN 字体——全部资源为本地文件或内联 SVG
- UI 不用 emoji 做图标（只用内联 SVG）
- 移动端自适应

### 许可证

MIT——见 [LICENCE](LICENCE)。

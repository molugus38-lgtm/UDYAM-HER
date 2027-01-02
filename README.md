# UDYAM HER

UDYAM HER is a complete frontend + backend business-validation platform for women entrepreneurs. The React interface preserves the attached UDYAM HER design: warm cream surfaces, lavender/coral accents, Playfair Display headlines, Raleway body text, Spline Sans Mono metrics, and all of the original page sections.

## What is included

### Frontend

- Responsive navbar and mobile drawer
- Interactive founder sign-in with animated modes, password visibility, remember-me sessions, and field feedback
- Role-based admin login and a protected platform overview
- Hero with quick idea intake and local imagery
- About, How It Works, and Key Features sections
- Interactive Validation Lab with three sample scenarios and an AI chat with labeled deterministic fallback guidance
- English, Hindi, Telugu, and Tamil interface selection with a saved language preference
- Market Insights with API-backed sector filters plus Market subsections for Advertising, Connections, Opportunities, and Launch Tracker
- Clearly labeled local demo directories for influencer/brand collaborations, government/funding contacts, partners, equipment suppliers, and skill-based employment; verified-provider integration contract included
- Persistent Launch Tracker for business tasks, milestones, dates, and progress
- Business Twin simulation and testing workspace for validating inputs, modifying assumptions, comparing scenarios, and saving a decision
- Financial break-even planner with live sliders
- Dedicated Financial Planning & Projections screen with scenarios, 6–24 month cash-flow charts, monthly tables, and CSV export
- Unified Business Twin section with one navigation item and subsections for Financial Inputs, Financial Dashboard, AI Financial Assistant, Scenario Comparison, Download Report, and a saved founder decision. A single form and backend feasibility result feed investment estimates, monthly P&L, break-even, ROI/payback, interactive charts, provider-generated risk/cost narratives with a labeled deterministic fallback, and HTML/CSV downloads
- Founder Feedback and Success Stories
- Footer newsletter subscription and legal dialogs
- Guest/account idea workspaces, editing, deletion, and persistent checklists

### Backend

- Express 5 API with SQLite persistence through `better-sqlite3`
- Secure, hashed, httpOnly cookie sessions
- Registration, founder/admin login, logout, and current-user endpoints
- Role-based administrator overview with founder, idea, and subscriber metrics
- Guest workspaces that become account-owned after registration or login, including isolated Launch Tracker plans
- Idea creation, listing, detail, editing, checklist updates, and deletion
- Launch Tracker read/write API with validated tasks, milestones, dates, and progress
- Context-aware Validation AI chat using the existing OpenAI-compatible provider configuration, business/validation/market/financial context, previous messages, deterministic localized fallback guidance, and browser-based microphone/read-aloud controls with pause and stop
- Deterministic validation scoring with category/city benchmarks and financial outputs
- Financial simulation API, including loss-making scenarios
- Multi-month projection API with growth, inflation, break-even, and cash-position calculations
- Deterministic feasibility API with itemized investment, monthly revenue/expenses, profit/loss, operating break-even, 12-month ROI and payback, conservative/expected/optimistic scenarios, risk analysis, and quantified cost suggestions
- Optional OpenAI-compatible narrative provider; provider output can revise risk and cost text only, while all financial values and savings remain backend-calculated. Validation chat uses the same provider settings and never requires a provider to return useful fallback guidance
- Market insight filtering and idempotent newsletter subscriptions
- Zod request validation, rate limits, Helmet headers, ownership checks, and production origin checks

## Project structure

- `src/` — React screens, components, API client, styles, and utilities
- `server/` — Express API, authentication, SQLite schema, and calculation logic
- `shared/` — data and financial/projection logic shared by frontend and backend
- `public/images/` — local visual assets
- `api/` — Vercel same-origin proxy function
- `tests/` — API and calculation regression tests
- `package.json` / `package-lock.json` — runtime and development dependencies
- `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`, `render.yaml` — build and deployment configuration

## Run the full stack locally

```bash
npm install
npm run dev
```

This starts:

- React/Vite on `http://localhost:5173`
- Express API on `http://localhost:8000`

The browser uses relative `/api` URLs. Vite proxies those requests to the API; no hard-coded backend URL is needed in frontend code.

### Local admin demo

In development, open **Sign in → Admin → Try the local demo admin**. The demo credentials are `admin@udyamher.in` / `Admin@123`; they are only a local evaluation account. Production requires `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and does not enable the demo fallback.

To run the processes separately:

```bash
npm run dev:api
npm run dev:web
```

## Production build

```bash
npm run build
npm start
```

Express serves `dist/` and the API from the same server on port `8000` (or `PORT`). A writable database directory is required. The default database is `data/udyam.db`; it is ignored by Git.

For a plain-HTTP production server, set `COOKIE_SECURE=false` in `.env`. For HTTPS, leave it enabled. If the frontend and API are on different origins, set `ALLOWED_ORIGINS` to the frontend origin and set `TRUST_PROXY=true` behind a trusted proxy.

> SQLite needs a persistent Node.js host. Vercel static hosting alone is not a persistent database backend; use a persistent Node host or adapt the data layer to a serverless database before deploying to a serverless-only environment.

## Render deployment

The root `render.yaml` defines one Node web service that builds the React app and serves both `dist/` and the Express API. This keeps `/api` and session cookies same-origin. Render supplies `PORT`; the server binds to `0.0.0.0` and checks `/api/health`. Node.js `>=22.14 <23` is required by the SQLite runtime. The build uses `npm ci --include=dev --ignore-scripts` because `better-sqlite3` 13 includes its platform prebuilt binary; this avoids an unnecessary compiler/header download during clean deploys.

1. Push the branch named by `branch` in `render.yaml` (currently `arena/1f903e4b-mytesting`). After merging to `main`, change that field to `main` if the service should track production.
2. In Render, choose **New → Blueprint**, connect `molugus38-lgtm/mytesting`, and review the Blueprint before syncing.
3. The included `1c-2g` plan and 1 GB persistent disk are intentional: Render's free web-service plan cannot retain SQLite data across restarts. Review the plan and disk pricing before creating paid resources.
4. Provide `ADMIN_EMAIL` and `ADMIN_PASSWORD` when Render prompts for the `sync: false` values, or set them later in the service environment. Do not commit real credentials. Leave `COOKIE_SECURE=true` and `TRUST_PROXY=true` for Render's HTTPS proxy.
5. Deploy and open the service's `onrender.com` URL. Verify `/api/health`, the home page, sign-in, idea creation, and financial planning before sharing it.

The SQLite file is stored at `/opt/render/project/src/storage/udyam.db` on the attached disk. The disk is only available at runtime; build commands cannot access it.

## Vercel deployment

The repository includes `vercel.json` for the Vite build and `api/index.js` as a direct serverless Express handler. The frontend and all `/api` routes are deployed together, so browser code continues to use same-origin relative API URLs; `API_PROXY_TARGET` is not required for this deployment. The API rewrite runs before the SPA fallback so nested endpoints such as `/api/auth/login` reach Express instead of returning the frontend HTML.

1. Import `molugus38-lgtm/mytesting` into Vercel and deploy the reviewed branch. The configuration installs dependencies with `npm ci --include=dev --ignore-scripts`, builds with `npm run build`, and uses `dist` as the output directory.
2. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, and `TRUST_PROXY=true` in the Vercel project environment. The serverless handler defaults `DATABASE_PATH` to `/tmp/udyam-her-vercel.db`.
3. Optionally set production `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Vercel; no administrator credentials are committed to the repository.
4. For AI-generated risk/cost narratives and the Validation AI chat, configure `AI_PROVIDER=openai-compatible`, `AI_MODEL`, and a secret `AI_API_KEY` in Vercel. `AI_BASE_URL` defaults to `https://api.openai.com/v1`; set it for a compatible gateway. `OPENAI_API_KEY` and `OPENAI_MODEL` are accepted aliases. Do not commit or paste the key into the repository or chat. The chat status endpoint reports configuration state without exposing the key. If configuration is missing or the provider fails, the UI clearly shows deterministic rule-based fallback guidance. Microphone input and read-aloud use browser speech APIs; language availability depends on the browser and installed voices.
5. Verify `/api/health`, the home page, registration/login, idea creation, financial planning, and the unified Business Twin section on the deployed URL.

**Persistence note:** Vercel serverless `/tmp` storage is ephemeral and is not shared reliably between function instances. SQLite data can therefore disappear after cold starts or redeployments. The included Vercel deployment is suitable for a demo or evaluation; durable multi-instance production data requires a managed database or a persistent Node host such as the included Render configuration. The optional `server/vercel-proxy.js` utility remains available for deployments that use an external persistent backend.

## Configuration

Copy `.env.example` to `.env` and adjust as needed:

```bash
cp .env.example .env
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8000` | Express API/port |
| `DATABASE_PATH` | `./data/udyam.db` | SQLite file, or `:memory:` for tests |
| `NODE_ENV` | `development` | Enables production security behavior |
| `COOKIE_SECURE` | production default | Secure session cookie flag |
| `ALLOWED_ORIGINS` | empty | Comma-separated allowed frontend origins |
| `TRUST_PROXY` | `false` | Trust one proxy when deployed behind one |
| `API_PROXY_TARGET` | empty | Vercel-only backend origin used by the same-origin proxy |
| `ADMIN_EMAIL` | development demo only | Administrator email; required in production |
| `ADMIN_PASSWORD` | development demo only | Administrator password; required in production |
| `ADMIN_NAME` | `Platform Administrator` | Display name for the configured administrator |
| `AI_PROVIDER` | `openai-compatible` | Narrative provider; only OpenAI-compatible chat completions are supported |
| `AI_API_KEY` | empty | Secret provider key; stored only in the hosting environment |
| `AI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible API base URL |
| `AI_MODEL` | empty | Provider model name; required for AI narrative generation and Validation chat |

## API overview

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Service and database health |
| GET | `/api/validations/samples` | Three illustrative sample scenarios |
| POST | `/api/validations` | Validate and save an idea |
| GET | `/api/ideas` | List the current guest/account workspace |
| GET | `/api/ideas/:id` | Read an owned idea |
| PATCH | `/api/ideas/:id` | Edit inputs and regenerate a report |
| PATCH | `/api/ideas/:id/checklist` | Persist checklist completion |
| DELETE | `/api/ideas/:id` | Delete an owned idea |
| POST | `/api/auth/register` | Create an account and claim guest ideas |
| POST | `/api/auth/login` | Founder sign in |
| POST | `/api/auth/admin/login` | Administrator sign in with role verification |
| POST | `/api/auth/logout` | Sign out and rotate the session |
| GET | `/api/auth/me` | Current user or guest state, including role |
| GET | `/api/auth/config` | Public authentication-mode configuration |
| GET | `/api/admin/overview` | Protected platform metrics and recent validations |
| POST | `/api/financial/simulate` | Calculate surplus, buffer, and break-even |
| POST | `/api/financial/projections` | Calculate 6–24 month cash-flow projections |
| POST | `/api/financial/feasibility` | Calculate the complete Business Twin review; optional `generateGuidance: true` requests AI narrative and returns downloadable-report data |
| GET / PUT | `/api/launch-tracker` | Read or save the current guest/account Launch Tracker plan and progress |
| GET | `/api/validation/chat/status` | Report provider configuration state without exposing credentials |
| POST | `/api/validation/chat` | Ask a Validation question with business, market, financial, and previous-message context; returns AI output or clearly labeled deterministic fallback guidance |
| GET | `/api/market-insights?sector=all` | Market cards; also supports `d2c` and `services` |
| POST | `/api/newsletter/subscribe` | Subscribe to the founder brief |

## Growth directories and verified integrations

Advertising, Connections, and Opportunities currently use clearly labeled local demo records in `shared/growth.js`. They contain no real contact details and are marked `unverified-demo`; collaboration briefs, shortlists, and introduction requests are saved only in the browser and do not send outreach. `VERIFIED_INTEGRATION_CONTRACT` defines the future provider boundary: a verified adapter must normalize records to the same shape, require `verificationStatus: 'verified'`, and resolve contact details only after verification. This keeps the UI design ready for a verified external directory without presenting demo listings as real people or organizations.

The interface supports `en`, `hi`, `te`, and `ta`; the selected language is saved in the browser. Launch Tracker data is stored in SQLite per guest/account workspace; browser storage is used only for local demo briefs, shortlists, and decisions.

## Validation inputs

The idea form collects the concept, category, city, target customer, starting capital, fixed costs, average order value, cost per order, and expected monthly orders. The API validates every field and returns a report containing:

- Feasibility score and verdict
- Demand, margin, and competitive whitespace pillars
- Starting-capital and break-even summaries
- A recommended next move
- Compliance/licensing reminders
- A persistent pre-investment checklist

The included engine uses transparent deterministic benchmarks and is suitable for demos. It is not a substitute for professional financial, tax, or legal advice.

## Tests

```bash
npm test
npm run build
npm audit
```

The API test suite covers public endpoints, guest CRUD, checklist persistence, cross-session ownership isolation, registration/login ownership, Launch Tracker persistence and account claiming, Validation chat provider/fallback behavior, canonical financial/market/history context, invented-figure rejection, role-protected admin access, financial profit/loss calculations, multi-month projections, Business Twin scenarios/ROI/payback, AI-provider success and fallback behavior, report generation, newsletter idempotency, validation errors, and speech language/transcript helpers. For Business Twin, AI providers can revise qualitative risk and cost narratives only; all arithmetic and quantified savings are performed by the backend. The Validation chat rejects numeric figures absent from the supplied context and checks financial labels against backend-calculated values. Browser speech APIs provide microphone input and read-aloud controls; automated voice checks use mocked browser APIs and do not substitute for a physical microphone/audio-device test. The downloaded HTML report can be printed or saved as PDF.

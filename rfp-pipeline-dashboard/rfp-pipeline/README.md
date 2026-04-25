# RFP Discovery — Linear Pipeline Dashboard

A 10-step, fully controlled pipeline dashboard built with React + TypeScript.
The UI design is preserved exactly from the original `RFPDashboard.jsx`.

---

## 🗂 Folder Structure

```
src/
├── components/
│   ├── pipeline/
│   │   ├── StepContainer.tsx     ← routes currentStepId → correct step
│   │   ├── StepProgress.tsx      ← 10-dot horizontal progress tracker
│   │   ├── StepCard.tsx          ← wrapper for every active step (header + Next btn)
│   │   ├── NextButton.tsx        ← Run / Loading / Next / Finish button
│   │   └── steps/
│   │       ├── Step1Crawl.tsx    ← Step 1: Crawl Websites
│   │       ├── Steps2to10.tsx    ← Steps 2–10 (all remaining steps)
│   │       └── Step[N].tsx       ← re-export shims
│   ├── dashboard/
│   │   ├── StartScreen.tsx       ← pre-pipeline landing
│   │   └── OverviewDashboard.tsx ← post-pipeline analytics
│   └── common/
│       └── ui.tsx                ← Panel, PanelHd, Badge, Btn, ProgressBar, etc.
├── pages/
│   └── Dashboard.tsx             ← root: header + navbar + progress + StepContainer
├── services/
│   └── api.ts                    ← all 10 API calls (mock + real backend support)
├── hooks/
│   └── usePipeline.ts            ← convenience hook with helpers
├── context/
│   └── PipelineContext.tsx       ← state machine: reducer + provider + usePipelineCtx
├── types/
│   └── pipeline.types.ts         ← all TypeScript interfaces
└── utils/
    ├── tokens.ts                 ← design tokens (colors, shadows)
    └── mockData.ts               ← all static mock data
```

---

## 🚀 Getting Started

### Frontend

```bash
npm install
npm run dev        # → http://localhost:3000
```

### Connect to Python Backend

```bash
cp .env.example .env
# Edit .env: set VITE_API_BASE_URL=http://localhost:8000
```

```bash
cd backend
pip install fastapi uvicorn
uvicorn main:app --reload --port 8000
```

---

## 🔁 Pipeline Flow (Strict Order)

| Step | Key       | Label                   | API Endpoint          |
|------|-----------|-------------------------|-----------------------|
| 1    | crawl     | Crawl Websites          | POST /api/crawl       |
| 2    | filter    | Filter RFPs             | POST /api/filter      |
| 3    | download  | Download Documents      | POST /api/download    |
| 4    | extract   | Extract Tasks & Skills  | POST /api/extract     |
| 5    | certs     | Identify Certifications | POST /api/certifications |
| 6    | risk      | Assess Risk & Eligibility | POST /api/risk      |
| 7    | convert   | Convert to JSON         | POST /api/convert     |
| 8    | hil       | Human-in-Loop Review    | POST /api/human-review |
| 9    | forward   | Forward Approved RFPs   | POST /api/forward     |
| 10   | log       | Log & Feedback Loop     | POST /api/logs        |

---

## 🔒 Pipeline Rules

- Only **one step visible** at a time
- **"Run"** button triggers the API call
- While running: spinner, disabled buttons
- On success: step marked ✓, **"Next Step →"** enabled
- On error: **"Retry"** button appears
- Steps **cannot be skipped** — enforced by `currentStepId` in context

---

## 🔄 State Flow

```
PipelineContext (useReducer)
  │
  ├── currentStepId: 0 → 1 → 2 → ... → 10 → 11 (done)
  ├── steps[]: PipelineStep[]  (status: idle | running | completed | error)
  ├── pipelineData: {}          (accumulates results from each step)
  └── isRunning: boolean

Actions:
  START_PIPELINE  → currentStepId = 1
  SET_STEP_STATUS → update step status
  COMPLETE_STEP   → status = "completed", merge data
  ERROR_STEP      → status = "error"
  NEXT_STEP       → currentStepId++
  RESET_PIPELINE  → back to initial state
```

---

## 🌐 Backend Integration

In `src/services/api.ts`:

```typescript
// Auto-detects mock mode: no backend needed for dev
const MOCK_MODE = !import.meta.env.VITE_API_BASE_URL;
```

Real calls use `fetch()` POST to each endpoint.
The Vite proxy in `vite.config.ts` forwards `/api/*` to `localhost:8000`.

Replace `backend/main.py` stubs with real:
- Crawlers (Playwright, Scrapy, requests)
- Rule engine (custom Python logic)
- AI extraction (OpenAI / Claude / LangChain)
- Database (PostgreSQL, SQLite, MongoDB)

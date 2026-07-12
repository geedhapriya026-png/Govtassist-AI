# GovtAssist AI — Full Project

A complete (frontend + backend + database schema) starter for GovtAssist
AI: a government services assistant with scheme eligibility checking,
process guides, and AI-powered document explanations.

```
├── frontend/          React + Vite + Tailwind app
│   └── src/
│       ├── App.jsx              Route definitions
│       ├── NavBar.jsx           Shared nav (Home, Dashboard, Checker, Guide, Explainer, Sign In)
│       ├── LandingPage.jsx      Marketing landing page
│       ├── Login.jsx            Login UI (no auth logic)
│       ├── Register.jsx         Register UI (no auth logic)
│       ├── Dashboard.jsx        Fetches /api/dashboard
│       ├── SchemeEligibilityChecker.jsx   Fetches /api/eligibility-check
│       ├── ProcessGuide.jsx     Fetches /api/process-guide
│       ├── DocumentExplainer.jsx  Fetches /api/document-explainer
│       ├── api/client.js        Axios client + all API calls
│       ├── components/StatusStates.jsx  Loading/error/skeleton components
│       └── styles/animations.css  Motion + accessibility styles
│
└── backend/            Flask API
    ├── app.py           All routes; schemes/eligibility read from SQLite
    ├── db.py            SQLite connection + auto-init helper
    ├── ai_service.py    AI integration for Document Explainer, with placeholder fallback
    ├── schema.sql        SQLite schema: users, schemes, documents (auto-run on startup)
    └── requirements.txt
```

## Running it

**1. Backend (Flask)**

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Runs at `http://127.0.0.1:5000`. Try `http://127.0.0.1:5000/api/health`.

On first run, `app.py` automatically creates `govtassist.db` from
`schema.sql` (via `db.py`) — no manual step needed. This seeds a demo user
and four sample schemes. The Eligibility Checker reads real rows from this
database and computes a simple match score per scheme; the Document
Explainer logs each upload as a row in the `documents` table.

Optional — enable real AI document explanations:

```bash
pip install anthropic
export ANTHROPIC_API_KEY=your_key_here   # macOS/Linux
# or copy .env.example to .env and load it with python-dotenv
```

Without a key, `/api/document-explainer` still works — it returns a
clearly-labeled placeholder explanation instead of failing.

**2. Frontend (React + Vite)**

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`. Make sure the backend is running first —
Dashboard, Eligibility Checker, Process Guide, and Document Explainer all
fetch live data from it and show a friendly error state (with retry) if it's
unreachable.

## Notes

- No authentication is implemented anywhere — Login/Register are UI only.
  The `documents` table currently logs uploads against a seeded demo user
  (id 1) since there's no real login yet.
- Scheme data lives in SQLite and is real to read/write; the "match score"
  in the Eligibility Checker is a simple, transparent heuristic — not a
  certified eligibility engine — that you can see and tune in `app.py`.
- Process Guide content is defined directly in `app.py` (not the database)
  since it's static reference content rather than user data.
- `govtassist.db` is created automatically next to `app.py` on first run
  and is safe to delete any time to reset to the seed data.

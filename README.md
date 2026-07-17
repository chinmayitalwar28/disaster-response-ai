# GenRescue AI — Intelligent Disaster Response Platform

A full-stack, hackathon-ready disaster response platform connecting **citizens**, **volunteers**, and **government/admin** teams during emergencies — live disaster tracking, AI-guided SOS dispatch, shelter coordination, donations, and more.

Built with:

- **Frontend:** React 19 + TypeScript + Vite, Tailwind CSS, React Router, react-leaflet (OpenStreetMap), Recharts, Framer Motion
- **Backend:** FastAPI + SQLAlchemy (SQLite by default, swappable to Postgres), JWT auth
- **AI integration points:** OpenAI-compatible hooks for chat, image classification, and risk prediction — with deterministic **mock fallbacks** so the whole app runs with zero API keys configured

---

## 1. Project structure

```
genrescue-ai/
├── backend/                 FastAPI service
│   ├── app/
│   │   ├── core/            settings, JWT/bcrypt security
│   │   ├── db/               SQLAlchemy models, session, demo-data seed script
│   │   ├── schemas/          Pydantic request/response models
│   │   ├── routers/          one router per feature (auth, sos, shelters, ...)
│   │   ├── services/         ai_service.py — real-provider hooks + mock fallbacks
│   │   └── main.py           app factory, CORS, static uploads, startup seeding
│   ├── requirements.txt
│   └── .env.example
└── frontend/                 Vite + React app
    └── src/
        ├── components/       layout (Navbar/Footer), map, chatbot, ui primitives
        ├── context/           Auth, Theme (dark/light), Offline (sync queue)
        ├── lib/                api.ts (typed API client), offlineQueue.ts, utils.ts
        ├── pages/              one file per route/feature
        └── types/              shared TypeScript types mirroring backend schemas
```

## 2. Prerequisites

- **Node.js 18+** and npm
- **Python 3.10+** (tested on 3.14)

## 3. Backend setup

```bash
cd genrescue-ai/backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env      # optional — the app runs fully on mock data without this

uvicorn app.main:app --reload --port 8000
```

On first startup the app automatically creates the SQLite database (`genrescue.db`) and seeds it with realistic demo data: disasters, shelters, hospitals, rescue teams, volunteers, donations, and missing-person reports.

**Demo accounts** (also shown on the frontend login page):

| Role      | Email                     | Password       |
|-----------|---------------------------|----------------|
| Citizen   | citizen@genrescue.ai      | citizen123     |
| Volunteer | volunteer@genrescue.ai    | volunteer123   |
| Admin     | admin@genrescue.ai        | admin123       |

API docs are auto-generated at `http://localhost:8000/docs`.

### Enabling real AI providers (optional)

The backend works out of the box with **no API keys** — `app/services/ai_service.py` falls back to rule-based/deterministic mock logic for chat replies, image classification, disaster risk prediction, and face matching.

To use a real model, set any of these in `backend/.env`:

```
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
ANTHROPIC_API_KEY=...
HUGGINGFACE_API_KEY=...
```

Currently `OPENAI_API_KEY` is wired to real endpoints (chat completions + vision) in `ai_service.py`; the other keys are read into config and ready for you to wire up the same way — each mock function has a clear real-provider call path beside it (`_openai_chat`, `_openai_vision`).

### Switching to PostgreSQL

Set `DATABASE_URL` in `.env`, e.g.:

```
DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/genrescue
```

Install `psycopg2-binary` and restart — SQLAlchemy handles the rest; no code changes needed.

## 4. Frontend setup

```bash
cd genrescue-ai/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` and `/uploads` to `http://127.0.0.1:8000` (see `vite.config.ts`), so make sure the backend is running first.

### Building for production

```bash
npm run build     # outputs to dist/
npm run preview    # serve the production build locally
```

For a real deployment, serve `dist/` from any static host and point it at your deployed FastAPI backend (update `vite.config.ts`'s proxy or set an `axios` `baseURL` via an env var for production).

## 5. Feature map

| Feature | Where |
|---|---|
| Landing page (hero, live alerts, features, stats, CTA) | `frontend/src/pages/Landing.tsx` |
| Auth (citizen / volunteer / admin roles) | `frontend/src/pages/Login.tsx`, `Register.tsx`, `backend/app/routers/auth.py` |
| AI chatbot (first aid, prep, multilingual) | `frontend/src/components/chatbot/ChatbotWidget.tsx`, `backend/app/routers/chatbot.py` |
| Live dashboard (weather, disasters, AI risk, stats) | `frontend/src/pages/Dashboard.tsx` |
| Interactive map (disasters/shelters/hospitals/roads/routes/teams) | `frontend/src/components/map/MapView.tsx`, `backend/app/routers/disasters.py` |
| SOS system (text/location/image/voice + offline queue) | `frontend/src/pages/SOS.tsx`, `frontend/src/lib/offlineQueue.ts`, `backend/app/routers/sos.py` |
| Shelter finder | `frontend/src/pages/Shelters.tsx`, `backend/app/routers/shelters.py` |
| Volunteer management + skill matching | `frontend/src/pages/Volunteers.tsx`, `backend/app/routers/volunteers.py` |
| Donation portal + transparency tracking | `frontend/src/pages/Donations.tsx`, `backend/app/routers/donations.py` |
| Missing person portal + AI face match | `frontend/src/pages/MissingPersons.tsx`, `backend/app/routers/missing_persons.py` |
| AI image analysis (flood/fire/damage/blocked road/injury) | `frontend/src/pages/ImageAnalysis.tsx`, `backend/app/routers/image_analysis.py` |
| Risk prediction dashboard | `frontend/src/pages/Predictions.tsx`, `backend/app/routers/predictions.py` |
| Admin/government command center | `frontend/src/pages/AdminDashboard.tsx`, `backend/app/routers/admin.py` |
| Analytics (charts) | `frontend/src/pages/Analytics.tsx`, `backend/app/routers/analytics.py` |
| Emergency kit generator | `frontend/src/pages/EmergencyKit.tsx` (client-side logic) |
| Offline-first support | `frontend/src/context/OfflineContext.tsx`, `frontend/src/lib/offlineQueue.ts` |
| Dark/light mode | `frontend/src/context/ThemeContext.tsx` |

## 6. Notes on mock data

Everything runs end-to-end without any external API keys or map API keys:

- Map tiles come from the free OpenStreetMap tile server (no key required). Swap the `TileLayer` URL in `MapView.tsx` for Google Maps or Mapbox if you have a key.
- Weather alerts on the dashboard are illustrative mock data (`Dashboard.tsx`) — wire up a real weather API (e.g. OpenWeatherMap) by replacing `MOCK_WEATHER`.
- AI chatbot, image analysis, risk prediction, and face matching all have deterministic mock logic in `backend/app/services/ai_service.py`, with clearly marked spots to plug in real model calls.

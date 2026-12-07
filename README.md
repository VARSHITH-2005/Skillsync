# SkillSync AI — Intelligent Job & Skill Gap Analyzer

> **AI-Powered Full-Stack Application** built with **React (Vite + Tailwind CSS)** on the frontend, **Python (FastAPI)** serverless backend inside `/api`, and **Neon Serverless PostgreSQL** for persistence, orchestrated by **Google Gemini API** (`text-embedding-004` & `gemini-2.5-flash`).

Designed for **single-project, one-command Vercel deployment**.

---

## 🌟 Key Features

1. **In-Memory Multi-Format Document Ingestion**:
   - Zero-disk footprint: uploaded PDF, DOCX, and TXT resumes are parsed directly from memory via `pypdf` and `python-docx` streams (`io.BytesIO`).
2. **Hybrid Semantic Compatibility Engine**:
   - Computes mathematical **Cosine Similarity** between Gemini vector embeddings (`text-embedding-004`) of the candidate's resume and target job description using `numpy`.
   - Calibrated 0–100% vector compatibility score.
3. **Structured Competency Gap Extraction**:
   - Leverages `gemini-2.5-flash` with structured JSON schema to categorize skills into **Matched Competencies** and prioritized **Skill Gaps** (`Critical`, `High`, `Medium`).
4. **Personalized 4-Week Actionable Roadmap**:
   - Generates weekly goals, daily deliverables, and curated learning references.
   - Interactive task completion tracking.
   - **One-Click Markdown Export**: Copy formatted analysis to clipboard or download as a `.md` file for GitHub, Obsidian, or Notion.
5. **Serverless Cloud Persistence with Neon PostgreSQL**:
   - Automatically provisions the `analysis_records` table on the first database-backed request, including Vercel serverless invocations.
   - Optimized with SQLAlchemy's `NullPool` to prevent serverless connection pool exhaustion.
   - Uses an in-memory fallback when `DATABASE_URL` is omitted for local testing; a configured but unreachable Neon database reports an error instead of silently switching to temporary storage.
6. **Evaluation History Slide-Out Drawer**:
   - View, reload, and delete past candidate evaluations fetched directly from Neon PostgreSQL.

---

## 🏗️ Architecture & Single-Project Monorepo Layout

```text
skillsync-ai/
├── api/                             # Python FastAPI Serverless Backend (Vercel Python Runtime)
│   ├── index.py                     # FastAPI entrypoint (/api/analyze, /api/history, /api/health)
│   ├── database.py                  # SQLAlchemy engine, NullPool, Neon connection & auto-table creation
│   ├── models.py                    # SQLAlchemy ORM model (AnalysisRecord) & Pydantic schemas
│   ├── parser.py                    # In-memory PDF, DOCX, and TXT text extractor
│   └── analyzer.py                  # Gemini text-embedding-004 cosine similarity & gemini-2.5-flash roadmap
├── src/                             # React + Vite + Tailwind CSS Frontend
│   ├── components/
│   │   ├── ResumeUploader.jsx       # Drag-and-drop resume uploader (PDF/DOCX/TXT) + Sample Loader
│   │   ├── CompatibilityGauge.jsx   # Animated circular SVG 0-100% compatibility score gauge
│   │   ├── SkillBreakdown.jsx       # Color-coded pills for Matched vs. Missing Critical Skills
│   │   ├── RoadmapTimeline.jsx      # Interactive 4-week timeline with checkboxes & Markdown export
│   │   └── HistoryDrawer.jsx        # Slide-out Neon PostgreSQL evaluation history drawer
│   ├── services/
│   │   └── api.js                   # Client fetch wrapper targeting relative `/api/*`
│   ├── App.jsx                      # Main SaaS dashboard & state management
│   ├── main.jsx                     # React entrypoint
│   └── index.css                    # Tailwind CSS directives & glassmorphic styling
├── index.html                       # HTML template with Plus Jakarta Sans & JetBrains Mono fonts
├── package.json                     # Frontend dependencies & Vite scripts
├── vite.config.js                   # Vite config with local `/api` proxy to http://127.0.0.1:8000
├── tailwind.config.js               # Tailwind styling & brand palette
├── postcss.config.js                # PostCSS configuration
├── requirements.txt                 # Lightweight Python runtime dependencies (<250MB Vercel limit)
├── vercel.json                      # Single-project Vercel routing configuration
└── .env.example                     # Environment variables blueprint
```

---

## 🚀 Quickstart: Local Development

### 1. Prerequisites
- **Node.js** (v18+) and **npm**
- **Python** (3.10+) with `pip`

### 2. Clone and Configure Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configure the following variables in `.env`:
```env
# Google Gemini API Key (Obtain from https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=

# Neon PostgreSQL Connection String (Obtain free from https://console.neon.tech)
DATABASE_URL=postgresql://neondb_owner:password@ep-sample-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
```
*(Note: If `DATABASE_URL` is omitted, the app activates an in-memory resilient fallback store automatically!)*

### 3. Install Backend Dependencies & Run FastAPI
In the project root:
```bash
pip install -r requirements.txt
uvicorn api.index:app --reload --port 8000
```
FastAPI interactive docs will be available at: `http://127.0.0.1:8000/docs`

### 4. Install Frontend Dependencies & Run Vite
In a second terminal window:
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. All API calls to `/api/*` are automatically proxied to FastAPI on port 8000!

---

## 🗄️ Setting Up Free Neon Serverless PostgreSQL

1. Sign up for a free account at [neon.tech](https://neon.tech).
2. Create a new project (e.g., `skillsync-db`).
3. Under the **Dashboard**, locate your **Connection Details**.
4. Select **Pooled connection** (recommended for serverless) and copy the connection string:
   ```text
   postgresql://user:password@ep-xyz-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
5. Paste this string as `DATABASE_URL` in your `.env` or Vercel Environment Variables.
6. The database table (`analysis_records`) will be created **automatically** on the first database-backed request. After deploying, visit `/api/health` to trigger initialization and verify that `database_type` is `Neon Serverless PostgreSQL` and `database_connected` is `true`.

---

## ☁️ Single-Command Deployment to Vercel

SkillSync AI is architected for zero-configuration, single-project Vercel deployment.

### Option A: Deploy via Vercel CLI
```bash
# 1. Install Vercel CLI (if not already installed)
npm i -g vercel

# 2. Deploy from the root folder
vercel

# 3. Add Environment Variables when prompted or via dashboard:
vercel env add GEMINI_API_KEY
vercel env add DATABASE_URL

# 4. Deploy to production
vercel --prod
```

### Option B: Deploy via Vercel Web Dashboard (GitHub / GitLab)
1. Push this repository to GitHub.
2. In the Vercel dashboard, click **Add New Project** and select your repository.
3. Framework Preset: **Vite** (Root Directory: `./`).
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY`
   - `DATABASE_URL` (make sure it is enabled for the deployment environment, such as Production)
5. Click **Deploy**.
   Vercel reads `vercel.json`, automatically packages `api/index.py` using `@vercel/python`, builds the Vite static assets into `dist`, and routes `/api/(.*)` to the Python serverless function and all other routes to the React frontend!

---

## 🧪 Verification & Health Check

- **Health Endpoint**:
  ```bash
  curl http://127.0.0.1:8000/api/health
  ```
  Returns:
  ```json
  {
    "status": "healthy",
    "gemini_configured": true,
    "database_type": "Neon Serverless PostgreSQL",
    "database_connected": true
  }
  ```

---

## 📄 License
MIT License. Built for modern AI-driven cloud engineering.
"# Skillsync" 

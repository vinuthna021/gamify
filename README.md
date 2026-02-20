# Gamify Learning, Amplify Employability

Hackathon-ready full-stack app: JSON-driven game engine + adaptive intelligence + employability scoring. Zero budget, demo-ready.

## Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Recharts
- **Backend**: Node.js, Express, JWT
- **Storage**: JSON files (default) or MongoDB

## Quick Start (Local)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Backend runs at **http://localhost:4000**.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:3000**.

### 3. Demo Logins (after seed)

| Role    | Email            | Password   |
| ------- | ---------------- | ---------- |
| Admin   | admin@demo.com   | admin123   |
| Student | student@demo.com | student123 |

## Project Structure

```
blacbucks/
├── ARCHITECTURE.md
├── README.md
├── backend/
│   ├── data/                 # JSON storage (users, gameSessions, gameDefinitions)
│   │   └── games/            # Sample game JSON files
│   ├── scripts/
│   │   └── seed.js           # Seed users + load games from data/games/
│   ├── src/
│   │   ├── config/
│   │   ├── db/               # jsonStorage, adapters
│   │   ├── engines/
│   │   │   ├── gameEngine/   # Loader + runner (quiz, coding, simulation)
│   │   │   ├── intelligenceEngine/  # Tracker, recommender, learning path
│   │   │   ├── employabilityEngine/ # Skill gap, career score, resume, internship match
│   │   │   └── analyticsEngine/     # Student + admin analytics
│   │   ├── middleware/       # auth, requireRole
│   │   ├── models/          # Mongoose (optional)
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── server.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── app/              # Next.js App Router pages
    │   ├── components/       # Nav, XPBar, Badges
    │   └── lib/              # api.ts
    ├── package.json
    └── tailwind.config.js
```

## API Summary

| Method | Path                                | Auth        | Description        |
| ------ | ----------------------------------- | ----------- | ------------------ |
| POST   | /api/auth/register                  | No          | Register           |
| POST   | /api/auth/login                     | No          | Login              |
| GET    | /api/auth/me                        | Yes         | Current user       |
| GET    | /api/games                          | No          | List games         |
| GET    | /api/games/:gameId                  | No          | Get game           |
| POST   | /api/games/submit                   | Yes         | Submit game result |
| GET    | /api/intelligence/recommend         | Yes         | Recommended games  |
| GET    | /api/intelligence/learning-path     | Yes         | Learning path      |
| GET    | /api/employability/skill-gap        | Yes         | Skill gap          |
| GET    | /api/employability/career-score     | Yes         | Career readiness   |
| GET    | /api/employability/resume-summary   | Yes         | Resume summary     |
| GET    | /api/employability/internship-match | Yes         | Internship matches |
| GET    | /api/analytics/student              | Yes         | Student analytics  |
| GET    | /api/analytics/leaderboard          | No          | Leaderboard        |
| GET    | /api/analytics/admin                | Yes (admin) | Admin analytics    |
| GET    | /api/health                         | No          | Health check       |

## Adding New Games (JSON)

Place a JSON file in `backend/data/games/<gameId>.json`. Schema:

- **gameId**, **title**, **gameType** (`quiz` | `coding` | `simulation`), **difficulty**, **skillTags**, **timeLimitSeconds**, **maxScore**
- **content**: for quiz use `questions` array with `question`, `options`, `correctAnswer`; for simulation use `steps` with `prompt`, `choices`, `correctChoice`

Run `npm run seed` again to load new files into `gameDefinitions`, or rely on loader merge (games from `data/games/` are merged when listing).

## Environment (Backend)

| Variable         | Default                                   | Description                       |
| ---------------- | ----------------------------------------- | --------------------------------- |
| PORT             | 4000                                      | Server port                       |
| JWT_SECRET       | (set in .env)                             | JWT signing secret                |
| USE_JSON_STORAGE | true                                      | Use JSON files instead of MongoDB |
| MONGODB_URI      | mongodb://localhost:27017/gamify-learning | Used when USE_JSON_STORAGE=false  |

## Deployment (Zero Budget)

- **Frontend**: Deploy to **Vercel** (connect GitHub repo, set root to `frontend`, build command `npm run build`, output Next.js). Set env `NEXT_PUBLIC_API_URL` to your backend URL.
- **Backend**: Deploy to **Render** (Web Service, root `backend`, build `npm install`, start `npm start`). Use JSON storage (no MongoDB) or add free MongoDB Atlas and set `USE_JSON_STORAGE=false`, `MONGODB_URI=...`.

## Dependency List

**Backend**: express, cors, dotenv, bcryptjs, jsonwebtoken, mongoose (optional).  
**Frontend**: next, react, react-dom, recharts, tailwindcss, typescript, autoprefixer, postcss.

## Self-Check

- Architecture: Game, Intelligence, Employability, Analytics engines; API + UI layers.
- Module separation: engines in backend/src/engines; routes/controllers in backend/src.
- Dependencies: No paid APIs; Recharts/Chart.js free; JWT + JSON storage.
- Zero budget: JSON storage default; Vercel + Render free tiers.

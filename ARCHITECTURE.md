# Gamify Learning, Amplify Employability — Architecture

## Overview

Full-stack hackathon app: JSON-driven game engine + adaptive intelligence + employability scoring. Zero budget, demo-ready.

## Modules

| Module                   | Location                                          | Purpose                                                                                          |
| ------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Game Engine**          | `backend/src/engines/gameEngine/`                 | Loads & runs games from JSON (quiz, coding, simulation). No code change for new games.           |
| **Intelligence Engine**  | `backend/src/engines/intelligenceEngine/`         | Tracks accuracy, time, attempts; adjusts difficulty; recommends next game; builds learning path. |
| **Employability Engine** | `backend/src/engines/employabilityEngine/`        | Skill-gap, career score, internship match, resume summary.                                       |
| **Analytics Engine**     | `backend/src/engines/analyticsEngine/`            | Aggregates metrics, heatmaps, trends for dashboards.                                             |
| **API Layer**            | `backend/src/routes/`, `backend/src/controllers/` | REST APIs, JWT auth, role-based access.                                                          |
| **UI Layer**             | `frontend/`                                       | Next.js App Router, Tailwind, gamified dashboards (XP, levels, badges, leaderboard).             |

## Data Flow

1. Student plays game (JSON) → Game Engine runs it → Results → Intelligence Engine updates profile & recommends next.
2. Employability Engine reads skill data → Career score, gap analysis, resume summary.
3. Analytics Engine powers admin/student dashboards.

## Roles

- **Student**: Play games, view progress, employability, resume summary.
- **Admin**: Manage games, users, view platform analytics.
- **Mentor**: View mentee progress, suggest games.
- **Recruiter**: View candidate skills/readiness (read-only).

## Tech Stack

- Frontend: Next.js 14, Tailwind, Recharts
- Backend: Node.js, Express, JWT
- DB: MongoDB (optional); fallback: `backend/data/*.json`

# Abdullah Academy – LMS Platform

## Overview
A comprehensive Learning Management System with three access tiers (Super Admin, Room Admin, Student), AI Study Companion (RAG via Anthropic Claude), referral/gamification system, live meeting rooms (Jitsi), drip content, AI-generated quizzes, smart attendance tracking, and a dark professional UI.

## Architecture

### Stack
- **Frontend**: React + Vite (TypeScript), TanStack Query, wouter routing, shadcn/ui components
- **Backend**: Express 5 (Node.js 24), TypeScript, JWT authentication, Pino logger
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: Anthropic Claude (`claude-opus-4-5`) via `@anthropic-ai/sdk`
- **Meetings**: Jitsi Meet integration (external URLs)
- **Codegen**: Orval → TanStack Query hooks + Zod schemas from OpenAPI spec

### Monorepo Structure
```
artifacts/
  abdullah-academy/     # React+Vite frontend (preview path: /)
  api-server/           # Express backend (preview path: /api)
lib/
  api-spec/             # OpenAPI spec (source of truth)
  api-client-react/     # Generated TanStack Query hooks
  api-zod/              # Generated Zod schemas
  db/                   # Drizzle ORM schema + migrations
```

## Key Files
- `lib/api-spec/openapi.yaml` — Full OpenAPI spec with 40+ endpoints
- `artifacts/api-server/src/routes/` — All backend route files
- `artifacts/api-server/src/middlewares/auth.ts` — JWT middleware
- `artifacts/abdullah-academy/src/App.tsx` — Full route tree
- `artifacts/abdullah-academy/src/contexts/AuthContext.tsx` — Auth state
- `lib/db/src/schema/index.ts` — All DB table schemas

## Features

### User Roles & Access
| Role | Email | Password | Access |
|------|-------|----------|--------|
| Super Admin | admin@abdullah.academy | admin123 | Full platform control |
| Room Admin (Sarah) | sarah@abdullah.academy | admin123 | Web Dev Batch A |
| Room Admin (Omar) | omar@abdullah.academy | admin123 | Data Science Bootcamp |
| Student | aisha@student.com | student123 | Student portal |

Other student accounts: `bilal@student.com`, `fatima@student.com`, `yusuf@student.com`, `zainab@student.com` (password: `student123`)

### Super Admin
- Platform-wide dashboard (total students, rooms, courses, admins)
- Academy Rooms management (create/view rooms)
- User Management (list, suspend/activate)
- Leaderboard & Referral stats platform-wide

### Room Admin
- Room dashboard (students, courses, meetings, avg attendance)
- Course management (create, publish/draft, drip content toggle)
- Lesson management (add lessons per course, drip scheduling)
- AI-generated quizzes per course (Anthropic integration)
- Meeting scheduling (Jitsi Meet URLs auto-generated)
- Student roster view
- Smart attendance tracking

### Student
- Personalized dashboard (courses, progress, upcoming meetings)
- Course enrollment & lesson completion (+10 pts per lesson)
- Live session joining (Jitsi Meet)
- **AI Study Tutor** – conversational chat with Claude
- Quiz system (multiple choice, immediate feedback, explanations)
- Leaderboard with badges (Starter → Learner → Achiever → Scholar)
- Referral program (unique codes, 50 pts per referral)

## Database Tables
- `users` — All users with roles, points, referral codes
- `rooms` — Academy rooms with admin assignments
- `courses` — Courses with drip content settings
- `lessons` — Course lessons with drip_after_days
- `lesson_progress` — Student lesson completion tracking
- `enrollments` — Student-course enrollments
- `quizzes` — Quiz definitions with JSON questions array
- `quiz_submissions` — Student quiz attempts and scores
- `meetings` — Scheduled live sessions
- `attendance` — Meeting attendance records
- `referrals` — Referral tracking
- `notifications` — User notifications
- `activity_log` — Platform activity feed

## Authentication
- JWT tokens stored in `localStorage` as `aa_token`
- Token sent as `Authorization: Bearer <token>` header
- Role-based access control on all protected routes
- 7-day token expiry

## Environment Variables Required
- `DATABASE_URL` — PostgreSQL connection string (set automatically)
- `SESSION_SECRET` — JWT signing secret (set in Replit Secrets)
- `ANTHROPIC_API_KEY` — For AI Tutor and quiz generation features

## Codegen
To regenerate API hooks after updating `lib/api-spec/openapi.yaml`:
```bash
pnpm --filter @workspace/api-spec run codegen
```

## Development
- Frontend: `pnpm --filter @workspace/abdullah-academy run dev`
- Backend: `pnpm --filter @workspace/api-server run dev`
- TypeCheck: `pnpm --filter @workspace/abdullah-academy run typecheck`

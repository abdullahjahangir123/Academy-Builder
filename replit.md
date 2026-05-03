# Abdullah Academy – LMS Platform

## Overview
A comprehensive Learning Management System with three access tiers (Super Admin, Room Admin, Student), AI Study Companion (RAG via Anthropic Claude), referral/gamification system, live meeting rooms (Jitsi), drip content, AI-generated quizzes, smart attendance tracking, and a dark glassmorphism professional UI. Public marketing pages (Home, Courses, Course Detail, About, Contact) match a SMIT-style reference with 10 courses including vocational training tracks.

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

## Design System (index.css)
- **Colors**: primary `224 80% 55%` (electric blue), accent `258 85% 60%` (violet), background `224 47% 6%`, sidebar `226 50% 4%`
- **Font**: Inter
- **Utilities**: `.glass`, `.glass-strong`, `.gradient-text`, `.gradient-text-accent`, `.shimmer`, `.card-hover`, `.glow`, `.glow-accent`, `.fade-in-up`, `.stat-card`
- **Sidebar**: collapsible (64px collapsed / 240px expanded), role-colored gradient avatars

## Public Marketing Pages
- `home.tsx` — hero with "Why Choose AI Academy?" badge, 4-highlight grid (Affordable, 150+ Startups, Cisco Recognized, Pakistan's Largest IT), real banner image, vocational courses section with "ADMISSION OPEN" badges
- `courses.tsx` — 10 courses in 3-column card grid with coloured thumbnails, "ADMISSION OPEN" ribbons, pill-style filters (All/Development/Designing/Networking/Vocational Training Courses), search bar
- `course-detail.tsx` — coloured gradient hero per course with large emoji watermark, "What You'll Learn" grid, curriculum accordion, sticky price sidebar (Rs. pricing, installments badge)
- `about.tsx` — hero + stats bar (500+ students, 10+ courses, 95% placement, 15+ teachers)
- `contact.tsx` — send a message form (persisted to DB) + contact details sidebar
- `PublicLayout.tsx` — sticky glassmorphism nav + 4-column footer with Admissions Open badge and real course links

### 10 Courses
| Slug | Category | Gradient |
|------|----------|----------|
| web-development-bootcamp | Development | Blue |
| data-science-python | Development | Indigo→Purple |
| ui-ux-design-mastery | Designing | Pink→Rose |
| digital-marketing-pro | Designing | Orange→Red |
| mobile-app-development | Development | Blue→Cyan |
| ai-machine-learning | Development | Purple→Indigo |
| networking-fundamentals | Networking | Teal→Cyan |
| motor-bike-repairing | Vocational | Orange→Red |
| health-safety-environment | Vocational | Green→Emerald |
| domestic-electrician | Vocational | Yellow→Amber |

## UI Pages (all fully rewritten with new design system)

### Layout
- `Sidebar.tsx` — collapsible with toggle button, role badge, active-link left border indicator
- `AppShell.tsx` — top header bar with title/subtitle/actions/bell/avatar props
- `login.tsx` — split-screen (animated gradient left + sign-in/register tabs + demo quick-fill)

### Admin Pages
- `admin/dashboard.tsx` — gradient stat cards, monthly growth bar chart, rooms overview, activity feed
- `admin/rooms.tsx` — grid card layout with subject color coding, student/course counts
- `admin/users.tsx` — filterable table with role badges, suspend/activate actions, role filter tabs
- `admin/leaderboard.tsx` — podium visualization, full rankings with achievement badges

### Room Admin Pages
- `room-admin/dashboard.tsx` — stats, progress bars, enrollment approval, upcoming meetings, top students
- `room-admin/courses.tsx` — grouped published/draft, toggle publish, drip badge
- `room-admin/course-detail.tsx` — lesson list with drip info, AI quiz generation
- `room-admin/meetings.tsx` — Jitsi auto-URL, upcoming/past sections
- `room-admin/students.tsx` — card grid with points/course counts, summary stats
- `room-admin/attendance.tsx` — filterable table, overall rate bar, stats summary

### Student Pages
- `student/dashboard.tsx` — hero banner with badge level, course progress cards, session join, attendance rate
- `student/courses.tsx` — enrolled/available tabs, progress bars, one-click enroll
- `student/course-detail.tsx` — lesson sidebar + content viewer, mark complete (+10 pts)
- `student/meetings.tsx` — upcoming/past sessions, Jitsi join with attendance tracking
- `student/ai-tutor.tsx` — full chat UI (fixed data.reply field mapping), starter prompts, typing animation
- `student/leaderboard.tsx` — "your rank" hero card, full rankings with crown/medals
- `student/referral.tsx` — referral code display, copy/share, referred friends list, how-it-works steps
- `student/quiz.tsx` — animated progress, answer feedback, explanation cards, results with review

## Key Files
- `lib/api-spec/openapi.yaml` — Full OpenAPI spec with 40+ endpoints
- `artifacts/api-server/src/routes/` — All backend route files
- `artifacts/api-server/src/middlewares/auth.ts` — JWT middleware
- `artifacts/abdullah-academy/src/App.tsx` — Full route tree
- `artifacts/abdullah-academy/src/contexts/AuthContext.tsx` — Auth state
- `artifacts/abdullah-academy/src/index.css` — Complete design system
- `lib/db/src/schema/index.ts` — All DB table schemas

## User Credentials
| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@abdullah.academy | admin123 |
| Room Admin | sarah@abdullah.academy | admin123 |
| Room Admin | omar@abdullah.academy | admin123 |
| Student | aisha@student.com | student123 |

Other students: `bilal@student.com`, `fatima@student.com`, `yusuf@student.com`, `zainab@student.com` (password: `student123`)

## API Response Field Notes
- `/api/dashboard/room-admin` → `{ room, stats: { totalStudents, totalCourses, totalMeetings, pendingEnrollments, avgAttendance, avgProgress, recentActivity }, pendingEnrollments[], upcomingMeetings[], topStudents[] }`
- `/api/dashboard/student` → `{ user, enrolledCourses[{ courseId, courseTitle, progressPercent, completedLessons, totalLessons, status }], upcomingMeetings[], points, rank, attendanceSummary, referralInfo }`
- `/api/ai/chat` → `{ reply, conversationId, sources }` (NOT `response`)

## Features

### Super Admin
- Platform dashboard (students, rooms, courses, admins, monthly growth)
- Academy Rooms management (create/view/subject color coding)
- User Management (filter by role, suspend/activate)
- Leaderboard & Referral stats
- **Audit Logs** — login/logout/face-attendance events with IP, browser, timestamp; CSV export

### Room Admin
- Room dashboard (stats, approval queue, top students)
- Course management (publish/draft toggle, drip content)
- Lesson management with drip scheduling
- AI-generated quizzes (Anthropic integration)
- Jitsi Meet scheduling (auto URL generation)
- Attendance tracking per meeting

### Student
- Dashboard with achievement badge (Starter→Learner→Achiever→Scholar)
- Course library with enroll, progress tracking
- Lesson viewer with mark complete (+10 pts per lesson)
- Live Jitsi sessions with auto attendance
- **Face Recognition Attendance** (face-api.js, camera, face registration + daily check-in)
- Attendance history calendar list with face-verified indicators
- AI Study Tutor (Claude conversational chat)
- Quiz system with immediate feedback and explanations
- Leaderboard with personal rank highlight
- Referral program (50 pts per referral)

## Database Tables
`users`, `rooms`, `courses`, `lessons`, `lesson_progress`, `enrollments`, `quizzes`, `quiz_submissions`, `meetings`, `attendance`, `referrals`, `notifications`, `activity_log`, `chat_messages`, `announcements`, `course_ratings`, `polls`, `poll_votes`, `audit_logs`, `daily_check_ins`

### New columns on `users`
- `face_descriptor` — JSON array of 128 floats (face-api.js embedding)
- `last_login_at` — timestamp of most recent login

## Authentication
- JWT stored as `aa_token` in localStorage
- `Authorization: Bearer <token>` header
- 7-day expiry, role-based access control

## Environment Variables
- `DATABASE_URL` — PostgreSQL (auto-set by Replit)
- `SESSION_SECRET` — JWT signing secret (Replit Secrets)
- `ANTHROPIC_API_KEY` — Required for AI Tutor + quiz generation

## Codegen
```bash
pnpm --filter @workspace/api-spec run codegen
```

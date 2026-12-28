# Satyam's 2027 Life Planner

Offline-first, glassmorphism personal operating system built for **Satyam Kulshreshtha** (Delhi, India) to execute a 2027 career switch into **GenAI / LLM Application Engineering**, build healthy muscle mass (47 kg → 58–60 kg), stay within a tight **₹2,000–4,000/month** budget, and master daily focus.

## Highlights
- **15 Fully Editable Modules:** Today Dashboard, Calendar (Year heatmap / Month / Week / Day + drag-and-drop), India 2027 Holidays (+ lunar verify badges & long-weekend detector), Day Planner (5am–11pm draggable/resizable blocks + Weekday/Weekend templates + Pomodoro), Tasks & Kanban, Habit Tracker (streaks + 30-day heatmap), Workout Tracker (Gym/Home toggle + progressive overload + PRs + volume chart), Meals & Nutrition (80 cheap Indian foods + 7-day plan + grocery list + cost/day), Body & Health (weight trend, BMI, local IndexedDB progress photos), GenAI Study Hub (12-week roadmap, free resources, projects, DSA counter, markdown notes, SM-2 flashcards), Job Search Hub (7-stage Kanban, mock logs, 50 interview Qs, Resume/LinkedIn checklists), Budget (₹4,000 limit + pie/bar charts + daily runway), Goals/Reviews/Journal (editable productivity score weights), Insights & Unlockable Badges, and Settings/Backup/Sync.
- **Offline-First PWA:** All data stored in **IndexedDB (Dexie)** with service-worker precaching and full **JSON Export / Import**.
- **Optional Cloud Sync:** Plug in free-tier **Supabase** env vars to sync PC ↔ phone securely via Row-Level Security (`docs/supabase-setup.sql`). Works seamlessly without them.
- **Glassmorphism UI:** Animated gradient mesh, frosted cards, light/dark themes (system default), accent color picker, `prefers-reduced-motion`, command palette (`Ctrl/Cmd+K`), Undo toasts, confetti celebrations, desktop sidebar + mobile bottom tab bar (360px+ ready).

## Quick Start
```bash
npm install
npm run dev
```

## Scripts
- `npm run dev` — Start Vite dev server
- `npm run test` — Run Vitest unit tests (scoring, streaks, BMI/macros, overload, dates)
- `npm run lint` — Run ESLint
- `npm run build` — TypeScript check + production build in `dist/`
- `npm run preview` — Preview production build locally

## Docs
- How to use the app daily + PC ↔ phone sync: [docs/USER_GUIDE.md](docs/USER_GUIDE.md)
- Deployment (GitHub, Vercel, Cloudflare Pages, GitHub Pages, Supabase & Phone PWA): [docs/DEPLOY.md](docs/DEPLOY.md)
- Supabase RLS + Realtime schema: [docs/supabase-setup.sql](docs/supabase-setup.sql)

# User Guide — Satyam's 2027 Life Planner

Live app URL: `https://satyam-life-planner-2027.vercel.app/`

This guide covers how to use all 15 modules day to day, how PC ↔ phone sync works, and how to back up your data safely.

---

## 1. Quick Answer: How Data Sync Works (Phone ↔ Web)

Deploying to **Vercel** hosts the **app code**, NOT your data. By default, each device saves data inside its own browser's **IndexedDB** (`SatyamLifePlanner2027`).

To make edits on your **phone automatically appear on your laptop (and vice versa) for free**:
1. Create a free project on [supabase.com](https://supabase.com) (region: **Mumbai `ap-south-1`**).
2. Open **SQL Editor → New Query**, paste `docs/supabase-setup.sql`, and click **Run**. (This creates the private `public.user_state` table, locks it with Row-Level Security, and turns on **Realtime**.)
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public key` → `VITE_SUPABASE_ANON_KEY`
4. Open your **Vercel Dashboard** → your project → **Settings → Environment Variables** → add both variables → **Deployments → Redeploy** the latest commit so the build picks them up.
5. Sign in with the **same email & password** on both phone and PC inside **Settings → Cloud Sync**.

Once signed in:
- Every edit auto-saves locally **immediately** (works offline).
- After **1.8 seconds**, it auto-pushes to Supabase.
- When you open the other device (or switch tabs / come back online), it **auto-pulls** the newer copy.
- If **both** phone and PC are open at the same time, **Supabase Realtime** updates the other screen in ~1–3 seconds.
- Check the pill in the top bar: `Synced` (green) · `Syncing…` · `Offline` · `Local` (env vars not added yet).

> **Privacy note:** Progress photos in **Body & Health** stay strictly in that device's IndexedDB and are never uploaded to Supabase.

---

## 2. Install as an App on Phone
- **Android (Chrome):** Open `https://satyam-life-planner-2027.vercel.app/` → menu `⋮` → **Install app / Add to Home screen**.
- **iPhone (Safari):** Open the link → **Share** icon → **Add to Home Screen**.
- Launches fullscreen and works with zero internet.

---

## 3. Daily Routine (How to Use It in 5 Minutes/Day)

### Morning (2 min)
1. Open **Today** — check your Day Score ring, countdowns, and Top 3 Priorities.
2. Check off morning habits (`Wake 6 AM`, `No phone first hour`, `Water`).
3. First time setting up a week? Open **Day Planner** → click **Apply Whole Week** to fill Mon–Fri with your Weekday template and Sat–Sun with your Weekend template.
4. Go to **Workouts** → choose **Gym** or **Home** → tick sets as you finish them (rest timer starts automatically; next session suggests **+2.5 kg or +1 rep** when you hit all target reps!).

### Office & Commute (1 min)
- Tap **`+` (Quick Add)** on the mobile bottom bar to log water (`+250/+500ml`), snacks, or expenses instantly.
- Use **GenAI Study → Flashcards** during commute/lunch (SM-2 spaced repetition schedules the next review automatically).

### Evening (2 min)
1. Open **Day Planner → Pomodoro** (25/5 configurable) while studying — finishing a session automatically logs focus minutes into your GenAI Study total!
2. Tick completed items in **GenAI Study → 12-Wk Roadmap** & log any DSA problems solved.
3. Log dinner in **Meals & Macros** (try **7-Day Budget Plan → Apply** to log a whole day in one click; Tue & Sat are egg-free).
4. Write 2–3 lines in **Goals & Reviews → Journal** and check tomorrow's Top 3 tasks.

### Sunday Weekly Reset (10 min)
1. Weigh in (empty stomach) in **Body & Health** — check your lean-bulk pace message (`slow` / `ideal` / `fast`).
2. Fill out **Goals & Reviews → Weekly Review** (wins, misses, lessons, next focus).
3. Check **Budget (₹)** safe-spend runway per day & **Insights** streaks/badges.
4. Optional safety habit: **Settings → Export JSON** once a week.

---

## 4. Module Cheat Sheet (All 15 Modules)

| Module | What to Do Here |
| :--- | :--- |
| **Today** | Daily cockpit, quotes carousel (click to cycle, pencil to edit), Top 3, habits, KPIs, schedule preview |
| **Day Planner** | Drag handle to reorder blocks, `-15m`/`+15m` to resize, Weekday/Weekend templates, Pomodoro, Print view |
| **Tasks & Kanban** | Star up to 3 tasks as Top 3; switch List ↔ Kanban; add subtasks & recurring rules; Undo deletes |
| **Habits** | Tap habit to check in today; tap any box in the 30-day heatmap to backfill/edit past days |
| **Calendar** | Year (12-month score heatmap), Month, Week, Day; **drag event chips** across dates to move |
| **Holidays 2027** | Next holiday + long-weekend detector; verify yellow **`verify date`** lunar flags vs your company list |
| **Workouts** | Gym (4-day Upper/Lower) vs Home (3-day Full Body), overload hints, PR tracking, volume chart |
| **Meals & Macros** | 80 cheap Indian foods + custom foods, macro rings, 7-day plan, auto grocery list & cost/day, supplements |
| **Body & Health** | Weight vs goal chart, measurements, BMI, sleep/mood/energy, water, local-only progress photos |
| **GenAI Study** | 12-week checklists, markdown notes, free resources, projects tracker, DSA counter, SM-2 flashcards |
| **Job Search** | 7-stage Kanban, weekly app target, mock interview logs, 50 searchable Qs, Resume/LinkedIn checklists |
| **Budget (₹)** | Monthly limit (default ₹4,000), pie/bar charts, daily safe-spend runway, near-limit alert banner |
| **Goals & Reviews** | Yearly → Quarterly → Monthly goals, weekly/monthly reviews, journal, editable productivity score weights |
| **Insights & Badges** | 14-day charts, best day of week, 10 unlockable badges with confetti |
| **Settings & Sync** | Theme (system/light/dark), accent color, targets, office hours, JSON backup/reset, Supabase auto-sync |

---

## 5. Shortcuts & Power Tips
- **`Ctrl/Cmd + K`** — Global Search & Command Palette (jump to any module, task, food, holiday, interview Q, or job).
- **Undo toast** — Deleting a task, habit, event, holiday, expense, workout log, or journal entry shows an **Undo** button for 5 seconds.
- **Edit defaults in code** — Modify any starter list under `src/data/seed/`, push to GitHub, then click **Settings → Reset Defaults** (export JSON first!).
- **Troubleshooting slow animations on budget phones:** Turn on **Reduce motion** in your phone's Accessibility settings — the app automatically respects `prefers-reduced-motion`.

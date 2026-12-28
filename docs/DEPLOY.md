# Deployment & Customization Guide — Satyam's 2027 Life Planner

Everything in this app runs **100% free** with zero paid APIs or subscriptions required.

---

## A) Push the project to a new GitHub repository

1. Create a new empty repository on [github.com/new](https://github.com/new) named `satyam-life-planner-2027` (public or private). Do **not** initialize with README/gitignore.
2. In your project folder, run:
   ```bash
   git add .
   git commit -m "Initial commit: Satyam's 2027 Life Planner"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/satyam-life-planner-2027.git
   git push -u origin main
   ```

---

## B) Free Hosting — Vercel (Recommended) or Cloudflare Pages

Every `git push` to `main` automatically builds and updates your live URL in ~60 seconds.

### Option 1: Vercel (Easiest)
1. Go to [vercel.com](https://vercel.com) → Sign in with GitHub → **Add New Project**.
2. Select `satyam-life-planner-2027`.
3. Settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. **Environment Variables** *(optional — skip for local-only mode)*:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. Done! You'll get a clean `https://satyam-life-planner-2027.vercel.app` link.

### Option 2: Cloudflare Pages
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select `satyam-life-planner-2027`.
3. Settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** Set env var `NODE_VERSION = 22` (plus optional Supabase env vars).
4. Click **Save and Deploy**.

---

## C) Alternative: GitHub Pages (Included Workflow)

A ready-to-use GitHub Actions workflow is already at `.github/workflows/deploy-pages.yml`. It automatically passes `VITE_BASE_PATH: /<repo-name>/` to `vite.config.ts`.

1. In GitHub repo → **Settings** → **Pages** → **Source:** select **GitHub Actions**.
2. *(Optional Supabase)* Go to **Settings** → **Secrets and variables** → **Actions** and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Push to `main`. Your app publishes to `https://<YOUR-USERNAME>.github.io/satyam-life-planner-2027/`.

---

## D) Optional Cross-Device Sync (Supabase Free Tier)

If you don't set these env vars, the app works flawlessly in **100% offline local-only IndexedDB mode** (and you can still transfer data via **Settings → Export / Import JSON**).

To sync PC ↔ phone automatically:
1. Sign up free at [supabase.com](https://supabase.com) → **New Project** (choose Mumbai `ap-south-1` for lowest latency in Delhi).
2. Open **SQL Editor → New Query**, paste the contents of `docs/supabase-setup.sql`, and click **Run**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
4. Add both values to:
   - Local `.env` file (copied from `.env.example`) for dev, AND
   - Vercel / Cloudflare / GitHub Secrets for production.
5. In the app → **Settings → Cloud Sync**, sign up/sign in with the **same email & password** on both PC and phone.
   - Once signed in, **Auto-sync** is **enabled by default**: edits save locally immediately, auto-push after ~2s, auto-pull on app open/focus, and update live via **Supabase Realtime** when both devices are open!
   - **Important for Vercel:** After adding env vars in Vercel → **Settings → Environment Variables**, trigger a **Redeploy** so the static bundle bakes in the new keys (Vite reads `VITE_*` at build time).

> Never put your `service_role` key in the frontend. Only use the public `anon` key protected by Row-Level Security (`docs/supabase-setup.sql`).

---

## E) Daily Workflow & Installing on Your Phone

### Daily editing workflow
```bash
npm run dev          # Test locally at http://localhost:5173
npm run test         # Run unit tests
npm run build        # Verify zero TypeScript/Vite errors
git add .
git commit -m "Describe your tweak"
git push             # Live site auto-updates in ~1 minute!
```

### Install on Android / iPhone as a native-like app
- **Android (Chrome):** Open your deployed URL → tap **Install app** in the top banner/Settings (or `⋮` → **Add to Home screen**).
- **iPhone (Safari):** Open your URL → tap **Share** icon → **Add to Home Screen**.
- It launches fullscreen (`standalone`) and works **with no internet** via service worker + IndexedDB!

---

## F) How to Edit Seed Data

All starter data lives cleanly in `src/data/seed/`:

| File | What to Edit |
| :--- | :--- |
| `src/data/seed/profile.ts` | Profile, targets, office hours, quotes, weekday/weekend templates, default 8 habits |
| `src/data/seed/holidays2027.ts` | India 2027 holidays (update `isLunar: true` dates once official govt list publishes) |
| `src/data/seed/foods.ts` | 80 cheap Indian foods, 7-day budget meal plan, supplements checklist |
| `src/data/seed/workouts.ts` | Exercise library + 4-day Upper/Lower Gym & 3-day Full Body Home programs |
| `src/data/seed/roadmap.ts` | 12-week GenAI roadmap, free resources, projects, flashcards, 50 interview Qs |
| `src/data/seed/plannerDefaults.ts` | Initial tasks, events, goals, budget logs, sample workout/meal history |

After editing seed data, open **Settings → Reset Defaults** (export a JSON backup first!) to reload the fresh defaults into IndexedDB.

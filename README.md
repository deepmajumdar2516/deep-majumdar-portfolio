# Deep Majumdar — Portfolio & Dynamic Admin CMS

Modern React + Vite developer portfolio with a full **Supabase** backend (PostgreSQL + Authentication + Storage + Row Level Security) and a protected **Admin Dashboard** for managing every section without touching source code.

---

## Live Deployment

- **GitHub Pages:** `https://deepmajumdar2516.github.io/deep-majumdar-portfolio/`
- **Admin Portal:** `/admin/login` (redirects unauthenticated users automatically)

---

## Features

- **Public Portfolio**
  - Dynamic Hero, About & Career Timeline, Education, Skills (chips or proficiency bars), Projects (Featured spotlight, live search, dynamic category filters, timeline bar, screenshot carousel modal), Experience & Internships, Certifications (PDF download + verification links), Achievements, Research & Publications, Blog (dedicated `/blog/:slug` Markdown pages), theme-aware GitHub Stats, Resume viewer/download, Contact info + interactive Contact Form (with honeypot spam protection and rate limiting), dynamic Database-backed Chatbot, and custom 404 page.
  - Strictly preserved dark & light color palette (`src/styles/palette.css`).
  - Automatic offline fallback to local `src/data/*` if Supabase environment variables are not configured yet.
- **Protected Admin Dashboard (`/admin/*`)**
  - Overview metrics (counts, visitor analytics, unread messages, recently added & updated content, quick-action shortcuts, one-click initial data import).
  - Full CRUD + reordering + publish/draft/featured toggles across Projects, Certifications, Experience, Education, Skills & Categories, Achievements, Research, and Blog (Markdown editor + live preview + scheduled publishing).
  - File upload manager with preview, real upload progress bar, MIME/size validation, replacement, and reference-checked safe deletion.
  - Navigation & Section Manager (enable/disable sections, rename titles/subtitles, reorder without deleting content), SEO metadata, custom Chatbot FAQ rules, and Contact Inbox.

---

## Updated Folder Structure

```text
.
├── .env.example
├── .github/workflows/deploy.yml
├── index.html
├── netlify.toml
├── package.json
├── public/
│   ├── 404.html                  # GitHub Pages SPA deep-link redirect
│   ├── _redirects                # Netlify SPA routing
│   ├── favicon.svg
│   ├── resume.pdf
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── certificates/*.pdf
│   └── images/
│       ├── profile.jpg
│       └── project-placeholder.svg
├── supabase/
│   └── migration.sql             # Complete PostgreSQL schema, RLS, triggers, storage & analytics RPC
├── tests/
│   └── portfolio.test.mjs        # Automated Node unit & color-lock tests
├── vercel.json                   # Vercel SPA routing & base path override
├── vite.config.js
└── src/
    ├── App.jsx                   # Dynamic public portfolio sections
    ├── AppRouter.jsx             # Code-split routes (/, /blog/:slug, /admin/*, *)
    ├── index.css                 # Redesigned responsive public & blog styles
    ├── main.jsx
    ├── styles/
    │   └── palette.css           # Strictly locked dark/light palette variables
    ├── contexts/
    │   ├── AuthContext.jsx
    │   └── ThemeContext.jsx
    ├── hooks/
    │   ├── useInViewOnce.js
    │   ├── usePortfolioData.js
    │   ├── useScrollSpy.js
    │   ├── useTheme.js
    │   └── useVisitorCounter.js
    ├── lib/
    │   ├── api.js                # Full Supabase CRUD, analytics, dashboard stats & fallback
    │   ├── sectionsConfig.js
    │   ├── seedData.js           # One-click import of initial portfolio data
    │   ├── storage.js            # XHR upload progress, validation & safe reference cleanup
    │   ├── supabase.js
    │   └── validation.js
    ├── utils/
    │   ├── assets.js             # BASE_URL-aware asset resolution
    │   ├── chatbotResponses.js   # Live DB-powered + custom FAQ chatbot
    │   └── seo.js                # Dynamic meta tags, OG, canonical, Schema.org JSON-LD
    ├── data/                     # Clean fallback data
    ├── components/
    │   ├── admin/
    │   │   ├── ConfirmModal.jsx
    │   │   ├── FileUpload.jsx
    │   │   ├── MultiImageUpload.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   └── TagInput.jsx
    │   └── ...                   # Public portfolio components
    └── pages/
        ├── BlogPost.jsx
        ├── NotFound.jsx
        └── admin/
            ├── admin.css
            ├── AdminAchievements.jsx
            ├── AdminBlog.jsx
            ├── AdminCertifications.jsx
            ├── AdminEducation.jsx
            ├── AdminExperience.jsx
            ├── AdminLayout.jsx
            ├── AdminLogin.jsx
            ├── AdminProjects.jsx
            ├── AdminResearch.jsx
            ├── AdminSettings.jsx
            ├── AdminSkills.jsx
            └── Dashboard.jsx
```

---

## Step-by-Step Supabase Setup (From Scratch)

### 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in (Free Tier is plenty).
2. Click **New Project**, choose your organization, name it (e.g., `deep-portfolio`), set a strong database password, select a nearby region (e.g., `ap-south-1` Mumbai), and wait ~2 minutes for provisioning.

### 2. Run the Database Migration
1. In your Supabase dashboard, open **SQL Editor** from the left sidebar.
2. Click **New query**.
3. Copy the entire contents of [`supabase/migration.sql`](supabase/migration.sql) and paste it into the editor.
4. Click **Run**.
   - This creates all 13 tables (`profiles`, `projects`, `certifications`, `experience`, `education`, `skill_categories`, `skills`, `achievements`, `research`, `blog_posts`, `portfolio_settings`, `contact_submissions`, `analytics`), indexes, `updated_at` triggers, Row Level Security (RLS) policies, the `get_visitor_count()` RPC function, and the `portfolio` Storage bucket.

### 3. Create Your Administrator Account & Lock Down Signups
1. In Supabase Dashboard, go to **Authentication → Providers → Email**.
   - Keep **Email** enabled.
2. Go to **Authentication → Sign In / Up (or Settings)** and **disable "Allow new users to sign up"** (so nobody else can ever create an account on your portfolio).
3. Go to **Authentication → Users → Add user → Create new user**.
   - Enter your admin email and a strong password, and check **Auto Confirm User**.
4. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to your production URL (e.g. `https://deepmajumdar2516.github.io/deep-majumdar-portfolio`).
   - Add Redirect URLs:
     - `http://localhost:5173/deep-majumdar-portfolio/**`
     - `https://deepmajumdar2516.github.io/deep-majumdar-portfolio/**`

### 4. Configure Environment Variables Locally
1. In Supabase Dashboard, go to **Project Settings → API**.
2. Copy your **Project URL** and **`anon` `public` key** (never use `service_role` in frontend code).
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Fill in `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 5. First-Time Login & Initial Data Sync
1. Run the app locally (`npm run dev`).
2. Visit `/admin/login` (e.g. `http://localhost:5173/deep-majumdar-portfolio/admin/login`).
3. Sign in with the admin user you created in Step 3.
4. On the **Dashboard Overview**, click **"Import Existing Portfolio Data"** to populate your Supabase tables with your existing projects, certifications, experience, education, skills, achievements, and profile in one click.

---

## Local Development

```bash
npm install
npm run dev       # Start local dev server
npm test          # Run automated unit & color-lock tests
npm run build     # Build production bundle in dist/
npm run preview   # Preview production bundle locally
```

---

## Production Deployment

### Option A: GitHub Pages (Already Configured — \$0/month)
1. In your GitHub repository, open **Settings → Secrets and variables → Actions**.
2. Add two Repository Secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.
4. Push to `main`. `.github/workflows/deploy.yml` builds with your secrets and deploys `dist/` including `404.html` for seamless SPA routing.

### Option B: Vercel or Netlify (\$0/month Hobby / Starter)
- **Vercel:** Connect the GitHub repo; `vercel.json` automatically builds with `VITE_BASE_PATH=/` and rewrites all routes to `/index.html`. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Environment Variables.
- **Netlify:** Connect the GitHub repo; `netlify.toml` automatically builds with `VITE_BASE_PATH=/` and handles `/* -> /index.html 200`. Add the two `VITE_SUPABASE_*` variables in Netlify Environment Variables.

---

## Estimated Ongoing Hosting Costs

| Service | Tier | Limits | Monthly Cost |
|---------|------|--------|--------------|
| **GitHub Pages / Vercel / Netlify** | Free / Hobby | 100 GB bandwidth/mo | **\$0 / month** |
| **Supabase (PostgreSQL + Auth + Storage)** | Free Tier | 500 MB DB, 1 GB file storage, 50,000 MAUs | **\$0 / month** |
| **Custom Domain (optional)** | Any registrar | Optional `.com` / `.dev` | ~\$10–\$15 / year |

Total ongoing cost using GitHub Pages/Vercel + Supabase Free Tier: **\$0/month**.

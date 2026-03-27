# 🗓️ LeaveDesk — Employee Time Off Request System

A clean, production-ready time-off request form built with **HTML + TailwindCSS**, **Supabase** (PostgreSQL backend), and deployable to **Vercel** in minutes.

---

## 📁 Project Structure

```
time-off-system/
├── public/
│   └── index.html          ← Employee submission form
├── admin.html              ← Admin dashboard (view / approve / deny)
├── js/
│   ├── supabaseClient.js   ← Supabase client initialisation
│   ├── app.js              ← Form logic & insert
│   └── admin.js            ← Dashboard fetch / filter / update
├── css/
│   └── style.css           ← Custom styles (used alongside Tailwind CDN)
├── supabase_setup.sql      ← Run once in Supabase SQL Editor
└── README.md
```

---

## ⚡ Quick Start

### Step 1 — Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) → **New project**
2. Choose a name, password, and region → **Create project**
3. Once provisioned, open **SQL Editor → New Query**
4. Paste the contents of `supabase_setup.sql` and click **Run**
5. Your `time_off_requests` table is now ready

### Step 2 — Get Your API Keys

In your Supabase dashboard:
- Navigate to **Project Settings → API**
- Copy:
  - **Project URL** → e.g. `https://abcxyz.supabase.co`
  - **anon / public key** → the long `eyJ…` token

### Step 3 — Configure the Client

Open `js/supabaseClient.js` and replace the placeholders:

```js
const SUPABASE_URL      = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';
```

> **For Vercel deployment** (recommended): use environment variables instead of hardcoding — see Step 5.

### Step 4 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — LeaveDesk"
gh repo create leave-desk --public --push
# or manually: git remote add origin <your-repo-url> && git push -u origin main
```

### Step 5 — Deploy to Vercel

1. Go to [https://vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repository
3. Under **Environment Variables**, add:

| Name                   | Value                                  |
|------------------------|----------------------------------------|
| `SUPABASE_URL`         | `https://your-project.supabase.co`    |
| `SUPABASE_ANON_KEY`    | `your-anon-key`                        |

> **Note:** Since this is a plain HTML project (no bundler), the env vars aren't injected automatically. You have two options:
> - **Option A (simple):** Hard-code keys directly in `supabaseClient.js` — fine for internal tools
> - **Option B (secure):** Use a lightweight bundler like [Vite](https://vitejs.dev) and reference `import.meta.env.VITE_SUPABASE_URL` — recommended for public-facing apps

4. Click **Deploy** — Vercel auto-detects static HTML and serves it instantly
5. Your live URL will be something like `https://leave-desk.vercel.app`

---

## 🗄️ Database Schema

```sql
time_off_requests
├── id                UUID        PK, auto-generated
├── full_name         TEXT        NOT NULL
├── department        TEXT        NOT NULL
├── position          TEXT        NOT NULL
├── supervisor        TEXT        NOT NULL
├── today_date        DATE        NOT NULL
├── start_date        DATE        NOT NULL
├── end_date          DATE        NOT NULL
├── leave_type        TEXT        NOT NULL
├── total_hours       INTEGER     NOT NULL
├── partial_day       BOOLEAN     DEFAULT false
├── partial_hours     NUMERIC(4,1)
├── reason            TEXT
├── employee_signature TEXT       NOT NULL
├── status            TEXT        DEFAULT 'Pending'  (Pending | Approved | Denied)
└── created_at        TIMESTAMPTZ DEFAULT now()
```

---

## 🔐 Authentication & RLS

By default:
- **Anon users** can INSERT (submit forms) — no login required for employees
- **Authenticated users** can SELECT and UPDATE — admin dashboard uses Supabase Auth

To add admin login, extend `admin.js` with:

```js
// Sign in admin
const { error } = await db.auth.signInWithPassword({
  email: 'admin@yourcompany.com',
  password: 'securepassword'
});

// Sign out
await db.auth.signOut();
```

For a quick demo without authentication, uncomment the public SELECT policy in `supabase_setup.sql`.

---

## 🛠️ Customisation

| What | Where |
|------|-------|
| Brand name / logo | `public/index.html` and `admin.html` — update `LeaveDesk` text and amber accent |
| Leave type options | `index.html` — edit the `<select id="leave_type">` options |
| Email notifications | Supabase → Database Webhooks → trigger on INSERT → call a Resend / SendGrid edge function |
| Auth guards on admin | `admin.js` — check `db.auth.getUser()` on page load |
| Custom domain | Vercel → Project → Settings → Domains |

---

## 📦 Dependencies (all via CDN, no install needed)

| Package | Version | Purpose |
|---------|---------|---------|
| TailwindCSS | Latest CDN | Utility styling |
| @supabase/supabase-js | v2 | Database client |
| Google Fonts | — | DM Serif Display + DM Sans |

---

## 🐛 Troubleshooting

**Form submits but nothing saved**
→ Check browser console for Supabase errors. Usually a wrong URL/key or RLS policy blocking insert.

**Admin dashboard shows "Failed to load"**
→ Make sure the SELECT RLS policy allows the current auth role. For quick testing, add the public SELECT policy from the SQL file.

**Partial hours field not appearing**
→ JavaScript may not have loaded. Check the script `src` paths match your file structure.

---

## 📄 License

MIT — free to use and modify for internal business tooling.

# JasminLearna — Learn English with Confidence

The production website for **JasminLearna**, an English-learning website taught by **Jasmin** (English teacher).

It is a **no-build-step static web app**: plain HTML/CSS/vanilla JS, with
[Supabase](https://supabase.com) (free tier) as the backend — PostgreSQL database,
Supabase Auth for the admin, and Row Level Security so only the signed-in admin
can write. It deploys as-is to free static hosting (Netlify Drop or GitHub Pages).
No `npm install`, no build command.

Design: mature, academic — deep navy `#102B46`, white, restrained gold accent,
serif display headings (Playfair Display), generous whitespace, subtle fade-in
animation only.

---

## What's inside

| Part | Where |
|---|---|
| Home (hero, featured + latest lessons, skills, teacher teaser, newsletter) | `index.html` |
| Lessons listing (search, category filter, sort) | `lessons.html` |
| Lesson page (TOC from headings, prev/next, related, share, JSON-LD) | `lesson.html?slug=…` |
| Category pages | `category.html?slug=…` |
| About — Meet your teacher | `about.html` |
| Contact (saves to Supabase) | `contact.html` |
| Privacy / Terms / Disclaimer / Editorial / Cookies | `privacy.html` etc. |
| Admin desk (login, dashboard, lessons CRUD, categories, subscribers, messages) | `admin/` |
| Database schema + RLS | `supabase/schema.sql` |
| Seed content (10 categories, 5 sample lessons) | `supabase/seed.sql` |
| Site configuration | `assets/js/config.js` |
| Fallback content (exact copy of the seed, used until Supabase is connected) | `assets/js/data.js` |

**Before Supabase is connected**, the public site already renders fully from the
embedded fallback copy, and the admin page honestly shows a *“setup pending”*
notice. Nothing is fake-saved: newsletter/contact forms only work once the
database is connected.

The 10 categories: English for Beginners · Grammar · Vocabulary · Speaking &
Conversation · Pronunciation · Listening · Reading · Writing · IELTS & Exam
English · English for Work.

The 5 seed lessons are **sample lessons** (badged on the site) so the teacher
can see exactly how real lessons will look.

---

## Deployment — exact steps (all free, no card)

### Step 1 — Create the Supabase project
1. Go to <https://supabase.com> → **Start your project** → sign up (free).
2. **New project** → name it `jasminlearna`, set a strong database password
   (save it in your password manager), choose a region near your audience.
3. Wait for the project to finish provisioning.

### Step 2 — Create the tables
1. In the Supabase dashboard: **SQL Editor → New query**.
2. Paste the whole of `supabase/schema.sql` → **Run**.
3. New query again → paste the whole of `supabase/seed.sql` → **Run**.
   (This creates the 10 categories and the 5 sample lessons.)

### Step 3 — Create the admin user (Jasmin's login)
1. Supabase dashboard: **Authentication → Users → Add user → Create new user**.
2. Enter Jasmin's email and a strong password, tick **Auto Confirm User**.
3. There is **no public registration** — this is the only way accounts are made.
   (Optional: afterwards, in **Authentication → Providers → Email**, you may
   disable “Allow new users to sign up” for extra safety.)

### Step 4 — Connect the website to Supabase
1. Supabase dashboard: **Project Settings → API**.
2. Copy the **Project URL** and the **anon public** key.
   ⚠️ Never use the `service_role` key in this website.
3. Open `assets/js/config.js` and replace:
   - `YOUR_SUPABASE_URL` with the Project URL
   - `YOUR_SUPABASE_ANON_KEY` with the anon public key
   - (optional) set `SITE_URL` to your live domain.

### Step 5 — Deploy the folder (choose ONE)

**Option A — Netlify Drop (easiest)**
1. Go to <https://app.netlify.com/drop> and sign up (free).
2. Drag the whole `jasminlearna-web` folder onto the page.
3. Netlify gives you a live URL like `https://something.netlify.app`.
   You can rename the site under **Site settings → Change site name**.

**Option B — GitHub Pages**
1. Create a GitHub repository, upload all files of this folder to it
   (keeping the folder structure).
2. Repo **Settings → Pages → Deploy from a branch → main / (root) → Save**.
3. Your site appears at `https://<username>.github.io/<repo>/`.

### Step 6 — Finish the SEO bits
1. In `sitemap.xml` and `robots.txt`, replace `YOUR-DOMAIN` with your real domain.
2. (Optional) Submit the sitemap in Google Search Console.

### Step 7 — Test like a visitor
- Open the site: home, a lesson, search, category filter — all should load
  from the live database now.
- Subscribe to the newsletter with a test email → it should appear in
  **Admin → Newsletter Subscribers**.
- Send a test contact message → it should appear in **Admin → Contact Messages**.
- Sign in at `/admin` with the Step 3 user and publish a test lesson.

---

## Teacher guide — for Jasmin

**To sign in:** open `your-site-address/admin`, enter your email and password,
click **Sign in**. (If you forget the password, click *“Forgot password?”* on
the sign-in page.)

**To publish a new lesson:**
1. In the admin, click **Create Lesson**.
2. Write the **Title**. The web address (slug) is created automatically.
3. Choose the **Category** — the English skill the lesson belongs to.
4. Write a one- or two-sentence **Excerpt** (shown on lesson cards).
5. Write the **lesson content**. Use the toolbar buttons:
   *Heading* for each main section (these build the table of contents
   automatically), *Bold/Italic*, lists, and *Quote* for examples.
6. (Optional) Add a featured image link, SEO title and description.
7. Set **Status → Published** and click **Save lesson**.
   Choose **Draft** instead if you want to finish it later — drafts are
   visible only to you, here in the admin.

**To edit or remove a lesson:** **All Lessons** → *Edit*, *Unpublish*, or
*Delete* next to the lesson.

**Categories:** under **Categories** you can add a new skill, rename one, or
change the order. A category that still contains lessons cannot be deleted
until those lessons are moved to another category.

**Subscribers & messages:** **Newsletter Subscribers** shows everyone who
subscribed (the newsletter itself is sent from your own email — this is your
subscriber list). **Contact Messages** shows messages from the contact form;
reply to them from your email, then mark them read.

---

## Security notes

- All database access is controlled by **Row Level Security** in
  `supabase/schema.sql`: the public can only *read published* lessons and
  categories, and can only *add* newsletter subscriptions, contact messages
  and view counts. Only an authenticated admin session can create, edit or
  delete content.
- The anon key in `config.js` is public by design and safe to deploy —
  it grants nothing beyond the RLS policies above. The `service_role` key
  must never be put in this codebase.
- Lesson HTML is sanitised in the browser before rendering, as defence in
  depth on top of the admin-only write access.
- The admin area is excluded from search engines (`noindex`, and
  `Disallow: /admin/` in `robots.txt`).

## Local testing

```bash
cd jasminlearna-web
python3 -m http.server 8000
# open http://localhost:8000
```

No build step is required at any point.

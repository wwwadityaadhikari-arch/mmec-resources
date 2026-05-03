# MMEC Resources — Academic Resource Hub

A full-stack web application for managing and sharing academic resources at Maharishi Markandeshwar Engineering College (MMEC).

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| File Storage | Supabase Storage |
| Auth | JWT via HTTP-only cookies |
| Fonts | Playfair Display + DM Sans |
| Deployment | Vercel (recommended) |

---

## 📁 Project Structure

```
mmec-resources/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Home page
│   │   ├── layout.tsx            # Root layout
│   │   ├── globals.css           # Global styles
│   │   ├── resources/
│   │   │   └── page.tsx          # Public resources page
│   │   ├── admin/
│   │   │   ├── login/page.tsx    # Admin login
│   │   │   └── dashboard/page.tsx # Admin dashboard
│   │   └── api/
│   │       ├── resources/route.ts         # GET all / POST create
│   │       ├── resources/[id]/route.ts    # DELETE resource
│   │       ├── resources/[id]/track/route.ts # Track views/downloads
│   │       └── auth/route.ts              # Login / logout / session check
│   ├── components/
│   │   ├── Navbar.tsx            # Navigation with dark mode toggle
│   │   ├── ResourceCard.tsx      # Resource card with download/view
│   │   ├── FilterBar.tsx         # Search + filter bar
│   │   └── AdminUploadModal.tsx  # Admin upload form
│   ├── lib/
│   │   ├── supabase.ts           # Browser Supabase client
│   │   ├── supabaseAdmin.ts      # Server-side admin client
│   │   └── auth.ts               # JWT helpers
│   └── types/index.ts            # TypeScript types & constants
├── public/
│   └── logo.webp                 # University logo
├── .env.example                  # Environment variable template
├── next.config.mjs
├── tailwind.config.js
└── package.json
```

---

## ⚙️ Setup Instructions

### 1. Clone & Install

```bash
git clone https://github.com/your-username/mmec-resources.git
cd mmec-resources
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project (choose a region close to India, e.g., `ap-south-1`)
3. Wait for the project to initialize

### 3. Create the Database Table

In your Supabase dashboard, go to **SQL Editor** and run:

```sql
-- Create resources table
CREATE TABLE resources (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title       TEXT NOT NULL,
  subject     TEXT NOT NULL,
  subject_code TEXT,
  semester    INT NOT NULL CHECK (semester BETWEEN 1 AND 8),
  year        INT,
  exam_type   TEXT NOT NULL CHECK (exam_type IN ('PYQ', 'Mid-Sem', 'Syllabus', 'Lab-Manual', 'Notes')),
  branch      TEXT,
  tags        TEXT[] DEFAULT '{}',
  file_url    TEXT NOT NULL,
  file_name   TEXT NOT NULL,
  file_size   BIGINT,
  views       INT DEFAULT 0,
  downloads   INT DEFAULT 0,
  uploaded_by TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (public read, no write)
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

-- Policy: anyone can read
CREATE POLICY "Public read access"
  ON resources FOR SELECT USING (true);

-- Policy: no public write (all writes go through service_role key in API)
-- (No INSERT/UPDATE/DELETE policies = denied for anon)

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER resources_updated_at
  BEFORE UPDATE ON resources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Optional: RPC function for atomic counter increments
CREATE OR REPLACE FUNCTION increment_counter(row_id UUID, column_name TEXT)
RETURNS VOID AS $$
BEGIN
  IF column_name = 'views' THEN
    UPDATE resources SET views = views + 1 WHERE id = row_id;
  ELSIF column_name = 'downloads' THEN
    UPDATE resources SET downloads = downloads + 1 WHERE id = row_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 4. Create Supabase Storage Bucket

In Supabase dashboard → **Storage** → **New bucket**:

- Name: `resources`
- Public bucket: ✅ **Yes** (so files are publicly accessible)
- File size limit: `50MB`
- Allowed MIME types: `application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.ms-powerpoint, application/vnd.openxmlformats-officedocument.presentationml.presentation`

Add a storage policy for public read:
```sql
-- In Storage > Policies > resources bucket
-- Allow public read
CREATE POLICY "Public read storage"
  ON storage.objects FOR SELECT USING (bucket_id = 'resources');
```

### 5. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your values:

```env
# From Supabase: Project Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# From Supabase: Project Settings > API > service_role key (keep secret!)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Your admin login credentials (choose anything secure)
ADMIN_EMAIL=admin@mmec.edu
ADMIN_PASSWORD=YourSecurePassword123!

# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
JWT_SECRET=your-random-jwt-secret

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 6. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

---

## 🌐 Deployment on Vercel

### Option A: Deploy via Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

### Option B: Deploy via GitHub

1. Push your code to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import repo
3. Add all environment variables in Vercel's **Environment Variables** settings
4. Deploy!

### After Deployment

Update `.env.local` / Vercel env var:
```env
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

---

## 🔐 Admin Usage

1. Go to `/admin/login`
2. Enter your `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`
3. You'll be redirected to `/admin/dashboard`
4. Click **Upload Resource** to add files
5. Files upload to Supabase Storage; metadata saved to the database

---

## 📱 Features

### Public (Students)
- Browse all resources on `/resources`
- Filter by: Type, Semester, Branch, Year
- Search by title, subject, or subject code
- View/download files (PDFs open in new tab)
- Dark mode toggle
- Fully mobile responsive

### Admin
- Secure login (JWT in HTTP-only cookie, 24h session)
- Upload files (PDF, DOC, DOCX, PPT, PPTX up to 50MB)
- View analytics (total views, downloads, counts by type)
- Delete resources (removes file from storage + DB)
- Tab-based filtering in dashboard

---

## 🎨 Customization

To change the university name or branding, update:
- `src/app/layout.tsx` — metadata title/description
- `src/components/Navbar.tsx` — banner text and logo
- `src/app/page.tsx` — hero section text
- `tailwind.config.js` — brand colors (`brand.red`, etc.)

---

## 📄 License

Built for educational use at MMEC. Modify freely.

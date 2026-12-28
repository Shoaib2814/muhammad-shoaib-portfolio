# Muhammad Shoaib Arain — Full-Stack Personal Portfolio & Admin Dashboard

A modern, responsive full-stack personal portfolio built with **Next.js App Router**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Prisma ORM**, and **PostgreSQL**, paired with a completely separate, owner-protected **Admin Dashboard** at `/admin`.

## Color System

Strictly crafted around a refined 7-color palette:

- Pure White: `#FFFFFF`
- Soft Lavender: `#F3EEFF`
- Light Purple: `#E6D9FF`
- Primary Purple: `#8B5CF6`
- Deep Purple: `#5B21B6`
- Dark Purple: `#24113F`
- Text: `#171126`

## Key Features

### Public Portfolio (`/`)
- **Split-Layout Hero** featuring Muhammad Shoaib's real portrait cutout, role summary, tagline, CV download (`/api/resume/download`), project & journey CTAs, social links, and live database-backed stats ribbon.
- **About Me** with bio, career objective, 4 employer sector alignment cards, and core engineering strengths.
- **Filterable Skills Matrix** with instant search and 5 categories (`Languages & Backend`, `Frontend & Mobile`, `AI, ML & Computer Vision`, `Cybersecurity`, `Hardware, IoT & Tools`).
- **Experience & Leadership Timeline** covering ResQPath, Indus Pharmacy, FlyRank AI, Infotact Solutions, and Alkhidmat Summer Internship.
- **Featured Projects Showcase** with flagship bento grid, category/search filters, toggle to view all utility projects, and rich **case-study modals** with multi-image galleries & keyboard navigation.
- **Education & Certifications** including an interactive expandable **Google Cybersecurity 9-Course Specialization** module grid, PITP MUET tracks, and AshreiTech/PACI training.
- **Journey & Media Gallery** with category tabs (`All`, `Milestones`, `Projects`, `Events`, `Photos`, `Videos`), image lightbox, and HTML5/YouTube video players.
- **Contact Banner** with direct links and a validated PostgreSQL-backed contact form protected by rate limiting and a honeypot field.

### Protected Admin Dashboard (`/admin`)
- **Owner-only authentication** (`/admin/login`) using `crypto.scrypt` password hashing, `crypto.timingSafeEqual`, revocable PostgreSQL sessions (`AdminSession`), HTTP-only `SameSite=Lax` cookies, and CSRF origin checks.
- **Dashboard Overview** with live KPIs, real 7-day activity & skills-distribution charts (Recharts), recent messages, audit trail, quick actions, and recent project updates.
- **Full CRUD Managers**: Projects (with drag-and-drop multi-image gallery, cover selection, ordering, Featured/Draft/Published toggles), Skills, Experience, Education, Certifications (with editable course modules), Journey & Milestones, Media Library (drag-and-drop photo/video upload + YouTube embeds), Messages Inbox (read/unread, search, delete, email reply), Profile Settings (portrait & avatar replacement), Social Links, and Resume/CV Manager (PDF upload, validation, version history, active toggle).

## Project Structure

```text
prisma/
  schema.prisma        # PostgreSQL schema & relations
  migrations/          # Prisma SQL migrations
  seed.ts              # Idempotent seed script with Muhammad Shoaib's verified CV data
public/images/         # Curated visual assets & hero portrait cutout
storage/uploads/       # Runtime local uploads (images, videos, CV PDFs)
src/
  app/
    page.tsx           # Dynamic public portfolio (SSR, force-dynamic)
    admin/login/       # Owner sign-in screen
    admin/(dashboard)/ # Protected admin layout + 12 management pages
    api/               # Public, auth, file streaming, resume download & admin CRUD APIs
  components/
    portfolio/         # Public UI sections & modals
    admin/             # Admin shell, charts, dropzone, modals & login form
    ui/                # Toast notifications & social icon mapper
  lib/                 # Prisma singleton, auth/CSRF, storage adapter, Zod validators, rate limiter
```

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` and `DIRECT_URL` (PostgreSQL / Supabase connection string)
   - `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` (10+ characters)
   - `SESSION_SECRET` (random 64-char hex string)
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally, your HTTPS domain in production)

3. **Run Prisma migration & seed:**
   ```bash
   npx prisma migrate dev --name init
   npx tsx prisma/seed.ts
   ```

4. **Start dev server:**
   ```bash
   npm run dev
   ```
   - Public Portfolio: `http://localhost:3000`
   - Admin Dashboard: `http://localhost:3000/admin`

## Production Deployment (Vercel + Supabase / Cloudinary)

1. Provision a **PostgreSQL** database (e.g., Supabase) and set `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) in your host environment variables.
2. For durable serverless file uploads, set `STORAGE_PROVIDER="supabase"` (with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`) **or** `STORAGE_PROVIDER="cloudinary"` (with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
3. Run migrations & seed once against production:
   ```bash
   npx prisma migrate deploy
   npx tsx prisma/seed.ts
   ```
4. Build & run:
   ```bash
   npm run build
   npm start
   ```

## Security Notes

- Admin credentials are NEVER embedded in frontend bundles; `prisma/seed.ts` reads them strictly from environment variables.
- Uploaded files (images, videos, PDFs) undergo strict MIME allowlisting, magic-byte inspection, UUID filename sanitization, and size caps.
- All mutating admin endpoints verify both the PostgreSQL session cookie and the request `Origin`/`Referer` header.
- Local runtime files are served through `/api/files/[...path]` with strict path-traversal guards and HTTP byte-range support for video streaming.

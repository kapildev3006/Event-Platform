# Gatherly — Event Management & Registration Platform

An end-to-end full-stack event management and registration platform where organizations can sign up, create events, design custom event landing pages without writing code, configure dynamic registration forms and free ticket categories, publish shareable public links, and manage participants from a dashboard.

---

## Project Structure

```text
event-platform/
├── backend/                  # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── config/db.ts      # Cached Mongoose connection
│   │   ├── middleware/       # JWT httpOnly cookie auth guard
│   │   ├── models/           # Organization, Event, Registration schemas
│   │   ├── routes/           # auth, dashboard, events, public, uploads
│   │   ├── utils/            # JWT, getOwnedEvent, Zod, slug, email, CSV
│   │   ├── index.ts          # Express entry point
│   │   └── seed.ts           # Demo organization + sample event seeder
│   ├── uploads/              # Local uploaded logos, banners, speaker photos
│   └── .env.example
├── frontend/                 # Next.js (App Router) + TypeScript + Tailwind CSS
│   ├── app/                  # Public, auth, and protected dashboard routes
│   ├── components/           # Shared landing renderer, builders, tables, drawers
│   ├── lib/                  # Types, API fetch helper, server session, Zod validators
│   ├── proxy.ts              # Fast route guard for /dashboard/*
│   └── .env.example
└── README.md
```

---

## Tech Stack & Rationale

| Layer | Choice | Why it was chosen |
| --- | --- | --- |
| **Frontend** | Next.js (App Router) + TypeScript + Tailwind CSS | Server-rendered public event pages (`/event/[slug]`) for fast loads without login, clean App Router layouts for `/dashboard`, strict TypeScript types, and lightweight styling without heavy UI component libraries. |
| **Backend** | Node.js + Express + TypeScript | Clear separation between API logic and UI; straightforward multipart upload handling (`multer`), CSV streaming, and atomic MongoDB operations. |
| **Database** | MongoDB Atlas with Mongoose | Event pages are document-shaped: each event owns a landing page layout (`template`, `theme`, ordered `sections`), dynamic `formFields`, and `ticketCategories`. Embedding these inside the `events` document lets the public page and builders load everything in **one read**, and enables **atomic `updateOne`** seat reservation without multi-table transactions. |
| **Auth** | `bcryptjs` + `jose` JWT in `httpOnly` cookie | Strong password hashing (`bcryptjs`) and stateless signed JWTs (`jose`) stored in an `httpOnly` cookie (`gatherly_token`). Next.js `rewrites` proxy `/api/*` to the backend so cookies stay same-origin in browsers. |
| **Validation** | `zod` (client & server) | Shared validation rules on forms, builders, and APIs, including dynamic server-side Zod schema generation directly from each event's `formFields`. |
| **Email** | Nodemailer (Gmail SMTP / Mailtrap) | Configurable via `.env` for sending registration confirmation passes with no vendor lock-in. |
| **File Storage** | Local disk (`backend/uploads/`) | Simple zero-config image uploads during development, served from `/uploads` and proxied by Next.js. |

---

## Database Schema & ER Diagram

The database uses **3 MongoDB collections**: `organizations`, `events`, and `registrations`.

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ EVENTS : "owns (orgId)"
    EVENTS ||--o{ REGISTRATIONS : "collects (eventId)"

    ORGANIZATIONS {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logo
        string description
        boolean isActive
        date createdAt
    }

    EVENTS {
        ObjectId _id PK
        ObjectId orgId FK "indexed"
        string slug UK
        string name
        string description
        string category
        date date
        string startTime
        string endTime
        string mode "online | offline"
        string venue
        string organizer
        string contactEmail
        string contactPhone
        string banner
        string logo
        string status "draft | published | closed"
        number maxRegistrations
        date regStart
        date regEnd
        number totalRegistered
        object landingPage "embedded: template, theme, headline, tagline, highlights, sections[]"
        array formFields "embedded: id, label, type, required, options[], validation, order"
        array ticketCategories "embedded: id, name, quantity, sold"
        date createdAt
        date updatedAt
    }

    REGISTRATIONS {
        ObjectId _id PK
        ObjectId eventId FK "indexed with createdAt"
        string registrationId UK "e.g. TECH-8K3A9"
        string ticketCategoryId
        string participantEmail "unique per eventId (partial index)"
        object answers "keyed by formField id"
        date createdAt
    }
```

### Key Indexes & Data Integrity
- **`organizations`:** unique index on `email`.
- **`events`:** index on `orgId` (fast org-scoped queries via `getOwnedEvent`), unique index on `slug`.
- **`registrations`:**
  - Unique index on `registrationId`.
  - Compound index on `{ eventId: 1, createdAt: -1 }` for participant table sorting.
  - Unique partial index on `{ eventId: 1, participantEmail: 1 }` (when `participantEmail` is a string) to enforce **one registration per email per event**.

---

## Local Setup

### Prerequisites
- Node.js 20+ (tested on Node 22.15)
- A MongoDB Atlas cluster connection string
- Mailtrap sandbox or Gmail SMTP (with an App Password) for confirmation emails

### 1. Configure environment files

Backend (`backend/.env` from [backend/.env.example](backend/.env.example)):
```bash
cp backend/.env.example backend/.env
```
Fill in:
- `MONGODB_URI` (include a database name, e.g. `.../event_platform?retryWrites=true&w=majority`)
- `JWT_SECRET` (at least 16 characters; generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

Frontend (`frontend/.env.local` from [frontend/.env.example](frontend/.env.example)):
```bash
cp frontend/.env.example frontend/.env.local
```
Defaults (`BACKEND_URL=http://localhost:4000`, `NEXT_PUBLIC_APP_URL=http://localhost:3000`) work out of the box locally.

### 2. Install dependencies & seed demo data

```bash
# Terminal 1 — Backend
cd backend
npm install
npm run seed
npm run dev
```

```bash
# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Test Credentials & Sample Event

Created by `npm run seed` (`backend/src/seed.ts`):

- **Login URL:** [http://localhost:3000/login](http://localhost:3000/login)
- **Organization Email:** `demo@apextech.org`
- **Password:** `DemoPassword123!`
- **Sample Published Event URL:** [http://localhost:3000/event/techfest-2027](http://localhost:3000/event/techfest-2027)

---

## Features Completed vs Skipped

### Completed (All Core Modules + UI/UX)
- **Organization Auth & Access Control:** `/signup` (with logo upload & live preview), `/login`, `/logout`, `bcryptjs` password hashing, `jose` JWT in `httpOnly` cookie, Next.js `proxy.ts` + server session checks, and server-side ownership enforcement via `getOwnedEvent(eventId, session)` across every org event endpoint.
- **Organization Dashboard:** Total events, active published events, total registrations, Upcoming/Past event tabs, recent registrations table, and quick `+ Create Event` flow.
- **Events List & Step-by-Step Creation:** Search, status filter (`All`, `Published`, `Draft`, `Closed`), 3-step creation/editing wizard (`Basics` → `Media` → `Tickets`) with live preview card and automatic unique slug generation (`techfest-2027`, `-2`, ...).
- **Dynamic Registration Form Builder:** Add, remove, and reorder (`↑`/`↓`) fields across all 9 types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), required switch, custom options, optional min/max length & number range rules, and interactive live validation preview.
- **Landing Page Builder:** 2 templates (`Classic Banner`, `Modern Split`), all 7 customizable sections (`About`, `Schedule`, `Speakers`, `Sponsors`, `Venue`, `FAQs`, `Contact`), add/remove/reorder (`↑`/`↓`), side-panel content editor with image uploads, headline/tagline/highlights, brand color picker, 3 font options (`Bricolage Grotesque`, `Instrument Sans`, `Lora Serif`), and Desktop/Mobile preview using the shared `EventLandingView` component.
- **Public Event Page & Registration:** Server-rendered `/event/[slug]` (no login needed), handles all 6 states (`open`, `not_started`, `ended`, `sold_out`, `closed`, `unpublished`), server-side dynamic Zod validation, atomic `Event.updateOne` seat reservation with counter rollback if `Registration.create` fails, unique registration IDs, `/event/[slug]/confirmation`, and Nodemailer confirmation emails.
- **Event Management Dashboard:** Per-event capacity and ticket-category breakdown, participants table with search (name/email/phone/ID), ticket category filter, date-range filter, slide-over full details drawer, CSV export, and event lifecycle actions (edit event/landing/tickets/form, publish/unpublish, close registrations, delete with confirmation).

### Intentionally Skipped (Bonus Items)
- Platform Admin Panel (Module 10)
- Downloadable QR code tickets
- Registrations-over-time charts
- Drag-and-drop reordering (handled cleanly via accessible `↑` / `↓` buttons)
- File-upload field type inside participant registration forms

---

## Known Issues & Limitations

- **Local image storage (`backend/uploads/`):** Uploaded organization logos, event banners, and speaker/sponsor images are stored on the backend's local filesystem. On ephemeral PaaS containers (such as Render free tier), files uploaded after deploy do not persist across container restarts—for long-term production storage, swap `multer` disk storage in `backend/src/utils/upload.ts` for Cloudinary or S3.
- **SMTP optionality:** If SMTP credentials are left as placeholders or invalid in `backend/.env`, registrations still succeed and are saved in MongoDB, while confirmation email sending logs a warning without failing the request.

---

## Assumptions

1. **One registration per email per event:** Enforced at both the application check and MongoDB index level (`{ eventId, participantEmail }`) using the first `email` field in `formFields`.
2. **At least one required email field:** The form builder requires keeping at least one required `email` field so confirmation emails and per-email duplicate checks always have an address.
3. **Free registrations only:** Ticket categories track seat quantities and remaining availability without payment processing.
4. **Same-origin cookie proxying:** `frontend/next.config.ts` rewrites `/api/:path*` and `/uploads/:path*` to `BACKEND_URL` so `httpOnly` auth cookies work cleanly without third-party cookie restrictions in browsers.

---

## Deployment Notes (Vercel + Render + MongoDB Atlas)

1. **MongoDB Atlas:**
   - Create a free M0 cluster, create a database user, and allow network access (`0.0.0.0/0`) so your cloud backend can connect.
   - Copy the SRV connection string and include the database name (`.../event_platform?retryWrites=true&w=majority`).
2. **Backend (Render or Railway):**
   - Create a Web Service pointing to the `backend` root directory.
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Set environment variables: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (your Vercel URL), `PUBLIC_APP_URL` (your Vercel URL), and SMTP variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`).
   - Run `npm run seed` once against your Atlas URI if you want the demo organization and sample event preloaded.
3. **Frontend (Vercel):**
   - Import the repository in Vercel and set the **Root Directory** to `frontend`.
   - Set environment variables:
     - `BACKEND_URL=https://your-backend-service.onrender.com`
     - `NEXT_PUBLIC_APP_URL=https://your-app.vercel.app`
   - Deploy. Because `frontend/next.config.ts` proxies `/api/*` and `/uploads/*` to `BACKEND_URL`, browser requests stay on the Vercel origin and `httpOnly` JWT cookies work out of the box.

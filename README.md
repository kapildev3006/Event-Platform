# Gatherly — Event Management & Registration Platform

An end-to-end event management and registration platform where organizations can sign up, create events, design custom event landing pages without writing code, configure dynamic registration forms and free ticket categories, publish public event links, and manage participants from a dashboard.

## Project Structure

```text
event-platform/
├── frontend/   # Next.js (App Router) + TypeScript + Tailwind CSS UI
└── backend/    # Node.js + Express + TypeScript API + Mongoose + Nodemailer
```

## Tech Stack

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express + TypeScript
- **Database:** MongoDB Atlas with Mongoose
- **Authentication:** `bcryptjs` for password hashing + `jose` JWT stored in an `httpOnly` cookie
- **Validation:** `zod` on both client and server
- **Email:** Nodemailer (Mailtrap or Gmail SMTP)
- **File Uploads:** Local storage in `backend/uploads` (served at `/uploads`, proxied by Next.js)

## Why MongoDB?

Event pages are inherently document-shaped. Each event owns a landing page configuration (template, theme, ordered sections with varying section content), a dynamic list of registration form fields, and an array of ticket categories. Embedding `landingPage`, `formFields`, and `ticketCategories` directly inside the `events` document allows the public event page and builders to fetch everything in a single database read and lets seat counts be updated atomically during registration without multi-table joins.

## Key Assumptions

- **One registration per email per event:** Duplicate registrations for the same event using the same email address are prevented via a unique partial index on `{ eventId, participantEmail }` in the `registrations` collection.
- **Free registrations only:** Ticket categories track seat limits without payment processing.

## Getting Started (Phase 0 Setup)

### 1. Configure environment files

- Copy `backend/.env.example` to `backend/.env` and fill in `MONGODB_URI`, `JWT_SECRET`, and SMTP credentials.
- Copy `frontend/.env.example` to `frontend/.env.local` (defaults work for local ports `3000` and `4000`).

### 2. Start the backend server

```bash
cd backend
npm install
npm run dev
```

Backend runs on [http://localhost:4000](http://localhost:4000) (`GET /api/health`).

### 3. Start the frontend server

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on [http://localhost:3000](http://localhost:3000).

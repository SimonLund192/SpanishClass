# SpanishClass

An interactive Spanish learning app — structured lessons, AI conversation practice, spaced-repetition flashcards, and progress tracking.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (for Postgres)
- [Go 1.22+](https://go.dev/dl/)
- [Air](https://github.com/air-verse/air) — Go live reload (`go install github.com/air-verse/air@latest`)
- [Node.js 20+](https://nodejs.org/) and [pnpm](https://pnpm.io/installation)
- [golang-migrate CLI](https://github.com/golang-migrate/migrate/tree/master/cmd/migrate) (`brew install golang-migrate`)

## Setup

### 1. Start the database

```bash
docker compose up -d
```

### 2. Configure the backend

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and set your OpenAI API key:

```
OPENAI_API_KEY=sk-your-key-here
```

### 3. Run migrations and seed data

```bash
cd backend
make db-setup
```

### 4. Install frontend dependencies

```bash
cd frontend
pnpm install
```

## Running

Open three terminals:

**Terminal 1 — Database** (skip if already running)
```bash
docker compose up
```

**Terminal 2 — Backend** (auto-reloads on file changes)
```bash
cd backend
make air
```

**Terminal 3 — Frontend** (auto-reloads on file changes)
```bash
cd frontend
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
.
├── backend/
│   ├── cmd/server/        # Entry point
│   ├── internal/
│   │   ├── auth/          # JWT authentication
│   │   ├── conversation/  # AI chat with Sofía (GPT streaming)
│   │   ├── db/            # sqlc-generated queries
│   │   ├── flashcards/    # SM-2 spaced repetition
│   │   ├── lessons/       # Lesson content and progress
│   │   └── progress/      # XP, streaks, stats
│   ├── migrations/        # SQL migration files
│   └── seed/              # Curriculum seed data
└── frontend/
    ├── app/
    │   ├── (app)/         # Authenticated pages
    │   └── (auth)/        # Login / register
    └── lib/               # API client, auth utilities
```

## Tech Stack

- **Backend**: Go + Echo, PostgreSQL, sqlc, golang-migrate
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **AI**: OpenAI GPT-5.4 (streaming) for conversation practice
- **Auth**: JWT (7-day expiry, stored in localStorage)

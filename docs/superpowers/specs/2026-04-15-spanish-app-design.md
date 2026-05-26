# SpanishClass — Design Spec

**Date:** 2026-04-15  
**Goal:** Build an interactive web app that takes Simon from complete beginner to fluent Spanish speaker in 10–12 months.

---

## Context

Simon is a complete beginner (some forgotten Duolingo exposure) targeting conversational fluency in 10–12 months with 15–20 min/day of study. The app needs to replace a structured course, a flashcard system, and a conversation tutor all in one place — so daily use stays inside one tool rather than juggling multiple apps.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 + React + TypeScript + Tailwind CSS |
| Backend | Go + Echo (HTTP framework) + Air (live reload) |
| Database | Postgres (Docker locally, managed Postgres in prod) |
| DB queries | sqlc (type-safe generated Go from SQL) |
| Migrations | golang-migrate |
| Auth | JWT (issued by Go backend) |
| AI Tutor | OpenAI GPT-5.4 API (called from Go backend) |
| Audio | OpenAI TTS API |
| Deployment | Vercel (frontend) + Fly.io (backend) |

---

## Local Dev Workflow

```bash
docker compose up    # Postgres only
make air             # Go backend with live reload
pnpm dev             # Next.js frontend
```

A `docker-compose.yml` runs a single Postgres container. The Go backend reads `DATABASE_URL` and `OPENAI_API_KEY` from a `.env` file. The Next.js frontend proxies API calls to `localhost:8080` in dev.

---

## Architecture

```
Browser (Next.js)
      │  REST + SSE
      ▼
Go Backend (Echo)
  ├── /api/auth         JWT login / register
  ├── /api/lessons      Curriculum endpoints
  ├── /api/flashcards   SRS deck management
  ├── /api/conversation AI chat (streams via SSE)
  └── /api/progress     Stats and streaks
      │
      ├── Postgres (sqlc queries)
      └── OpenAI API (GPT-5.4 + TTS)
```

The frontend is a pure React client — no Next.js server actions or API routes. All data flows through the Go REST API.

---

## Curriculum

**10 units, A1 → B2, ~100 lessons total.** Each unit covers a real-world theme:

| Unit | Theme | Level |
|---|---|---|
| 1 | Greetings & Introductions | A1 |
| 2 | Numbers, Time & Dates | A1 |
| 3 | Family & People | A1 |
| 4 | Food & Drink | A1–A2 |
| 5 | Daily Routines & Verbs | A2 |
| 6 | Travel & Directions | A2 |
| 7 | Shopping & Money | A2–B1 |
| 8 | Work & Hobbies | B1 |
| 9 | Health & Emotions | B1–B2 |
| 10 | Current Events & Opinion | B2 |

Each unit has 8–12 lessons. Lesson types cycle through: **vocabulary → grammar explanation → exercises → conversation prompt**.

Curriculum content ships as seed data (SQL) — no CMS needed.

---

## Features

### 1. Structured Lessons
- Step-by-step lesson flow with progress bar (Step X of Y)
- Vocabulary cards: Spanish word, phonetic pronunciation, English meaning, formality tag, audio button
- Grammar explanations with examples
- Exercises: translate, fill-in-the-blank, multiple choice
- Cultural notes embedded inline (amber callout)
- Completing a lesson auto-adds its vocabulary to the SRS flashcard deck

### 2. Flashcard System (SRS)
- SM-2 spaced repetition algorithm
- 4-button rating per card: Again / Hard / Good / Easy (shows next review interval)
- Cards show: Spanish word → tap to reveal English + example sentence
- Audio playback on every card via OpenAI TTS
- Daily due-card count surfaced on dashboard

### 3. AI Conversation Tutor (Sofía)
- Named persona: Sofía
- Always responds in Spanish; subtle English translation shown below each message
- Gentle inline corrections — shown as a small callout within Sofía's reply, not as a separate message
- Topic can be set (defaults to current lesson theme)
- `/help` in input triggers an English explanation
- Streamed responses via SSE from Go backend → OpenAI GPT-5.4

### 4. Pronunciation
- Every vocabulary word and AI message has a speaker button
- Audio generated via OpenAI TTS API (`tts-1` model, `alloy` voice)
- Audio cached in Postgres (base64) after first generation to avoid redundant API calls

### 5. Progress Tracking
- Daily streak with 🔥 badge
- XP system: +10 XP per lesson step, +5 per correct flashcard, +15 per conversation message
- Daily XP goal: 200 XP
- Words learned count
- Lesson map showing completed / in-progress / locked lessons per unit

### 6. Cultural Context
- Short cultural notes embedded in relevant lessons
- Covers: regional variation, idioms, social norms, real-world usage tips

---

## UI / Navigation

**Icon sidebar** (60px wide, always visible):
- 🏠 Home/Dashboard
- 📚 Lessons
- 🃏 Flashcards
- 💬 Conversation
- 📈 Progress
- Avatar at bottom

**Dashboard** (home screen):
- Greeting with current date
- 🔥 Streak badge
- "Today's Mission" card — current lesson with Start button
- Stats row: XP today, words known, flashcards due
- Quick-access cards: Review Flashcards, Practice Speaking

**Color palette:** Dark theme — `#0f1117` background, `#13141f` cards, `#6c63ff` primary purple, `#22c55e` success green, `#f59e0b` amber/streak, `#f87171` error red.

---

## Data Model

```sql
users
  id, email, password_hash, name, streak, xp, last_active_at, created_at

lessons
  id, unit_number, order_in_unit, title, type (vocabulary|grammar|exercise),
  content JSONB, estimated_minutes

user_lesson_progress
  user_id, lesson_id, completed_at, score

vocabulary
  id, lesson_id, spanish, english, phonetic, audio_cache TEXT,
  part_of_speech, example_sentence_es, example_sentence_en

flashcards
  id, user_id, vocabulary_id, due_at, interval_days, ease_factor,
  repetitions, created_at

conversations
  id, user_id, topic, created_at

messages
  id, conversation_id, role (user|assistant), content,
  correction JSONB, created_at
```

---

## Project Structure

```
SpanishClass/
├── frontend/              # Next.js app
│   ├── app/
│   │   ├── (auth)/        # Login / register pages
│   │   ├── dashboard/
│   │   ├── lessons/[id]/
│   │   ├── flashcards/
│   │   ├── conversation/
│   │   └── progress/
│   ├── components/
│   └── lib/api.ts         # Typed fetch wrapper for Go API
│
├── backend/               # Go API
│   ├── cmd/server/main.go
│   ├── internal/
│   │   ├── auth/          # JWT logic
│   │   ├── lessons/       # Lesson handlers
│   │   ├── flashcards/    # SRS logic + handlers
│   │   ├── conversation/  # OpenAI streaming
│   │   ├── progress/      # XP + streak logic
│   │   └── db/            # sqlc generated code
│   ├── migrations/
│   ├── seed/              # Curriculum SQL seed data
│   └── Makefile
│
├── docker-compose.yml
└── docs/
```

---

## Verification

To confirm the app works end-to-end:

1. `docker compose up` → Postgres healthy on port 5432
2. `make air` → Go server running on port 8080, migrations applied, seed data loaded
3. `pnpm dev` → Next.js on port 3000
4. Register a new account → JWT returned, user row in DB
5. Open a lesson → steps render, audio plays, completing lesson adds vocabulary to flashcard deck
6. Open flashcards → due cards appear, rating a card updates `interval_days` and `due_at` in DB
7. Open conversation → type a message, Sofía responds in Spanish with streamed output, correction appears on a deliberate grammar error
8. Check dashboard → streak increments, XP updates, lesson shown as completed on progress map

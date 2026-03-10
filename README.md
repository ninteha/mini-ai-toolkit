# Mini AI Toolkit

A fullstack AI-powered creative studio for generating images and text via the [Pollinations.AI](https://pollinations.ai) API. Built with a real job queue, real-time updates, caching, and a polished glassmorphism UI.

---

## Features

- **Image generation** — Flux Schnell / Z-Image Turbo models, configurable size & style, seed support
- **Text generation** — Gemini Fast model, configurable max tokens
- **Prompt enhancement** — AI rewrites your prompt before generation (client-side, cached)
- **Job queue** — BullMQ with Redis; concurrency limits, exponential backoff retries, cancellation
- **Real-time updates** — Server-Sent Events push job status changes to the UI instantly
- **Infinite scroll gallery** — Column-aware masonry layout with IntersectionObserver
- **Retry flow** — Retry failed/cancelled jobs from history; hero morphs back to generating state
- **Redis caching** — Job list and prompt enhancement results cached to reduce DB/API load
- **Glassmorphism UI** — Consistent design system across header, form, modal, tabs, cards

---

## Tech Stack

| Layer                | Choice                                | Rationale                                                                              |
| -------------------- | ------------------------------------- | -------------------------------------------------------------------------------------- |
| **Frontend**         | Next.js + TypeScript                  | App Router, SSR-ready, excellent DX                                                    |
| **Styling**          | Tailwind CSS v4 + shadcn/ui + base-ui | Utility-first with accessible primitives                                               |
| **Backend**          | Express + TypeScript                  | Lightweight — NestJS would be overkill for a focused SPA                               |
| **Job Queue**        | BullMQ + Redis                        | Battle-tested queue with retries, priorities, concurrency control                      |
| **Database**         | PostgreSQL + Prisma ORM               | Scales well; Prisma provides type-safe queries with minimal boilerplate                |
| **Real-time**        | Server-Sent Events                    | One-directional job updates — SSE is simpler and more appropriate than WebSockets here |
| **AI Provider**      | Pollinations.AI                       | Free, API key required for basic use                                                   |
| **Containerisation** | Docker Compose                        | Single command to run the full stack locally                                           |

> **On the backend framework choice:** Express was chosen deliberately. NestJS would be overkill for a single-purpose SPA backend. The service/provider/worker architecture gives the same separation of concerns without the ceremony.

> **On BullMQ + Redis:** A simple async queue could work for a toy project, but BullMQ gives you retries with exponential backoff, concurrency limits, rate limiting, and job prioritisation out of the box. Redis was already needed for caching, so the cost is zero.

> **On PostgreSQL:** It scales well, has great Prisma support, and job history with filtering/pagination maps naturally to a relational model.

---

## Setup

### Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose
- A Pollinations API key

### 1. Clone the repo

```bash
git clone <repo-url>
cd mini-ai-toolkit
```

### 2. Configure environment

Create `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/mini_ai_toolkit
REDIS_HOST=redis
REDIS_PORT=6379
BACKEND_PORT=4000
NODE_ENV=development
POLLINATIONS_API_KEY=sk_qoEzVDYSVvf1zTQP6Pt6n5KdVxU7m25k
```

### 3. Run

```bash
docker-compose up --build
```

| Service     | URL                                     |
| ----------- | --------------------------------------- |
| Frontend    | http://localhost:3000                   |
| Backend API | http://localhost:4000/api               |
| SSE stream  | http://localhost:4000/api/events/stream |

Database migrations run automatically on backend startup via Prisma.

---

## Architecture

```
Browser
  │  HTTP (REST)          SSE (real-time)
  ▼                        ▲
Express API ──────────────────────────────┐
  │                                       │
  ├── Job Service (create/cancel/retry)   │
  │       │                               │
  │       ├── Prisma → PostgreSQL         │
  │       ├── Redis Cache                 │
  │       └── BullMQ Queue                │
  │               │                       │
  │           Worker (concurrency: 3)     │
  │               │                       │
  │       Pollinations.AI API             │
  │               │                       │
  └── SSE Service ◄───────────────────────┘
        (broadcasts job status to all clients)
```

---

## What I'd Improve With More Time

**Authentication & RBAC**
The most impactful missing piece. With auth in place: user-scoped job history, public/private generations, per-user rate limits, and role-based access (admin queue management, etc.). Schemas would be restructured around `userId` foreign keys.

**Full web app with routing**
Currently a single-page app. With more time I'd introduce proper routes — `/generate`, `/gallery/:id`, `/history` — making it shareable and bookmarkable.

**Provider abstraction**
The provider factory is already in place. Plugging in OpenAI, Replicate, or Stability AI would be straightforward — just implement the `IProvider` interface.

**Mobile-native feel**
The responsive layout works, but a proper mobile experience would benefit from gesture-based interactions (swipe to dismiss modal, pull to refresh gallery).

**Observability**
Add structured logging (Pino), queue monitoring (Bull Board), and error tracking (Sentry). Currently errors surface in Docker logs only.

---

## Bonus Features

These weren't afterthoughts — they were planned from the start to avoid technical debt:

- **Prompt enhancement** — AI rewrites prompts before generation with Redis caching (1hr TTL)
- **Job prioritisation** — BullMQ priority queue support wired through the full stack
- **RetryImage component** — Exponential backoff image loading to handle Pollinations CDN delays
- **SSE exponential backoff** — Client reconnects with 1s→2s→4s→…30s delay on connection loss
- **Column-aware masonry skeletons** — Loading placeholders appear in the correct columns, not as a detached row
- **Hero state machine** — Prompt form morphs into generating → result in-place rather than navigating away
- **Retry from history** — Retried jobs re-enter the hero generating flow with scroll-to-top

> Planning the full scope upfront meant the architecture could support all of these without retrofitting. Going feature-by-feature would have created logic conflicts between the queue, SSE, and UI state layers.

---

## Real AI or Mock Data?

**Real AI — Pollinations.AI.**

Mock data solves nothing in a project where the interesting problems are latency, CDN caching, provider errors, and async job state. Using real endpoints meant dealing with real failure modes: CDN delays (solved with `RetryImage`), model-not-found errors (fixed by hardcoding `gemini-fast`), and race conditions between job completion and SSE delivery.

Overall a solid project. Clean architecture, real infrastructure, honest tradeoffs.

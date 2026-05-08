# Slack Clone

Real-time messaging platform with workspaces, channels, DMs, threads, reactions, and file sharing.

## Packages

| Package | Port | Description |
|---------|------|-------------|
| `api` | 3001 | Express + Socket.IO + Prisma backend |
| `web` | 3002 | Next.js 15 frontend |
| `desktop` | — | Electron wrapper |

## Features

- Workspace/organization support
- Public, private, and DM channels
- Real-time messaging via WebSocket
- Thread replies
- Emoji reactions
- @mentions with autocomplete
- File uploads (drag & drop)
- Search with highlighting
- Presence and typing indicators

## Tech Stack

- **Web:** Next.js 15 + React 19 + TypeScript + Tailwind CSS + shadcn/ui
- **API:** Express.js + Socket.IO + Prisma ORM
- **Desktop:** Electron 33
- **Database:** PostgreSQL 16

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9.x
- Docker & Docker Compose (for PostgreSQL)

### 1. Install Dependencies

```bash
cd slack-app
pnpm install
```

### 2. Start Database

```bash
pnpm db:up
```

Starts PostgreSQL at localhost:5432

### 3. Setup Environment Variables

```bash
cp api/.env.example api/.env
cp web/.env.example web/.env
```

### 4. Setup Database

```bash
cd api && npx prisma generate && npx prisma migrate dev --name init
```

### 5. Run Apps

```bash
# Terminal 1 — API
cd api && pnpm dev

# Terminal 2 — Web
cd web && pnpm dev

# Desktop
cd desktop && pnpm dev
```

## Environment Variables

### API (.env)
| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | postgresql://slack:slack_pass@localhost:5432/slack_db | PostgreSQL connection |
| `JWT_SECRET` | — | JWT signing secret |
| `PORT` | 3001 | API server port |

### Web (.env)
| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | http://localhost:3001 | API base URL |
| `NEXT_PUBLIC_SOCKET_URL` | http://localhost:3001 | WebSocket URL |

## API Endpoints

- `POST /api/auth/register` — User registration
- `POST /api/auth/login` — User login
- `GET /api/workspaces` — List workspaces
- `POST /api/workspaces` — Create workspace
- `GET /api/channels/:id/messages` — Get messages
- `POST /api/channels/:id/messages` — Send message
- `GET /api/search?q=` — Search messages
- WebSocket: `ws://localhost:3001`

## Desktop App

Loads web frontend at http://localhost:3002 with tray icon, notifications, and badge count.

## License

MIT

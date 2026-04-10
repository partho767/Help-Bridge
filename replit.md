# HelpBridge

## Overview

A local help request platform where people post urgent needs (medicine, blood, emergency rides, tutoring, food) and nearby helpers can respond. Includes real-time chat, urgency levels, and emergency alert system.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/helpbridge) at `/`
- **API framework**: Express 5 (artifacts/api-server) at `/api`
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **UI**: Tailwind CSS + shadcn/ui components, lucide-react icons
- **Routing**: wouter

## Key Features

- Help request board (medicine, blood, ride, tutoring, food, other)
- Urgency levels: low, medium, high, emergency (pulsing red animation)
- Emergency alert banner on dashboard for active emergencies
- Accept requests as a helper
- In-thread chat between requester and helper (polls every 3s)
- Live stats dashboard (total, open, completed, emergencies)
- User switcher to simulate different community members
- Category filtering on browse page

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

- `users` — platform users (name, email, location, helpCount)
- `help_requests` — requests with category, urgency, status, location, requester/helper references
- `messages` — chat messages per help request thread

## API Routes

- `GET/POST /api/users` — list and create users
- `GET /api/users/:id` — get user by ID
- `GET/POST /api/help-requests` — list and create help requests
- `GET/PATCH /api/help-requests/:id` — get/update a request
- `POST /api/help-requests/:id/accept` — accept a request as helper
- `GET/POST /api/help-requests/:id/messages` — chat messages
- `GET /api/stats/summary` — platform stats
- `GET /api/stats/recent-activity` — recent activity feed
- `GET /api/stats/emergency-alerts` — active emergency requests

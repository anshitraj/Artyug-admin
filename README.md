# Artyug Admin

Internal admin dashboard for managing the Artyug platform.

This project is built with Next.js App Router and Supabase. It provides a browser-based control panel for reviewing platform activity and managing core entities such as users, artworks, orders, communities, and homepage content.

## What This App Includes

- Admin login screen
- Dashboard overview with platform stats
- User management
- Artwork management
- Order management
- Community management
- Homepage/admin content management
- Unified admin API route for update, insert, and delete operations

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Supabase
- Recharts
- Lucide React

## Important Security Note

This repository currently contains a simple client-side login gate in [`app/login/page.tsx`](./app/login/page.tsx). It is useful for internal development and UI flow testing, but it is not production-grade authentication.

The server-side admin API uses the Supabase service role key through [`lib/supabase-admin.ts`](./lib/supabase-admin.ts). That key bypasses RLS and must never be exposed to the browser.

Before production deployment, we should replace the demo login flow with proper authenticated admin access.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
cp .env.example .env.local
```

3. Fill in the required Supabase values in `.env.local`.

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Required Environment Variables

See [docs/SETUP.md](./docs/SETUP.md) for the full setup guide.

Required values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Project Structure

```text
app/
  api/admin/              Server route for admin mutations
  dashboard/              Admin dashboard pages
  login/                  Login screen
lib/
  admin-api.ts            Client helper for admin API calls
  supabase.ts             Browser Supabase client
  supabase-admin.ts       Server-only Supabase admin client
public/                   Static assets
```

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Admin API

The admin API route is available at `/api/admin` and supports:

- `insert`
- `update`
- `delete`

Allowed tables are currently restricted in [`app/api/admin/route.ts`](./app/api/admin/route.ts).

## Notes For The Team

- `.env.local` is intentionally ignored and should not be committed.
- `node_modules` and `.next` are not tracked.
- If we want to deploy this publicly, the first thing to harden is authentication and authorization.

## Setup Guide

- [Setup and environment guide](./docs/SETUP.md)

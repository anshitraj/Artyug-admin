# Artyug Admin Setup

This guide covers local setup for the Artyug admin dashboard.

## Prerequisites

- Node.js 20 or newer recommended
- npm
- A Supabase project with the Artyug tables available

## Environment File

Create `.env.local` in the project root.

Required variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## What Each Variable Does

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL used by the client and server code
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: public client key used by browser-side reads
- `SUPABASE_SERVICE_ROLE_KEY`: server-only admin key used by the `/api/admin` route

## Install And Run

```bash
npm install
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Current Auth Behavior

The current login flow is a local UI gate implemented in `app/login/page.tsx`.

That means:

- it is not a secure production auth system
- it should be replaced before public deployment
- server-side admin operations are protected only by route usage and environment separation, not by a full admin auth layer

## Suggested Production Hardening

- Replace demo login with Supabase Auth or another proper admin auth provider
- Add server-side session validation on admin pages
- Restrict `/api/admin` by authenticated admin identity
- Add audit logging for destructive operations
- Split service-role-only operations into narrowly scoped server actions if needed

## Main Tables Referenced By This App

- `profiles`
- `paintings`
- `orders`
- `communities`
- `community_posts`
- `advertisements`

## Useful Commands

```bash
npm run lint
npm run build
npm run start
```

# Hearing Care — Next.js + Supabase

Migrasi dari Laravel + Filament (`hearing_care`). Rencana lengkap: `_migration-plan/`.

## Status

| Phase | Status |
|-------|--------|
| 1 Foundation (auth, schema, shells) | Done |
| 2 Core (products, orders, stock) | Done |
| 3 Dashboard + customers | Done |
| 4 Polish / redesign | Done |
| 5 Test & deploy | Next |

## Setup

1. Jalankan `supabase/setup_all.sql` di Supabase SQL Editor (sekali).
2. Pastikan `.env.local` terisi (URL + anon key + service role).
3. Auth → Email provider **ON**, Confirm email **OFF** (dev).
4. `npm run dev` → http://localhost:3000

### Admin

Daftar user, lalu:

```sql
update public.profiles set role = 'admin' where email = 'admincare@gmail.com';
```

Logout → login ulang → `/admin`.

## Scripts

| Command | Keterangan |
|---------|------------|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Jalankan build |
| `npm run lint` | ESLint |

## Fase berikutnya

`_migration-plan/08-migration-phases.md` → **Phase 5**: Playwright/Vitest, deploy Vercel + Supabase prod.

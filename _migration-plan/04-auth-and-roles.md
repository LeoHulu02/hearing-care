# 04 — Auth and Roles

---

## Sistem auth asal (Laravel)

| Aspek | Implementasi |
|-------|----------------|
| Package | **Custom session auth** — bukan Breeze / Jetstream / Fortify |
| Guard | Default `web` (session) |
| Panel admin | Filament guard default + `User implements FilamentUser` |
| Password | `casts: hashed` / bcrypt di Filament form |
| Remember me | `Auth::attempt(..., $remember)` |
| Email verify | Kolom ada, **MustVerifyEmail tidak dipakai** |
| Permissions | **Tidak ada** Spatie/Shield — hanya 2 role string |

### Role constants (`User.php`)

```php
ROLE_ADMIN = 'admin'
ROLE_CUSTOMER = 'customer'
```

### Middleware

| Middleware | Perilaku |
|------------|----------|
| `auth` | Harus login |
| `guest` | Login/register only |
| `customer` (`CustomerMiddleware`) | Non-auth → login; admin → `/admin`; non-customer → 403 |
| `AuthenticateAdminPanel` | Unauth → Filament login; customer → redirect products; non-FilamentUser → 403 |

---

## Rekomendasi Supabase Auth

### Provider
- **Email + Password** (parity penuh dengan sistem asal)
- Opsional nanti: Magic Link (💡), OAuth (tidak ada di asal)

### Session strategy (Next.js App Router)
- Paket: `@supabase/ssr` + `@supabase/supabase-js`
- Cookie-based session di middleware
- Client: `createBrowserClient`
- Server Components / Actions: `createServerClient`
- Middleware: refresh session setiap request

### Profile mirror
Setiap user Auth punya baris `profiles`:
- `id` = `auth.users.id`
- `full_name`, `email`, `phone`, `role`

Signup customer mengisi metadata `full_name` + `phone` saja.  
Admin dibuat manual (dashboard / seed SQL) lalu `role = 'admin'`.

---

## Role / permission mapping

| Capability | admin | customer | anon |
|------------|:-----:|:--------:|:----:|
| Lihat landing | ✅ | ✅ | ✅ |
| Register / Login | ✅ | ✅ | ✅ |
| Browse products | ✅* | ✅ | ⚠️ opsional |
| Create order | ❌ | ✅ | ❌ |
| Lihat own orders | ❌ | ✅ | ❌ |
| Edit own profile | ✅ | ✅ | ❌ |
| Admin dashboard | ✅ | ❌ | ❌ |
| CRUD products | ✅ | ❌ | ❌ |
| Update order status | ✅ | ❌ | ❌ |
| Manage customers | ✅ | ❌ | ❌ |
| Self-promote ke admin | ❌ | ❌ | ❌ |

\* Di Laravel, admin yang akses route customer di-redirect ke `/admin`, bukan 403. Pertahankan perilaku itu di middleware Next.js.

Tidak ada permission granular (view_any_order, dll). **Jangan over-engineer** dengan CASL/Spatie clone kecuali requirement baru.

---

## RLS per role (ringkas)

Detail SQL: lihat `02-database-schema.md`.

| Table | customer | admin |
|-------|----------|-------|
| `profiles` | read/update own (role immutable) | read/update/delete all |
| `products` | read | full CRUD |
| `orders` | read own; create via RPC only | read all; update status; delete |
| `order_items` | read via own orders | read all; delete with order |

---

## Middleware equivalents (Next.js)

### `middleware.ts` (konsep)

```ts
// Pseudo-flow — implementasi di hearing-care-nextjs
// 1. Refresh Supabase session
// 2. Baca path
// 3. Fetch profiles.role (cache singkat / jwt claim custom jika di-set)
//
// Rules:
// - /login, /register → jika authenticated, redirect by role
// - /(customer)/* → require auth + role=customer (admin → /admin)
// - /(admin)/* → require auth + role=admin (customer → /products)
// - / → guest welcome; else redirect by role
```

### Protected routes structure

```
/                       marketing / redirect
/login
/register
/products               customer
/products/[id]          customer
/orders                 customer
/orders/create          customer
/orders/[id]            customer
/profile                customer
/admin                  admin
/admin/products         admin
/admin/products/new
/admin/products/[id]
/admin/orders
/admin/orders/[id]
/admin/customers
/admin/customers/[id]
```

### Layout guards
- `app/(customer)/layout.tsx` — assert customer
- `app/(admin)/layout.tsx` — assert admin
- Jangan andalkan UI hide saja; RLS adalah last line of defense

---

## Password & email rules (parity)

| Rule | Laravel | Supabase / Zod |
|------|---------|----------------|
| Password min | 8 (`Password::min(8)`) | Zod `.min(8)` + Auth settings |
| Password confirm | register + profile | client-side + Action |
| Email unique | DB unique | Auth enforces |
| Phone | nullable max 20 | `varchar(20)` / Zod max 20 |

---

## Auth UI pages to build

1. Login (email, password, remember/persist)
2. Register (name, email, phone optional, password + confirm)
3. (💡) Forgot password — **tidak ada di Laravel asal**, tapi Supabase memudahkan; recommended tambah
4. (💡) Email confirm page jika enable confirmation

---

## Seed / bootstrap admin

1. Buat user di Supabase Auth (email `admin@hearingcare.test`)
2. `update profiles set role = 'admin' where email = ...`
3. Jangan expose role switch di customer self-service

⚠️ Filament `CustomerForm` mengizinkan ubah role ke admin. Di Next.js:  
🔄 **Admin edit customer = fields profil saja**. Promote admin lewat halaman/settings terpisah atau SQL.

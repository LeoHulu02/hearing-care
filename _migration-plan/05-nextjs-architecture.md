# 05 — Next.js Architecture

> Target repo: `hearing-care-nextjs`  
> Next.js **14+ App Router**, TypeScript, Tailwind CSS, shadcn/ui.

---

## Recommended folder structure

```
hearing-care-nextjs/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx                 # welcome / landing
│   │   └── layout.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (customer)/
│   │   ├── layout.tsx               # customer shell + nav
│   │   ├── products/
│   │   │   ├── page.tsx             # catalog
│   │   │   └── [id]/page.tsx
│   │   ├── orders/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx
│   │   │   └── [id]/page.tsx
│   │   └── profile/page.tsx
│   ├── (admin)/
│   │   ├── layout.tsx               # sidebar admin
│   │   ├── admin/
│   │   │   ├── page.tsx             # dashboard
│   │   │   ├── products/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   └── customers/
│   │   │       ├── page.tsx
│   │   │       └── [id]/page.tsx
│   ├── auth/callback/route.ts       # OAuth/confirm jika dipakai
│   ├── layout.tsx                   # root fonts + providers
│   └── globals.css                  # Tailwind + hc tokens
├── components/
│   ├── ui/                          # shadcn
│   ├── layout/
│   │   ├── customer-nav.tsx
│   │   ├── admin-sidebar.tsx
│   │   └── status-badge.tsx
│   ├── products/
│   │   ├── product-card.tsx
│   │   └── product-form.tsx
│   ├── orders/
│   │   ├── order-form.tsx
│   │   ├── orders-table.tsx
│   │   └── order-status-select.tsx
│   ├── customers/
│   │   └── customers-table.tsx
│   └── admin/
│       ├── stats-cards.tsx
│       ├── recent-orders.tsx
│       ├── order-operations.tsx
│       └── inventory-snapshot.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   ├── middleware.ts
│   │   └── admin.ts                 # service role (server-only)
│   ├── validations/
│   │   ├── auth.ts
│   │   ├── product.ts
│   │   ├── order.ts
│   │   └── profile.ts
│   ├── format.ts                    # IDR currency, dates
│   ├── constants.ts                 # statuses, low-stock threshold
│   └── types/database.ts            # generated supabase types
├── actions/
│   ├── auth.ts
│   ├── products.ts
│   ├── orders.ts
│   ├── customers.ts
│   └── profile.ts
├── hooks/
│   └── use-debounce.ts              # search later
├── middleware.ts
├── public/
└── package.json
```

---

## Tech stack recommendation

| Concern | Choice | Alasan |
|---------|--------|--------|
| UI | **shadcn/ui + Tailwind CSS** | Fresh, composable, ganti Filament look |
| Icons | **lucide-react** | Standar shadcn |
| Fonts | **Instrument Sans** (display) + **Source Sans 3** atau **DM Sans** | Hindari Inter default Filament; tetap healthcare calm |
| Server data | **Server Components + Server Actions** | Parity Laravel controllers |
| Client cache | **TanStack Query** | Admin tables, dashboard refresh |
| UI state | **Zustand** (opsional) | Sidebar, table UI prefs — jangan untuk server data |
| Forms | **React Hook Form + Zod** | Ganti FormRequest / Filament Forms |
| Tables | **TanStack Table** | Ganti Filament Tables |
| Auth | **Supabase Auth + middleware** | |
| Upload | **Supabase Storage** | ganti `disk('public')` |
| Charts | **recharts** (opsional) | Real 7-day order sparkline |

---

## Route mapping (Laravel → App Router)

| Laravel route | Name | Next.js |
|---------------|------|---------|
| `GET /` | `home` | `app/(marketing)/page.tsx` |
| `GET/POST /register` | `register` | `app/(auth)/register/page.tsx` + action |
| `GET/POST /login` | `login` | `app/(auth)/login/page.tsx` + action |
| `POST /logout` | `logout` | Server Action `signOut` |
| `GET /products` | `products.index` | `app/(customer)/products/page.tsx` |
| `GET /products/{product}` | `products.show` | `app/(customer)/products/[id]/page.tsx` |
| `GET /orders` | `orders.index` | `app/(customer)/orders/page.tsx` |
| `GET /orders/create` | `orders.create` | `app/(customer)/orders/create/page.tsx` |
| `POST /orders` | `orders.store` | `actions/orders.ts` → RPC |
| `GET /orders/{order}` | `orders.show` | `app/(customer)/orders/[id]/page.tsx` |
| `GET/PUT /profile` | `profile.*` | `app/(customer)/profile/page.tsx` |
| `/admin` | Filament Dashboard | `app/(admin)/admin/page.tsx` |
| `/admin/products*` | ProductResource | `app/(admin)/admin/products/**` |
| `/admin/orders*` | OrderResource | `app/(admin)/admin/orders/**` |
| `/admin/customers*` | CustomerResource | `app/(admin)/admin/customers/**` |

**Tidak ada** `routes/api.php` di Laravel — default Next.js juga **prioritaskan Server Actions**, bukan REST, kecuali mobile client nanti butuh API.

---

## Component architecture

### Layouts
1. **Root** — fonts, `QueryClientProvider`, toaster (sonner)
2. **Marketing** — minimal chrome
3. **Auth** — centered card form
4. **Customer** — top nav: Products, Orders, Profile, Logout (mirror `layouts/app.blade.php`)
5. **Admin** — collapsible sidebar: Dashboard, Orders, Products, Customers (mirror Filament nav icons/labels)

### Shared presentational
- `StatusBadge` — pending/processing/completed/cancelled/in_stock/out_of_stock (port dari Blade `x-status-badge`)
- `ProductCard` — port dari `x-product-card`
- Money formatter `formatIdr(n)`

### Data components
- Admin tables: client components wrapping TanStack Table
- Dashboard widgets: Server Components fetch aggregates, optional client refresh

---

## Server Actions structure

```ts
// actions/orders.ts (contoh kontrak)
'use server'
export async function createOrderAction(input: { productId: string; quantity: number }) {
  // zod parse → supabase.rpc('create_order') → revalidatePath → redirect
}
export async function updateOrderStatusAction(orderId: string, status: OrderStatus) {
  // admin-only check → update → trigger stock di DB
}
```

Pola yang sama untuk products (CRUD + upload path), profile, customers.

Route Handlers (`app/api/...`) hanya untuk:
- Auth callback
- Signed upload helpers (jika perlu)
- Webhooks masa depan (payment)

---

## Design tokens port

Port dari `resources/css/app.css` ke `globals.css`:

```css
@theme {
  --color-hc-primary: #0d9488;
  --color-hc-primary-dark: #0f766e;
  --color-hc-sidebar: #0f172a;
  --color-hc-bg: #f8fafc;
  --color-hc-card: #ffffff;
  --color-hc-surface: #f1f5f9;
  --color-hc-border: #e2e8f0;
  --color-hc-text: #0f172a;
  --color-hc-muted: #475569;
  --color-hc-accent: #0284c7;
  --color-status-pending: #f59e0b;
  --color-status-processing: #2563eb;
  --color-status-completed: #16a34a;
  --color-status-cancelled: #dc2626;
}
```

shadcn theme map: `--primary` → hc-primary (teal), bukan default zinc/violet.

---

## Environment (Next.js)

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # server-only, never expose
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Testing & quality (rekomendasi)

| Layer | Tool |
|-------|------|
| Unit Zod / formatters | Vitest |
| Component | Playwright (login → create order → admin complete) |
| Types | `supabase gen types typescript` |

---

## Catatan Filament → React

| Filament | React equivalent |
|----------|------------------|
| Resource pages | App Router segments |
| Form Schema sections | shadcn Card + Form fields |
| Table filters | URL searchParams + TanStack |
| Widgets | Dashboard components |
| FileUpload | `<Input type=file>` → Storage upload |
| Notifications | sonner / shadcn toast |
| Money column IDR | `formatIdr` |

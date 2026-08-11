# Redesign Notes — Hearing Care

**Product:** Order management for hearing aid catalog & fulfillment  
**Users:** Customers (browse/order) + clinic admins (ops)  
**Palette:** Option B — light neutral + single teal accent (`#0f766e`)  
**Admin shell:** Dark sidebar (`#09090b`) for dense workspace contrast

---

## Design decisions

| Decision | Why |
|----------|-----|
| Light neutral for customer surfaces | Non-tech healthcare users; calm, readable |
| One accent (teal) | Healthcare association without neon; no multi-color chaos |
| Geist only | Spec requires no decorative fonts; typography carries hierarchy |
| Border > shadow | Quieter surfaces; avoids “template card” look |
| `rounded-md` (6–8px) | Spec: avoid toy-like 2xl/3xl and pill CTAs |
| Body 14px | Spec refined base; denser admin/customer tables |
| Underline link hover | Spec: not color-only hover |
| Modal opacity only | Spec: no scale/bounce |
| Admin dark sidebar 220px | Dense ops chrome; icon+label left-aligned |
| No gradient backgrounds | Spec ban on gradient soup |
| Status = muted bg + dot | Semantic color without solid dark pills |
| Tables: hover, no zebra | Spec |

---

## Components created / redesigned

### Design system
- `design-system/tokens.ts` — colors, type, spacing, radii, layout, motion
- `src/app/globals.css` — CSS variables + `@theme` + base/page utilities

### UI primitives (`src/components/ui/`)
- `button.tsx` — primary / secondary / ghost / danger
- `input.tsx` — Input, Textarea, Select
- `label.tsx` — Label, FieldError, FieldHint
- `card.tsx` — Card, CardHeader, CardTitle, CardDescription
- `status-badge.tsx` — muted pill + colored dot
- `table.tsx` — Table, THead, Th, TBody, Tr, Td, EmptyState
- `skeleton.tsx` — (legacy; products use loading.tsx pulse)

### Domain components
- Auth: login / register / forgot-password / logout
- Products: card, filters, form
- Orders: create form, status form (confirm modal), stepper
- Customers: form, delete button
- Profile: form

### Shells
- Marketing `/`
- Auth layout
- Customer top nav
- Admin sidebar + mobile top nav

---

## Pages touched

| Route | Change |
|-------|--------|
| `/` | Brand-first hero, no decoration |
| `/login` `/register` `/forgot-password` | Centered max-w-sm stack |
| `/products` | Search/filter + grid, quiet cards |
| `/products/[id]` | 2-col detail |
| `/orders` | List rows |
| `/orders/create` | Form + slim summary |
| `/orders/[id]` | Stepper + divider sections |
| `/profile` | Single-column form |
| `/admin` | 4 KPIs, lists, ops panel |
| `/admin/products*` | Table + form |
| `/admin/orders*` | Table + detail + confirm |
| `/admin/customers*` | Table + edit (no role switch) |

---

## Copy / content review

- Mixed ID/EN labels on admin (Products/Orders) vs customer (Produk/Pesanan) — intentional bilingual ops; unify if product goes fully ID
- Empty states are functional; no custom illustrations yet
- Forgot-password depends on Supabase email delivery

---

## Known follow-ups

1. Active sidebar state via `usePathname` (client nav item) — currently hover-only
2. Delete unused Phase-3 widget files under `components/admin/*` if not imported
3. Optional: generate Supabase types; Playwright smoke
4. Consider soft-delete products before hard delete when FK blocks

---

## Component inventory (reusable)

1. Button  
2. Input / Textarea / Select  
3. Label / FieldError / FieldHint  
4. Card (+ header/title/description)  
5. StatusBadge  
6. Table (+ EmptyState)  
7. ProductCard  
8. ProductFilters  
9. ProductForm  
10. CreateOrderForm  
11. OrderStatusForm  
12. OrderStatusStepper  
13. CustomerForm  
14. DeleteCustomerButton  
15. ProfileForm  
16. LoginForm / RegisterForm / ForgotPasswordForm / LogoutButton  

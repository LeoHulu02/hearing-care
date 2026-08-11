# 08 — Migration Phases

Target implementasi: **`hearing-care-nextjs`**.  
Dokumen ini: urutan kerja yang realistis untuk domain Hearing Care yang sudah dianalisis.

---

## Phase 1 — Foundation

**Goal:** Supabase + Next.js boilerplate + Auth + schema jalan.

### Build
- [ ] Buat Supabase project + jalankan SQL di `supabase/migrations/*.sql` (tables, RLS, RPC, triggers)
- [ ] Storage bucket `products` + policies (`20260811000003_storage_policies.sql`)
- [x] Scaffold Next.js App Router di `hearing-care-nextjs` (TS, Tailwind, fonts)
- [x] Port design tokens `hc-*`
- [x] `@supabase/ssr` clients + `src/proxy.ts` role redirect (Next.js 16)
- [x] Pages: login, register, logout action + shell customer/admin
- [ ] Seed admin + demo customer (manual Auth) + product catalog (`supabase/seed.sql`)

### Dependencies
- Tidak ada (start here)

### Definition of Done
- Customer bisa register/login/logout
- Admin login masuk `/admin` (shell kosong boleh)
- Customer tidak bisa buka `/admin`
- `profiles.role` benar; RLS smoke-tested di SQL editor

### Risks
| Risk | Mitigation |
|------|------------|
| Role di signup metadata | Strip/ignore `role` kecuali service role |
| Middleware redirect loop | Test matrix guest/customer/admin × paths |

---

## Phase 2 — Core features (critical path)

**Goal:** Happy path bisnis: katalog → order → admin update status → stok berkurang.

### Build
- [x] Customer: products list + detail
- [x] Customer: create order (RPC `create_order`) + history + detail
- [x] Admin: orders list + filters + edit status
- [x] Verifikasi trigger stock on `completed` (SQL sudah ada; smoke test manual)
- [x] Admin: products CRUD + image upload Storage
- [x] Customer profile update (name/phone; password via Auth)

### Dependencies
- Phase 1 selesai

### Definition of Done
- E2E manual: customer order produk stok 5 qty 2 → pending; admin completed → stok 3
- Order code format `ORD-YYYY-####` unik
- Oversell ditolak RPC saat qty > stock
- Product image tampil di storefront dari public URL
- Ownership: customer A tidak lihat order B (403/empty via RLS)

### Risks
| Risk | Mitigation |
|------|------------|
| Race order_code / stock | Logic di RPC + `FOR UPDATE`; retry unique |
| Double complete decrement | Tambah `stock_decremented` flag (improvement) |
| FK delete product | Soft-delete atau block + UX message |
| Email change Supabase | Dokumentasikan confirm flow berbeda Laravel |

---

## Phase 3 — Secondary features

**Goal:** Admin customers + dashboard parity Filament.

### Build
- [x] Admin customers list/edit/delete (tanpa self-promote role di form)
- [x] Dashboard: welcome, KPI counts, recent orders, operations, inventory/low stock
- [x] Real sparklines 7 hari (ganti hardcode)
- [x] Deep-link filter status dari widget (`/admin/orders?status=...`)
- [x] Empty states & toasts parity (empty states + inline success/error)
- [ ] (Opsional) Realtime admin recent orders

### Dependencies
- Phase 2 (butuh data orders/products nyata)

### Definition of Done
- Dashboard angka cocok query SQL manual
- Low stock ≤5 tampil
- Customers hanya `role=customer`
- Tidak ada dead-end nav

### Risks
| Risk | Mitigation |
|------|------------|
| N+1 aggregates | Satu RPC `dashboard_stats()` |
| Delete customer cascade | Confirm modal + sebutkan order ikut terhapus |

---

## Phase 4 — Polish & redesign finalization

**Goal:** UI/UX modern sesuai `06-ui-redesign-notes.md`, bukan klon Filament.

### Build
- [x] Marketing hero brand-first
- [x] Product search + in-stock filter
- [x] Order status stepper di detail
- [x] Admin completed confirmation modal (stok warning)
- [x] Mobile pass customer + admin sidebar
- [x] Accessibility audit (focus, contrast, labels, reduced-motion)
- [x] Motion 2–3 intentional (card hover, hero pulse, stepper)
- [x] Loading skeletons / error boundaries (products loading + alerts)
- [x] Forgot password page

### Dependencies
- Phase 2–3 feature-complete

### Definition of Done
- Desain konsisten token `hc-*` di customer & admin
- Lighthouse a11y wajar; tidak ada Inter-as-brand conflict
- Copy ID/EN sesuai halaman existing (banyak UI customer sudah Bahasa Indonesia)

---

## Phase 5 — Testing & deployment

**Goal:** Production-ready di `hearing-care-nextjs`.

### Build
- [ ] Playwright: auth, order create, admin complete, RLS negative cases
- [ ] Vitest: Zod schemas, `formatIdr`, status helpers
- [ ] Generate Supabase types ke CI
- [ ] Env production + redirect URLs
- [ ] Deploy Next.js (Vercel recommended) + Supabase prod
- [ ] Data migration plan jika Laravel sudah berisi data riil
- [ ] Cutover: freeze Laravel writes → import → DNS/switch
- [ ] Post-cutover monitoring (error tracking)

### Dependencies
- Phase 4 stabil di staging

### Definition of Done
- Staging sign-off
- Backup Supabase
- Rollback plan tertulis (re-point ke Laravel bila perlu)
- Credentials demo diganti

### Risks
| Risk | Mitigation |
|------|------------|
| Password hash tidak portable | Re-invite / reset password users |
| Image path mismatch | Script upload + update `image_path` |
| Stock drift saat import | Import flag `stock_decremented` |

---

## Suggested timeline (indikatif)

| Phase | Estimasi (1–2 dev) |
|-------|---------------------|
| 1 Foundation | 3–5 hari |
| 2 Core | 1–2 minggu |
| 3 Secondary | 4–6 hari |
| 4 Polish | 4–7 hari |
| 5 Test & deploy | 3–5 hari |

Overall complexity **Medium** — domain kecil, titik sulit di transaksi order/stok + auth/RLS.

---

## Priority order inside Phase 2

1. Products read (customer)  
2. `create_order` RPC + UI  
3. Admin status update + stock trigger  
4. Products admin write + images  
5. Profile  

Dashboard boleh setelah happy path hijau.

---

## Out of scope (kecuali diputuskan di `09-improvements.md`)

- Payment gateway
- Multi-item cart (schema sudah siap, UI belum)
- Email transactional penuh
- Filament orphan CreateOrder/CreateCustomer
- Spatie-style permission matrix

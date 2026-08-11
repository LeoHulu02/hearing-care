# 03 — Features Breakdown

Template status: centang `[x]` saat fitur sudah live di `hearing-care-nextjs`.

Legenda: ✅ 1:1 · 🔄 rethink · 💡 improve · ⚠️ unclear/risk

---

## A. Authentication

### [ ] A1. Customer Register
- **Original:** `RegisterController` + `RegisterRequest` → create `User` (role default `customer`), auto-login, redirect `/profile`.
- **Next.js:** `/register` page → `supabase.auth.signUp({ email, password, options: { data: { full_name, phone }}})` → trigger `handle_new_user` isi `profiles`.
- **Supabase:** `auth.users`, `profiles`, trigger signup.
- **Complexity:** Low
- **Notes:** ✅ Alur mirip. 💡 Email confirmation on/off sesuai kebutuhan. ⚠️ Pastikan metadata `role` tidak bisa di-set admin dari client.

### [ ] A2. Login (email/password + remember)
- **Original:** `LoginController` + session regenerate; admin → `/admin`, customer → `/products`.
- **Next.js:** `/login` → `signInWithPassword`; middleware redirect by `profiles.role`.
- **Supabase:** Auth session cookies (`@supabase/ssr`).
- **Complexity:** Low–Medium
- **Notes:** ✅. Remember = persistent session Supabase.

### [ ] A3. Logout
- **Original:** `POST /logout` invalidate session.
- **Next.js:** Server Action `signOut()` + redirect `/login`.
- **Supabase:** Auth.
- **Complexity:** Low
- **Notes:** ✅

### [ ] A4. Role-based redirect & guard
- **Original:** `CustomerMiddleware` (admin dibuang ke `/admin`); `AuthenticateAdminPanel` (customer dibuang ke products); `User::canAccessPanel`.
- **Next.js:** `middleware.ts` + helper `getProfile()`; layout `(admin)` vs `(customer)`.
- **Supabase:** RLS + `is_admin()` / `is_customer()`.
- **Complexity:** Medium
- **Notes:** ✅ Semantik role dipertahankan.

---

## B. Customer Storefront

### [ ] B1. Landing / Home
- **Original:** `/` → welcome jika guest; admin→admin; customer→products.
- **Next.js:** `app/(marketing)/page.tsx` guest landing; authenticated redirect.
- **Supabase:** auth session check.
- **Complexity:** Low
- **Notes:** 💡 Bisa jadi marketing page yang lebih kuat (hero hearing care) tanpa login wall di katalog (opsional).

### [ ] B2. Product catalog (paginated)
- **Original:** `ProductController@index` — order by name, paginate 12. **Tidak ada search**.
- **Next.js:** `app/(customer)/products/page.tsx` — Server Component + pagination; TanStack Query jika client filter.
- **Supabase:** `products` select RLS authenticated.
- **Complexity:** Low
- **Notes:** 💡 Tambah search/filter stok. Saat ini produk out-of-stock tetap tampil di list (hanya create-order yang filter stock>0).

### [ ] B3. Product detail
- **Original:** `ProductController@show` + CTA order.
- **Next.js:** `app/(customer)/products/[id]/page.tsx`.
- **Supabase:** `products` by id; Storage public URL untuk image.
- **Complexity:** Low
- **Notes:** ✅

### [ ] B4. Create order (single product)
- **Original:** `GET /orders/create?product=` + `POST /orders` via `CreateOrderRequest` + `OrderService::createOrder` (lockForUpdate, retry order_code 3x).
- **Next.js:** Form RHF+Zod → Server Action memanggil `supabase.rpc('create_order', { p_product_id, p_quantity })`.
- **Supabase:** RPC `create_order`, tables `orders` + `order_items`.
- **Complexity:** High
- **Notes:** ✅ Logic harus di DB. 🔄 Pertimbangkan multi-item / cart. ⚠️ Stok tidak di-reserve sampai completed.

### [ ] B5. Order history
- **Original:** orders milik user, with items.product, latest, paginate 10.
- **Next.js:** `/orders` list + status badge.
- **Supabase:** `orders` RLS own rows + join items.
- **Complexity:** Low
- **Notes:** ✅

### [ ] B6. Order detail (ownership check)
- **Original:** `abort_unless($order->user_id === auth id, 403)`.
- **Next.js:** `/orders/[id]` — RLS sudah enforce; tetap handle not-found UX.
- **Supabase:** RLS select own.
- **Complexity:** Low
- **Notes:** ✅

### [ ] B7. Profile edit
- **Original:** update name, email, phone, optional password confirmed min 8.
- **Next.js:** `/profile` — update `profiles` + `auth.updateUser` untuk email/password.
- **Supabase:** profiles + Auth API.
- **Complexity:** Medium
- **Notes:** 🔄 Email change di Supabase butuh confirmation flow — beda dari Laravel langsung update.

---

## C. Admin — Products

### [ ] C1. List products
- **Original:** Filament `ProductsTable` — name+desc, image circular, price IDR, stock badge, availability, timestamps toggleable, search/sort, bulk delete.
- **Next.js:** `/admin/products` + TanStack Table.
- **Supabase:** products select (admin).
- **Complexity:** Medium
- **Notes:** ✅ Feature parity table.

### [ ] C2. Create / Edit product
- **Original:** `ProductForm` — name required unique, image JPG/PNG/WebP max 2MB dir `products` disk public, description, price≥0 prefix Rp, stock≥0 integer.
- **Next.js:** RHF+Zod + upload ke Storage bucket `products`.
- **Supabase:** products insert/update RLS admin; Storage policies.
- **Complexity:** Medium
- **Notes:** ✅. Simpan `image_path`, generate public URL di UI.

### [ ] C3. Delete product (single/bulk)
- **Original:** DeleteAction + DeleteBulkAction.
- **Next.js:** confirm dialog + delete; handle FK restrict jika sudah ada order_items.
- **Supabase:** delete policy admin.
- **Complexity:** Low–Medium
- **Notes:** ⚠️ Laravel akan gagal delete jika ada order_items (FK). UX error message harus jelas. 💡 Soft delete.

---

## D. Admin — Orders

### [ ] D1. List orders + filters
- **Original:** columns order_code, customer, products joined, qty sum, total IDR, status badge, date; filters status + date range; default sort created_at desc.
- **Next.js:** `/admin/orders` TanStack Table + filter UI.
- **Supabase:** orders + profiles + order_items + products (view atau nested select).
- **Complexity:** Medium
- **Notes:** ✅. 💡 Buat SQL view `order_list_v` untuk performa.

### [ ] D2. Edit order status
- **Original:** `OrderForm` read-only placeholders (code, customer, total, items) + Select status. Observer decrement stock on completed.
- **Next.js:** detail/edit page; update status only (admin).
- **Supabase:** update orders + trigger stock.
- **Complexity:** High
- **Notes:** ✅. Jangan izinkan edit total/items dari UI (sama seperti Filament).

### [ ] D3. Delete order
- **Original:** DeleteAction (+ bulk). Cascade hapus order_items. **Tidak restore stock** meski completed.
- **Next.js:** sama; dokumentasikan risiko.
- **Supabase:** cascade FK.
- **Complexity:** Low
- **Notes:** ⚠️ 🔄 Perlu kebijakan: apakah delete completed mengembalikan stok?

### [ ] D4. Admin create order
- **Original:** `CreateOrder.php` page **ada tapi tidak terdaftar** di `OrderResource::getPages()` — dead code.
- **Next.js:** **jangan port** kecuali requirement baru.
- **Supabase:** —
- **Complexity:** —
- **Notes:** ⚠️ Fitur tidak aktif di production Laravel. Skip.

---

## E. Admin — Customers

### [ ] E1. List customers
- **Original:** query `role=customer`; columns name+phone, email, phone, registered_at; filter date range.
- **Next.js:** `/admin/customers`.
- **Supabase:** profiles where role=customer.
- **Complexity:** Low
- **Notes:** ✅

### [ ] E2. Edit customer
- **Original:** `CustomerForm` — name, email unique, phone, **role select admin|customer**, password optional (bcrypt dehydrate).
- **Next.js:** edit profile fields; password via Admin invite / Auth Admin API.
- **Supabase:** profiles update; Auth admin untuk password/email.
- **Complexity:** Medium
- **Notes:** ⚠️ Form asal mengizinkan promote customer→admin. 🔄 Pisahkan "Manage Admins" atau hilangkan role select di customer edit. `CreateCustomer` page orphan — create customer dari admin tidak exposed di nav.

### [ ] E3. Delete customer
- **Original:** delete user → cascade orders.
- **Next.js:** delete auth user (service role) atau soft-deactivate.
- **Supabase:** cascade profiles→orders.
- **Complexity:** Medium
- **Notes:** 🔄 Prefer soft-deactivate daripada hard delete.

---

## F. Admin Dashboard

### [ ] F1. Welcome header
- **Original:** `DashboardWelcomeHeader` — nama admin, pending/processing counts, quick links Orders/Products/Customers.
- **Next.js:** dashboard header component.
- **Supabase:** aggregate counts.
- **Complexity:** Low
- **Notes:** ✅

### [ ] F2. Stats overview
- **Original:** Customers count, Products count, Orders count, Completed count. **Chart arrays hardcode**.
- **Next.js:** real sparkline dari orders 7 hari terakhir.
- **Supabase:** count queries / RPC dashboard_stats.
- **Complexity:** Medium
- **Notes:** 💡 Ganti fake chart. ✅ Metrik sama.

### [ ] F3. Recent orders widget
- **Original:** 6 latest orders + status filter counts (All/Pending/Processing/Completed).
- **Next.js:** table widget.
- **Supabase:** orders limit 6.
- **Complexity:** Low
- **Notes:** ✅

### [ ] F4. Order operations widget
- **Original:** active orders, completion rate %, today orders, total revenue (sum completed), status shortcut counts.
- **Next.js:** KPI cards.
- **Supabase:** aggregates.
- **Complexity:** Low–Medium
- **Notes:** ✅

### [ ] F5. Inventory snapshot
- **Original:** total stock sum, in-stock count, OOS count, low stock ≤5 (limit 5), latest 4 customers.
- **Next.js:** inventory panel.
- **Supabase:** products aggregates + profiles latest.
- **Complexity:** Low
- **Notes:** ✅. 💡 Threshold low-stock buat configurable.

---

## G. Cross-cutting / Non-features di asal

| Item | Status di Laravel | Migrasi |
|------|-------------------|---------|
| REST API | Tidak ada | Opsional nanti |
| Email notifikasi order | Mail log only, tidak dipakai | 💡 Tambah |
| Payment gateway | Tidak ada | 💡 Phase later |
| Spatie Media / Shield | Tidak ada | Tidak perlu |
| Queue jobs custom | Tidak ada | Stock/order di DB triggers |
| Multi-product cart | Tidak — 1 item/order | 💡 Improvement |
| Product search (customer) | Tidak | 💡 Improvement |
| Order cancel by customer | Tidak | 💡 Improvement |

---

## Ringkasan complexity

| Band | Fitur |
|------|-------|
| Low | A1–A3, B1–B3, B5–B6, C3, E1, F1, F3–F5 |
| Medium | A4, B7, C1–C2, D1, E2–E3, F2 |
| High | B4, D2 (+ stock side effects) |

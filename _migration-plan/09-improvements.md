# 09 — Improvements

Perbaikan yang disarankan saat migrasi ke Next.js + Supabase — berdasarkan temuan kode aktual di `hearing_care`.

---

## Features yang bisa diperbaiki dari original

### 1. Stock reservation model 🔄
**Masalah:** `OrderService` hanya *cek* stok saat create; decrement baru di `OrderObserver` saat `completed`. Banyak order `pending` bisa over-commit stok.

**Perbaikan:**
- Opsi A (disarankan): **reserve** (decrement) saat create; restore jika `cancelled`
- Opsi B: kolom `reserved_stock` terpisah dari `available_stock`
- Opsi C: tetap mirror Laravel tapi tambah job/alert oversell risk

### 2. Idempotent stock decrement 💡
**Masalah:** Jika status sempat `completed` → `processing` → `completed` lagi, observer Laravel bisa decrement berkali-kali.

**Perbaikan:** flag `stock_decremented` / ledger `inventory_movements`.

### 3. Fake dashboard charts 💡
**Masalah:** `OrdersOverview` memakai array chart hardcode.

**Perbaikan:** aggregasi 7 hari dari `orders.created_at` atau hilangkan sparkline.

### 4. Widget links tanpa filter 💡
**Masalah:** `OrderOperationsWidget` mengarah ke list orders tanpa `status` query.

**Perbaikan:** `/admin/orders?status=pending` dll.

### 5. Customer form role escalation ⚠️
**Masalah:** `CustomerForm` Select role bisa set `admin`.

**Perbaikan:** hilangkan role field dari edit customer; kelola admin terpisah.

### 6. Orphan Filament pages ⚠️
**Masalah:** `CreateCustomer`, `CreateOrder` tidak di-register di `getPages()`.

**Perbaikan:** jangan port; atau implement create customer admin dengan sengaja (invite email).

### 7. Product delete vs order history 💡
**Masalah:** FK restrict / nama produk hilang jika dipaksa hapus.

**Perbaikan:** soft delete + snapshot `product_name` di `order_items`.

### 8. Single-product order UX 🔄
**Masalah:** Satu order = satu line item (meski schema `order_items` sudah 1:N).

**Perbaikan:** cart multi-item memakai RPC create yang menerima `items[]`.

### 9. Profile email update 🔄
**Masalah:** Laravel update email langsung; Supabase biasanya confirm.

**Perbaikan:** UX yang menjelaskan "cek email konfirmasi".

### 10. Font inconsistency 💡
**Masalah:** Filament `Inter`, storefront Instrument Sans / Inter mix.

**Perbaikan:** satu pasangan font di seluruh Next.js app.

---

## Missing features worth adding

| Feature | Prioritas | Catatan |
|---------|-----------|---------|
| Forgot / reset password | Tinggi | Hampir gratis dengan Supabase |
| Product search + stock filter (customer) | Tinggi | Gap jelas di `ProductController` |
| Order cancel oleh customer (pending only) | Sedang | + restore reserved stock |
| Email notifikasi status order | Sedang | Resend / Edge Function |
| Admin create order untuk customer (phone order) | Rendah | Orphan CreateOrder bisa dihidupkan dengan benar |
| Low-stock email ke admin | Rendah | Cron |
| Audit log status changes | Sedang | `order_status_histories` |
| Export orders CSV | Rendah | Admin ops |
| Payment (Midtrans/Xendit) | Nanti | Belum ada di asal |
| Public katalog tanpa login | Opsional | Sekarang semua di belakang `auth`+`customer` |

---

## Performance improvements

| Area | Asal | Saran |
|------|------|-------|
| Dashboard | Banyak query terpisah di widgets | Satu RPC `dashboard_stats` |
| Orders admin table | Eloquent `with` OK | Supabase select nested / SQL view |
| Product list | Paginate 12 | Cursor/offset + cache short TTL |
| Image | Local disk | Supabase CDN + optional transform / WebP compress on upload |
| Order code generation | `orderByDesc like` | Sequence table per year atau `advisory lock` |

---

## UX / DX improvements

### UX
- Status timeline di order detail
- Confirm modal sebelum **Completed** (efek stok)
- Empty states dengan CTA ("Tambah produk pertama")
- Toast sukses konsisten (Bahasa Indonesia di customer)
- Skeleton loaders
- Better mobile admin tables

### DX
- `supabase gen types` di `package.json`
- Zod schemas shared server/client
- Playwright smoke di CI
- Folder `_migration-plan` sebagai living checklist (centang `03-features-breakdown.md`)
- Jangan duplikasi business rules di UI dan DB — **source of truth = RPC/triggers**

---

## Technical debt di original — hindari mengulang

| Debt | Lokasi | Hindari dengan |
|------|--------|----------------|
| Business logic terpecah Service + Observer | `OrderService`, `OrderObserver` | Satu transaksi DB (RPC + trigger terdokumentasi) |
| Dead code pages | Filament Create* | Jangan scaffold route mati |
| Fake metrics | `OrdersOverview` | Real data or no chart |
| No API but queue/mail configured unused | `.env.example` | Jangan setup infrastruktur kosong |
| SQLite default vs production ambiguity | `.env` | Postgres dari hari 1 (Supabase) |
| Password double-hash risk di form | CustomerForm `bcrypt` + model `hashed` cast | ⚠️ Hati-hati jika masih maintain Laravel; di Supabase Auth tidak relevan |
| Charts & completion rate tanpa timezone clarity | Widgets `today()` | Explicit `Asia/Jakarta` di SQL |
| Register tidak set `role` eksplisit | `RegisterController` | OK via default; di Next set eksplisit `customer` di trigger saja |
| Tidak ada tests fitur order | `tests/Feature/ExampleTest.php` | Tulis E2E order/stock di Next.js |

⚠️ **Password double-hash:** `CustomerForm` memakai `bcrypt()` di `dehydrateStateUsing` sementara `User` cast `'password' => 'hashed'`. Jika admin set password lewat Filament, hash bisa ter-hash dua kali → login gagal. Flag untuk audit Laravel; di migrasi Next.js problem ini hilang.

---

## Recommended "migration defaults" (keputusan desain)

1. ✅ Parity dulu untuk happy path order/status/stok (mirror observer behavior) **plus** `stock_decremented` flag.
2. 💡 Tambah forgot-password + product search di Phase 4.
3. 🔄 Putuskan reserve-on-create **sebelum** production cutover (susah diubah setelah banyak pending orders).
4. ❌ Jangan bangun permission matrix Spatie-like.
5. ❌ Jangan port orphan Create Order admin sampai ada requirement bisnis.

---

## Success metrics setelah migrasi

- Waktu create order (p95) < 1s
- Zero stock negative di DB (check constraint)
- Zero cross-user order leaks (RLS tested)
- Admin completed dengan stok kurang → error jelas, order tidak setengah-update
- UI customer mobile usable tanpa horizontal scroll utama

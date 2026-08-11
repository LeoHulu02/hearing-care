# 01 — Project Overview

> Sumber analisis: `hearing_care` (Laravel + Filament)  
> Target implementasi: `hearing-care-nextjs` (Next.js + Supabase)  
> Tanggal analisis: 11 Agustus 2026

---

## Ringkasan Proyek

**Hearing Care Order Management System** adalah aplikasi web untuk katalog & pemesanan alat bantu dengar. Sistem menggantikan proses order manual (chat/catatan) dengan:

1. **Storefront customer** — browse produk, buat pesanan 1 produk per order, lihat riwayat & status.
2. **Admin panel (Filament)** — kelola products, customers, orders, update status, dashboard operasional.

### Pengguna utama

| Role | Akses | Fungsi |
|------|--------|--------|
| `customer` | Blade storefront (`/products`, `/orders`, `/profile`) | Register, login, order, edit profil |
| `admin` | Filament panel (`/admin`) | CRUD produk, edit customer, update status order, dashboard |

### Domain bisnis inti

- Katalog produk hearing aid (nama, gambar, harga IDR, stok, deskripsi)
- Order code otomatis: `ORD-{YYYY}-{####}`
- Status order: `pending` → `processing` → `completed` | `cancelled`
- Stok **dicek saat create**, tapi **baru di-decrement saat status menjadi `completed`** (via `OrderObserver`)

---

## Tech Stack Comparison

| Layer | Laravel + Filament (asal) | Next.js + Supabase (target) |
|-------|---------------------------|------------------------------|
| Framework | Laravel 12 (PHP 8.2+) | Next.js 14+ App Router (TypeScript) |
| Admin UI | Filament 4 (`/admin`) | Custom admin di App Router + shadcn/ui |
| Customer UI | Blade + Tailwind CSS v4 | React Server/Client Components + Tailwind |
| Auth | Session custom (`LoginController` / `RegisterController`) | Supabase Auth (email/password) |
| Roles | Enum kolom `users.role` (`admin`/`customer`) | `profiles.role` + RLS + middleware |
| Database | SQLite default (MySQL-ready) | PostgreSQL (Supabase) |
| ORM / Query | Eloquent | Supabase JS client + Server Actions |
| File upload | `disk('public')` → `storage/app/public/products` | Supabase Storage bucket `products` |
| Forms | FormRequest + Filament Forms | React Hook Form + Zod |
| Tables | Filament Tables | TanStack Table |
| State | Server-rendered Blade / Livewire (Filament) | TanStack Query (+ Zustand jika perlu UI state) |
| Jobs/Queue | Config `database` — **belum ada Job custom** | Edge Functions / DB triggers |
| Mail | `MAIL_MAILER=log` — **belum dipakai** | Supabase Auth emails / Resend (opsional) |
| API | **Tidak ada** `routes/api.php` | Server Actions + optional Route Handlers |
| Design tokens | `hc-*` di `resources/css/app.css` | CSS variables / Tailwind theme (port token yang sama) |

### Paket penting di `composer.json`

| Package | Versi | Catatan migrasi |
|---------|-------|-----------------|
| `laravel/framework` | ^12 | Diganti Next.js + Supabase |
| `filament/filament` | >=4.11 <5.0 | Diganti custom admin React |
| `laravel/tinker` | ^2.10 | Tidak relevan di Next.js |

**Tidak ditemukan:** Filament Shield, Spatie Permission, Spatie Media Library, Breeze, Jetstream, Fortify, payment SDK, mail template package.

---

## Estimasi Feature Count

| Kategori | Jumlah fitur | Keterangan |
|----------|--------------|------------|
| Auth (login/register/logout/remember) | 4 | Custom session |
| Customer storefront | 7 | home, products list/detail, orders CRUD subset, profile |
| Admin resources | 3 | Products, Orders, Customers |
| Admin dashboard widgets | 5 | Welcome, Stats, Recent Orders, Operations, Inventory |
| Business services | 2 | `OrderService`, `OrderObserver` |
| Middleware role | 2 | `customer`, `AuthenticateAdminPanel` |
| **Total fitur migrasi** | **~23** | Medium-size app, domain sempit |

---

## Complexity Assessment per Modul

| Modul | Complexity | Alasan |
|-------|------------|--------|
| Auth & Roles | **Medium** | Role sederhana, tapi harus map ke Supabase Auth + `profiles` + RLS |
| Products (CRUD + image) | **Medium** | Upload image + public URL; unik `name` |
| Customer profile | **Low** | Update name/email/phone/password |
| Orders (customer create) | **High** | Race condition stok, order code unik, transaksi atomik → butuh RPC/DB function |
| Orders (admin status) | **High** | Side-effect stok saat `completed`; perlu trigger/RPC yang aman |
| Customers (admin) | **Low–Medium** | Filter query `role=customer`; hati-hati role escalation di form |
| Dashboard admin | **Medium** | Aggregasi query; chart palsu di asal harus diganti data real |
| Design system / UI redesign | **Medium** | Token sudah bagus; Filament diganti full custom |
| Payment / email / API | **N/A** | Belum ada di asal |

### Overall complexity: **Medium**

Domain kecil (4 tabel bisnis), tapi **order + stock consistency** adalah titik kritis yang harus dirancang ulang dengan PostgreSQL functions / RLS, bukan 1:1 copy observer Laravel.

---

## Arsitektur Asal (ringkas)

```
Customer (Blade)
  ├── /login, /register
  ├── /products, /products/{id}
  ├── /orders, /orders/create, /orders/{id}
  └── /profile

Admin (Filament /admin)
  ├── Dashboard + widgets
  ├── Products (list/create/edit/delete)
  ├── Orders (list/edit status/delete) — tanpa create di panel
  └── Customers (list/edit/delete) — CreateCustomer.php ada tapi TIDAK di-register

Shared
  ├── users (role enum)
  ├── products
  ├── orders + order_items
  └── OrderService + OrderObserver
```

---

## Target Folder

| Path | Status saat analisis |
|------|----------------------|
| `hearing_care/` | Source of truth (Laravel) |
| `hearing-care-nextjs/` | Target implementasi (kosong / belum di-scaffold) |
| `hearing_care/_migration-plan/` | Dokumen rencana migrasi (folder ini) |

💡 Scaffold Next.js di `hearing-care-nextjs` sebaiknya dimulai setelah Phase 1 schema + Auth di Supabase siap (lihat `08-migration-phases.md`).

---

## Flag cepat

| Flag | Temuan |
|------|--------|
| ✅ | Domain model jelas: User–Order–OrderItem–Product |
| ✅ | Design tokens (`hc-*`) sudah terdokumentasi di `DESIGN.md` / `Skills.md` |
| 🔄 | Stock reservation vs decrement-on-complete perlu dipikir ulang |
| ⚠️ | `CreateCustomer` & `CreateOrder` Filament pages orphan (tidak di `getPages`) |
| ⚠️ | Chart dashboard pakai data hardcode, bukan histori real |
| 💡 | Belum ada multi-item cart, payment, email notifikasi, search produk customer |
| 💡 | Tidak ada Spatie/Shield → migrasi role jauh lebih sederhana |

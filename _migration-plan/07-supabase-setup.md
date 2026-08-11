# 07 — Supabase Setup

---

## Project structure (Supabase)

```
supabase/   (di hearing-care-nextjs, recommended)
├── config.toml
├── migrations/
│   ├── 20260811000000_init_schema.sql
│   ├── 20260811000001_rls_policies.sql
│   ├── 20260811000002_order_rpc_triggers.sql
│   └── 20260811000003_storage_policies.sql
├── seed.sql
└── functions/          # hanya jika perlu
    └── ...
```

Atau kelola SQL langsung dari dashboard untuk MVP, lalu export ke migrations.

### Environments
| Env | Pakai untuk |
|-----|-------------|
| Local (`supabase start`) | Dev harian |
| Staging project | QA |
| Production project | Live |

Jangan share service role key ke browser.

---

## Storage buckets

| Bucket | Public? | Path pattern | Dipakai oleh |
|--------|---------|--------------|--------------|
| `products` | **Public read** | `{product_id}/{filename}` atau `{uuid}.webp` | Admin upload gambar produk |

### Validasi (parity Filament)
- MIME: `image/jpeg`, `image/png`, `image/webp`
- Max size: **2 MB** (2048 KB)
- Recommended aspect 4:3 (enforce di UI, bukan wajib di Storage)

### Storage policies (sketsa)

```sql
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

-- Public read
create policy "products_images_public_read"
on storage.objects for select
using (bucket_id = 'products');

-- Admin write
create policy "products_images_admin_insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'products' and public.is_admin());

create policy "products_images_admin_update"
on storage.objects for update to authenticated
using (bucket_id = 'products' and public.is_admin());

create policy "products_images_admin_delete"
on storage.objects for delete to authenticated
using (bucket_id = 'products' and public.is_admin());
```

Kolom DB: simpan `image_path` (object path), UI resolve:

`{SUPABASE_URL}/storage/v1/object/public/products/{image_path}`

---

## Edge Functions — kapan perlu?

Sebagian besar logic **cukup** di:
- PostgreSQL RPC/triggers (`create_order`, stock on completed)
- Next.js Server Actions

| Use case | Edge Function? |
|----------|----------------|
| Create order + stock lock | ❌ RPC |
| Status → decrement stock | ❌ Trigger |
| Send email "order completed" | ✅ atau Resend dari Next.js |
| Resize/optimize image | ✅ opsional (atau client-side compress) |
| Payment webhook | ✅ nanti |
| Cron low-stock digest | ✅ `pg_cron` / Edge scheduled |

**MVP: tidak wajib ada Edge Function.**

---

## Realtime opportunities 💡

| Channel | Manfaat |
|---------|---------|
| `orders` changes untuk admin dashboard | Recent orders & KPI live tanpa refresh |
| `orders` filter `user_id=eq.{id}` untuk customer | Status update live di order detail |
| `products` stock updates | Admin inventory / customer stock badge |

Implementasi: `supabase.channel(...).on('postgres_changes', ...)`.  
Enable publication untuk tabel terkait.

⚠️ Jangan realtime-kan `profiles` tanpa filter ketat.

---

## DB functions / triggers vs Laravel

| Laravel | Supabase replacement |
|---------|----------------------|
| `OrderService::generateOrderCode` | `generate_order_code()` |
| `OrderService::createOrder` + transaction + lockForUpdate + retry | `create_order(uuid, int)` RPC |
| `OrderObserver::updated` stock decrement | `handle_order_status_change` trigger |
| `User` default role customer | `handle_new_user` trigger + default enum |
| Filament bcrypt password dehydrate | Supabase Auth hashing |
| `disk('public')` product images | Storage bucket `products` |
| Queue `database` (unused custom jobs) | — |
| Mail `log` (unused) | Auth emails bawaan Supabase |

---

## Auth settings checklist

- [ ] Email/password enabled
- [ ] Confirm email: putuskan (Laravel asal **tidak** enforce verify)
- [ ] Site URL = Next.js URL
- [ ] Redirect URLs: `/auth/callback`, `/login`, `/`
- [ ] Minimum password length ≥ 8
- [ ] Disable public signup role injection (abaikan `role` di metadata kecuali service)

---

## Environment variables checklist

### Supabase project
```
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

### Next.js (`hearing-care-nextjs/.env.local`)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Opsional nanti
```
RESEND_API_KEY=
NEXT_PUBLIC_ENABLE_REALTIME=true
```

### Jangan port dari Laravel `.env`
- `APP_KEY`, `DB_*` sqlite, `SESSION_*`, `MAIL_*` log, `AWS_*` kosong — tidak relevan kecuali S3 dipakai sebagai ganti Storage (tidak disarankan untuk MVP).

---

## Seed data

Port `ProductSeeder` (12 produk HearClear/Audiva/dll) + admin/customer accounts dari `AdminSeeder` ke `seed.sql` / script TypeScript dengan Admin API.

---

## Backup & migration data dari SQLite

Jika production Laravel sudah berisi data:

1. Export CSV/JSON: users (tanpa password hash jika re-invite), products, orders, order_items
2. Re-create users via Auth Admin API (kirim invite / set password sementara)
3. Map old bigint ids → new UUIDs (tabel mapping sementara)
4. Upload images `storage/app/public/products/*` ke bucket
5. Insert orders dengan `order_code` asli (preserve), disable trigger stock saat import completed historical **atau** set `stock_decremented=true` tanpa mengubah stock lagi

⚠️ Import historical completed orders tanpa flag idempotency bisa memangkas stok dua kali.

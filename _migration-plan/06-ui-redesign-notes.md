# 06 — UI Redesign Notes

Sumber: Filament admin + Blade customer + `DESIGN.md` / `Skills.md` / `app.css`.

---

## Current UI pain points

### Customer (Blade)
| Pain | Detail |
|------|--------|
| Katalog tanpa search | Harus scroll pagination 12/item |
| Out-of-stock masih di list | CTA order baru gagal / tidak muncul di create dropdown |
| Order = 1 produk | Tidak ada cart; UX "pesan lagi" berulang |
| Status tanpa timeline visual kuat | Detail order informatif tapi belum progressive steps |
| Landing welcome generik | Belum brand-hero sekuat yang dimungkinkan design system |

### Admin (Filament 4)
| Pain | Detail |
|------|--------|
| Default Filament chrome | Font Inter di panel vs Instrument Sans di storefront — inkonsisten |
| Fake charts | `OrdersOverview` chart `[7,2,10,...]` menyesatkan |
| Status filter widget → URL list tanpa query status | `OrderOperationsWidget` link ke index tanpa `?status=` |
| Dense tables OK, mobile Filament terbatas | Admin operations di phone kurang nyaman |
| Orphan create pages | Dead code membingungkan maintainer |
| Role editable di customer form | Risiko UX/security |
| Tidak ada empty-state ilustrasi custom | Hanya copy Filament default (sudah cukup jelas) |

### Cross-app
- Dua "bahasa visual": Filament Teal/Slate vs Blade `hc-*` — mirip tapi tidak satu sistem komponen.
- Tidak ada dark mode requirement (bagus — jangan dipaksa).

---

## Design system recommendations

Pertahankan arah **calm healthcare** dari `DESIGN.md`:

| Token | Hex | Pakai untuk |
|-------|-----|-------------|
| Primary | `#0d9488` | CTA, harga, active nav |
| Sidebar | `#0f172a` | Admin shell |
| BG | `#f8fafc` | Page |
| Card | `#ffffff` | Surfaces |
| Border | `#e2e8f0` | Dividers |
| Text | `#0f172a` | Body |
| Muted | `#475569` / `#64748b` | Secondary |

**Typography**
- Display/headings: **Instrument Sans**
- Body/UI: **DM Sans** atau **Source Sans 3** (hindari Inter sebagai default Filament)
- Prices: bold teal

**Spacing**
- 8pt grid; page `max-w-6xl`; card `p-5/p-6`; section gaps `6–8`

**Motion (2–3 intentional)**
1. Product card image subtle scale on hover
2. Status badge fade/slide saat update
3. Dashboard KPI count-up singkat (opsional, respect `prefers-reduced-motion`)

**Hindari** (sesuai user frontend rules + DESIGN.md):
- Purple gradient AI-default
- Warm cream + terracotta broadsheet
- Glow berlebih, pill cluster stats di hero
- Card di dalam hero marketing yang tidak perlu

---

## Key pages — UX improvements

### 1. Marketing / Home 🔄
- Brand **Hearing Care** sebagai hero-level signal
- Satu headline + satu supporting sentence + CTA Login/Register + full-bleed calm medical imagery
- Jangan taruh stats/order list di first viewport

### 2. Product catalog 💡
- Search + filter: In Stock / All
- Skeleton loading
- Pertahankan `ProductCard` pattern (image, name, stock badge, short desc, IDR, View Detail)

### 3. Product detail ✅→💡
- Sticky CTA "Pesan sekarang" di mobile
- Disable CTA + penjelasan jika stock 0

### 4. Create order 💡
- Ringkasan produk (gambar + harga) di aside (sudah ada di Blade — port)
- Qty stepper (sudah ada) + live total
- Validasi max = stock di client **dan** server RPC
- Success → order detail dengan confetti subtle / toast (jangan berlebihan)

### 5. Order history & detail 💡
- Card list di mobile, table di desktop
- Status stepper: Pending → Processing → Completed
- Cancelled state terpisah (bukan di linear path)

### 6. Admin dashboard 🔄
- Satu composition overview: greeting + 4 KPI real + recent orders + inventory alerts
- Hapus fake sparklines; ganti 7-day real series atau hilangkan chart
- Quick filters status harus deep-link `?status=pending`

### 7. Admin orders 💡
- Inline status change (dropdown) untuk power users + halaman detail untuk konfirmasi completed (karena efek stok)
- Konfirmasi modal khusus saat pilih **Completed** ("Stok akan dikurangi")

### 8. Admin products 💡
- Image upload dengan preview 4:3
- Low-stock highlight di row

---

## Component replacements (Filament → modern)

| Filament | shadcn / custom |
|----------|-----------------|
| StatsOverviewWidget | Card + KPI |
| Data tables | TanStack Table + shadcn Table |
| SelectFilter | Select + URL params |
| FileUpload | Upload dropzone custom |
| Section form | Card + Separator |
| Badge colors | `StatusBadge` |
| Sidebar | Custom admin sidebar slate |
| Notifications | Sonner |

---

## Dashboard redesign concept

```
┌─────────────────────────────────────────────────────────────┐
│ Halo, {name} · {pending} menunggu · {processing} diproses   │
│ [Orders] [Products] [Customers]                             │
├──────────┬──────────┬──────────┬────────────────────────────┤
│ Customers│ Products │ Orders   │ Completed / Revenue        │
├────────────────────────────┬────────────────────────────────┤
│ Recent orders (8 cols)     │ Operations / rates (4 cols)    │
├─────────────────────────────────────────────────────────────┤
│ Inventory: low stock list + latest customers                │
└─────────────────────────────────────────────────────────────┘
```

Gunakan 12-column grid seperti Filament Dashboard saat ini (`lg: 12`, recent 8 + ops 4).

---

## Mobile responsiveness

### Customer (priority tinggi)
- Mobile-first wajib (sudah di Skills.md)
- Nav collapse / bottom-friendly actions
- Qty stepper touch targets ≥ 44px
- Product grid 1 col → 2 → 3

### Admin
- Sidebar off-canvas
- Tables: horizontal scroll **atau** card-row pattern di `<md`
- Dashboard widgets stack 1 column (sudah di Filament `default => 1`)

---

## Accessibility checklist (bawa dari Skills.md)
- WCAG AA contrast
- Focus rings visible (teal)
- Labels eksplisit, error dengan icon + text (bukan warna saja)
- Status badge selalu berteks
- `prefers-reduced-motion`

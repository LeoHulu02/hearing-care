-- Seed produk SAJA.
-- ⚠️ JANGAN jalankan file ini sendiri jika tabel belum ada.
--    Pakai supabase/setup_all.sql (disarankan), ATAU jalankan migrations
--    000 → 001 → 002 → 003 dulu, baru seed ini.
-- Admin/customer auth users dibuat via Dashboard / Auth API,
-- lalu promote admin dengan:
--   update public.profiles set role = 'admin' where email = 'admin@hearingcare.test';

insert into public.products (name, image_path, price, stock, description)
values
  ('HearClear Basic BTE', null, 3500000, 25, 'Behind-the-ear hearing aid for mild hearing loss.'),
  ('HearClear Pro RIC', null, 7200000, 15, 'Receiver-in-canal device with adaptive noise reduction.'),
  ('HearClear Premium ITC', null, 9800000, 10, 'In-the-canal model with premium sound personalization.'),
  ('Audiva Invisible IIC', null, 12500000, 8, 'Ultra-discreet invisible-in-canal hearing aid. Custom molded to fit perfectly inside your ear canal.'),
  ('SonicBoost Recharge BTE', null, 8500000, 20, 'Rechargeable Behind-The-Ear model. Up to 24 hours of battery life on a single charge.'),
  ('Connect Max RIC (Bluetooth)', null, 11000000, 12, 'Receiver-In-Canal with direct Bluetooth connectivity to smartphones and TVs.'),
  ('ClearTone Pediatric BTE', null, 5500000, 5, 'Specially designed Behind-The-Ear hearing aid for children with secure battery doors and robust casing.'),
  ('EcoHear Value CIC', null, 4200000, 30, 'Completely-In-Canal entry-level hearing aid offering great value and decent sound clarity.'),
  ('AquaShield Waterproof BTE', null, 14000000, 7, 'IP68 rated waterproof hearing aid for active lifestyles. Perfect for sports and humid environments.'),
  ('HearSense AI Pro', null, 18500000, 4, 'Alat bantu dengar dengan kecerdasan buatan (AI) yang dapat beradaptasi secara otomatis dengan lingkungan sekitar Anda.'),
  ('ClearVoice Tinnitus Masker', null, 9200000, 11, 'Alat bantu dengar yang dilengkapi fitur khusus untuk meredam dan mengurangi dengingan pada telinga (tinnitus).'),
  ('Zenith Power BTE SP', null, 16000000, 9, 'Super Power BTE untuk gangguan pendengaran sangat berat. Menghasilkan amplifikasi maksimal tanpa distorsi.')
on conflict (name) do update
set
  price = excluded.price,
  stock = excluded.stock,
  description = excluded.description,
  updated_at = now();

-- Storage bucket for product images

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

create policy "products_images_public_read"
on storage.objects for select
using (bucket_id = 'products');

create policy "products_images_admin_insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'products' and public.is_admin());

create policy "products_images_admin_update"
on storage.objects for update to authenticated
using (bucket_id = 'products' and public.is_admin());

create policy "products_images_admin_delete"
on storage.objects for delete to authenticated
using (bucket_id = 'products' and public.is_admin());

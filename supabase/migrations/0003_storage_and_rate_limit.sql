-- 0003_storage_and_rate_limit.sql
-- Bucket de imágenes y función atómica de límite de envíos.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-images',
  'site-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site_images_public_read" on storage.objects;
create policy "site_images_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'site-images');

drop policy if exists "site_images_admin_write" on storage.objects;
create policy "site_images_admin_write"
on storage.objects for insert
to authenticated
with check (bucket_id = 'site-images' and public.is_admin());

drop policy if exists "site_images_admin_update" on storage.objects;
create policy "site_images_admin_update"
on storage.objects for update
to authenticated
using (bucket_id = 'site-images' and public.is_admin())
with check (bucket_id = 'site-images' and public.is_admin());

drop policy if exists "site_images_admin_delete" on storage.objects;
create policy "site_images_admin_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'site-images' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Consumo atómico del límite por IP (hash) y ruta.
-- Solo service_role puede ejecutarla.
-- ---------------------------------------------------------------------------
create or replace function public.consume_rate_limit(
  p_ip_hash text,
  p_route text,
  p_window_start timestamptz,
  p_limit integer
)
returns table (allowed boolean, remaining integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits (ip_hash, route, window_start, hits)
  values (p_ip_hash, p_route, p_window_start, 1)
  on conflict (ip_hash, route, window_start)
  do update set hits = public.rate_limits.hits + 1, updated_at = now()
  returning public.rate_limits.hits into v_hits;

  return query select v_hits <= p_limit, greatest(p_limit - v_hits, 0);
end;
$$;

revoke all on function public.consume_rate_limit(text, text, timestamptz, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, timestamptz, integer) to service_role;

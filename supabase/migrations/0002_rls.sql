-- 0002_rls.sql
-- Funciones de rol y políticas RLS. Toda tabla nueva debe llevar RLS.

-- ---------------------------------------------------------------------------
-- Helpers de autorización (security definer para evitar recursión en RLS)
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.active = true
      and p.role in ('admin', 'superadmin')
  );
$$;

create or replace function public.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.active = true
      and p.role = 'superadmin'
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_superadmin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_superadmin() to authenticated, service_role;

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.news enable row level security;
alter table public.workshops enable row level security;
alter table public.team_members enable row level security;
alter table public.levels enable row level security;
alter table public.faq enable row level security;
alter table public.admission_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.rate_limits enable row level security;
alter table public.audit_log enable row level security;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "profiles_superadmin_all" on public.profiles;
create policy "profiles_superadmin_all"
on public.profiles for all
to authenticated
using (public.is_superadmin())
with check (public.is_superadmin());

-- ---------------------------------------------------------------------------
-- site_settings: lectura pública, escritura de administradores
-- ---------------------------------------------------------------------------
drop policy if exists "settings_public_read" on public.site_settings;
create policy "settings_public_read"
on public.site_settings for select
to anon, authenticated
using (true);

drop policy if exists "settings_admin_write" on public.site_settings;
create policy "settings_admin_write"
on public.site_settings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Contenido público: lectura de filas publicadas; escritura solo admin
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['news', 'workshops', 'team_members', 'levels', 'faq']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_public_read', t);
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (published = true)',
      t || '_public_read', t
    );

    execute format('drop policy if exists %I on public.%I', t || '_admin_read', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (public.is_admin())',
      t || '_admin_read', t
    );

    execute format('drop policy if exists %I on public.%I', t || '_admin_write', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t || '_admin_write', t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- admission_requests: sin lectura pública, sin insert público.
-- El servidor inserta con service_role después de validar.
-- ---------------------------------------------------------------------------
drop policy if exists "admissions_admin_read" on public.admission_requests;
create policy "admissions_admin_read"
on public.admission_requests for select
to authenticated
using (public.is_admin());

drop policy if exists "admissions_admin_update" on public.admission_requests;
create policy "admissions_admin_update"
on public.admission_requests for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admissions_superadmin_delete" on public.admission_requests;
create policy "admissions_superadmin_delete"
on public.admission_requests for delete
to authenticated
using (public.is_superadmin());

-- ---------------------------------------------------------------------------
-- contact_messages
-- ---------------------------------------------------------------------------
drop policy if exists "messages_admin_read" on public.contact_messages;
create policy "messages_admin_read"
on public.contact_messages for select
to authenticated
using (public.is_admin());

drop policy if exists "messages_admin_update" on public.contact_messages;
create policy "messages_admin_update"
on public.contact_messages for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "messages_superadmin_delete" on public.contact_messages;
create policy "messages_superadmin_delete"
on public.contact_messages for delete
to authenticated
using (public.is_superadmin());

-- ---------------------------------------------------------------------------
-- audit_log: solo lectura para admins; escritura exclusiva del servidor
-- ---------------------------------------------------------------------------
drop policy if exists "audit_admin_read" on public.audit_log;
create policy "audit_admin_read"
on public.audit_log for select
to authenticated
using (public.is_admin());

-- rate_limits: RLS activa y sin políticas. Solo service_role (bypass RLS) accede.

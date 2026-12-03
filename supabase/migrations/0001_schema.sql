-- 0001_schema.sql
-- Esquema base I.E.P. Ventura. Ejecutar en orden con las demás migraciones.
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Utilidades
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Perfiles (1:1 con auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '',
  email text,
  role text not null default 'demo_parent'
    check (role in ('superadmin', 'admin', 'demo_parent')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Perfil y rol de cada usuario. El rol nunca se cambia desde el cliente.';

-- ---------------------------------------------------------------------------
-- Configuración editable del sitio (clave -> JSON)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key check (char_length(key) between 2 and 80),
  value jsonb not null,
  description text,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Contenido público
-- ---------------------------------------------------------------------------
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 160),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  body_md text not null default '',
  cover_image text,
  category text not null default 'Institucional',
  published boolean not null default false,
  sort_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workshops (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  description text not null default '',
  icon text not null default 'sparkles',
  schedule text,
  image_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 120),
  role_title text not null default '',
  bio text not null default '',
  photo_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.levels (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug in ('inicial', 'primaria')),
  name text not null,
  age_range text not null default '',
  tagline text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  image_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.faq (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(question) between 5 and 200),
  answer_md text not null check (char_length(answer_md) between 5 and 4000),
  category text not null default 'General',
  image_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Solicitudes y mensajes (sin lectura pública)
-- ---------------------------------------------------------------------------
create table if not exists public.admission_requests (
  id uuid primary key default gen_random_uuid(),
  apoderado text not null check (char_length(apoderado) between 3 and 120),
  celular text not null check (celular ~ '^9[0-9]{8}$'),
  correo text check (correo is null or correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  nivel text not null check (nivel in ('Inicial', 'Primaria')),
  grado text not null,
  origen text not null default 'web' check (origen in ('web', 'chatbot')),
  estado text not null default 'nueva' check (estado in ('nueva', 'contactada', 'matriculada')),
  consent boolean not null default false check (consent = true),
  consent_at timestamptz not null default now(),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admission_grade_matches_level check (
    (nivel = 'Inicial' and grado in ('3 Años', '4 Años', '5 Años'))
    or
    (nivel = 'Primaria' and grado in ('1ro Grado', '2do Grado', '3ro Grado', '4to Grado', '5to Grado', '6to Grado'))
  )
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 2 and 120),
  correo text not null check (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  mensaje text not null check (char_length(mensaje) between 5 and 2000),
  estado text not null default 'nuevo' check (estado in ('nuevo', 'leido', 'respondido')),
  consent boolean not null default false check (consent = true),
  consent_at timestamptz not null default now(),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Límite de envíos (la IP se guarda solo como hash)
-- ---------------------------------------------------------------------------
create table if not exists public.rate_limits (
  id bigserial primary key,
  ip_hash text not null,
  route text not null,
  window_start timestamptz not null,
  hits integer not null default 0 check (hits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (ip_hash, route, window_start)
);

-- ---------------------------------------------------------------------------
-- Auditoría de acciones del panel
-- ---------------------------------------------------------------------------
create table if not exists public.audit_log (
  id bigserial primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  actor_email text,
  action text not null check (action in ('create', 'update', 'delete', 'login', 'status_change')),
  table_name text not null,
  row_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Índices
-- ---------------------------------------------------------------------------
create index if not exists news_published_idx on public.news (published, sort_order, published_at desc);
create index if not exists workshops_published_idx on public.workshops (published, sort_order);
create index if not exists team_published_idx on public.team_members (published, sort_order);
create index if not exists levels_published_idx on public.levels (published, sort_order);
create index if not exists faq_published_idx on public.faq (published, sort_order);
create index if not exists admission_status_idx on public.admission_requests (estado, created_at desc);
create index if not exists admission_created_idx on public.admission_requests (created_at desc);
create index if not exists messages_status_idx on public.contact_messages (estado, created_at desc);
create index if not exists audit_created_idx on public.audit_log (created_at desc);
create index if not exists rate_limits_window_idx on public.rate_limits (window_start);

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'site_settings', 'news', 'workshops', 'team_members', 'levels',
    'faq', 'admission_requests', 'contact_messages', 'rate_limits', 'audit_log'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Perfil automático al crear un usuario de Auth
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nombre, email, role, active)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), split_part(coalesce(new.email, 'usuario'), '@', 1)),
    new.email,
    'demo_parent',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Protección de campos de perfil
-- ---------------------------------------------------------------------------
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and not (public.is_superadmin() or auth.role() = 'service_role') then
    raise exception 'Solo un superadmin puede cambiar roles';
  end if;

  if new.active is distinct from old.active
     and not (public.is_superadmin() or auth.role() = 'service_role') then
    raise exception 'Solo un superadmin puede activar o desactivar cuentas';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_fields on public.profiles;
create trigger protect_profile_fields
before update on public.profiles
for each row execute function public.protect_profile_fields();

-- ---------------------------------------------------------------------------
-- Las solicitudes solo cambian de estado desde el panel
-- ---------------------------------------------------------------------------
create or replace function public.protect_admission_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  if new.apoderado is distinct from old.apoderado
     or new.celular is distinct from old.celular
     or new.correo is distinct from old.correo
     or new.nivel is distinct from old.nivel
     or new.grado is distinct from old.grado
     or new.origen is distinct from old.origen
     or new.consent is distinct from old.consent then
    raise exception 'Los datos personales de la solicitud no se pueden editar desde el panel';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_admission_fields on public.admission_requests;
create trigger protect_admission_fields
before update on public.admission_requests
for each row execute function public.protect_admission_fields();

create or replace function public.protect_contact_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  if new.nombre is distinct from old.nombre
     or new.correo is distinct from old.correo
     or new.mensaje is distinct from old.mensaje
     or new.consent is distinct from old.consent then
    raise exception 'Los datos del mensaje no se pueden editar desde el panel';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_contact_fields on public.contact_messages;
create trigger protect_contact_fields
before update on public.contact_messages
for each row execute function public.protect_contact_fields();
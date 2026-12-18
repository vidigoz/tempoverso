-- =====================================================================
-- Burgo de las Crónicas · esquema para Supabase
-- Pégalo en Supabase → SQL Editor → Run.
-- Una sola tabla "docs" guarda todo como colección/documento:
--   taberna/<id>          mensajes del chat
--   votos/<id_usuario>    tu voto del Juicio del Pueblo (uno por persona)
--   live/cadalso          estado del cadalso (solo administradores)
--   data/users/<id>/...   tu personaje (privado)
-- =====================================================================

create table if not exists public.docs (
  path        text primary key,
  coll        text not null,
  id          text not null,
  data        jsonb not null,
  owner       uuid default auth.uid(),
  updated_at  timestamptz not null default now()
);
create index if not exists docs_coll_idx on public.docs (coll);

create table if not exists public.admins (
  user_id uuid primary key
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

alter table public.docs   enable row level security;
alter table public.admins enable row level security;

drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins for select using (true);

-- LEER: todo es público salvo los personajes privados de otras personas
drop policy if exists docs_read on public.docs;
create policy docs_read on public.docs for select using (
  coll not like 'data/users/%'
  or coll = 'data/users/' || auth.uid()::text
);

-- TABERNA: cualquiera con sesión escribe mensajes nuevos; solo admins borran
drop policy if exists taberna_insert on public.docs;
create policy taberna_insert on public.docs for insert with check (
  coll = 'taberna' and auth.uid() is not null and owner = auth.uid()
  and length(data->>'txt') <= 200
);
drop policy if exists taberna_delete on public.docs;
create policy taberna_delete on public.docs for delete using (coll = 'taberna' and public.is_admin());

-- VOTOS: cada quien solo su propio documento
drop policy if exists votos_insert on public.docs;
create policy votos_insert on public.docs for insert with check (coll = 'votos' and id = auth.uid()::text);
drop policy if exists votos_update on public.docs;
create policy votos_update on public.docs for update
  using (coll = 'votos' and id = auth.uid()::text)
  with check (coll = 'votos' and id = auth.uid()::text);

-- CADALSO: solo administradores
drop policy if exists live_insert on public.docs;
create policy live_insert on public.docs for insert with check (coll = 'live' and public.is_admin());
drop policy if exists live_update on public.docs;
create policy live_update on public.docs for update
  using (coll = 'live' and public.is_admin())
  with check (coll = 'live' and public.is_admin());

-- PERSONAJE PRIVADO
drop policy if exists priv_insert on public.docs;
create policy priv_insert on public.docs for insert with check (coll = 'data/users/' || auth.uid()::text);
drop policy if exists priv_update on public.docs;
create policy priv_update on public.docs for update
  using (coll = 'data/users/' || auth.uid()::text)
  with check (coll = 'data/users/' || auth.uid()::text);

-- Tiempo real para la tabla
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- =====================================================================
-- HAZTE ADMINISTRADOR (para ordenar ejecuciones y borrar mensajes):
-- 1) Abre el juego ya conectado a Supabase y mira la consola del
--    navegador (F12): "Tu id de usuario es: xxxxxxxx-...."
-- 2) Corre aquí:  insert into public.admins (user_id) values ('PEGA-TU-ID');
-- =====================================================================

-- ============================================================
--  Iglesia Cristiana Pentecostal de la Restauración
--  Esquema del contador de recaudación.
--
--  Cómo usarlo:
--    Supabase → tu proyecto → SQL Editor → New query
--    Pega TODO este archivo y presiona "Run".
-- ============================================================

-- ---------- 1. Movimientos (cada aporte o ajuste) ----------
create table if not exists public.movimientos (
  id         bigint generated always as identity primary key,
  personas   integer     not null default 1,
  monto      bigint      not null default 0,
  detalle    text,
  fecha      date        not null default current_date,
  creado_en  timestamptz not null default now(),
  creado_por uuid        default auth.uid() references auth.users (id) on delete set null
);

-- Si la tabla ya existía de una versión anterior, agrega la columna:
alter table public.movimientos add column if not exists personas integer not null default 1;
alter table public.movimientos alter column monto set default 0;

comment on table public.movimientos is 'Aportes registrados. "personas" es lo que se muestra en la portada; "monto" queda solo para el control interno del panel.';
comment on column public.movimientos.personas is 'Cuántas personas aportaron en este registro. Es el número público.';
comment on column public.movimientos.monto is 'Monto en pesos. NUNCA se publica en la portada.';

create index if not exists movimientos_fecha_idx on public.movimientos (fecha desc, id desc);

-- ---------- 2. Ajustes (meta de la campaña, etc.) ----------
create table if not exists public.ajustes (
  clave          text primary key,
  valor          jsonb       not null,
  actualizado_en timestamptz not null default now()
);

insert into public.ajustes (clave, valor)
values ('meta', '0'::jsonb),
       ('nota', '"Se actualiza todos los días a las 9 de la mañana."'::jsonb)
on conflict (clave) do nothing;

-- ---------- 3. Seguridad a nivel de fila ----------
alter table public.movimientos enable row level security;
alter table public.ajustes     enable row level security;

-- Cualquier visitante puede LEER (el contador es público).
drop policy if exists "lectura publica de movimientos" on public.movimientos;
create policy "lectura publica de movimientos"
  on public.movimientos for select
  to anon, authenticated
  using (true);

drop policy if exists "lectura publica de ajustes" on public.ajustes;
create policy "lectura publica de ajustes"
  on public.ajustes for select
  to anon, authenticated
  using (true);

-- Sólo una sesión iniciada (el administrador) puede ESCRIBIR.
drop policy if exists "escritura solo administradores" on public.movimientos;
create policy "escritura solo administradores"
  on public.movimientos for insert
  to authenticated
  with check (true);

drop policy if exists "edicion solo administradores" on public.movimientos;
create policy "edicion solo administradores"
  on public.movimientos for update
  to authenticated
  using (true) with check (true);

drop policy if exists "borrado solo administradores" on public.movimientos;
create policy "borrado solo administradores"
  on public.movimientos for delete
  to authenticated
  using (true);

drop policy if exists "ajustes solo administradores" on public.ajustes;
create policy "ajustes solo administradores"
  on public.ajustes for all
  to authenticated
  using (true) with check (true);

-- ---------- 4. Resumen público (opcional, para reportes) ----------
create or replace view public.resumen
with (security_invoker = on) as
  select
    coalesce(sum(personas), 0)::int as personas,
    coalesce(sum(monto), 0)::bigint as total,
    count(*)::int                   as cantidad,
    max(creado_en)                  as actualizado
  from public.movimientos;

grant select on public.resumen to anon, authenticated;

-- ---------- 5. Tiempo real ----------
-- Permite que la portada se actualice sola al registrar un aporte.
do $$
begin
  begin
    alter publication supabase_realtime add table public.movimientos;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.ajustes;
  exception when duplicate_object then null;
  end;
end $$;

-- ============================================================
--  Después de ejecutar esto:
--  1. Authentication → Users → "Add user" → crea el correo y la
--     contraseña del administrador (marca "Auto Confirm User").
--  2. Authentication → Sign In / Providers → desactiva
--     "Allow new users to sign up" para que nadie más se registre.
--  3. Copia Project URL y anon key (Settings → API) en
--     assets/js/config.js
-- ============================================================

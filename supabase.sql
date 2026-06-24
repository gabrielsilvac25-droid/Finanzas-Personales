-- ============================================================
--  Finanzas — esquema para Supabase (pegar en el SQL Editor)
-- ============================================================

-- Tabla de transacciones
create table if not exists public.transacciones (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fecha         date not null default current_date,
  concepto      text,
  tipo          text not null,           -- 'Ingreso' | 'Gasto'
  categoria     text not null,
  fijo_variable text,                    -- 'Fijo' | 'Variable' (null en ingresos)
  clasificacion text,                    -- ingresos: 'Regular'|'Irregular'|'Extraordinario'
                                          -- gastos:   'Necesario'|'Innecesario'|'Por revisar'
  importancia   int,                     -- 1|2|3 solo si es Innecesario; si no, null
  metodo        text,                    -- 'Nu'|'BBVA débito'|'BBVA crédito'|'Efectivo'
  monto         numeric not null,
  created_at    timestamptz not null default now()
);

-- Índice para consultas por usuario y fecha (resumen por mes)
create index if not exists transacciones_user_fecha_idx
  on public.transacciones (user_id, fecha);

-- ------------------------------------------------------------
--  Row Level Security: cada usuario solo ve/edita sus filas
-- ------------------------------------------------------------
alter table public.transacciones enable row level security;

-- SELECT
create policy "ver propias" on public.transacciones
  for select using (user_id = auth.uid());

-- INSERT
create policy "insertar propias" on public.transacciones
  for insert with check (user_id = auth.uid());

-- UPDATE
create policy "actualizar propias" on public.transacciones
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- DELETE
create policy "borrar propias" on public.transacciones
  for delete using (user_id = auth.uid());

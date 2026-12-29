-- Panel de control DAM. Pegar completo en Supabase > SQL Editor > Run.
-- Se puede correr más de una vez. Requiere haber corrido antes supabase/cotizaciones.sql.

-- 1. Tablas --------------------------------------------------------------
create table if not exists public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '' check (char_length(nombre) <= 120),
  rol text not null default 'lectura' check (rol in ('admin', 'cajero', 'lectura', 'cliente')),
  usuario text unique check (usuario ~ '^[a-z0-9._]{3,30}$'),
  creado timestamptz not null default now()
);

-- Para bases que ya corrieron una versión anterior de este archivo:
alter table public.perfiles add column if not exists usuario text unique check (usuario ~ '^[a-z0-9._]{3,30}$');
alter table public.perfiles drop constraint if exists perfiles_rol_check;
alter table public.perfiles add constraint perfiles_rol_check check (rol in ('admin', 'cajero', 'lectura', 'cliente'));

create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique check (char_length(sku) between 1 and 40),
  nombre text not null check (char_length(nombre) between 2 and 160),
  marca text not null default '' check (char_length(marca) <= 60),
  precio numeric(12,2) not null check (precio >= 0),
  stock integer not null default 0 check (stock >= 0),
  minimo integer not null default 0 check (minimo >= 0),
  activo boolean not null default true,
  actualizado timestamptz not null default now()
);

create table if not exists public.ventas (
  id uuid primary key default gen_random_uuid(),
  creada timestamptz not null default now(),
  total numeric(12,2) not null check (total >= 0),
  metodo text not null check (metodo in ('efectivo', 'tarjeta', 'transferencia', 'tarjeta en línea')),
  lineas jsonb not null,
  stripe_session text unique
);

create table if not exists public.contenido (
  clave text primary key check (char_length(clave) <= 80),
  valor text not null default '' check (char_length(valor) <= 4000),
  actualizado timestamptz not null default now()
);

alter table public.perfiles enable row level security;
alter table public.productos enable row level security;
alter table public.ventas enable row level security;
alter table public.contenido enable row level security;

-- 2. Rol del usuario que entra (función segura, evita recursión en RLS) --
create or replace function public.rol_actual()
returns text language sql stable security definer set search_path = public as $$
  select rol from public.perfiles where id = auth.uid()
$$;
revoke all on function public.rol_actual() from public;
grant execute on function public.rol_actual() to authenticated;

-- 3. Permisos y políticas ------------------------------------------------
-- perfiles: cada quien ve su propio perfil; el admin administra todos.
revoke all on public.perfiles from anon;
grant select on public.perfiles to authenticated;
grant insert, update, delete on public.perfiles to authenticated;
drop policy if exists "ver mi perfil" on public.perfiles;
create policy "ver mi perfil" on public.perfiles for select to authenticated
  using (id = auth.uid() or public.rol_actual() = 'admin');
drop policy if exists "admin administra perfiles" on public.perfiles;
create policy "admin administra perfiles" on public.perfiles for all to authenticated
  using (public.rol_actual() = 'admin') with check (public.rol_actual() = 'admin');

-- productos: el público ve solo los activos (catálogo); el personal ve todos.
revoke all on public.productos from anon, authenticated;
grant select on public.productos to anon;
grant select, insert, update on public.productos to authenticated;
drop policy if exists "catalogo publico" on public.productos;
create policy "catalogo publico" on public.productos for select to anon using (activo);
drop policy if exists "personal ve productos" on public.productos;
create policy "personal ve productos" on public.productos for select to authenticated
  using (public.rol_actual() in ('admin', 'cajero', 'lectura'));
drop policy if exists "admin escribe productos" on public.productos;
create policy "admin escribe productos" on public.productos for all to authenticated
  using (public.rol_actual() = 'admin') with check (public.rol_actual() = 'admin');

-- ventas: solo se crean con la función registrar_venta; el personal las lee.
revoke all on public.ventas from anon, authenticated;
grant select on public.ventas to authenticated;
drop policy if exists "personal lee ventas" on public.ventas;
create policy "personal lee ventas" on public.ventas for select to authenticated
  using (public.rol_actual() in ('admin', 'cajero'));

-- contenido: el sitio público lee; solo el admin escribe.
revoke all on public.contenido from anon, authenticated;
grant select on public.contenido to anon, authenticated;
grant insert, update on public.contenido to authenticated;
drop policy if exists "contenido publico" on public.contenido;
create policy "contenido publico" on public.contenido for select to anon, authenticated using (true);
drop policy if exists "admin escribe contenido" on public.contenido;
create policy "admin escribe contenido" on public.contenido for all to authenticated
  using (public.rol_actual() = 'admin') with check (public.rol_actual() = 'admin');

-- cotizaciones (CRM): el personal las lee y puede marcarlas como atendidas.
grant select, update (atendida) on public.cotizaciones to authenticated;
drop policy if exists "personal lee cotizaciones" on public.cotizaciones;
create policy "personal lee cotizaciones" on public.cotizaciones for select to authenticated
  using (public.rol_actual() in ('admin', 'cajero', 'lectura'));
drop policy if exists "atender cotizaciones" on public.cotizaciones;
create policy "atender cotizaciones" on public.cotizaciones for update to authenticated
  using (public.rol_actual() in ('admin', 'cajero'))
  with check (public.rol_actual() in ('admin', 'cajero'));

-- 4. Cobro en caja: valida, toma precios de la base, descuenta y registra --
create or replace function public.registrar_venta(p_lineas jsonb, p_metodo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_rol text := public.rol_actual();
  v_linea jsonb;
  v_prod public.productos%rowtype;
  v_qty integer;
  v_total numeric(12,2) := 0;
  v_lineas jsonb := '[]'::jsonb;
  v_id uuid;
begin
  if v_rol not in ('admin', 'cajero') then
    raise exception 'Sin permiso para cobrar';
  end if;
  if p_metodo not in ('efectivo', 'tarjeta', 'transferencia') then
    raise exception 'Forma de pago no válida';
  end if;
  if jsonb_typeof(p_lineas) <> 'array' or jsonb_array_length(p_lineas) = 0 then
    raise exception 'La venta está vacía';
  end if;

  for v_linea in select * from jsonb_array_elements(p_lineas) loop
    v_qty := (v_linea->>'cantidad')::integer;
    if v_qty is null or v_qty < 1 then
      raise exception 'Cantidad no válida';
    end if;
    select * into v_prod from public.productos where id = (v_linea->>'producto_id')::uuid for update;
    if not found or not v_prod.activo then
      raise exception 'Producto no disponible';
    end if;
    if v_prod.stock < v_qty then
      raise exception 'Sin existencias de %', v_prod.nombre;
    end if;
    update public.productos set stock = stock - v_qty, actualizado = now() where id = v_prod.id;
    v_total := v_total + v_prod.precio * v_qty;
    v_lineas := v_lineas || jsonb_build_object(
      'producto_id', v_prod.id, 'nombre', v_prod.nombre, 'cantidad', v_qty, 'precio', v_prod.precio);
  end loop;

  insert into public.ventas (total, metodo, lineas)
  values (v_total, p_metodo, v_lineas)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.registrar_venta(jsonb, text) from public, anon;
grant execute on function public.registrar_venta(jsonb, text) to authenticated;

-- 6. Cuentas de clientes y acceso con usuario --------------------------
-- Cada cuenta nueva (correo o Google) crea su perfil como cliente automáticamente.
create or replace function public.nuevo_usuario()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles (id, nombre, rol, usuario)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', new.raw_user_meta_data->>'full_name', ''),
    'cliente',
    nullif(lower(new.raw_user_meta_data->>'usuario'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users
  for each row execute function public.nuevo_usuario();

-- Convierte un usuario en correo para iniciar sesión. Acepta solo usuarios existentes.
-- Nota: con esto, cualquiera puede averiguar el correo de un usuario conocido.
create or replace function public.correo_para_usuario(p_usuario text)
returns text language sql stable security definer set search_path = public, auth as $$
  select u.email::text from public.perfiles p join auth.users u on u.id = p.id
  where p.usuario = lower(p_usuario)
$$;
grant execute on function public.correo_para_usuario(text) to anon, authenticated;

-- 5. Primer administrador ------------------------------------------------
-- Después de crear tu usuario en Authentication > Users, ejecuta esto con TU correo:
--   insert into public.perfiles (id, nombre, rol)
--   select id, 'Nicolás Gontaro', 'admin' from auth.users where email = 'TU_CORREO@dominio.com'
--   on conflict (id) do update set rol = 'admin';

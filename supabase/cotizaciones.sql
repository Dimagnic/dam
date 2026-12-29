-- Pegar completo en Supabase > SQL Editor > Run. Se puede correr más de una vez.
create table if not exists public.cotizaciones (
  id uuid primary key default gen_random_uuid(),
  creada timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 2 and 120),
  empresa text check (char_length(empresa) <= 160),
  telefono text not null check (telefono ~ '^[0-9]{10}$'),
  correo text not null check (char_length(correo) <= 200 and correo like '%_@_%._%'),
  estado text not null check (char_length(estado) <= 60),
  producto text check (char_length(producto) <= 120),
  detalle text check (char_length(detalle) <= 3000),
  archivo text check (char_length(archivo) <= 80),
  archivo_nombre text check (char_length(archivo_nombre) <= 200),
  atendida boolean not null default false
);

-- El público solo puede enviar; nadie puede leer desde la página.
alter table public.cotizaciones enable row level security;
revoke all on public.cotizaciones from anon, authenticated;
grant insert (nombre, empresa, telefono, correo, estado, producto, detalle, archivo, archivo_nombre)
  on public.cotizaciones to anon;

drop policy if exists "enviar cotizacion" on public.cotizaciones;
create policy "enviar cotizacion" on public.cotizaciones
  for insert to anon with check (true);

-- Planos y listas: carpeta privada, máximo 20 MB por archivo.
insert into storage.buckets (id, name, public, file_size_limit)
values ('planos', 'planos', false, 20971520)
on conflict (id) do update set public = false, file_size_limit = 20971520;

drop policy if exists "subir planos" on storage.objects;
create policy "subir planos" on storage.objects
  for insert to anon with check (
    bucket_id = 'planos'
    and lower(storage.extension(name)) in
      ('pdf','jpg','jpeg','png','webp','xlsx','xls','csv','docx','doc','dwg','zip')
  );

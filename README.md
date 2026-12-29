# DAM Acabados Modernos: página de inicio

React + Vite + TypeScript, Framer Motion, Supabase y Vercel.

## Verla en tu PC (PowerShell)

Requiere Node 20.19 o más nuevo.

```powershell
cd "$HOME\Documents\Mis Proyectos\dam-web"
npm install
npm run dev
```

Abre http://localhost:5173. La primera vez descarga las imágenes de d-a-m.mx a `public/img`.

## Subirla a GitHub y Vercel

```powershell
git init -b main
git add -A
git commit -m "Página de inicio DAM"
gh repo create dam-web --private --source . --push
vercel --prod
```

## Guardar las cotizaciones en Supabase

Sin este paso el formulario abre WhatsApp con los datos ya escritos.

1. En Supabase > SQL Editor pega `supabase/cotizaciones.sql` y presiona Run.
2. Crea `.env.local` con tu URL y tu clave **anon** (nunca la service_role):

```powershell
@"
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU-CLAVE-ANON
"@ | Set-Content .env.local -Encoding ascii
```

3. Agrega las mismas dos variables en Vercel > Settings > Environment Variables y publica de nuevo.

Las solicitudes se ven en Table Editor > `cotizaciones`; los planos, en Storage > `planos`.
No se manda aviso por correo: hay que revisar la tabla o agregar uno (por ejemplo, con Resend).

## Antes de publicarla en d-a-m.mx

- Tener la autorización de DAM para usar su logo, textos y fotos.
- Cambiar `VITE_ROBOTS` a `index, follow` en `.env`. Hoy está oculta para Google.
- Poner los identificadores de Google en `.env` para que siga la medición actual.
- Agregar el aviso de privacidad: el formulario pide datos personales.
- Agregar protección contra robots si llega spam (hoy solo hay un campo trampa).
- Los enlaces internos apuntan a las páginas actuales de WordPress. Si esta página
  reemplaza el dominio completo, esas páginas deben seguir existiendo.

## Dónde cambiar cada cosa

| Qué | Archivo |
|---|---|
| Textos, enlaces, marcas, sectores, preguntas | `src/datos/sitio.ts` |
| Imágenes | `src/datos/imagenes.json` |
| Colores y tamaños | `src/estilos.css` |
| Segundos por foto en la portada | `DURACION` en `src/secciones/Portada.tsx` |

## Panel de control, tienda y pagos (nueva etapa)

Rutas: `/` sitio, `/tienda` tienda en línea, `/panel` panel de control (Inicio, Caja, Tienda, Clientes, Inventario, Contenido).

### 1. Base de datos (Supabase > SQL Editor)
1. Pega y ejecuta `supabase/cotizaciones.sql` (si no lo hiciste antes).
2. Pega y ejecuta `supabase/panel.sql`.
3. Crea tu usuario en Authentication > Users.
4. Ejecuta el bloque “Primer administrador” al final de `supabase/panel.sql` con tu correo.

### 2. Inicio de sesión con Google
Authentication > Sign In / Providers > Google: activa el proveedor y pega el Client ID y el Client Secret de Google Cloud. En Authentication > URL Configuration agrega `https://TU-DOMINIO/panel` a las Redirect URLs.

### 3. Variables en Vercel (Settings > Environment Variables)
Solo estas, sin prefijo `VITE_` para las secretas:
- `STRIPE_SECRET_KEY` (clave secreta de Stripe; nunca la pegues en el chat)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (solo en Vercel, nunca en el código)
- `SITIO_URL` (por ejemplo `https://d-a-m.mx`)

Y en tu `.env` local, o en Vercel como `VITE_`: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

### 4. Pendiente
- Webhook de Stripe para registrar los pagos en línea y descontar inventario.
- Que el sitio público lea los textos de Contenido (CMS).
- Confirmar las páginas legales (aviso de privacidad, términos y garantías) en d-a-m.mx.

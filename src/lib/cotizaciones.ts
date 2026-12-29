import { registrarSolicitud } from './medicion'

const URL_SB = import.meta.env.VITE_SUPABASE_URL as string | undefined
const CLAVE = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const hayServidor = Boolean(URL_SB && CLAVE)

export type Solicitud = {
  nombre: string; empresa: string; telefono: string; correo: string
  estado: string; producto: string; detalle: string
}
export type Errores = Partial<Record<keyof Solicitud | 'archivo', string>>

export const EXTENSIONES = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'xlsx', 'xls', 'csv', 'docx', 'doc', 'dwg', 'zip']
export const MAX_MB = 20

export function revisarArchivo(f: File): string | undefined {
  const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
  if (!EXTENSIONES.includes(ext)) return 'Ese formato no se acepta. Usa PDF, Excel, Word, imagen, DWG o ZIP.'
  if (f.size > MAX_MB * 1024 * 1024) return `El archivo pesa más de ${MAX_MB} MB. Comprímelo o envíalo por correo.`
}

export const soloDigitos = (t: string) => {
  const d = t.replace(/\D/g, '')
  return d.length === 12 && d.startsWith('52') ? d.slice(2) : d
}

export function validar(s: Solicitud): Errores {
  const e: Errores = {}
  if (s.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre.'
  if (soloDigitos(s.telefono).length !== 10) e.telefono = 'Escribe un teléfono de 10 dígitos.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.correo.trim())) e.correo = 'Escribe un correo como nombre@empresa.com.'
  if (!s.estado) e.estado = 'Elige el estado donde está el proyecto.'
  return e
}

export function mensajeWhatsApp(s: Solicitud, archivo?: File | null) {
  return [
    'Hola, quiero cotizar un proyecto.',
    `Nombre: ${s.nombre}`,
    s.empresa && `Empresa: ${s.empresa}`,
    `Teléfono: ${s.telefono}`,
    `Correo: ${s.correo}`,
    `Estado: ${s.estado}`,
    s.producto && `Producto: ${s.producto}`,
    s.detalle && `Detalle: ${s.detalle}`,
    archivo && `Adjunto en este chat: ${archivo.name}`,
  ].filter(Boolean).join('\n')
}

/** Guarda la solicitud y su archivo en Supabase. */
export async function guardar(s: Solicitud, archivo: File | null) {
  const { createClient } = await import('@supabase/supabase-js')
  const sb = createClient(URL_SB!, CLAVE!, { auth: { persistSession: false } })
  let ruta: string | null = null
  if (archivo) {
    const ext = archivo.name.split('.').pop()!.toLowerCase()
    ruta = `${crypto.randomUUID()}.${ext}`
    const { error } = await sb.storage.from('planos').upload(ruta, archivo, {
      contentType: archivo.type || 'application/octet-stream',
    })
    if (error) throw error
  }
  const { error } = await sb.from('cotizaciones').insert({
    nombre: s.nombre.trim(), empresa: s.empresa.trim() || null, telefono: soloDigitos(s.telefono),
    correo: s.correo.trim(), estado: s.estado, producto: s.producto || null,
    detalle: s.detalle.trim() || null, archivo: ruta, archivo_nombre: archivo?.name.slice(0, 200) ?? null,
  })
  if (error) throw error
  registrarSolicitud()
}

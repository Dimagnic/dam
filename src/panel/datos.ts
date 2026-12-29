import { hayServidor, supa } from '../lib/supa'

export type Producto = { id: string; sku: string; nombre: string; marca: string; precio: number; stock: number; minimo: number; activo: boolean }
export type LineaVenta = { producto_id: string; nombre: string; cantidad: number; precio: number }
export type Venta = { id: string; creada: string; total: number; metodo: string; lineas: LineaVenta[] }
export type Cotizacion = {
  id: string; creada: string; nombre: string; empresa: string | null; telefono: string; correo: string
  estado: string; producto: string | null; detalle: string | null; archivo_nombre: string | null; atendida: boolean
}
export type Contenido = { clave: string; valor: string }
export type Metodo = 'efectivo' | 'tarjeta' | 'transferencia'

export const pesos = (n: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n)

// Sin Supabase conectado la interfaz funciona con datos de ejemplo en memoria.
// Así se puede revisar el diseño antes de crear la base. Los datos no se guardan.
let demoProductos: Producto[] = [
  { id: 'd1', sku: 'EJ-BAR-01', nombre: 'Barra de seguridad de acero (ejemplo)', marca: 'Bradley', precio: 1450, stock: 12, minimo: 4, activo: true },
  { id: 'd2', sku: 'EJ-MAM-01', nombre: 'Mampara sanitaria (ejemplo)', marca: 'Modumex', precio: 8900, stock: 3, minimo: 2, activo: true },
  { id: 'd3', sku: 'EJ-GRI-01', nombre: 'Grifería para cocina industrial (ejemplo)', marca: 'T&S Brass', precio: 6200, stock: 0, minimo: 2, activo: true },
  { id: 'd4', sku: 'EJ-VAL-01', nombre: 'Válvula reductora de presión (ejemplo)', marca: 'Watts', precio: 3750, stock: 7, minimo: 3, activo: false },
]
let demoVentas: Venta[] = []
let demoCotizaciones: Cotizacion[] = [
  { id: 'c1', creada: new Date().toISOString(), nombre: 'Cliente de ejemplo', empresa: 'Constructora ejemplo', telefono: '5512345678', correo: 'ejemplo@empresa.mx', estado: 'Ciudad de México', producto: 'Mamparas sanitarias', detalle: 'Ejemplo de solicitud', archivo_nombre: null, atendida: false },
]
let demoContenido: Contenido[] = [
  { clave: 'inicio.titulo', valor: 'Acabados modernos para baños, cocinas y redes de agua.' },
  { clave: 'aviso.banner', valor: '' },
]

const ahora = () => new Date().toISOString()

function lanzar(error: { message: string } | null): void {
  if (error) throw new Error(error.message)
}

export async function listarProductos(): Promise<Producto[]> {
  if (!supa) return demoProductos
  const { data, error } = await supa.from('productos').select('*').order('nombre')
  lanzar(error)
  return (data ?? []) as Producto[]
}

export async function guardarProducto(p: Omit<Producto, 'id'> & { id?: string }): Promise<void> {
  if (!supa) {
    if (p.id) demoProductos = demoProductos.map((x) => (x.id === p.id ? { ...x, ...p, id: x.id } as Producto : x))
    else demoProductos = [...demoProductos, { ...p, id: `d${Date.now()}` } as Producto]
    return
  }
  const { error } = await supa.from('productos').upsert({ ...p, actualizado: ahora() })
  lanzar(error)
}

export async function listarVentas(): Promise<Venta[]> {
  if (!supa) return demoVentas
  const { data, error } = await supa.from('ventas').select('*').order('creada', { ascending: false }).limit(500)
  lanzar(error)
  return (data ?? []) as Venta[]
}

// El cobro en caja pasa por una función de la base de datos: valida existencias
// y precios, descuenta inventario y guarda la venta en una sola operación.
export async function registrarVenta(lineas: { producto_id: string; cantidad: number }[], metodo: Metodo): Promise<string> {
  if (!supa) {
    const total = lineas.reduce((s, l) => {
      const p = demoProductos.find((x) => x.id === l.producto_id)!
      p.stock -= l.cantidad
      return s + p.precio * l.cantidad
    }, 0)
    const id = `v${Date.now()}`
    demoVentas = [{ id, creada: ahora(), total, metodo, lineas: lineas.map((l) => {
      const p = demoProductos.find((x) => x.id === l.producto_id)!
      return { producto_id: p.id, nombre: p.nombre, cantidad: l.cantidad, precio: p.precio }
    }) }, ...demoVentas]
    return id
  }
  const { data, error } = await supa.rpc('registrar_venta', { p_lineas: lineas, p_metodo: metodo })
  lanzar(error)
  return String(data)
}

export async function listarCotizaciones(): Promise<Cotizacion[]> {
  if (!supa) return demoCotizaciones
  const { data, error } = await supa.from('cotizaciones').select('*').order('creada', { ascending: false }).limit(500)
  lanzar(error)
  return (data ?? []) as Cotizacion[]
}

export async function marcarAtendida(id: string, atendida: boolean): Promise<void> {
  if (!supa) {
    demoCotizaciones = demoCotizaciones.map((c) => (c.id === id ? { ...c, atendida } : c))
    return
  }
  const { error } = await supa.from('cotizaciones').update({ atendida }).eq('id', id)
  lanzar(error)
}

export async function listarContenido(): Promise<Contenido[]> {
  if (!supa) return demoContenido
  const { data, error } = await supa.from('contenido').select('clave,valor').order('clave')
  lanzar(error)
  return (data ?? []) as Contenido[]
}

export async function guardarContenido(clave: string, valor: string): Promise<void> {
  if (!supa) {
    demoContenido = demoContenido.map((c) => (c.clave === clave ? { ...c, valor } : c))
    return
  }
  const { error } = await supa.from('contenido').upsert({ clave, valor, actualizado: ahora() })
  lanzar(error)
}

// Pide a la función del servidor el enlace de pago de Stripe Checkout.
// El servidor vuelve a calcular precios y existencias; el navegador no decide el monto.
export async function iniciarPago(items: { producto_id: string; cantidad: number }[]): Promise<string> {
  const respuesta = await fetch('/api/crear-pago', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  })
  const datos = (await respuesta.json().catch(() => ({}))) as { url?: string; error?: string }
  if (!respuesta.ok || !datos.url) throw new Error(datos.error ?? 'No se pudo iniciar el pago.')
  return datos.url
}

export { hayServidor }

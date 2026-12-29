// Función de Vercel: crea una sesión de Stripe Checkout con precios tomados de la base.
// Variables en Vercel (Settings > Environment Variables). Nunca con prefijo VITE_:
//   STRIPE_SECRET_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITIO_URL
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const MAX_LINEAS = 20

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' })

  const items = req.body?.items
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINEAS) {
    return res.status(400).json({ error: 'El carrito no es válido.' })
  }
  const cantidades = items.map((i) => Math.floor(Number(i.cantidad)))
  if (cantidades.some((c) => !(c >= 1 && c <= 99))) {
    return res.status(400).json({ error: 'Revisa las cantidades del carrito.' })
  }
  const ids = items.map((i) => String(i.producto_id))

  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  })
  const { data: productos, error } = await db
    .from('productos')
    .select('id,nombre,precio,stock,activo')
    .in('id', ids)
  if (error) return res.status(500).json({ error: 'No pudimos consultar el catálogo.' })

  const line_items = []
  for (let i = 0; i < ids.length; i++) {
    const p = productos.find((x) => x.id === ids[i])
    if (!p || !p.activo) return res.status(400).json({ error: 'Un producto ya no está disponible.' })
    if (p.stock < cantidades[i]) return res.status(409).json({ error: `Sin existencias suficientes de ${p.nombre}.` })
    line_items.push({
      quantity: cantidades[i],
      price_data: {
        currency: 'mxn',
        unit_amount: Math.round(Number(p.precio) * 100),
        product_data: { name: p.nombre },
      },
    })
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const sitio = process.env.SITIO_URL
  const sesion = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: 'es',
    line_items,
    success_url: `${sitio}/tienda?pago=ok`,
    cancel_url: `${sitio}/tienda?pago=cancelado`,
    metadata: {
      lineas: JSON.stringify(ids.map((id, i) => ({ producto_id: id, cantidad: cantidades[i] }))).slice(0, 499),
    },
  })

  return res.status(200).json({ url: sesion.url })
}

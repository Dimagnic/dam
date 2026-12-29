import { useEffect, useState } from 'react'
import Foto from '../componentes/Foto'
import { hayServidor } from '../lib/supa'
import { Sesion, useSesion } from '../panel/sesion'
import { Acceso } from '../panel/Acceso'
import { iniciarPago, listarProductos, pesos, type Producto } from '../panel/datos'
import '../panel/panel.css'

type Linea = { producto: Producto; cantidad: number }

// Tienda en línea pública: el cliente arma su pedido y paga con tarjeta en Stripe.
function Pagina() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [carrito, setCarrito] = useState<Linea[]>([])
  const [ocupado, setOcupado] = useState(false)
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)
  const params = new URLSearchParams(window.location.search)

  useEffect(() => {
    listarProductos().then((p) => setProductos(p.filter((x) => x.activo))).catch((e: Error) => setMensaje({ tipo: 'error', texto: e.message }))
    if (params.get('pago') === 'ok') setMensaje({ tipo: 'ok', texto: 'Gracias. Recibimos tu pago y te contactaremos para la entrega.' })
    if (params.get('pago') === 'cancelado') setMensaje({ tipo: 'error', texto: 'El pago se canceló. Tu carrito sigue aquí.' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const total = carrito.reduce((s, l) => s + l.producto.precio * l.cantidad, 0)

  function agregar(p: Producto) {
    setCarrito((c) => {
      const l = c.find((x) => x.producto.id === p.id)
      if (l) return l.cantidad >= p.stock ? c : c.map((x) => (x.producto.id === p.id ? { ...x, cantidad: x.cantidad + 1 } : x))
      return [...c, { producto: p, cantidad: 1 }]
    })
  }

  function cambiar(id: string, delta: number) {
    setCarrito((c) =>
      c.map((l) => (l.producto.id === id ? { ...l, cantidad: Math.min(l.producto.stock, l.cantidad + delta) } : l)).filter((l) => l.cantidad > 0),
    )
  }

  async function pagar() {
    setOcupado(true)
    setMensaje(null)
    try {
      const url = await iniciarPago(carrito.map((l) => ({ producto_id: l.producto.id, cantidad: l.cantidad })))
      window.location.href = url
    } catch (e) {
      setMensaje({ tipo: 'error', texto: (e as Error).message })
      setOcupado(false)
    }
  }

  return (
    <div className="tda">
      <header className="tda__barra">
        <a href="/" aria-label="Volver al sitio"><Foto archivo="logo.png" alt="DAM Acabados Modernos" /></a>
        <h1>Tienda en línea</h1>
        <div className="tda__espacio" />
        <Cuenta />
      </header>

      <main className="tda__cuerpo">
        <section aria-label="Productos">
          {productos.length === 0 && <p className="pz-vacio">Pronto publicaremos nuestros productos.</p>}
          <ul className="pz-productos">
            {productos.map((p) => (
              <li key={p.id}>
                <button type="button" className="pz-producto" disabled={p.stock === 0} onClick={() => agregar(p)}>
                  <small>{p.marca}</small>
                  <strong>{p.nombre}</strong>
                  <span>{pesos(p.precio)}</span>
                  <em className={p.stock === 0 ? 'pz-agotado' : ''}>{p.stock === 0 ? 'Agotado' : 'Agregar al carrito'}</em>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="pz-ticket" aria-label="Carrito">
          <h2>Tu carrito</h2>
          {carrito.length === 0 ? (
            <p className="pz-vacio">Aún no agregas productos.</p>
          ) : (
            <ul className="pz-ticket__lineas">
              {carrito.map((l) => (
                <li key={l.producto.id}>
                  <div><strong>{l.producto.nombre}</strong><span>{pesos(l.producto.precio)} c/u</span></div>
                  <div className="pz-cant">
                    <button type="button" onClick={() => cambiar(l.producto.id, -1)} aria-label={`Quitar uno de ${l.producto.nombre}`}>−</button>
                    <output>{l.cantidad}</output>
                    <button type="button" onClick={() => cambiar(l.producto.id, 1)} aria-label={`Agregar uno de ${l.producto.nombre}`}>+</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="pz-total"><span>Total</span><strong>{pesos(total)}</strong></div>
          <button type="button" className="pz-btn pz-btn--lleno pz-btn--ancho" disabled={carrito.length === 0 || ocupado || !hayServidor} onClick={pagar}>
            {ocupado ? 'Redirigiendo a pago…' : 'Pagar con tarjeta'}
          </button>
          {!hayServidor && <p className="pz-nota">Los pagos se activan al conectar Supabase y Stripe.</p>}
          {mensaje && <p className={mensaje.tipo === 'ok' ? 'pz-ok' : 'pz-error'} role="status">{mensaje.texto}</p>}
        </aside>
      </main>
    </div>
  )
}

// Botón de cuenta: inicio de sesión de clientes en la misma ventana del panel.
function Cuenta() {
  const { estado, perfil, correo, salir } = useSesion()
  const [abierto, setAbierto] = useState(false)
  if (estado === 'listo' && perfil) {
    return (
      <div className="tda__cuenta">
        <span>Hola, {perfil.nombre || correo}</span>
        <button type="button" onClick={() => void salir()}>Salir</button>
      </div>
    )
  }
  return (
    <>
      <button type="button" className="pz-btn pz-btn--linea" onClick={() => setAbierto(true)}>Iniciar sesión</button>
      {abierto && <Acceso modoInicial="cliente" alCerrar={() => setAbierto(false)} />}
    </>
  )
}

export default function Tienda() {
  return (
    <Sesion>
      <Pagina />
    </Sesion>
  )
}

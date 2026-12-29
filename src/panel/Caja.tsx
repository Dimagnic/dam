import { useEffect, useMemo, useState } from 'react'
import { listarProductos, pesos, registrarVenta, type Metodo, type Producto } from './datos'

type Linea = { producto: Producto; cantidad: number }
const METODOS: { id: Metodo; nombre: string }[] = [
  { id: 'efectivo', nombre: 'Efectivo' },
  { id: 'tarjeta', nombre: 'Tarjeta' },
  { id: 'transferencia', nombre: 'Transferencia' },
]

// Caja: se toca un producto para agregarlo, se ajusta la cantidad y se cobra.
export default function Caja() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [carrito, setCarrito] = useState<Linea[]>([])
  const [metodo, setMetodo] = useState<Metodo>('efectivo')
  const [ocupado, setOcupado] = useState(false)
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

  useEffect(() => {
    listarProductos().then((p) => setProductos(p.filter((x) => x.activo))).catch((e: Error) => setMensaje({ tipo: 'error', texto: e.message }))
  }, [])

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return productos.filter((p) => !q || p.nombre.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.marca.toLowerCase().includes(q))
  }, [productos, busqueda])

  const total = carrito.reduce((s, l) => s + l.producto.precio * l.cantidad, 0)

  function agregar(p: Producto) {
    setMensaje(null)
    setCarrito((c) => {
      const existe = c.find((l) => l.producto.id === p.id)
      if (existe) {
        if (existe.cantidad >= p.stock) return c
        return c.map((l) => (l.producto.id === p.id ? { ...l, cantidad: l.cantidad + 1 } : l))
      }
      return p.stock > 0 ? [...c, { producto: p, cantidad: 1 }] : c
    })
  }

  function cambiar(id: string, delta: number) {
    setCarrito((c) =>
      c
        .map((l) => (l.producto.id === id ? { ...l, cantidad: Math.min(l.producto.stock, l.cantidad + delta) } : l))
        .filter((l) => l.cantidad > 0),
    )
  }

  async function cobrar() {
    if (carrito.length === 0) return
    setOcupado(true)
    setMensaje(null)
    try {
      const folio = await registrarVenta(carrito.map((l) => ({ producto_id: l.producto.id, cantidad: l.cantidad })), metodo)
      setMensaje({ tipo: 'ok', texto: `Venta registrada por ${pesos(total)}. Folio ${folio.slice(0, 8).toUpperCase()}.` })
      setCarrito([])
      const actualizados = await listarProductos()
      setProductos(actualizados.filter((x) => x.activo))
    } catch (e) {
      setMensaje({ tipo: 'error', texto: (e as Error).message })
    } finally {
      setOcupado(false)
    }
  }

  return (
    <section className="pz-seccion pz-caja" aria-labelledby="caja-titulo">
      <h1 id="caja-titulo">Caja</h1>

      <div className="pz-caja__rejilla">
        <div>
          <label className="pz-buscar">
            <span className="pz-sr">Buscar producto</span>
            <input type="search" placeholder="Buscar por nombre, marca o SKU" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </label>
          <ul className="pz-productos">
            {filtrados.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => agregar(p)} disabled={p.stock === 0} className="pz-producto">
                  <small>{p.marca} · {p.sku}</small>
                  <strong>{p.nombre}</strong>
                  <span>{pesos(p.precio)}</span>
                  <em className={p.stock === 0 ? 'pz-agotado' : ''}>{p.stock === 0 ? 'Agotado' : `${p.stock} disponibles`}</em>
                </button>
              </li>
            ))}
          </ul>
          {filtrados.length === 0 && <p className="pz-vacio">No hay productos activos con ese criterio.</p>}
        </div>

        <aside className="pz-ticket" aria-label="Venta actual">
          <h2>Venta actual</h2>
          {carrito.length === 0 ? (
            <p className="pz-vacio">Toca un producto para agregarlo.</p>
          ) : (
            <ul className="pz-ticket__lineas">
              {carrito.map((l) => (
                <li key={l.producto.id}>
                  <div>
                    <strong>{l.producto.nombre}</strong>
                    <span>{pesos(l.producto.precio)} c/u</span>
                  </div>
                  <div className="pz-cant">
                    <button type="button" onClick={() => cambiar(l.producto.id, -1)} aria-label={`Quitar uno de ${l.producto.nombre}`}>−</button>
                    <output>{l.cantidad}</output>
                    <button type="button" onClick={() => cambiar(l.producto.id, 1)} aria-label={`Agregar uno de ${l.producto.nombre}`}>+</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <fieldset className="pz-metodos">
            <legend>Forma de pago</legend>
            {METODOS.map((m) => (
              <label key={m.id}>
                <input type="radio" name="metodo" value={m.id} checked={metodo === m.id} onChange={() => setMetodo(m.id)} />
                {m.nombre}
              </label>
            ))}
          </fieldset>

          <div className="pz-total">
            <span>Total</span>
            <strong>{pesos(total)}</strong>
          </div>
          <button type="button" className="pz-btn pz-btn--lleno pz-btn--ancho" onClick={cobrar} disabled={carrito.length === 0 || ocupado}>
            {ocupado ? 'Cobrando…' : 'Cobrar'}
          </button>
          {mensaje && <p className={mensaje.tipo === 'ok' ? 'pz-ok' : 'pz-error'} role="status">{mensaje.texto}</p>}
        </aside>
      </div>
    </section>
  )
}

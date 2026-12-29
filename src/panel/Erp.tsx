import { useEffect, useState, type FormEvent } from 'react'
import { guardarProducto, listarProductos, pesos, type Producto } from './datos'

type Borrador = Omit<Producto, 'id'> & { id?: string }
const VACIO: Borrador = { sku: '', nombre: '', marca: '', precio: 0, stock: 0, minimo: 0, activo: true }

// Inventario y precios: alta de productos, existencias y mínimos.
export default function Erp() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [nuevo, setNuevo] = useState<Borrador>(VACIO)
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

  const recargar = () => listarProductos().then(setProductos).catch((e: Error) => setMensaje({ tipo: 'error', texto: e.message }))
  useEffect(() => {
    void recargar()
  }, [])

  async function guardar(p: Borrador) {
    try {
      await guardarProducto(p)
      setMensaje({ tipo: 'ok', texto: `Guardado: ${p.nombre}.` })
      await recargar()
      return true
    } catch (e) {
      setMensaje({ tipo: 'error', texto: (e as Error).message })
      return false
    }
  }

  async function alta(e: FormEvent) {
    e.preventDefault()
    if (await guardar(nuevo)) setNuevo(VACIO)
  }

  return (
    <section className="pz-seccion" aria-labelledby="erp-titulo">
      <h1 id="erp-titulo">Inventario</h1>
      {mensaje && <p className={mensaje.tipo === 'ok' ? 'pz-ok' : 'pz-error'} role="status">{mensaje.texto}</p>}

      <article className="pz-tarjeta">
        <h2>Agregar producto</h2>
        <form className="pz-form-linea" onSubmit={alta}>
          <label>SKU<input required value={nuevo.sku} onChange={(e) => setNuevo({ ...nuevo, sku: e.target.value })} /></label>
          <label>Nombre<input required value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} /></label>
          <label>Marca<input value={nuevo.marca} onChange={(e) => setNuevo({ ...nuevo, marca: e.target.value })} /></label>
          <label>Precio (MXN)<input type="number" min="0" step="0.01" required value={nuevo.precio} onChange={(e) => setNuevo({ ...nuevo, precio: Number(e.target.value) })} /></label>
          <label>Existencias<input type="number" min="0" required value={nuevo.stock} onChange={(e) => setNuevo({ ...nuevo, stock: Number(e.target.value) })} /></label>
          <label>Mínimo<input type="number" min="0" required value={nuevo.minimo} onChange={(e) => setNuevo({ ...nuevo, minimo: Number(e.target.value) })} /></label>
          <button className="pz-btn pz-btn--lleno" type="submit">Agregar</button>
        </form>
      </article>

      <div className="pz-tabla-caja">
        <table className="pz-tabla">
          <thead>
            <tr>
              <th scope="col">Producto</th>
              <th scope="col">Precio</th>
              <th scope="col">Existencias</th>
              <th scope="col">Mínimo</th>
              <th scope="col">En tienda</th>
              <th scope="col"><span className="pz-sr">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <FilaProducto key={p.id} producto={p} alGuardar={guardar} />
            ))}
          </tbody>
        </table>
      </div>
      {productos.length === 0 && <p className="pz-vacio">Todavía no hay productos. Agrega el primero arriba.</p>}
    </section>
  )
}

function FilaProducto({ producto, alGuardar }: { producto: Producto; alGuardar: (p: Borrador) => Promise<boolean> }) {
  const [valor, setValor] = useState<Producto>(producto)
  const cambiado = JSON.stringify(valor) !== JSON.stringify(producto)
  return (
    <tr>
      <td>
        <strong>{producto.nombre}</strong>
        <small>{producto.marca} · {producto.sku}</small>
      </td>
      <td>
        <input aria-label={`Precio de ${producto.nombre}`} type="number" min="0" step="0.01" value={valor.precio} onChange={(e) => setValor({ ...valor, precio: Number(e.target.value) })} />
        <small>{pesos(valor.precio)}</small>
      </td>
      <td><input aria-label={`Existencias de ${producto.nombre}`} type="number" min="0" value={valor.stock} onChange={(e) => setValor({ ...valor, stock: Number(e.target.value) })} /></td>
      <td><input aria-label={`Mínimo de ${producto.nombre}`} type="number" min="0" value={valor.minimo} onChange={(e) => setValor({ ...valor, minimo: Number(e.target.value) })} /></td>
      <td>
        <label className="pz-switch">
          <input type="checkbox" checked={valor.activo} onChange={(e) => setValor({ ...valor, activo: e.target.checked })} />
          <span>{valor.activo ? 'Sí' : 'No'}</span>
        </label>
      </td>
      <td>
        <button type="button" className="pz-btn pz-btn--linea" disabled={!cambiado} onClick={async () => { await alGuardar(valor) }}>
          Guardar
        </button>
      </td>
    </tr>
  )
}

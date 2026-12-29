import { useEffect, useState } from 'react'
import { listarVentas, pesos, type Venta } from './datos'

// Pedidos de la tienda en línea: ventas cobradas con tarjeta desde el sitio.
export default function Pedidos() {
  const [ventas, setVentas] = useState<Venta[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    listarVentas().then((v) => setVentas(v.filter((x) => x.metodo === 'tarjeta en línea'))).catch((e: Error) => setError(e.message))
  }, [])

  return (
    <section className="pz-seccion" aria-labelledby="pedidos-titulo">
      <h1 id="pedidos-titulo">Tienda en línea</h1>
      <p className="pz-nota">Pedidos pagados desde el sitio. Los productos y precios se editan en Inventario.</p>
      {error && <p className="pz-error" role="alert">{error}</p>}
      {ventas.length === 0 ? (
        <p className="pz-vacio">Aún no hay pedidos en línea.</p>
      ) : (
        <div className="pz-tabla-caja">
          <table className="pz-tabla">
            <thead>
              <tr><th scope="col">Fecha</th><th scope="col">Folio</th><th scope="col">Artículos</th><th scope="col">Total</th></tr>
            </thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.id}>
                  <td>{new Date(v.creada).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td>{v.id.slice(0, 8).toUpperCase()}</td>
                  <td>{v.lineas.map((l) => `${l.cantidad} × ${l.nombre}`).join(', ')}</td>
                  <td>{pesos(v.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

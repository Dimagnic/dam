import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { listarCotizaciones, listarProductos, listarVentas, pesos, type Cotizacion, type Producto, type Venta } from './datos'

const DIA = 24 * 60 * 60 * 1000

// Tablero con cifras del día, ventas de la semana y pendientes de atención.
export default function Inicio() {
  const [ventas, setVentas] = useState<Venta[]>([])
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([listarVentas(), listarCotizaciones(), listarProductos()])
      .then(([v, c, p]) => {
        setVentas(v)
        setCotizaciones(c)
        setProductos(p)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  const cifras = useMemo(() => {
    const inicioHoy = new Date()
    inicioHoy.setHours(0, 0, 0, 0)
    const hoy = ventas.filter((v) => new Date(v.creada) >= inicioHoy)
    const dias = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(inicioHoy.getTime() - (6 - i) * DIA)
      const fin = d.getTime() + DIA
      const total = ventas
        .filter((v) => {
          const t = new Date(v.creada).getTime()
          return t >= d.getTime() && t < fin
        })
        .reduce((s, v) => s + v.total, 0)
      return { etiqueta: d.toLocaleDateString('es-MX', { weekday: 'short' }), total }
    })
    return {
      totalHoy: hoy.reduce((s, v) => s + v.total, 0),
      ventasHoy: hoy.length,
      pendientes: cotizaciones.filter((c) => !c.atendida),
      bajoStock: productos.filter((p) => p.activo && p.stock <= p.minimo),
      dias,
      maximo: Math.max(1, ...dias.map((d) => d.total)),
    }
  }, [ventas, cotizaciones, productos])

  return (
    <section className="pz-seccion" aria-labelledby="inicio-titulo">
      <h1 id="inicio-titulo">Panel</h1>
      {error && <p className="pz-error" role="alert">{error}</p>}

      <div className="pz-cifras">
        <article className="pz-cifra">
          <p>Ventas de hoy</p>
          <strong>{pesos(cifras.totalHoy)}</strong>
          <span>{cifras.ventasHoy} {cifras.ventasHoy === 1 ? 'venta' : 'ventas'}</span>
        </article>
        <article className="pz-cifra">
          <p>Cotizaciones por atender</p>
          <strong>{cifras.pendientes.length}</strong>
          <Link to="/panel/crm">Ir a clientes</Link>
        </article>
        <article className="pz-cifra">
          <p>Productos con stock bajo</p>
          <strong>{cifras.bajoStock.length}</strong>
          <span>Según el mínimo de cada producto</span>
        </article>
        <article className="pz-cifra">
          <p>Productos activos</p>
          <strong>{productos.filter((p) => p.activo).length}</strong>
          <span>De {productos.length} registrados</span>
        </article>
      </div>

      <div className="pz-doble">
        <article className="pz-tarjeta">
          <h2>Ventas de los últimos 7 días</h2>
          <svg className="pz-grafica" viewBox="0 0 420 200" role="img" aria-label="Barras con las ventas de cada día de la semana">
            {cifras.dias.map((d, i) => {
              const alto = (d.total / cifras.maximo) * 150
              const x = 24 + i * 56
              return (
                <g key={i}>
                  <rect x={x} y={170 - alto} width="34" height={Math.max(alto, 2)} rx="6" className="pz-barra-g" />
                  <text x={x + 17} y="192" textAnchor="middle" className="pz-eje">{d.etiqueta}</text>
                  <text x={x + 17} y={160 - alto} textAnchor="middle" className="pz-eje pz-eje--valor">
                    {d.total > 0 ? Math.round(d.total).toLocaleString('es-MX') : ''}
                  </text>
                </g>
              )
            })}
            <line x1="12" y1="170" x2="408" y2="170" className="pz-linea-base" />
          </svg>
          {cifras.dias.every((d) => d.total === 0) && <p className="pz-grafica-nota">Todavía no hay ventas esta semana.</p>}
        </article>

        <article className="pz-tarjeta">
          <h2>Stock bajo</h2>
          {cifras.bajoStock.length === 0 ? (
            <p className="pz-vacio">Todo el inventario está arriba del mínimo.</p>
          ) : (
            <ul className="pz-lista">
              {cifras.bajoStock.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <span>{p.nombre}</span>
                  <b className="pz-tag pz-tag--alerta">{p.stock} en existencia</b>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      <article className="pz-tarjeta">
        <div className="pz-tarjeta__cab">
          <h2>Cotizaciones recientes</h2>
          <Link to="/panel/crm">Ver todas</Link>
        </div>
        {cotizaciones.length === 0 ? (
          <p className="pz-vacio">Aún no llegan solicitudes desde el sitio.</p>
        ) : (
          <ul className="pz-lista">
            {cotizaciones.slice(0, 5).map((c) => (
              <li key={c.id}>
                <span><b>{c.nombre}</b>{c.empresa ? `, ${c.empresa}` : ''} · {c.producto ?? 'Sin producto indicado'}</span>
                <span className={`pz-tag ${c.atendida ? '' : 'pz-tag--pendiente'}`}>{c.atendida ? 'Atendida' : 'Pendiente'}</span>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  )
}

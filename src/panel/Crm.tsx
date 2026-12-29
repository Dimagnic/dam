import { useEffect, useMemo, useState } from 'react'
import { listarCotizaciones, marcarAtendida, type Cotizacion } from './datos'

const digitos = (t: string) => t.replace(/\D/g, '')

// Clientes: solicitudes que llegan desde el formulario del sitio.
export default function Crm() {
  const [lista, setLista] = useState<Cotizacion[]>([])
  const [filtro, setFiltro] = useState<'pendientes' | 'todas'>('pendientes')
  const [error, setError] = useState('')

  useEffect(() => {
    listarCotizaciones().then(setLista).catch((e: Error) => setError(e.message))
  }, [])

  const visibles = useMemo(() => (filtro === 'pendientes' ? lista.filter((c) => !c.atendida) : lista), [lista, filtro])

  async function alternar(c: Cotizacion) {
    try {
      await marcarAtendida(c.id, !c.atendida)
      setLista((l) => l.map((x) => (x.id === c.id ? { ...x, atendida: !c.atendida } : x)))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section className="pz-seccion" aria-labelledby="crm-titulo">
      <div className="pz-cabecera">
        <h1 id="crm-titulo">Clientes</h1>
        <div className="pz-segmentos" role="group" aria-label="Filtrar solicitudes">
          <button type="button" aria-pressed={filtro === 'pendientes'} onClick={() => setFiltro('pendientes')}>Pendientes</button>
          <button type="button" aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>Todas</button>
        </div>
      </div>
      {error && <p className="pz-error" role="alert">{error}</p>}

      {visibles.length === 0 ? (
        <p className="pz-vacio">No hay solicitudes en esta vista.</p>
      ) : (
        <div className="pz-tabla-caja">
          <table className="pz-tabla">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Cliente</th>
                <th scope="col">Producto e interés</th>
                <th scope="col">Contacto</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((c) => (
                <tr key={c.id}>
                  <td>{new Date(c.creada).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}</td>
                  <td>
                    <strong>{c.nombre}</strong>
                    <small>{c.empresa ?? 'Sin empresa'} · {c.estado}</small>
                  </td>
                  <td>
                    {c.producto ?? 'Sin producto'}
                    {c.detalle && <small>{c.detalle}</small>}
                    {c.archivo_nombre && <small>Archivo: {c.archivo_nombre}</small>}
                  </td>
                  <td className="pz-contacto">
                    <a href={`https://wa.me/52${digitos(c.telefono)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                    <a href={`mailto:${c.correo}`}>{c.correo}</a>
                  </td>
                  <td>
                    <button type="button" className={`pz-tag ${c.atendida ? '' : 'pz-tag--pendiente'} pz-tag--boton`} onClick={() => alternar(c)}>
                      {c.atendida ? 'Atendida' : 'Marcar atendida'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

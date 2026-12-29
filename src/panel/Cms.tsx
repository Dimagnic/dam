import { useEffect, useState } from 'react'
import { guardarContenido, listarContenido, type Contenido } from './datos'

const ETIQUETAS: Record<string, { titulo: string; ayuda: string }> = {
  'inicio.titulo': { titulo: 'Título de la portada', ayuda: 'Frase principal de la primera pantalla del sitio.' },
  'aviso.banner': { titulo: 'Aviso superior', ayuda: 'Déjalo vacío si no quieres mostrar aviso. Ej.: envíos a todo México.' },
}

// Contenido editable del sitio público. El sitio leerá estos textos en la siguiente etapa.
export default function Cms() {
  const [items, setItems] = useState<Contenido[]>([])
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

  useEffect(() => {
    listarContenido()
      .then((c) => {
        // Muestra siempre los campos conocidos, aunque la base todavía no tenga su fila.
        const guardados = new Map(c.map((x) => [x.clave, x.valor]))
        const conocidos = Object.keys(ETIQUETAS).map((clave) => ({ clave, valor: guardados.get(clave) ?? '' }))
        const extra = c.filter((x) => !ETIQUETAS[x.clave])
        setItems([...conocidos, ...extra])
      })
      .catch((e: Error) => setMensaje({ tipo: 'error', texto: e.message }))
  }, [])

  async function guardar(c: Contenido) {
    try {
      await guardarContenido(c.clave, c.valor)
      setMensaje({ tipo: 'ok', texto: `Guardado: ${ETIQUETAS[c.clave]?.titulo ?? c.clave}.` })
    } catch (e) {
      setMensaje({ tipo: 'error', texto: (e as Error).message })
    }
  }

  return (
    <section className="pz-seccion" aria-labelledby="cms-titulo">
      <h1 id="cms-titulo">Contenido del sitio</h1>
      <p className="pz-nota">Edita los textos que aparecen en el sitio público.</p>
      {mensaje && <p className={mensaje.tipo === 'ok' ? 'pz-ok' : 'pz-error'} role="status">{mensaje.texto}</p>}

      <div className="pz-cms">
        {items.map((c) => {
          const e = ETIQUETAS[c.clave]
          return (
            <form key={c.clave} className="pz-tarjeta" onSubmit={(ev) => { ev.preventDefault(); void guardar(c) }}>
              <label>
                <strong>{e?.titulo ?? c.clave}</strong>
                <small>{e?.ayuda}</small>
                <textarea rows={3} value={c.valor} onChange={(ev) => setItems((l) => l.map((x) => (x.clave === c.clave ? { ...x, valor: ev.target.value } : x)))} />
              </label>
              <button type="submit" className="pz-btn pz-btn--lleno">Guardar cambios</button>
            </form>
          )
        })}
      </div>
    </section>
  )
}

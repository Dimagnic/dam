import { useState } from 'react'
import Agua from '../componentes/Agua'
import Foto from '../componentes/Foto'
import { LINEAS } from '../datos/sitio'

export default function Lineas({ alCotizar }: { alCotizar: (p: string) => void }) {
  const [activa, setActiva] = useState(0)
  return (
    <section className="lineas" aria-labelledby="t-lineas">
      <div className="ancho titulo">
        <h2 id="t-lineas">Líneas de equipamiento comercial e industrial</h2>
        <p>Todo lo que necesita un sanitario público o un área industrial, en un solo proveedor.</p>
      </div>
      <div className="paneles">
        {LINEAS.map((l, n) => {
          const abierta = n === activa
          return (
            <article key={l.id} className={`panel${abierta ? ' es-abierto' : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setActiva(n)}>
              <div className="panel__foto"><Foto archivo={l.foto} alt="" /></div>
              {l.agua && <Agua activa={abierta} />}
              <h3>
                <button type="button" aria-expanded={abierta} aria-controls={`linea-${l.id}`} onClick={() => setActiva(n)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActiva(n)}>
                  <span>{l.nombre}</span>
                </button>
              </h3>
              <div className="panel__info" id={`linea-${l.id}`} inert={!abierta}>
                <div>
                  <p>{l.texto}</p>
                  <div className="botones">
                    <a className="btn btn--claro" href={l.href}>Ver productos</a>
                    <a className="btn btn--borde" href="#cotizar" onClick={() => alCotizar(l.nombre)}>Cotizar</a>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

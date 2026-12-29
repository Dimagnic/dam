import type { CSSProperties, PointerEvent } from 'react'
import Foto from '../componentes/Foto'
import { ACCESOS, MARCAS } from '../datos/sitio'

/** La foto se abre desde el punto exacto por donde entra el cursor. */
function origen(e: PointerEvent<HTMLAnchorElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
}

export default function Marcas() {
  return (
    <section aria-labelledby="t-marcas" className="marcas">
      <h2 id="t-marcas" className="oculto">Marcas que distribuimos</h2>
      <div className="marcas__fila">
        {MARCAS.map((m) => (
          <a key={m.id} className="marca" href={m.href} style={{ '--c': m.color } as CSSProperties} onPointerEnter={origen} onPointerLeave={origen}>
            <span className="marca__foto"><Foto archivo={m.foto} alt="" /></span>
            <span className="marca__logo"><Foto archivo={m.logo} alt={m.nombre} /></span>
            <span className="marca__texto">{m.texto}</span>
            <span className="marca__ver">Ver productos {m.nombre}</span>
          </a>
        ))}
      </div>
      <nav className="ancho accesos" aria-label="Accesos rápidos">
        {ACCESOS.map((a) => <a key={a.nombre} href={a.href}>{a.nombre}</a>)}
      </nav>
    </section>
  )
}

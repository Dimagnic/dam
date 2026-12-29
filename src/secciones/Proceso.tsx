import { useRef } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import { BASE, PASOS } from '../datos/sitio'

export default function Proceso() {
  const ref = useRef<HTMLOListElement>(null)
  const quieto = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] })
  return (
    <section className="ancho proceso" aria-labelledby="t-proceso">
      <h2 id="t-proceso">Cómo trabajamos</h2>
      <ol ref={ref} className="pasos">
        <motion.span className="pasos__agua" aria-hidden style={{ '--avance': quieto ? 1 : scrollYProgress } as never} />
        {PASOS.map((p, n) => (
          <li key={p.titulo}>
            <span className="pasos__num" aria-hidden>{n + 1}</span>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
      <div className="perfiles">
        <div>
          <h3>Arquitectos y constructoras</h3>
          <p>Fichas técnicas, dibujos y apoyo para especificar el producto correcto desde el proyecto.</p>
          <a className="btn btn--linea" href={`${BASE}/catalogos/`}>Documentación técnica</a>
        </div>
        <div>
          <h3>Compras y mantenimiento</h3>
          <p>Consulta existencias, pide refacciones y repón accesorios de manera rápida.</p>
          <a className="btn btn--linea" href={`${BASE}/stock/`}>Consultar stock</a>
        </div>
      </div>
    </section>
  )
}

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import Foto from '../componentes/Foto'
import { BASE } from '../datos/sitio'

// La foto del proyecto trae tres tomas juntas: cada tira muestra una y se mueve a su ritmo.
const TIRAS = [
  { desde: 0, ancho: 0.296, viaje: 46 },
  { desde: 0.3, ancho: 0.33, viaje: -46 },
  { desde: 0.634, ancho: 0.366, viaje: 70 },
]

function Tira({ t, avance }: { t: (typeof TIRAS)[number]; avance: MotionValue<number> }) {
  const quieto = useReducedMotion()
  const y = useTransform(avance, [0, 1], quieto ? [0, 0] : [t.viaje, -t.viaje])
  return (
    <motion.div className="tira" style={{ y, flexGrow: t.ancho }}>
      <Foto archivo="caso-cooper.jpg" alt="" style={{ width: `${100 / t.ancho}%`, left: `${(-t.desde / t.ancho) * 100}%` }} />
    </motion.div>
  )
}

export default function Caso() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section className="caso" ref={ref} aria-labelledby="t-caso">
      <div className="ancho caso__rejilla">
        <div className="caso__texto">
          <h2 id="t-caso">Planta Cooper Tires</h2>
          <p>Suministro e instalación de accesorios para baño y mamparas sanitarias en la planta. Proyecto industrial de 2021.</p>
          <div className="botones">
            <a className="btn btn--claro" href={`${BASE}/casos-de-exito/planta-cooper-tires/`}>Ver proyecto</a>
            <a className="btn btn--borde" href={`${BASE}/casos-de-exito/`}>Ver todos los proyectos</a>
          </div>
        </div>
        <div className="tiras" role="img" aria-label="Mamparas sanitarias instaladas en la planta Cooper Tires">
          {TIRAS.map((t) => <Tira key={t.desde} t={t} avance={scrollYProgress} />)}
        </div>
      </div>
    </section>
  )
}

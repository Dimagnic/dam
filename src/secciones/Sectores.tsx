import { useState, type CSSProperties } from 'react'
import { motion } from 'framer-motion'
import Foto from '../componentes/Foto'
import Telon from '../componentes/Telon'
import { SECTORES } from '../datos/sitio'

export default function Sectores() {
  const [activo, setActivo] = useState(0)
  const s = SECTORES[activo]
  return (
    <section className="ancho sectores" aria-labelledby="t-sectores">
      <h2 id="t-sectores">Sectores que atendemos</h2>
      <div className="sectores__rejilla">
        <ul>
          {SECTORES.map((x, n) => (
            <motion.li key={x.id} style={{ '--c': x.color } as CSSProperties} className={n === activo ? 'es-activo' : ''} onViewportEnter={() => setActivo(n)} viewport={{ margin: '-48% 0px -48% 0px' }}>
              <a href={x.href} onPointerEnter={(e) => e.pointerType === 'mouse' && setActivo(n)} onFocus={() => setActivo(n)}>
                <span className="sector__foto"><Foto archivo={x.foto} alt="" style={{ objectPosition: x.posicion }} /></span>
                <strong>{x.nombre}</strong>
                <span className="sector__texto">{x.texto}</span>
              </a>
            </motion.li>
          ))}
        </ul>
        <div className="sectores__fija" aria-hidden>
          <Telon clave={s.id}><Foto archivo={s.foto} alt="" className="lento" style={{ objectPosition: s.posicion }} /></Telon>
        </div>
      </div>
    </section>
  )
}

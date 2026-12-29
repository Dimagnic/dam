import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import Foto from '../componentes/Foto'
import Telon from '../componentes/Telon'
import { IconoPausa, IconoSeguir, IconoWhatsApp } from '../componentes/Iconos'
import { CONTACTO, MARCAS, wa } from '../datos/sitio'

const DURACION = 6500
// El contorno del logotipo de DAM: un tubo que rodea la foto y termina en flecha.
const TUBO = 'M583 127 A205 205 0 0 1 415 450 L225 450 A205 205 0 0 1 80 100 L141 39'

export default function Portada() {
  const [i, setI] = useState(0)
  const quieto = useReducedMotion()
  const [pausa, setPausa] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  const aLaVista = useInView(caja, { amount: 0.3 })
  const corre = !pausa && !quieto && aLaVista
  const marca = MARCAS[i]

  // El tubo se llena mientras dura cada foto; al llegar a la flecha, cambia de marca.
  const avance = useMotionValue(0)
  useEffect(() => { if (quieto) avance.set(1) }, [quieto, avance])
  useAnimationFrame((_, dt) => {
    if (!corre || document.hidden) return
    const n = avance.get() + Math.min(dt, 100) / DURACION
    if (n < 1) return avance.set(n)
    avance.set(0)
    setI((x) => (x + 1) % MARCAS.length)
  })
  const elegir = (n: number) => {
    setI(n)
    if (!quieto) avance.set(0)
  }

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const resorte = { stiffness: 90, damping: 18 }
  const x = useSpring(useTransform(mx, (v) => v * -22), resorte)
  const y = useSpring(useTransform(my, (v) => v * -16), resorte)
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (quieto || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <section className="portada">
      <div className="ancho portada__rejilla">
        <div className="portada__texto">
          <h1>Distribuidor de marcas líderes en equipamiento comercial e industrial</h1>
          <p className="portada__sub">Sanitarios públicos, grifería comercial y equipo de seguridad, con suministro e instalación en todo México. Un equipo con más de 15 años en el sector.</p>
          <div className="botones">
            <a className="btn btn--azul" href="#cotizar">Solicitar cotización</a>
            <a className="btn btn--linea" href={wa()} target="_blank" rel="noopener noreferrer"><IconoWhatsApp /> WhatsApp</a>
          </div>
          <p className="nota">Te atiende un asesor. {CONTACTO.horario}.</p>
        </div>

        <div className="lazo" ref={caja} onPointerMove={mover} onPointerLeave={() => { mx.set(0); my.set(0) }}>
          <div className="lazo__marco">
            <div className="lazo__foto">
              <motion.div className="lazo__plano" style={{ x, y }}>
                <Telon clave={marca.id}>
                  <Foto archivo={marca.foto} alt={`Instalación con productos ${marca.nombre}`} className="lento" prioridad />
                </Telon>
              </motion.div>
            </div>
            <svg className="lazo__tubo" viewBox="0 0 640 470" aria-hidden>
              <path d={TUBO} className="tubo tubo--vacio" />
              <motion.path d={TUBO} className="tubo tubo--lleno" style={{ pathLength: avance }} />
              <path d="M110 8h62v62z" className="flecha" />
            </svg>
            <div className="lazo__selector" role="group" aria-label="Elegir marca">
              {MARCAS.map((m, n) => (
                <button key={m.id} type="button" aria-label={m.nombre} aria-pressed={n === i} title={m.nombre} onClick={() => elegir(n)}>
                  <svg viewBox="0 0 62 62" aria-hidden><path d="M0 0h62v62z" fill={m.color} /></svg>
                </button>
              ))}
            </div>
          </div>
          <div className="lazo__pie">
            <div className="lazo__dato">
              <AnimatePresence mode="wait" initial={false}>
                <motion.a key={marca.id} href={marca.href} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.22 }}>
                  <strong>{marca.nombre}</strong>
                  <span>{marca.texto}</span>
                </motion.a>
              </AnimatePresence>
            </div>
            {!quieto && (
              <button type="button" className="redondo" aria-label={pausa ? 'Reanudar las fotos' : 'Pausar las fotos'} onClick={() => setPausa(!pausa)}>
                {pausa ? <IconoSeguir /> : <IconoPausa />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

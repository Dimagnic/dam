import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Agua que cae desde la regadera de emergencia. Solo dibuja mientras está activa y visible. */
export default function Agua({ activa }: { activa: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const quieto = useReducedMotion()

  useEffect(() => {
    const lienzo = ref.current
    const c = lienzo?.getContext('2d')
    if (!lienzo || !c || !activa || quieto) return
    let cuadro = 0
    let visible = true
    let antes = performance.now()
    const escala = Math.min(devicePixelRatio, 2)
    const medir = () => {
      lienzo.width = lienzo.clientWidth * escala
      lienzo.height = lienzo.clientHeight * escala
    }
    medir()
    const tamano = new ResizeObserver(medir)
    tamano.observe(lienzo)
    const vista = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    vista.observe(lienzo)

    const nueva = () => {
      const angulo = (Math.random() - 0.62) * 0.9
      const v = 0.55 + Math.random() * 0.5
      return { x: 0.9 + (Math.random() - 0.5) * 0.05, y: 0.05, vx: angulo * 0.42, vy: v, r: 0.6 + Math.random() * 1.5, a: 0.25 + Math.random() * 0.6 }
    }
    const gotas = Array.from({ length: 170 }, () => {
      const g = nueva()
      const t = Math.random() * 1.2
      return { ...g, x: g.x + g.vx * t, y: g.y + g.vy * t }
    })

    const pintar = (ahora: number) => {
      cuadro = requestAnimationFrame(pintar)
      const dt = Math.min((ahora - antes) / 1000, 0.05)
      antes = ahora
      if (!visible) return
      const { width: w, height: h } = lienzo
      c.clearRect(0, 0, w, h)
      c.lineCap = 'round'
      for (const g of gotas) {
        g.vy += 0.9 * dt
        g.x += g.vx * dt
        g.y += g.vy * dt
        if (g.y > 1.05) Object.assign(g, nueva())
        c.strokeStyle = `rgba(226,240,255,${g.a})`
        c.lineWidth = g.r * escala
        c.beginPath()
        c.moveTo(g.x * w, g.y * h)
        c.lineTo((g.x - g.vx * 0.022) * w, (g.y - g.vy * 0.022) * h)
        c.stroke()
      }
    }
    cuadro = requestAnimationFrame(pintar)
    return () => { cancelAnimationFrame(cuadro); tamano.disconnect(); vista.disconnect() }
  }, [activa, quieto])

  return <canvas ref={ref} className="agua" aria-hidden />
}

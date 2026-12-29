import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Foto from './Foto'
import { IconoAbajo, IconoMenu, Triangulo } from './Iconos'
import { BASE, MARCAS, NAV } from '../datos/sitio'

export default function Cabecera() {
  const [marcas, setMarcas] = useState(false)
  const [menu, setMenu] = useState(false)
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMarcas(false)
      setMenu(false)
    }
    const fuera = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMarcas(false)
    }
    document.addEventListener('keydown', tecla)
    document.addEventListener('pointerdown', fuera)
    return () => {
      document.removeEventListener('keydown', tecla)
      document.removeEventListener('pointerdown', fuera)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
    const ancho = matchMedia('(min-width: 1200px)')
    const cerrar = () => ancho.matches && setMenu(false)
    ancho.addEventListener('change', cerrar)
    return () => { document.body.style.overflow = ''; ancho.removeEventListener('change', cerrar) }
  }, [menu])

  const lista = (
    <div className="mega__rejilla">
      {MARCAS.map((m) => (
        <div key={m.id}>
          <a className="mega__marca" href={m.href}><Triangulo color={m.color} />{m.nombre}</a>
          {m.hijos.length > 1 && (
            <ul>{m.hijos.map((h) => <li key={h.href}><a href={h.href}>{h.nombre}</a></li>)}</ul>
          )}
        </div>
      ))}
    </div>
  )

  return (
    <header className="cab" ref={ref}>
      <div className="ancho cab__fila">
        <a href={BASE} className="cab__logo"><Foto archivo="logo.png" alt="DAM Distribuidora de Acabados Modernos" prioridad /></a>
        <nav className="cab__nav" aria-label="Principal">
          <button type="button" aria-expanded={marcas} aria-controls="mega" onClick={() => setMarcas(!marcas)}>
            Marcas <IconoAbajo />
          </button>
          {NAV.map((n) => <a key={n.nombre} href={n.href}>{n.nombre}</a>)}
        </nav>
        <a className="btn btn--linea cab__admin" href="/panel">Admin</a>
        <a className="btn btn--azul cab__cta" href="#cotizar">Cotizar proyecto</a>
        <button type="button" className="cab__menu" aria-expanded={menu} aria-controls="movil" aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setMenu(!menu)}>
          <IconoMenu abierto={menu} />
        </button>
      </div>
      <AnimatePresence>
        {marcas && (
          <motion.div id="mega" className="mega" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.28 }}>
            <div className="ancho">{lista}</div>
          </motion.div>
        )}
        {menu && (
          <motion.nav id="movil" key="movil" className="movil" aria-label="Menú móvil" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.32, ease: [0.3, 0, 0.1, 1] }} onClick={(e) => (e.target as Element).closest('a') && setMenu(false)}>
            <a className="btn btn--azul" href="#cotizar">Cotizar proyecto</a>
            {NAV.map((n) => <a key={n.nombre} className="movil__enlace" href={n.href}>{n.nombre}</a>)}
            <a className="movil__enlace" href="/panel">Admin (personal DAM)</a>
            {lista}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

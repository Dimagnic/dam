import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { IconoMas, IconoWhatsApp } from '../componentes/Iconos'
import { FAQ, wa } from '../datos/sitio'

export default function Preguntas() {
  const [abierta, setAbierta] = useState<number | null>(0)
  return (
    <section className="ancho faq" aria-labelledby="t-faq">
      <div>
        <h2 id="t-faq">Preguntas frecuentes</h2>
        <p>Para cualquier otra duda, escríbenos y con gusto te ayudaremos.</p>
        <a className="btn btn--wa" href={wa()} target="_blank" rel="noopener noreferrer"><IconoWhatsApp /> WhatsApp</a>
      </div>
      <div>
        {FAQ.map((f, n) => {
          const si = n === abierta
          return (
            <div key={f.p} className="faq__item">
              <h3>
                <button type="button" id={`faq-b${n}`} aria-expanded={si} aria-controls={`faq-r${n}`} onClick={() => setAbierta(si ? null : n)}>
                  {f.p}
                  <motion.span animate={{ rotate: si ? 45 : 0 }}><IconoMas /></motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {si && (
                  <motion.div id={`faq-r${n}`} role="region" aria-labelledby={`faq-b${n}`} initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.28 }} style={{ overflow: 'hidden' }}>
                    <p>{f.r}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}

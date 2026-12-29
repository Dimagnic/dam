import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const CERRADO = 'polygon(100% 0%, 100% 0%, 100% 0%)'
const ABIERTO = 'polygon(-100% 0%, 100% 0%, 100% 200%)'

/** Cambia de imagen con el triángulo del logotipo, que crece desde la esquina. */
export default function Telon({ clave, children }: { clave: string; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={clave} className="telon"
        initial={{ clipPath: CERRADO, zIndex: 1 }}
        animate={{ clipPath: ABIERTO, zIndex: 1, transition: { duration: 0.9, ease: [0.7, 0, 0.2, 1] } }}
        exit={{ zIndex: 0, opacity: 0.99, transition: { duration: 0.95 } }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

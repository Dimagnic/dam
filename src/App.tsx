import { lazy, Suspense, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Route, Routes } from 'react-router'
import Cabecera from './componentes/Cabecera'
import AvisoSuperior from './componentes/AvisoSuperior'
import DatosBuscadores from './componentes/DatosBuscadores'
import { IconoWhatsApp } from './componentes/Iconos'
import Portada from './secciones/Portada'
import Marcas from './secciones/Marcas'
import Lineas from './secciones/Lineas'
import Sectores from './secciones/Sectores'
import Caso from './secciones/Caso'
import Proceso from './secciones/Proceso'
import Preguntas from './secciones/Preguntas'
import Cotizar from './secciones/Cotizar'
import Pie from './secciones/Pie'
import { wa } from './datos/sitio'

const Panel = lazy(() => import('./panel/Panel'))
const Tienda = lazy(() => import('./tienda/Tienda'))

function Sitio() {
  const [producto, setProducto] = useState('')
  return (
    <>
      <a className="saltar" href="#contenido">Ir al contenido</a>
      <AvisoSuperior />
      <Cabecera />
      <main id="contenido">
        <Portada />
        <Marcas />
        <Lineas alCotizar={setProducto} />
        <Sectores />
        <Caso />
        <Proceso />
        <Cotizar producto={producto} setProducto={setProducto} />
        <Preguntas />
      </main>
      <Pie />
      <a className="flotante" href={wa('Buen día, tengo una consulta. ¿Me podrían ayudar?')} target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp">
        <IconoWhatsApp />
      </a>
      <DatosBuscadores />
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<div className="pz-carga" role="status">Cargando…</div>}>
        <Routes>
          <Route path="/panel/*" element={<Panel />} />
          <Route path="/tienda" element={<Tienda />} />
          <Route path="*" element={<Sitio />} />
        </Routes>
      </Suspense>
    </MotionConfig>
  )
}

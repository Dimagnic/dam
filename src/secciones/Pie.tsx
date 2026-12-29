import Foto from '../componentes/Foto'
import Qr from '../componentes/Qr'
import { BASE, CONTACTO, NAV, PASOS, wa } from '../datos/sitio'
import './pie.css'

// Enlace del asistente ClienteAI. Cuando el usuario cree su propia cuenta, cambiar esta línea.
export const CLIENTEAI = 'https://clienteai.site/chat/qrzvhd8tq1o02mhq'

type Enlace = { nombre: string; href: string }

const SERVICIOS: Enlace[] = PASOS.map((p) => ({
  nombre: p.titulo,
  href: p.titulo === 'Cotización' ? '#cotizar' : '#proceso',
}))

const LEGAL: Enlace[] = [
  { nombre: 'Aviso de privacidad', href: `${BASE}/aviso-de-privacidad/` },
  { nombre: 'Términos y condiciones', href: `${BASE}/terminos-y-condiciones/` },
  { nombre: 'Garantías y devoluciones', href: `${BASE}/garantias/` },
]

function Columna({ titulo, enlaces }: { titulo: string; enlaces: Enlace[] }) {
  return (
    <nav className="pie__col" aria-label={titulo}>
      <h2>{titulo}</h2>
      <ul>
        {enlaces.map((e) => (
          <li key={e.nombre}><a href={e.href}>{e.nombre}</a></li>
        ))}
      </ul>
    </nav>
  )
}

export default function Pie() {
  return (
    <footer className="pie">
      <div className="ancho pie__rejilla">
        <div className="pie__marca">
          <a href={BASE} className="pie__logo">
            <Foto archivo="logo.png" alt="DAM Distribuidora de Acabados Modernos" />
          </a>
          <p>Distribuidor oficial en México de Bradley, Modumex, T&amp;S Brass y Watts.</p>
          <a className="pie__wa" href={wa()} target="_blank" rel="noopener noreferrer">
            <span>WhatsApp</span> {CONTACTO.whatsapp}
          </a>
        </div>

        <Columna titulo="Navegación" enlaces={NAV} />
        <Columna titulo="Servicios" enlaces={SERVICIOS} />
        <Columna titulo="Legal" enlaces={LEGAL} />

        <section className="pie__asistente" aria-labelledby="pie-asistente">
          <h2 id="pie-asistente">Asistente virtual</h2>
          <a className="pie__qr" href={CLIENTEAI} target="_blank" rel="noopener noreferrer" aria-label="Abrir el asistente virtual">
            <Qr texto={CLIENTEAI} />
          </a>
          <p>Escanea el código y pregunta lo que necesites.</p>
        </section>
      </div>

      <div className="ancho pie__linea">
        <a href={CONTACTO.telefonoHref}>{CONTACTO.telefono}</a>
        <a href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a>
        <span>{CONTACTO.horario}</span>
        <a href={CONTACTO.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>

      <div className="ancho pie__final">
        <p><a href="/panel">Acceso de personal</a> · <a href="/tienda">Tienda en línea</a></p>
        <p>© {new Date().getFullYear()} DAM Distribuidora de Acabados Modernos S.A. de C.V.</p>
        <a className="pie__cero" href="https://cero-new-generation-e19z.vercel.app/" target="_blank" rel="noopener noreferrer">
          <span>Diseñado por</span>
          <img src="/cero-logo.png" alt="Cero+" width="92" height="31" />
        </a>
      </div>
    </footer>
  )
}

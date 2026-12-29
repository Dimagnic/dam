import type { ReactNode } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router'
import Foto from '../componentes/Foto'
import { Sesion, useSesion, type Rol } from './sesion'
import { Acceso } from './Acceso'
import Inicio from './Inicio'
import Caja from './Caja'
import Crm from './Crm'
import Erp from './Erp'
import Cms from './Cms'
import Pedidos from './Pedidos'
import { hayServidor } from '../lib/supa'
import './panel.css'

type Pagina = { ruta: string; nombre: string; roles: Rol[]; icono: string }
const TODOS: Rol[] = ['admin', 'cajero', 'lectura']

const PAGINAS: Pagina[] = [
  { ruta: '', nombre: 'Panel', roles: TODOS, icono: '◎' },
  { ruta: 'caja', nombre: 'Caja (POS)', roles: ['admin', 'cajero'], icono: '▤' },
  { ruta: 'tienda', nombre: 'Tienda en línea', roles: ['admin'], icono: '◈' },
  { ruta: 'crm', nombre: 'Clientes (CRM)', roles: TODOS, icono: '◉' },
  { ruta: 'erp', nombre: 'Inventario (ERP)', roles: ['admin'], icono: '▦' },
  { ruta: 'cms', nombre: 'Contenido (CMS)', roles: ['admin'], icono: '✎' },
]

function Protegida({ roles, children }: { roles: Rol[]; children: ReactNode }) {
  const { perfil } = useSesion()
  if (!perfil || !roles.includes(perfil.rol)) {
    return (
      <div className="pz-aviso">
        <h2>Sin permiso</h2>
        <p>Tu rol no puede abrir esta sección. Pide acceso a un administrador.</p>
      </div>
    )
  }
  return <>{children}</>
}

function Interfaz() {
  const { estado, perfil, correo, demo, salir } = useSesion()
  if (estado === 'cargando') return <div className="pz-carga" role="status">Cargando…</div>
  if (estado !== 'listo' || !perfil) {
    return (
      <div className="pz-fondo">
        <Acceso />
      </div>
    )
  }

  if (perfil.rol === 'cliente') {
    return (
      <div className="pz-fondo">
        <div className="pz-aviso">
          <button type="button" className="acceso__atras" onClick={() => (window.history.length > 1 ? window.history.back() : (window.location.href = '/'))}>
            <span aria-hidden="true">←</span> Volver
          </button>
          <h2>Esta cuenta es de cliente</h2>
          <p>El panel es solo para el personal de DAM. Puedes seguir comprando en la tienda.</p>
          <p><a href="/tienda">Ir a la tienda</a></p>
          <button type="button" className="pz-btn pz-btn--linea" onClick={() => void salir()}>Cerrar sesión</button>
        </div>
      </div>
    )
  }

  const visibles = PAGINAS.filter((p) => p.roles.includes(perfil.rol))
  return (
    <div className="pz">
      <aside className="pz-menu" aria-label="Menú del panel">
        <a href="/" className="pz-menu__logo" aria-label="Volver al sitio">
          <Foto archivo="logo.png" alt="DAM Acabados Modernos" />
        </a>
        <nav>
          <ul>
            {visibles.map((p) => (
              <li key={p.ruta}>
                <NavLink to={p.ruta ? `/panel/${p.ruta}` : '/panel'} end={p.ruta === ''}>
                  <span aria-hidden="true">{p.icono}</span>
                  {p.nombre}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="pz-menu__pie">
          <p>{perfil.nombre}</p>
          <p className="pz-menu__rol">{perfil.rol}</p>
          <button type="button" className="pz-btn pz-btn--linea" onClick={() => void salir()}>Salir</button>
        </div>
      </aside>

      <div className="pz-principal">
        <header className="pz-barra">
          <div>
            <p className="pz-barra__ruta">DAM · Panel de control</p>
          </div>
          <div className="pz-barra__usuario">
            {!hayServidor || demo ? <span className="pz-chip">Modo demostración</span> : null}
            <span>{correo}</span>
          </div>
        </header>

        {demo && (
          <p className="pz-banda">Estás viendo datos de ejemplo. Conecta Supabase para usar datos reales.</p>
        )}

        <Routes>
          <Route index element={<Inicio />} />
          <Route path="caja" element={<Protegida roles={['admin', 'cajero']}><Caja /></Protegida>} />
          <Route path="tienda" element={<Protegida roles={['admin']}><Pedidos /></Protegida>} />
          <Route path="crm" element={<Crm />} />
          <Route path="erp" element={<Protegida roles={['admin']}><Erp /></Protegida>} />
          <Route path="cms" element={<Protegida roles={['admin']}><Cms /></Protegida>} />
          <Route path="*" element={<Navigate to="/panel" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default function Panel() {
  return (
    <Sesion>
      <Interfaz />
    </Sesion>
  )
}

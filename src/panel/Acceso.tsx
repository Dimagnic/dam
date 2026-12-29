import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import Foto from '../componentes/Foto'
import { hayServidor, supa } from '../lib/supa'
import { useSesion } from './sesion'

export type Modo = 'admin' | 'crear' | 'cliente'

const USUARIO = /^[a-z0-9._]{3,30}$/
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ERROR_LOGIN = 'Usuario o contraseña incorrectos.'

const PESTANAS: { id: Modo; nombre: string }[] = [
  { id: 'admin', nombre: 'Admin' },
  { id: 'crear', nombre: 'Crear cuenta' },
  { id: 'cliente', nombre: 'Clientes' },
]

const TEXTOS: Record<Modo, { titulo: string; sub: string; pie: string }> = {
  admin: {
    titulo: 'Acceso de administración',
    sub: 'Panel de control para el personal de DAM.',
    pie: 'Solo personal autorizado. Tu acceso lo asigna un administrador.',
  },
  crear: {
    titulo: 'Crear cuenta',
    sub: 'Regístrate para comprar y pedir cotizaciones.',
    pie: 'Al crear tu cuenta aceptas el aviso de privacidad de DAM.',
  },
  cliente: {
    titulo: 'Iniciar sesión de clientes',
    sub: 'Consulta tus cotizaciones y pedidos.',
    pie: '¿Aún no tienes cuenta? Usa la pestaña Crear cuenta.',
  },
}

// Busca el correo asociado a un usuario. Devuelve null si no existe.
async function correoDeUsuario(usuario: string): Promise<string | null> {
  const { data, error } = await supa!.rpc('correo_para_usuario', { p_usuario: usuario.toLowerCase() })
  if (error || !data) return null
  return String(data)
}

function Campo({ id, etiqueta, ayuda, children }: { id: string; etiqueta: string; ayuda?: string; children: ReactNode }) {
  return (
    <div className="acceso__campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && <small>{ayuda}</small>}
    </div>
  )
}

export function Acceso({ modoInicial = 'admin', alCerrar }: { modoInicial?: Modo; alCerrar?: () => void }) {
  const { estado, salir, entrarDemo } = useSesion()
  const [modo, setModo] = useState<Modo>(modoInicial)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [ver, setVer] = useState(false)
  const [identificador, setIdentificador] = useState('')
  const [clave, setClave] = useState('')
  const [nuevo, setNuevo] = useState({ nombre: '', usuario: '', correo: '', confirmar: '' })
  const titulo = useId()
  const navegar = useNavigate()

  // Flecha para volver a la pantalla anterior (solo en la página completa del panel).
  function volver() {
    if (window.history.length > 1) navegar(-1)
    else navegar('/')
  }

  // Al iniciar sesión correctamente, la ventana se cierra sola (cuando puede cerrarse).
  useEffect(() => {
    if (estado === 'listo' && alCerrar && modo !== 'crear') alCerrar()
  }, [estado, alCerrar, modo])

  useEffect(() => {
    if (!alCerrar) return
    const alPulsar = (e: KeyboardEvent) => { if (e.key === 'Escape') alCerrar() }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [alCerrar])

  function cambiarPestana(m: Modo) {
    setModo(m)
    setError('')
    setAviso('')
    setVer(false)
  }

  async function ingresar(e: FormEvent) {
    e.preventDefault()
    if (!supa) return
    setError('')
    setAviso('')
    setOcupado(true)
    try {
      const correo = identificador.includes('@') ? identificador.trim() : await correoDeUsuario(identificador.trim())
      if (!correo) throw new Error(ERROR_LOGIN)
      const { data, error: fallo } = await supa.auth.signInWithPassword({ email: correo, password: clave })
      if (fallo || !data.user) throw new Error(ERROR_LOGIN)
      if (modo === 'admin') {
        const { data: perfil } = await supa.from('perfiles').select('rol').eq('id', data.user.id).maybeSingle()
        if (!perfil || perfil.rol === 'cliente') {
          await supa.auth.signOut()
          throw new Error('Esta cuenta no es de personal. Entra desde la pestaña Clientes.')
        }
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setOcupado(false)
    }
  }

  async function crear(e: FormEvent) {
    e.preventDefault()
    if (!supa) return
    setError('')
    setAviso('')
    const usuario = nuevo.usuario.trim().toLowerCase()
    const correo = nuevo.correo.trim()
    if (nuevo.nombre.trim().length < 2) return setError('Escribe tu nombre.')
    if (!USUARIO.test(usuario)) return setError('El usuario debe tener de 3 a 30 letras, números, punto o guion bajo.')
    if (!CORREO.test(correo)) return setError('Escribe un correo válido.')
    if (clave.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
    if (clave !== nuevo.confirmar) return setError('Las contraseñas no coinciden.')

    setOcupado(true)
    try {
      if (await correoDeUsuario(usuario)) throw new Error('Ese usuario ya existe. Elige otro.')
      const { data, error: fallo } = await supa.auth.signUp({
        email: correo,
        password: clave,
        options: {
          data: { nombre: nuevo.nombre.trim(), usuario },
          emailRedirectTo: `${window.location.origin}/tienda`,
        },
      })
      if (fallo) {
        throw new Error(fallo.message.toLowerCase().includes('already')
          ? 'Ya existe una cuenta con ese correo.'
          : 'No pudimos crear la cuenta. Revisa los datos e intenta de nuevo.')
      }
      if (data.session) return
      setAviso('Listo. Te enviamos un correo para confirmar tu cuenta. Después podrás iniciar sesión.')
      setClave('')
      setNuevo({ nombre: '', usuario: '', correo: '', confirmar: '' })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setOcupado(false)
    }
  }

  async function conGoogle() {
    if (!supa) return
    setError('')
    const { error: fallo } = await supa.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${modo === 'admin' ? '/panel' : '/tienda'}` },
    })
    if (fallo) setError('No se pudo abrir Google. Intenta de nuevo.')
  }

  const sinServidor = !hayServidor
  const texto = TEXTOS[modo]

  return (
    <div
      className="acceso"
      role="presentation"
      onMouseDown={(e) => { if (alCerrar && e.target === e.currentTarget) alCerrar() }}
    >
      <div className="acceso__caja" role="dialog" aria-modal="true" aria-labelledby={titulo}>
        {alCerrar ? (
          <button type="button" className="acceso__cerrar" aria-label="Cerrar" onClick={alCerrar}>×</button>
        ) : (
          <button type="button" className="acceso__atras" onClick={volver}>
            <span aria-hidden="true">←</span> Volver
          </button>
        )}

        <header className="acceso__cab">
          <a href="/" className="acceso__logo" aria-label="Ir al sitio">
            <Foto archivo="logo.png" alt="DAM Acabados Modernos" />
          </a>
          <h1 id={titulo}>{texto.titulo}</h1>
          <p>{texto.sub}</p>
        </header>

        {estado === 'sin_acceso' ? (
          <div className="acceso__bloque">
            <p className="acceso__aviso">Tu cuenta no tiene permiso para el panel. Pide a un administrador que te lo asigne.</p>
            <button type="button" className="pz-btn pz-btn--linea pz-btn--ancho" onClick={() => void salir()}>Cerrar sesión</button>
          </div>
        ) : (
          <>
            <div className="acceso__pestanas" role="tablist" aria-label="Tipo de acceso">
              {PESTANAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  id={`tab-${p.id}`}
                  aria-selected={modo === p.id}
                  aria-controls="acceso-panel"
                  onClick={() => cambiarPestana(p.id)}
                >
                  {p.nombre}
                </button>
              ))}
            </div>

            <div className="acceso__bloque" role="tabpanel" id="acceso-panel" aria-labelledby={`tab-${modo}`}>
              {sinServidor && (
                <p className="acceso__nota">
                  Supabase aún no está conectado. {modo === 'admin' ? 'Puedes revisar el panel con datos de ejemplo.' : 'Esta opción se activa al conectarlo.'}
                </p>
              )}

              {modo === 'crear' ? (
                <form className="acceso__form" onSubmit={crear} noValidate>
                  <Campo id="acc-nombre" etiqueta="Nombre completo">
                    <input id="acc-nombre" autoComplete="name" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
                  </Campo>
                  <Campo id="acc-usuario" etiqueta="Usuario" ayuda="Letras, números, punto o guion bajo. De 3 a 30 caracteres.">
                    <input id="acc-usuario" autoComplete="username" value={nuevo.usuario} onChange={(e) => setNuevo({ ...nuevo, usuario: e.target.value })} />
                  </Campo>
                  <Campo id="acc-correo" etiqueta="Correo electrónico">
                    <input id="acc-correo" type="email" autoComplete="email" value={nuevo.correo} onChange={(e) => setNuevo({ ...nuevo, correo: e.target.value })} />
                  </Campo>
                  <Campo id="acc-clave" etiqueta="Contraseña" ayuda="Mínimo 8 caracteres.">
                    <div className="acceso__clave">
                      <input id="acc-clave" type={ver ? 'text' : 'password'} autoComplete="new-password" value={clave} onChange={(e) => setClave(e.target.value)} />
                      <button type="button" onClick={() => setVer(!ver)} aria-pressed={ver}>{ver ? 'Ocultar' : 'Mostrar'}</button>
                    </div>
                  </Campo>
                  <Campo id="acc-confirmar" etiqueta="Confirmar contraseña">
                    <input id="acc-confirmar" type={ver ? 'text' : 'password'} autoComplete="new-password" value={nuevo.confirmar} onChange={(e) => setNuevo({ ...nuevo, confirmar: e.target.value })} />
                  </Campo>
                  {error && <p className="acceso__error" role="alert">{error}</p>}
                  {aviso && <p className="acceso__ok" role="status">{aviso}</p>}
                  <button className="pz-btn pz-btn--lleno pz-btn--ancho" type="submit" disabled={ocupado || sinServidor}>
                    {ocupado ? 'Creando cuenta…' : 'Crear cuenta'}
                  </button>
                </form>
              ) : (
                <form className="acceso__form" onSubmit={ingresar} noValidate>
                  <Campo id="acc-usuario-login" etiqueta="Usuario o correo">
                    <input id="acc-usuario-login" autoComplete="username" value={identificador} onChange={(e) => setIdentificador(e.target.value)} />
                  </Campo>
                  <Campo id="acc-clave-login" etiqueta="Contraseña">
                    <div className="acceso__clave">
                      <input id="acc-clave-login" type={ver ? 'text' : 'password'} autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
                      <button type="button" onClick={() => setVer(!ver)} aria-pressed={ver}>{ver ? 'Ocultar' : 'Mostrar'}</button>
                    </div>
                  </Campo>
                  {error && <p className="acceso__error" role="alert">{error}</p>}
                  {aviso && <p className="acceso__ok" role="status">{aviso}</p>}
                  <button className="pz-btn pz-btn--lleno pz-btn--ancho" type="submit" disabled={ocupado || sinServidor}>
                    {ocupado ? 'Entrando…' : 'Entrar'}
                  </button>
                </form>
              )}

              {modo !== 'crear' && hayServidor && (
                <>
                  <div className="acceso__o"><span>o</span></div>
                  <button type="button" className="pz-btn pz-btn--google pz-btn--ancho" onClick={conGoogle}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
                      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4-5.5 4-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.6 6.7 2.6 12s4.2 9.5 9.4 9.5c5.4 0 9-3.8 9-9.2 0-.6-.1-1.1-.2-1.6H12z" />
                    </svg>
                    Continuar con Google
                  </button>
                </>
              )}

              {modo === 'admin' && sinServidor && (
                <button type="button" className="pz-btn pz-btn--lleno pz-btn--ancho" onClick={entrarDemo}>
                  Entrar en modo demostración
                </button>
              )}
            </div>
          </>
        )}

        <footer className="acceso__pie">{texto.pie}</footer>
      </div>
    </div>
  )
}

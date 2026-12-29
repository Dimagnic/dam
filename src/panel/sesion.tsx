import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supa } from '../lib/supa'

export type Rol = 'admin' | 'cajero' | 'lectura' | 'cliente'
export type Perfil = { nombre: string; rol: Rol }
export type EstadoSesion = 'cargando' | 'sin_sesion' | 'sin_acceso' | 'listo'

type Valor = {
  estado: EstadoSesion
  perfil: Perfil | null
  correo: string
  demo: boolean
  entrarDemo: () => void
  salir: () => Promise<void>
}

const Contexto = createContext<Valor | null>(null)

export function useSesion(): Valor {
  const v = useContext(Contexto)
  if (!v) throw new Error('useSesion debe usarse dentro de <Sesion>')
  return v
}

// Guarda quién entró, su rol y si está en modo de demostración.
export function Sesion({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoSesion>('cargando')
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [correo, setCorreo] = useState('')
  const [demo, setDemo] = useState(false)

  async function cargarPerfil(uid: string, mail: string) {
    const { data, error } = await supa!.from('perfiles').select('nombre,rol').eq('id', uid).maybeSingle()
    setCorreo(mail)
    if (error || !data) {
      setPerfil(null)
      setEstado('sin_acceso')
      return
    }
    setPerfil(data as Perfil)
    setEstado('listo')
  }

  useEffect(() => {
    if (!supa) {
      setEstado('sin_sesion')
      return
    }
    let vivo = true
    supa.auth.getSession().then(({ data }) => {
      if (!vivo) return
      if (data.session) void cargarPerfil(data.session.user.id, data.session.user.email ?? '')
      else setEstado('sin_sesion')
    })
    const { data: sub } = supa.auth.onAuthStateChange((evento, sesion) => {
      if (!sesion || evento === 'SIGNED_OUT') {
        setEstado('sin_sesion')
        setPerfil(null)
        return
      }
      if (evento === 'SIGNED_IN') void cargarPerfil(sesion.user.id, sesion.user.email ?? '')
    })
    return () => {
      vivo = false
      sub.subscription.unsubscribe()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const valor: Valor = {
    estado,
    perfil,
    correo,
    demo,
    entrarDemo: () => {
      setDemo(true)
      setPerfil({ nombre: 'Demostración', rol: 'admin' })
      setCorreo('demostración')
      setEstado('listo')
    },
    salir: async () => {
      if (demo) {
        setDemo(false)
        setPerfil(null)
        setEstado('sin_sesion')
        return
      }
      await supa?.auth.signOut()
    },
  }

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

import { useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react'
import { IconoPlano } from '../componentes/Iconos'
import { CONTACTO, ESTADOS, LINEAS, wa } from '../datos/sitio'
import { EXTENSIONES, guardar, hayServidor, mensajeWhatsApp, revisarArchivo, validar, type Errores, type Solicitud } from '../lib/cotizaciones'

type Estado = 'libre' | 'enviando' | 'guardado' | 'whatsapp' | 'fallo'
type Props = { producto: string; setProducto: (p: string) => void }

function Campo({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: ReactNode }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {error && <p className="error" id={`${id}-e`}>{error}</p>}
    </div>
  )
}

export default function Cotizar({ producto, setProducto }: Props) {
  const [archivo, setArchivo] = useState<File | null>(null)
  const [errores, setErrores] = useState<Errores>({})
  const [estado, setEstado] = useState<Estado>('libre')
  const [encima, setEncima] = useState(false)
  const [enlaceWa, setEnlaceWa] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const entrada = useRef<HTMLInputElement>(null)

  const poner = (f: File | undefined) => {
    if (!f) return
    const error = revisarArchivo(f)
    setErrores((e) => ({ ...e, archivo: error }))
    setArchivo(error ? null : f)
  }
  const soltar = (e: DragEvent) => {
    e.preventDefault()
    setEncima(false)
    poner(e.dataTransfer.files[0])
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    if (d.get('sitio_web')) return // trampa para robots
    const t = (k: string) => String(d.get(k) ?? '')
    const s: Solicitud = { nombre: t('nombre'), empresa: t('empresa'), telefono: t('telefono'), correo: t('correo'), estado: t('estado'), producto, detalle: t('detalle') }
    const err = validar(s)
    setErrores(err)
    const primero = Object.keys(err)[0]
    if (primero) return form.current?.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus()

    const enlace = wa(mensajeWhatsApp(s, archivo))
    setEnlaceWa(enlace)
    if (!hayServidor) {
      window.open(enlace, '_blank', 'noopener')
      return setEstado('whatsapp')
    }
    setEstado('enviando')
    try {
      await guardar(s, archivo)
      setEstado('guardado')
      form.current?.reset()
      setArchivo(null)
      setProducto('')
    } catch {
      setEstado('fallo')
    }
  }

  const attrs = (k: keyof Solicitud) => ({
    id: `f-${k}`, name: k, 'aria-invalid': Boolean(errores[k]), 'aria-describedby': errores[k] ? `f-${k}-e` : undefined,
    onChange: () => errores[k] && setErrores((e) => ({ ...e, [k]: undefined })),
  })

  return (
    <section id="cotizar" className="cotizar" aria-labelledby="t-cotizar">
      <div className="ancho cotizar__rejilla">
        <div>
          <h2 id="t-cotizar">¿Ya tienes lista de productos o planos?</h2>
          <p>Compártenos el detalle de tu proyecto y un asesor te responde con modelos, cantidades y tiempos de entrega.</p>
          <div
            className={`soltar${encima ? ' es-encima' : ''}${archivo ? ' tiene-archivo' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setEncima(true) }} onDragLeave={() => setEncima(false)} onDrop={soltar}
          >
            <IconoPlano />
            {archivo ? (
              <>
                <strong>{archivo.name}</strong>
                <span>{(archivo.size / 1048576).toFixed(1)} MB</span>
                <button type="button" onClick={() => { setArchivo(null); if (entrada.current) entrada.current.value = '' }}>Quitar archivo</button>
              </>
            ) : (
              <>
                <strong>Arrastra aquí tus planos o tu lista</strong>
                <span>PDF, Excel, Word, imagen, DWG o ZIP. Hasta 20 MB.</span>
                <button type="button" onClick={() => entrada.current?.click()}>Elegir archivo</button>
              </>
            )}
            <input ref={entrada} type="file" hidden accept={EXTENSIONES.map((x) => `.${x}`).join(',')} onChange={(e) => poner(e.target.files?.[0])} />
          </div>
          {errores.archivo && <p className="error" role="alert">{errores.archivo}</p>}
          <ul className="datos">
            <li><a href={CONTACTO.telefonoHref}>{CONTACTO.telefono}</a></li>
            <li><a href={wa('Hola, quiero cotizar un proyecto')} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACTO.whatsapp}</a></li>
            <li><a href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a></li>
            <li>{CONTACTO.horario}</li>
          </ul>
        </div>

        <form ref={form} onSubmit={enviar} noValidate>
          <Campo id="f-nombre" etiqueta="Nombre" error={errores.nombre}><input {...attrs('nombre')} required maxLength={120} autoComplete="name" /></Campo>
          <Campo id="f-empresa" etiqueta="Empresa (opcional)"><input {...attrs('empresa')} maxLength={160} autoComplete="organization" /></Campo>
          <Campo id="f-telefono" etiqueta="Teléfono" error={errores.telefono}><input {...attrs('telefono')} type="tel" required autoComplete="tel" placeholder="55 1234 5678" /></Campo>
          <Campo id="f-correo" etiqueta="Correo electrónico" error={errores.correo}><input {...attrs('correo')} type="email" required maxLength={200} autoComplete="email" /></Campo>
          <Campo id="f-estado" etiqueta="Estado" error={errores.estado}>
            <select {...attrs('estado')} required defaultValue="">
              <option value="" disabled>Elige un estado</option>
              {ESTADOS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Campo>
          <Campo id="f-producto" etiqueta="Producto (opcional)">
            <select id="f-producto" name="producto" value={producto} onChange={(e) => setProducto(e.target.value)}>
              <option value="">Varios o no estoy seguro</option>
              {LINEAS.map((l) => <option key={l.id}>{l.nombre}</option>)}
            </select>
          </Campo>
          <div className="campo campo--ancho">
            <label htmlFor="f-detalle">Detalle del proyecto (opcional)</label>
            <textarea id="f-detalle" name="detalle" rows={4} maxLength={3000} placeholder="Modelos, cantidades, tipo de obra…" />
          </div>
          <div className="trampa" aria-hidden><label>No llenar<input name="sitio_web" tabIndex={-1} autoComplete="off" /></label></div>
          <button className="btn btn--claro" disabled={estado === 'enviando'}>
            {estado === 'enviando' ? 'Enviando solicitud…' : hayServidor ? 'Solicitar cotización' : 'Solicitar cotización por WhatsApp'}
          </button>
          <div className="aviso" role="status">
            {estado === 'guardado' && <p>Solicitud enviada. Un asesor te contacta en horario de atención. Si te urge, <a href={enlaceWa} target="_blank" rel="noopener noreferrer">continúa por WhatsApp</a>.</p>}
            {estado === 'whatsapp' && <p>Abrimos WhatsApp con tus datos: revisa el mensaje y envíalo{archivo ? ', y adjunta ahí tu archivo' : ''}. Si no se abrió, <a href={enlaceWa} target="_blank" rel="noopener noreferrer">ábrelo aquí</a>.</p>}
            {estado === 'fallo' && <p>No se pudo enviar la solicitud. Tus datos siguen en el formulario: inténtalo otra vez o <a href={enlaceWa} target="_blank" rel="noopener noreferrer">envíala por WhatsApp</a>.</p>}
          </div>
        </form>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { listarContenido } from '../panel/datos'

// Franja superior con el texto de CMS "aviso.banner". Si está vacío, no ocupa espacio.
export default function AvisoSuperior() {
  const [texto, setTexto] = useState('')

  useEffect(() => {
    listarContenido()
      .then((c) => setTexto(c.find((x) => x.clave === 'aviso.banner')?.valor.trim() ?? ''))
      .catch(() => setTexto(''))
  }, [])

  if (!texto) return null
  return (
    <div className="aviso-sitio" role="region" aria-label="Aviso">
      <p>{texto}</p>
    </div>
  )
}

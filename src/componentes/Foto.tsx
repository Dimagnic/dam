import { useState, type CSSProperties } from 'react'
import remotas from '../datos/imagenes.json'

type Props = { archivo: string; alt: string; className?: string; style?: CSSProperties; prioridad?: boolean }

/** Usa la copia local; si no existe, la dirección original; si tampoco, muestra el texto. */
export default function Foto({ archivo, alt, className, style, prioridad }: Props) {
  const [intento, setIntento] = useState(0)
  const fuentes = [`/img/${archivo}`, (remotas as Record<string, string>)[archivo]].filter(Boolean)
  if (intento >= fuentes.length) return <span className="sin-foto">{alt}</span>
  return (
    <img
      src={fuentes[intento]} alt={alt} className={className} style={style} draggable={false}
      loading={prioridad ? 'eager' : 'lazy'} decoding="async"
      onError={() => setIntento((n) => n + 1)}
    />
  )
}

import { useMemo } from 'react'
import qrcode from 'qrcode-generator'

// Genera el código QR como SVG en el navegador; no necesita servicios externos.
export default function Qr({ texto, className }: { texto: string; className?: string }) {
  const svg = useMemo(() => {
    const q = qrcode(0, 'M')
    q.addData(texto)
    q.make()
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: 'Código QR de ClienteAI' })
  }, [texto])
  return <span className={className} dangerouslySetInnerHTML={{ __html: svg }} />
}

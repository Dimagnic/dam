/// <reference types="vite/client" />
declare module '@fontsource/*'

declare module 'qrcode-generator' {
  type Qr = {
    addData(datos: string): void
    make(): void
    createSvgTag(opciones?: { cellSize?: number; margin?: number; scalable?: boolean; alt?: string; title?: string }): string
  }
  export default function qrcode(tipo: number, correccion: 'L' | 'M' | 'Q' | 'H'): Qr
}

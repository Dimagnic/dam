const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'ico' } as const

export const IconoWhatsApp = () => (
  <svg {...base}><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z" /><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z" /></svg>
)
export const IconoPlano = () => (
  <svg {...base}><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6M13 19v-7M10 14.5l3-3 3 3" /></svg>
)
export const IconoPausa = () => <svg {...base}><path d="M9 6v12M15 6v12" /></svg>
export const IconoSeguir = () => <svg {...base}><path d="M8 5.5v13l10-6.5z" /></svg>
export const IconoMas = () => <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
export const IconoAbajo = () => <svg {...base}><path d="M7 10l5 5 5-5" /></svg>
export const IconoMenu = ({ abierto }: { abierto: boolean }) => (
  <svg {...base}>{abierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
)

/** El triángulo del logotipo: ángulo recto arriba a la derecha. */
export const Triangulo = ({ color }: { color: string }) => (
  <svg viewBox="0 0 10 10" className="tri" aria-hidden><path d="M0 0h10v10z" fill={color} /></svg>
)

// Google Analytics / Ads. Solo se activa si hay identificadores en las variables de entorno.
const { VITE_GA_ID: GA, VITE_ADS_ID: ADS, VITE_ADS_CONV_FORMULARIO: CONV_FORM, VITE_ADS_CONV_WHATSAPP: CONV_WA } = import.meta.env

declare global { interface Window { dataLayer?: unknown[] } }

function gtag(..._args: unknown[]) {
  // gtag exige el objeto "arguments", no un arreglo.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments)
}

export function iniciarMedicion() {
  if (!GA && !ADS) return
  window.dataLayer = window.dataLayer ?? []
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA || ADS}`
  document.head.append(s)
  gtag('js', new Date())
  if (GA) gtag('config', GA)
  if (ADS) gtag('config', ADS)

  // Un solo escucha para toda la página, igual que los data-track del sitio actual.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest('a')
    if (!a) return
    if (a.href.includes('wa.me/')) {
      gtag('event', 'contacto_whatsapp', { link_url: a.href })
      if (CONV_WA) gtag('event', 'conversion', { send_to: CONV_WA })
    } else if (a.href.startsWith('tel:')) gtag('event', 'clic_telefono')
    else if (a.href.startsWith('mailto:')) gtag('event', 'clic_correo')
    else if (a.hash === '#cotizar') gtag('event', 'clic_cotizar')
    else gtag('event', 'select_content', { item_id: a.textContent?.trim().slice(0, 60) })
  })
}

export function registrarSolicitud() {
  gtag('event', 'generate_lead')
  if (CONV_FORM) gtag('event', 'conversion', { send_to: CONV_FORM })
}

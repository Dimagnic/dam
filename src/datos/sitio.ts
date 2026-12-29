// Todo el contenido de la página vive aquí: textos, enlaces, marcas y sectores.
export const BASE = 'https://d-a-m.mx'
export const CONTACTO = {
  telefono: '(+52) 55 5305 3309',
  telefonoHref: 'tel:+525553053309',
  whatsapp: '56 3727 7118',
  whatsappNumero: '525637277118',
  correo: 'info@d-a-m.mx',
  horario: 'Lunes a viernes, de 8:00 a 18:00 h',
  linkedin: 'https://www.linkedin.com/company/dammexico',
}
export const wa = (texto = 'Hola, necesito ayuda') =>
  `https://wa.me/${CONTACTO.whatsappNumero}?text=${encodeURIComponent(texto)}`

type Enlace = { nombre: string; href: string }
export type Marca = {
  id: string; nombre: string; texto: string; color: string
  foto: string; logo: string; href: string; hijos: Enlace[]
}

const p = (ruta: string) => `${BASE}${ruta}`

// Los colores son los cuatro triángulos del logotipo de DAM, en su orden.
export const MARCAS: Marca[] = [
  {
    id: 'bradley', nombre: 'Bradley', color: '#27b1bf',
    texto: 'Accesorios para sanitarios públicos, lavamanos y equipo de seguridad industrial.',
    foto: 'marca-bradley.jpg', logo: 'logo-bradley.webp', href: p('/marcas/bradley/'),
    hijos: [
      { nombre: 'Accesorios para baño', href: p('/accesorios-para-bano/') },
      { nombre: 'Grifería y lavamanos', href: p('/griferia-comercial/') },
      { nombre: 'Mamparas Bradley Mills', href: p('/mamparas-bradley-mills/') },
      { nombre: 'Equipo de emergencia', href: p('/equipo-de-emergencia/') },
      { nombre: 'Lockers de plástico', href: p('/productos/lockers/') },
    ],
  },
  {
    id: 'modumex', nombre: 'Modumex', color: '#f07f1b',
    texto: 'Mamparas sanitarias, lockers, puertas de alto tráfico y más.',
    foto: 'marca-modumex.jpg', logo: 'logo-modumex.png', href: p('/marcas/modumex/'),
    hijos: [
      { nombre: 'Mamparas Leeder', href: p('/productos/mamparas-sanitarias/leeder/') },
      { nombre: 'Mamparas Superior 2.0', href: p('/productos/mamparas-sanitarias/superior/') },
      { nombre: 'Mamparas Touchless', href: p('/productos/mamparas-sanitarias/touchless/') },
      { nombre: 'Puertas', href: p('/productos/puertas/') },
      { nombre: 'Lockers', href: p('/productos/lockers/') },
    ],
  },
  {
    id: 'ts', nombre: 'T&S Brass', color: '#e2101c',
    texto: 'Grifería para cocina industrial, hospitales, laboratorios y escuelas.',
    foto: 'marca-ts.jpg', logo: 'logo-ts.png', href: p('/marcas/ts/'),
    hijos: [{ nombre: 'Grifería T&S Brass', href: p('/marcas/ts/') }],
  },
  {
    id: 'watts', nombre: 'Watts', color: '#1f9a3c',
    texto: 'Válvulas reductoras de presión, de control automático y mezcladoras termostáticas.',
    foto: 'marca-watts.webp', logo: 'logo-watts.webp', href: p('/marcas/watts/'),
    hijos: [
      { nombre: 'Control automático', href: p('/productos/valvulas-de-control-automatico/') },
      { nombre: 'Reductoras de presión', href: p('/productos/valvulas-reductoras-de-presion/') },
      { nombre: 'Mezcladoras termostáticas', href: p('/productos/valvulas-mezcladoras-termostaticas/') },
    ],
  },
]

export const NAV: Enlace[] = [
  { nombre: 'Empresa', href: p('/empresa/') },
  { nombre: 'Stock de accesorios', href: p('/stock/') },
  { nombre: 'Casos de éxito', href: p('/casos-de-exito/') },
  { nombre: 'Blog', href: p('/blog/') },
  { nombre: 'Contacto', href: '#cotizar' },
]

export const ACCESOS: Enlace[] = [
  { nombre: 'Consultar stock', href: p('/stock/') },
  { nombre: 'Catálogos y fichas técnicas', href: p('/catalogos/') },
  { nombre: 'Casos de éxito', href: p('/casos-de-exito/') },
  { nombre: 'Todos los productos', href: p('/productos/') },
]

export type Linea = Enlace & { id: string; foto: string; texto: string; agua?: boolean }
export const LINEAS: Linea[] = [
  { id: 'mamparas', nombre: 'Mamparas sanitarias', foto: 'linea-mamparas.jpg', href: p('/mamparas-sanitarias/'), texto: 'Modumex Leeder, Superior 2.0 y Touchless, y mamparas Bradley Mills.' },
  { id: 'accesorios', nombre: 'Accesorios de baño', foto: 'linea-accesorios.jpg', href: p('/accesorios-para-bano/'), texto: 'Accesorios Bradley, con existencias para entrega inmediata.' },
  { id: 'lavamanos', nombre: 'Lavamanos y grifería', foto: 'linea-lavamanos.jpg', href: p('/productos/lavamanos-y-griferia/'), texto: 'Lavamanos de alto uso y grifería comercial.' },
  { id: 'emergencia', nombre: 'Emergencia', foto: 'linea-emergencia.jpg', href: p('/equipo-de-emergencia/'), texto: 'Lavaojos y regaderas de emergencia para industria.', agua: true },
  { id: 'lockers', nombre: 'Lockers', foto: 'linea-lockers.jpg', href: p('/productos/lockers/'), texto: 'Lockers Modumex y lockers de plástico Bradley.' },
  { id: 'puertas', nombre: 'Puertas', foto: 'linea-puertas.jpg', href: p('/productos/puertas/'), texto: 'Puertas de alto tráfico Modumex.' },
  { id: 'valvulas', nombre: 'Válvulas', foto: 'marca-watts.webp', href: p('/marcas/watts/'), texto: 'Válvulas Watts de control automático, reductoras y mezcladoras.' },
]

export type Sector = Enlace & { id: string; foto: string; texto: string; color: string; posicion?: string }
export const SECTORES: Sector[] = [
  { id: 'corporativo', nombre: 'Corporativo', color: '#2a4aa0', foto: 'sector-corporativo.jpg', href: p('/sectores/corporativo/'), texto: 'Sanitarios de oficina durables y de bajo costo de mantenimiento.' },
  { id: 'industria', nombre: 'Industria', color: '#b4610f', foto: 'sector-industria.jpg', href: p('/sectores/industria/'), texto: 'Lavaojos, regaderas de emergencia, lockers y lavamanos de alto uso.', posicion: '70% 50%' },
  { id: 'salud', nombre: 'Salud y laboratorio', color: '#0f7a6e', foto: 'sector-salud.jpg', href: p('/sectores/salud-y-laboratorio/'), texto: 'Grifería T&S Brass y equipo para hospitales y laboratorios.', posicion: '62% 50%' },
  { id: 'educacion', nombre: 'Educación', color: '#5b4b9a', foto: 'sector-educacion.jpg', href: p('/sectores/educacion/'), texto: 'Mamparas y accesorios resistentes al uso diario de escuelas.', posicion: '20% 50%' },
  { id: 'cocina', nombre: 'Cocina industrial', color: '#a33a4f', foto: 'sector-cocina.jpg', href: p('/sectores/cocina-industrial/'), texto: 'Grifería para cocina industrial y baños de clientes y personal.' },
  { id: 'agua', nombre: 'Redes de agua y protección contra incendios', color: '#1b6fa8', foto: 'marca-watts.webp', href: p('/sectores/redes-de-agua/'), texto: 'Válvulas Watts para redes de agua, tanques, bombeo y sistemas contra incendio.' },
]

export const PASOS = [
  { titulo: 'Asesoría', texto: 'Revisamos tu proyecto y te recomendamos el producto adecuado.' },
  { titulo: 'Cotización', texto: 'Propuesta clara con modelos, cantidades y tiempos de entrega.' },
  { titulo: 'Suministro e instalación', texto: 'Entrega en obra e instalación de los productos que suministramos, en todo México.' },
  { titulo: 'Seguimiento', texto: 'Refacciones, garantías y reposición de accesorios.' },
]

export const FAQ = [
  { p: '¿Qué marcas distribuye DAM Acabados Modernos?', r: 'DAM Acabados Modernos es distribuidor oficial en México de Bradley, Modumex, T&S Brass y Watts: accesorios para baño, mamparas sanitarias, lavaojos y regaderas de emergencia, lockers, puertas, grifería para cocinas comerciales, válvulas reductoras de presión y más.' },
  { p: '¿DAM Acabados Modernos instala los productos?', r: 'Sí. Ofrecemos suministro e instalación de los productos que vendemos, en proyectos corporativos, industriales e institucionales de todo México.' },
  { p: '¿Hacen envíos a todo México?', r: 'Sí. Desde nuestras bodegas en distintos puntos de la República coordinamos envíos, entregas en obra e instalaciones en cualquier estado del país.' },
  { p: '¿Cómo solicito una cotización?', r: 'Envíanos tu lista de productos o tus planos desde el formulario de cotización, por WhatsApp al 56 3727 7118 o a info@d-a-m.mx. Un asesor te responde con modelos, cantidades y tiempos de entrega.' },
  { p: '¿Tienen productos en stock?', r: 'Sí. Manejamos accesorios Bradley con existencias para entrega inmediata; puedes consultar la disponibilidad en la página de Stock de accesorios.' },
  { p: '¿Cuánto tardan los productos bajo pedido?', r: 'Depende de la marca y del modelo; te damos un tiempo estimado en la cotización. Los tiempos de entrega son estimados y pueden variar según la disponibilidad del fabricante, la logística y el destino; no representan un compromiso ni una obligación para DAM Acabados Modernos ni para los fabricantes.' },
  { p: '¿Cuál es su horario de atención?', r: 'Lunes a viernes, 8:00 a 18:00 h. Atendemos por teléfono al 55 5305 3309, por WhatsApp y por correo.' },
]

export const PIE: { titulo: string; enlaces: Enlace[] }[] = [
  {
    titulo: 'Productos',
    enlaces: [
      { nombre: 'Mamparas sanitarias', href: p('/mamparas-sanitarias/') },
      { nombre: 'Accesorios para baño', href: p('/accesorios-para-bano/') },
      { nombre: 'Grifería comercial', href: p('/griferia-comercial/') },
      { nombre: 'Equipo de emergencia', href: p('/equipo-de-emergencia/') },
      { nombre: 'Válvulas', href: p('/marcas/watts/') },
      { nombre: 'Todas las categorías', href: p('/productos/?ver=todo') },
      { nombre: 'Stock disponible', href: p('/stock/') },
      { nombre: 'Fichas técnicas y catálogos', href: p('/catalogos/') },
    ],
  },
  { titulo: 'Marcas', enlaces: MARCAS.map(({ nombre, href }) => ({ nombre, href })) },
  {
    titulo: 'Empresa',
    enlaces: [
      { nombre: 'Nosotros', href: p('/empresa/') },
      { nombre: 'Casos de éxito', href: p('/casos-de-exito/') },
      { nombre: 'Blog', href: p('/blog/') },
      { nombre: 'Contacto', href: p('/contacto/') },
    ],
  },
]

export const ESTADOS = ['Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México', 'Coahuila de Zaragoza', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas']

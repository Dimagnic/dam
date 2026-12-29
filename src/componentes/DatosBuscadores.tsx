import { BASE, CONTACTO, FAQ, MARCAS } from '../datos/sitio'

// Datos estructurados para Google, generados del mismo contenido que se ve en la página.
const datos = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'HomeAndConstructionBusiness', '@id': `${BASE}/#organization`,
      name: 'DAM – Distribuidora de Acabados Modernos', url: `${BASE}/`,
      telephone: '+525553053309', email: CONTACTO.correo, foundingDate: '2012', priceRange: 'Sobre cotización',
      address: { '@type': 'PostalAddress', addressLocality: 'Miguel Hidalgo', addressRegion: 'Ciudad de México', addressCountry: 'MX' },
      areaServed: { '@type': 'Country', name: 'México' },
      openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
      brand: MARCAS.map((m) => ({ '@type': 'Brand', name: m.nombre })),
      sameAs: [CONTACTO.linkedin],
    },
    {
      '@type': 'FAQPage', '@id': `${BASE}/#faq`,
      mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
    },
  ],
}

export default function DatosBuscadores() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, '\\u003c') }} />
}

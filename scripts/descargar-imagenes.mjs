// Descarga las imágenes del sitio actual de DAM a public/img.
// Corre solo antes de "npm run dev" y "npm run build"; se salta las que ya existen.
// Si alguna falla no detiene nada: la página usa la dirección original.
import { mkdir, readFile, writeFile, access } from 'node:fs/promises'

const raiz = new URL('..', import.meta.url)
const lista = JSON.parse(await readFile(new URL('src/datos/imagenes.json', raiz), 'utf8'))
const carpeta = new URL('public/img/', raiz)
await mkdir(carpeta, { recursive: true })

let nuevas = 0
const fallidas = []
await Promise.all(
  Object.entries(lista).map(async ([nombre, url]) => {
    const destino = new URL(nombre, carpeta)
    if (await access(destino).then(() => true, () => false)) return
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
      if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(String(r.status))
      await writeFile(destino, Buffer.from(await r.arrayBuffer()))
      nuevas++
    } catch {
      fallidas.push(nombre)
    }
  }),
)
console.log(`Imágenes: ${nuevas} nuevas, ${fallidas.length} sin descargar${fallidas.length ? ` (${fallidas.join(', ')})` : ''}`)

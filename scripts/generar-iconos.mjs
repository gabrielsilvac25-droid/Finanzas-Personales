// Genera íconos PNG placeholder (violeta/oscuro con un "$") sin dependencias.
// Encoder PNG mínimo usando zlib nativo. Ejecuta: node scripts/generar-iconos.mjs
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { Buffer } from 'node:buffer'

mkdirSync('public', { recursive: true })

// CRC32 para los chunks PNG
const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(td), 0)
  return Buffer.concat([len, td, crc])
}
function png(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  // filtro 0 al inicio de cada fila
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = deflateSync(raw)
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// Dibuja el ícono en un buffer RGBA
function dibujar(size, { maskable = false } = {}) {
  const buf = Buffer.alloc(size * size * 4)
  const violeta = [139, 92, 246]
  const fondo = [13, 14, 18]
  const blanco = [237, 237, 240]
  const r = size * 0.22 // radio de esquinas (ignorado si maskable, llena todo)
  const cx = size / 2
  const cy = size / 2

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      // Esquinas redondeadas (solo si no es maskable; maskable necesita relleno completo)
      let dentro = true
      if (!maskable) {
        const dx = Math.max(r - x, x - (size - r), 0)
        const dy = Math.max(r - y, y - (size - r), 0)
        if (dx > 0 && dy > 0 && Math.hypot(dx, dy) > r) dentro = false
      }
      let col = dentro ? violeta : [fondo[0], fondo[1], fondo[2], 0]

      // Monograma "F" (Finanzas): asta vertical + dos brazos horizontales
      const w = size * 0.08 // grosor del trazo
      const izq = cx - size * 0.13 // posición de la asta vertical
      const top = cy - size * 0.2
      const bot = cy + size * 0.2
      const asta = Math.abs(x - izq) < w / 2 && y > top - w / 2 && y < bot + w / 2
      const brazoSup = Math.abs(y - top) < w / 2 && x > izq - w / 2 && x < izq + size * 0.28
      const brazoMed = Math.abs(y - cy) < w / 2 && x > izq - w / 2 && x < izq + size * 0.2
      if (dentro && (asta || brazoSup || brazoMed)) col = blanco

      buf[i] = col[0]
      buf[i + 1] = col[1]
      buf[i + 2] = col[2]
      buf[i + 3] = col.length > 3 ? col[3] : 255
    }
  }
  return buf
}

function guardar(nombre, size, opts) {
  writeFileSync(`public/${nombre}`, png(size, size, dibujar(size, opts)))
  console.log('->', nombre)
}

guardar('icon-192.png', 192)
guardar('icon-512.png', 512)
guardar('icon-maskable.png', 512, { maskable: true })
guardar('apple-touch-icon.png', 180)
console.log('Íconos generados en /public')

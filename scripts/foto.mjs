// Prende le foto da  foto-originali/<id-collezione>/<nome>.jpg
// e crea le versioni leggere in  public/foto/<id-collezione>/<nome>.webp  (grande),  <nome>-m.webp  (media) e  <nome>-p.webp  (piccola).
// I metadati (posizione GPS compresa) vengono tolti.
import { readdir, mkdir } from 'node:fs/promises'
import { join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const radice = fileURLToPath(new URL('..', import.meta.url))
const origine = join(radice, 'foto-originali')
const uscita = join(radice, 'public', 'foto')

// Le borse della cartella "colora" diventano in bianco e nero e luminose: il colore lo mette il sito.
async function grigio(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const luce = []
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i + 1] = data[i + 2] = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]
    if (data[i + 3] > 200) luce.push(data[i])
  }
  luce.sort((a, b) => a - b)
  const buio = luce[Math.floor(luce.length * 0.01)], chiaro = luce[Math.floor(luce.length * 0.93)]
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.max(0, Math.min(1, (data[i] - buio) / (chiaro - buio)))
    data[i] = data[i + 1] = data[i + 2] = 255 * (0.16 + 0.84 * v)
  }
  return sharp(data, { raw: info })
}

for (const cartella of await readdir(origine, { withFileTypes: true })) {
  if (!cartella.isDirectory()) continue
  await mkdir(join(uscita, cartella.name), { recursive: true })
  for (const file of await readdir(join(origine, cartella.name))) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) continue
    const nome = parse(file).name
    if (nome.endsWith('-ritaglio')) continue // borse senza sfondo: tenute da parte, il sito non le usa
    const percorso = join(origine, cartella.name, file)
    const foto = cartella.name === 'colora' ? sharp(await (await grigio(percorso)).png().toBuffer()) : sharp(percorso).rotate()
    const base = join(uscita, cartella.name, nome)
    const salva = (width, quality, coda) => foto.clone().resize({ width, withoutEnlargement: true }).webp({ quality, effort: 6 }).toFile(`${base}${coda}.webp`)
    await salva(1100, 76, '')
    if (cartella.name !== 'colora') {
      if (cartella.name !== 'tessuti') await salva(820, 76, '-m')
      await salva(560, 74, '-p')
    }
    console.log(`ok  ${cartella.name}/${nome}`)
  }
}

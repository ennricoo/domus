// Prende le foto da  foto-originali/<id-collezione>/<nome>.jpg
// e crea le versioni leggere in  public/foto/<id-collezione>/ :  <nome>  (grande),  <nome>-m  (media) e  <nome>-p  (piccola).
// Ogni versione esce in tre formati: AVIF, WebP e JPG. Il browser prende il primo che sa leggere (vedi src/componenti/Foto.vue).
// Dei tessuti la grande esce solo in WebP: sul sito si vede la piccola, la grande serve alla sitemap per Google.
// Le immagini senza sfondo (cartella "colora" e gomitolo.png) al posto del JPG hanno il PNG, che tiene la trasparenza.
// I metadati (posizione GPS compresa) vengono tolti.
import { existsSync } from 'node:fs'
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

async function salva(foto, file, trasparente, qualita = 76) {
  await Promise.all([
    foto.clone().avif({ quality: qualita - 24, effort: 5 }).toFile(`${file}.avif`),
    foto.clone().webp({ quality: qualita, effort: 6 }).toFile(`${file}.webp`),
    trasparente
      ? foto.clone().png({ palette: true, quality: 90, effort: 9 }).toFile(`${file}.png`)
      : foto.clone().jpeg({ quality: qualita + 2, mozjpeg: true }).toFile(`${file}.jpg`),
  ])
}

for (const cartella of await readdir(origine, { withFileTypes: true })) {
  if (!cartella.isDirectory()) continue
  await mkdir(join(uscita, cartella.name), { recursive: true })
  for (const file of await readdir(join(origine, cartella.name))) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) continue
    const nome = parse(file).name
    if (nome.endsWith('-ritaglio')) continue // borse senza sfondo: tenute da parte, il sito non le usa
    const percorso = join(origine, cartella.name, file)
    const colora = cartella.name === 'colora'
    // Si parte da una copia già ridotta: gli originali enormi si aprono una volta sola
    const { data, info } = await (colora ? await grigio(percorso) : sharp(percorso).rotate().flatten({ background: '#fff' }))
      .resize({ width: 1100, withoutEnlargement: true }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })
    const foto = sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    const base = join(uscita, cartella.name, nome)
    const tessuto = cartella.name === 'tessuti'
    const lavori = [tessuto ? foto.clone().webp({ quality: 76, effort: 6 }).toFile(`${base}.webp`) : salva(foto, base, colora)]
    if (!colora) {
      if (!tessuto) lavori.push(salva(foto.clone().resize({ width: 820, withoutEnlargement: true }), `${base}-m`))
      lavori.push(salva(foto.clone().resize({ width: 560, withoutEnlargement: true }), `${base}-p`, false, 74))
    }
    await Promise.all(lavori)
    console.log(`ok  ${cartella.name}/${nome}`)
  }
}

// Il gomitolo del marchio sta fuori dalle cartelle
const gomitolo = join(origine, 'gomitolo.png')
if (existsSync(gomitolo)) {
  await salva(sharp(gomitolo).resize({ width: 420, withoutEnlargement: true }), join(radice, 'public', 'gomitolo'), true, 82)
  console.log('ok  gomitolo')
}

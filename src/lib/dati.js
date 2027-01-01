// Tutti i contenuti arrivano dai file JSON in src/data.
// Ogni file dentro src/data/collezioni viene caricato da solo: per aggiungere una collezione basta crearne uno.
import sito from '../data/sito.json'
import tuttiITessuti from '../data/tessuti.json'

const file = import.meta.glob('../data/collezioni/*.json', { eager: true, import: 'default' })
const base = import.meta.env.BASE_URL

// Ogni foto c'è in tre formati: AVIF, WebP e, per chi non legge gli altri due, JPG. Li crea "npm run foto", li sceglie Foto.vue
const formati = (crea) => ({ avif: crea('avif'), webp: crea('webp'), jpg: crea('jpg') })

// Le stesse foto in tre grandezze: "foto" è cartella/nome
const misure = (foto) => formati((f) => ['-p 560w', '-m 820w', ' 1100w'].map((m) => `${base}foto/${foto}${m.replace(' ', `.${f} `)}`).join(', '))

export const collezioni = Object.values(file)
  .sort((a, b) => b.anno - a.anno || (a.ordine ?? 99) - (b.ordine ?? 99)) // prima gli anni più recenti
  .map((c) => ({
    ...c,
    pezzi: c.pezzi.map((p) => ({
      ...p,
      collezione: c.id,
      chiave: `${c.id}/${p.id}`,
      grande: `${base}foto/${c.id}/${p.foto}.jpg`,
      piccola: `${base}foto/${c.id}/${p.foto}-p.jpg`,
      misure: misure(`${c.id}/${p.foto}`),
    })),
  }))

// Le collezioni divise per anno: [{ anno: 2026, collezioni: [autunno, estate…] }]
export const anni = [...new Set(collezioni.map((c) => c.anno))].map((anno) => ({ anno, collezioni: collezioni.filter((c) => c.anno === anno) }))

// In home vanno solo quelle dell'anno più recente, le altre restano nella galleria
export const { anno: annoNuovo, collezioni: nuove } = anni[0]

export const pezzi = collezioni.flatMap((c) => c.pezzi)
export { sito }

const tutti = tuttiITessuti.map((t) => (t.foto ? { ...t, piccola: formati((f) => `${base}foto/tessuti/${t.foto}-p.${f}`) } : t))
// Nell'enciclopedia entrano i tessuti con una foto vera (campo "foto") e quelli che la aspettano ("fotoInArrivo": true).
export const tessuti = tutti.filter((t) => t.foto || t.fotoInArrivo)

export const trovaTessuto = (id) => tessuti.find((t) => t.id === id)
// Il nome si scrive anche per i tessuti ancora senza foto
export const nomeTessuto = (id) => tutti.find((t) => t.id === id)?.nome ?? id
// I materiali con cui si può fare una borsa: campo "possibili" del pezzo
export const possibiliDi = (pezzo) => (pezzo?.possibili ?? []).map((id) => tutti.find((t) => t.id === id)).filter(Boolean)
// Le borse che si possono avere in un materiale: prima quelle che in foto sono fatte proprio così
export const pezziCon = (id) => [...pezzi.filter((p) => p.materiali?.includes(id)), ...pezzi.filter((p) => !p.materiali?.includes(id) && p.possibili?.includes(id))]
// Il gomitolo non ha sfondo: al posto del JPG c'è il PNG
export const gomitolo = `${base}gomitolo.png`
export const misureGomitolo = { avif: `${base}gomitolo.avif`, webp: `${base}gomitolo.webp` }

export const numeroWhatsapp = String(sito.whatsapp ?? '').replace(/\D/g, '')
// Senza testo apre la chat vuota
export const linkWhatsapp = (testo = '') =>
  numeroWhatsapp ? `https://wa.me/${numeroWhatsapp}${testo && `?text=${encodeURIComponent(testo)}`}` : null

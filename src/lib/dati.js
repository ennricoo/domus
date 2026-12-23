// Tutti i contenuti arrivano dai file JSON in src/data.
// Ogni file dentro src/data/collezioni viene caricato da solo: per aggiungere una collezione basta crearne uno.
import sito from '../data/sito.json'
import tuttiITessuti from '../data/tessuti.json'

const file = import.meta.glob('../data/collezioni/*.json', { eager: true, import: 'default' })
const base = import.meta.env.BASE_URL

export const collezioni = Object.values(file)
  .sort((a, b) => b.anno - a.anno || (a.ordine ?? 99) - (b.ordine ?? 99)) // prima gli anni più recenti
  .map((c) => ({
    ...c,
    pezzi: c.pezzi.map((p) => ({
      ...p,
      collezione: c.id,
      chiave: `${c.id}/${p.id}`,
      grande: `${base}foto/${c.id}/${p.foto}.webp`,
      piccola: `${base}foto/${c.id}/${p.foto}-p.webp`,
      misure: ['-p 560w', '-m 820w', ' 1100w'].map((m) => `${base}foto/${c.id}/${p.foto}${m.replace(' ', '.webp ')}`).join(', '),
    })),
  }))

// Le collezioni divise per anno: [{ anno: 2026, collezioni: [autunno, estate…] }]
export const anni = [...new Set(collezioni.map((c) => c.anno))].map((anno) => ({ anno, collezioni: collezioni.filter((c) => c.anno === anno) }))

// In home vanno solo quelle dell'anno più recente, le altre restano nella galleria
export const { anno: annoNuovo, collezioni: nuove } = anni[0]

export const pezzi = collezioni.flatMap((c) => c.pezzi)
export { sito }

// Nell'enciclopedia entrano solo i tessuti con una foto vera (campo "foto").
export const tessuti = tuttiITessuti
  .filter((t) => t.foto)
  .map((t) => ({ ...t, grande: `${base}foto/tessuti/${t.foto}.webp`, piccola: `${base}foto/tessuti/${t.foto}-p.webp` }))

export const trovaTessuto = (id) => tessuti.find((t) => t.id === id)
export const pezziCon = (id) => pezzi.filter((p) => p.materiali?.includes(id))
export const gomitolo = `${base}gomitolo.webp`

export const numeroWhatsapp = String(sito.whatsapp ?? '').replace(/\D/g, '')
export const linkWhatsapp = (testo) =>
  numeroWhatsapp ? `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(testo)}` : null

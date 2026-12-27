// Le scelte del percorso in home: modello, colore, filo, richiesta.
// Restano anche se nel frattempo si va a guardare un tessuto e si torna indietro.
import { computed, reactive } from 'vue'
import colori from '../data/colori.json'
import { nomeTessuto, nuove, pezzi, possibiliDi, tessuti } from './dati'
import { scendi } from './movimento'
import { descriviScelte } from './prenota'

export const MODELLO = 0
export const COLORE = 1
export const FILO = 2
export const RICHIESTA = 3

// "percorso": false in un pezzo lo tiene fuori, per esempio la pallina di Natale che non è una borsa
export const borse = nuove.flatMap((c) => c.pezzi).filter((p) => p.percorso !== false)

export const scelte = reactive({ passo: MODELLO, chiave: '', colore: '', filo: '', nome: '', nota: '', provato: '' }) // colore vuoto = come in foto, filo vuoto = consigliami tu, provato = il colore toccato sulla clutch

export const borsa = computed(() => pezzi.find((p) => p.chiave === scelte.chiave)) // tra tutti i pezzi: dalle Collezioni si può arrivare anche con uno che qui non è in elenco
export const tinta = computed(() => colori.colori.find((c) => c.nome === scelte.colore))
export const nomeFilo = computed(() => scelte.filo && nomeTessuto(scelte.filo))
// Se della borsa si sanno i materiali possibili si propongono quelli, altrimenti tutta l'enciclopedia
export const fili = computed(() => (possibiliDi(borsa.value).length ? possibiliDi(borsa.value) : tessuti))
const cambia = (cosa) => !!borsa.value?.cambia?.includes(cosa)

// Il colore si salta se di quella borsa non si può cambiare. Il filo no: se è solo il suo, il passo lo dice e si va avanti.
// Chi non è una borsa, come la pallina di Natale, va dritto alla richiesta
export const siSalta = (passo) => !!borsa.value && ((passo === COLORE && !cambia('colore')) || (passo === FILO && borsa.value.percorso === false))
export const filoFisso = computed(() => !cambia('filo'))

export function vai(passo) {
  while (siSalta(passo)) passo++
  scelte.passo = passo
}
export function scegliBorsa(p) {
  if (p.chiave !== scelte.chiave) {
    scelte.colore = p.cambia?.includes('colore') ? scelte.provato : ''
    scelte.filo = ''
  }
  scelte.chiave = p.chiave
  vai(COLORE)
}
// "Richiedi" in Collezioni e in Tessuti: porta al percorso della pagina iniziale, al primo passo ancora da decidere
export async function richiedi(router, pezzo, { colore = '', filo = '', nome = '', nota = '' } = {}) {
  scegliBorsa(pezzo)
  Object.assign(scelte, { colore, filo, nome: nome || scelte.nome, nota: nota || scelte.nota })
  vai(filo ? RICHIESTA : colore ? FILO : COLORE)
  return vaiAlPercorso(router)
}
// "Richiedi" del menu e della prima schermata: porta al percorso, al punto in cui era rimasto
export async function vaiAlPercorso(router) {
  if (router.currentRoute.value.name === 'home') scendi('#percorso')
  else await router.push({ path: '/', query: { a: 'percorso' } })
  document.querySelector('#percorso h3')?.focus({ preventScroll: true })
}
export function ricomincia() {
  Object.assign(scelte, { passo: MODELLO, chiave: '', colore: '', filo: '', nota: '', provato: '' })
}

export const dettagli = computed(() => [descriviScelte(borsa.value, scelte.colore, scelte.filo), scelte.nota.trim()].filter(Boolean).join(' '))

// Chi non ha ancora un modello risponde a due domande: qui si trovano le borse più adatte
export const occasioni = [['giorni', 'Tutti i giorni'], ['sera', 'Una serata'], ['mare', 'Il mare'], ['regalo', 'Un regalo']]
export const modi = [['mano', 'In mano'], ['spalla', 'In spalla'], ['', 'È uguale']]
export const consiglia = (occasione, modo) =>
  borse
    .map((p) => ({ p, punti: (p.occasioni?.includes(occasione) ? 2 : 0) + (modo && p.porto === modo ? 1 : 0) }))
    .sort((a, b) => b.punti - a.punti)
    .slice(0, 2)
    .map((x) => x.p)

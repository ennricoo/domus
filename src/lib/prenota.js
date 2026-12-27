import { reactive } from 'vue'
import { collezioni, nomeTessuto } from './dati'

// La finestra ha due viste: "scheda" racconta la borsa e fa scegliere colore e materiale, "modulo" prepara il messaggio.
// Senza una borsa (chiave vuota) il modulo serve a fare una domanda. viste = colore e materiale sono stati davvero mostrati, e vanno nel messaggio.
export const prenota = reactive({ aperta: false, vista: 'modulo', viste: false, chiave: '', colore: '', filo: '', nota: '', volta: 0 })

export function apriPrenota({ pezzo = null, colore = '', filo = '', nota = '', viste = !!(colore || filo) } = {}) {
  Object.assign(prenota, { aperta: true, vista: 'modulo', viste, chiave: pezzo?.chiave ?? '', colore, filo, nota, volta: prenota.volta + 1 })
}
export function apriScheda(pezzo) {
  apriPrenota({ pezzo, viste: true })
  prenota.vista = 'scheda'
}
export const apriDomanda = () => apriPrenota()

export function collezioneDi(pezzo) {
  const c = collezioni.find((c) => c.id === pezzo.collezione)
  return `${c.nome} ${c.anno}`
}

// Colore e filo detti a parole: colore vuoto = come in foto, filo vuoto = consigliami tu
export const descriviScelte = (pezzo, colore, filo) => [
  pezzo?.cambia?.includes('colore') && (colore ? `La vorrei in color ${colore}.` : 'La vorrei nel colore della foto.'),
  pezzo?.cambia?.includes('filo') && (filo ? `Per il filo pensavo a "${nomeTessuto(filo)}".` : 'Per il filo consigliami tu.'),
].filter(Boolean).join(' ')

// Il messaggio che arriva su WhatsApp: lo usano "Fammi una domanda" e il percorso in home
export function scriviMessaggio({ pezzo, nome = '', nota = '' }) {
  const chi = nome.trim() ? `Ciao, sono ${nome.trim()}!` : 'Ciao!'
  if (!pezzo) return `${chi} ${nota.trim() ? `Avrei una domanda: ${nota.trim()}` : 'Avrei una domanda sulle tue borse.'}`
  const cosa = `Vorrei richiedere "${pezzo.nome}" (${pezzo.tipo.toLowerCase()}, collezione ${collezioneDi(pezzo)}).`
  return [chi, cosa, nota.trim()].filter(Boolean).join(' ')
}

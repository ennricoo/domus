import { reactive } from 'vue'
import { collezioni, nomeTessuto } from './dati'

// La finestra con la scheda di una borsa. chiave = quale borsa, volta = quante volte si è aperta
export const prenota = reactive({ aperta: false, chiave: '', volta: 0 })
export const apriScheda = (pezzo) => Object.assign(prenota, { aperta: true, chiave: pezzo.chiave, volta: prenota.volta + 1 })

function collezioneDi(pezzo) {
  const c = collezioni.find((c) => c.id === pezzo.collezione)
  return `${c.nome} ${c.anno}`
}

// Quello che sta al posto del nome del colore quando si tocca "Sono indeciso"
export const INDECISO = 'sono indeciso'
const diColore = (colore) => (colore === INDECISO ? 'Sul colore ho ancora qualche dubbio: mi aiuti a scegliere?' : colore ? `La vorrei in color ${colore}.` : 'La vorrei nel colore della foto.')

// Filo e colore detti a parole: colore vuoto = come in foto, filo vuoto = consigliami tu
export const descriviScelte = (pezzo, colore, filo) => [
  pezzo?.cambia?.includes('filo') && (filo ? `Per il materiale pensavo a "${nomeTessuto(filo)}".` : 'Per il materiale consigliami tu.'),
  pezzo?.cambia?.includes('colore') && diColore(colore),
].filter(Boolean).join(' ')

// Il messaggio che arriva su WhatsApp: lo scrive il percorso in home
export function scriviMessaggio({ pezzo, nome = '', nota = '' }) {
  const chi = nome.trim() ? `Ciao, sono ${nome.trim()}!` : 'Ciao!'
  if (!pezzo) return chi
  const cosa = `Vorrei richiedere "${pezzo.nome}" (${pezzo.tipo.toLowerCase()}, collezione ${collezioneDi(pezzo)}).`
  return [chi, cosa, nota.trim()].filter(Boolean).join(' ')
}

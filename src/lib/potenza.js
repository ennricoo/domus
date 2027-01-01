// Alleggerisce le animazioni un gradino alla volta sui dispositivi che faticano.
// 0: tutto. 1: meno cose che volano. 2: ferme le animazioni continue e la borsa 3D quando nessuno la tocca. 3: solo l'essenziale.
// Ogni gradino aggiunge a <html> una classe (leggero-1, leggero-2, leggero-3) che i componenti usano nel loro CSS.
// Per vedere un gradino: aggiungere ?leggero=2 all'indirizzo
import { ref } from 'vue'

const LENTO = 40 // millisecondi per fotogramma: sotto i 25 al secondo si vede che va a scatti
const PAZIENZA = 1200 // per quanto deve andare lento prima di scendere di un gradino

const scelto = new URLSearchParams(location.search).get('leggero')
function partenza() {
  if (scelto !== null) return Math.min(3, Math.max(0, +scelto || 0))
  let prima = 0
  try { prima = +sessionStorage.getItem('leggero') || 0 } catch { /* memoria del browser bloccata */ }
  const debole = navigator.connection?.saveData || navigator.deviceMemory <= 3
  return Math.max(prima, debole ? 1 : 0)
}
export const livello = ref(partenza())

function applica() {
  for (const i of [1, 2, 3]) document.documentElement.classList.toggle(`leggero-${i}`, livello.value >= i)
}

let id = 0
let fine = 0
let prima = 0
let fatica = 0
function conta(ora) {
  const dt = ora - prima
  prima = ora
  // Una pausa lunga è una scheda in secondo piano, non un telefono lento
  if (dt < 250) fatica = Math.max(0, fatica + (dt > LENTO ? Math.min(dt, 120) : -dt))
  if (fatica > PAZIENZA) {
    fatica = 0
    livello.value++
    applica()
    try { sessionStorage.setItem('leggero', livello.value) } catch { /* pazienza */ }
  }
  id = ora < fine && livello.value < 3 ? requestAnimationFrame(conta) : 0
}
function ascolta(ms) {
  if (livello.value >= 3) return
  fine = Math.max(fine, performance.now() + ms)
  if (id) return
  prima = performance.now()
  id = requestAnimationFrame(conta)
}

// Controlla mentre la borsa si forma e poi solo quando si scorre
export function sorveglia() {
  applica()
  if (scelto !== null) return
  setTimeout(() => ascolta(6000), 2000)
  addEventListener('scroll', () => ascolta(500), { passive: true, capture: true }) // capture: sente anche le borse che scorrono di lato
}

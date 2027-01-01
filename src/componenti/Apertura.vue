<script setup>
// La prima schermata: sotto al nome una borsetta in 3D cresce un giro alla volta. Il modello è in lib/borsa3d.js.
// Si gira trascinandola, se la tocchi salta e cambia colore.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import dati from '../data/colori.json'
import { gomitolo, misureGomitolo, sito } from '../lib/dati'
import { calma } from '../lib/movimento'
import { livello } from '../lib/potenza'
import { richiedi, scelte, vaiAlPercorso } from '../lib/percorso'
import { prenota } from '../lib/prenota'
import Foto from './Foto.vue'

const props = defineProps({ pezzo: { type: Object, required: true } })
const { colori } = dati
const router = useRouter()
const scena = ref()
const titolo = ref()
const palla = ref() // il gomitolo al posto della O
const piede = ref()
const tela = ref()
const finita = ref(false)
const niente3d = ref(false)
const scelto = ref(0)
const toccata = ref(false)
const colore = computed(() => colori[scelto.value].nome)

let borsa
let ro
let io
let moto
let spento = false
const verticale = matchMedia('(max-width: 640px), (max-width: 899px) and (min-height: 700px)')

function misura() {
  if (!borsa || !scena.value) return
  const w = scena.value.clientWidth
  const h = scena.value.clientHeight
  const t = titolo.value
  const sotto = t.offsetTop + t.offsetHeight
  if (verticale.matches) {
    const fondo = piede.value.offsetTop
    // Di tre quarti la borsa sporge di più a destra e verso il basso: il centro è spostato un filo per farla sembrare in mezzo
    borsa.misura(w, h, { cx: w * 0.488, cy: sotto + (fondo - sotto) * 0.495, largo: w, alto: fondo - sotto })
  } else {
    // Portatili: la borsa è grande, sta davanti al nome e ne copre un pezzo. Con 940 non tocca le scritte ai lati
    const alto = h - sotto + t.offsetHeight * 0.46
    let largo = Math.min(w * 0.57, 940)
    let vera = alto
    if (w >= 1800) { // PC fissi: è più piccola, sta tra le due scritte e resta appoggiata in basso
      const [prima, dopo] = piede.value.children
      largo = Math.min(w * 0.57, dopo.offsetLeft - prima.offsetLeft - prima.offsetWidth - 24)
      vera = Math.min(alto, (largo / 9.9) * 6.2)
    }
    borsa.misura(w, h, { cx: w / 2, cy: h - vera * 0.565, largo, alto })
  }
  if (calma || livello.value >= 2) borsa.fotogramma(0)
}
watch(livello, (l) => borsa?.leggera(l))

function componi() {
  const s = borsa.stato
  moto?.kill()
  gsap.killTweensOf(s)
  finita.value = false
  Object.assign(s, { spinta: 0, salto: 0, schiaccia: 0, onda: 1 })
  const d = borsa.durata
  moto = gsap.timeline()
    .fromTo(s, { t: 0 }, { t: 1, duration: d, ease: 'sine.inOut' })
    .fromTo(s, { giro: -Math.PI - 0.46 }, { giro: -0.46, duration: d + 0.4, ease: 'sine.inOut' }, 0)
    .to(s, { schiaccia: 0.05, duration: 0.22, ease: 'sine.out' }, d - 0.1)
    .to(s, { schiaccia: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' })
    .add(() => (finita.value = true), d + 0.4)
}
function salta(quanto) {
  const s = borsa.stato
  gsap.killTweensOf(s, 'salto,schiaccia')
  gsap.timeline()
    .to(s, { schiaccia: 0.13, duration: 0.12, ease: 'power2.out' })
    .to(s, { schiaccia: -0.08, salto: quanto, duration: 0.28, ease: 'power2.out' })
    .to(s, { salto: 0, duration: 0.26, ease: 'power2.in' })
    .to(s, { schiaccia: 0.12, duration: 0.07 })
    .to(s, { schiaccia: 0, duration: 0.8, ease: 'elastic.out(1.1, 0.35)' })
}
function cambia() {
  const s = borsa.stato
  toccata.value = true
  scelto.value = (scelto.value + 1) % colori.length
  gsap.killTweensOf(s, 'onda')
  borsa.tingi(colori[scelto.value].lana)
  if (calma) {
    s.onda = 1
    return borsa.fotogramma(0)
  }
  gsap.to(s, { onda: 1, duration: 0.95, ease: 'sine.inOut' })
  salta(1)
}

// Un giro di giostra: il dito la fa ruotare, poi rallenta e torna a guardare avanti
let presa = null
const mouse = { x: 0, y: 0 }
function prendi(e) {
  if (e.button || !borsa) return
  presa = { x: e.clientX, mossa: false }
  tela.value.setPointerCapture(e.pointerId)
}
function tira(e) {
  if (!borsa) return
  if (e.pointerType === 'mouse') {
    const r = scena.value.getBoundingClientRect()
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1
    mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1
  }
  if (!presa) return
  const dx = e.clientX - presa.x
  if (!presa.mossa && Math.abs(dx) < 6) return
  presa.mossa = true
  presa.x = e.clientX
  borsa.stato.spinta = dx * 0.6
  borsa.stato.giro += dx * 0.009
  if (calma) borsa.fotogramma(0)
}
function lascia(e) {
  if (presa && !presa.mossa && finita.value && e.type === 'pointerup') cambia()
  presa = null
}

let id = 0
let prima = 0
let scorre = false
const scorri = () => (scorre = true)
let quieta = 0 // da quanti fotogrammi non si muove
function giro(ora) {
  id = requestAnimationFrame(giro)
  const dt = Math.min((ora - prima) / 1000, 0.05)
  prima = ora
  // Ferma mentre si scorre, così la pagina va liscia, e quando la copre la scheda di prenotazione
  const mosso = scorre
  scorre = false
  if (finita.value && !presa && (mosso || prenota.aperta)) return
  const s = borsa.stato
  const t = ora / 1000
  const lenta = livello.value >= 2
  let ferma = false
  if (finita.value && !presa) {
    s.giro += s.spinta * dt * 0.55
    s.spinta *= Math.exp(-dt * 2.2)
    if (Math.abs(s.spinta) < 1) {
      const casa = Math.round((s.giro + 0.46) / (Math.PI * 2)) * Math.PI * 2 - 0.46 + (lenta ? 0 : Math.sin(t * 0.7) * 0.3)
      s.giro += (casa - s.giro) * (1 - Math.exp(-dt * 1.6))
      ferma = lenta && Math.abs(casa - s.giro) < 0.01 && !gsap.isTweening(s)
    }
  }
  // Sui dispositivi lenti, tornata al suo posto si riposa finché qualcuno non la tocca
  quieta = ferma ? quieta + 1 : 0
  if (quieta > 12) return
  const k = 1 - Math.exp(-dt * 5)
  s.mira.y += (mouse.x * 0.32 - s.mira.y) * k
  s.mira.x += (0.05 + mouse.y * 0.14 + Math.sin(t * 1.1) * 0.02 - s.mira.x) * k
  // Il gomitolo gira insieme alla borsa: un giro mentre si forma, poi la segue
  if (palla.value) palla.value.style.rotate = `${(s.giro + 0.46) * 2}rad`
  borsa.fotogramma(dt, t)
}

onMounted(async () => {
  try {
    const { creaBorsa } = await import('../lib/borsa3d')
    if (spento) return
    const nuova = await creaBorsa(tela.value, { fine: !verticale.matches })
    if (spento) return nuova.chiudi() // nel frattempo si è cambiata pagina
    borsa = nuova
  } catch {
    niente3d.value = true
    return
  }
  ro = new ResizeObserver(misura)
  ro.observe(scena.value)
  ro.observe(titolo.value)
  ro.observe(piede.value.firstElementChild)
  if (calma) {
    Object.assign(borsa.stato, { t: 1, onda: 1, giro: -0.46 })
    finita.value = true
    return misura()
  }
  misura()
  // Il primo disegno è il più lento: si fa adesso, a borsa ancora invisibile, e l'animazione parte dopo
  borsa.fotogramma(0)
  await new Promise((r) => setTimeout(r, 30))
  if (spento) return
  io = new IntersectionObserver(([v]) => {
    cancelAnimationFrame(id)
    if (!v.isIntersecting) return moto?.pause()
    moto?.play()
    prima = performance.now()
    id = requestAnimationFrame(giro)
  })
  io.observe(scena.value)
  addEventListener('scroll', scorri, { passive: true })
  borsa.leggera(livello.value)
  if (livello.value < 3) return componi()
  Object.assign(borsa.stato, { t: 1, onda: 1, giro: -0.46 })
  finita.value = true
  borsa.fotogramma(0)
})
onBeforeUnmount(() => {
  spento = true
  cancelAnimationFrame(id)
  removeEventListener('scroll', scorri)
  ro?.disconnect()
  io?.disconnect()
  moto?.kill()
  if (borsa) gsap.killTweensOf(borsa.stato)
  borsa?.chiudi()
})
// Chi ha cambiato colore a questa borsa la ritrova già scelta nel percorso, a meno che lì non ne abbia già presa un'altra
const prenotala = () => (toccata.value && !scelte.chiave ? richiedi(router, props.pezzo, colore.value) : vaiAlPercorso(router))
</script>

<template>
  <section ref="scena" class="apertura">
    <h1 ref="titolo"><span class="solo">{{ sito.nome }}, borse all’uncinetto fatte a mano</span><span class="nome" aria-hidden="true"><i v-for="(x, i) in sito.nome" :key="i" :class="{ rotola: x === 'o' }" :style="{ '--i': i }"><Foto v-if="x === 'o'" :misure="misureGomitolo"><img :ref="(e) => (palla = e)" :src="gomitolo" alt="" width="420" height="420" /></Foto><template v-else>{{ x }}</template></i></span><span class="cosa" aria-hidden="true">Borse all’uncinetto</span></h1>
    <Foto v-if="niente3d" :misure="pezzo.misure" sizes="(max-width: 899px) 100vw, 56vw"><img class="riserva" :src="pezzo.grande" :srcset="pezzo.misure.jpg" sizes="(max-width: 899px) 100vw, 56vw" :alt="pezzo.alt" /></Foto>
    <canvas
      v-else ref="tela" role="img" :aria-label="`${pezzo.nome}, ${pezzo.tipo.toLowerCase()} all’uncinetto, in 3D`"
      @pointerdown="prendi" @pointermove="tira" @pointerup="lascia" @pointercancel="lascia" @pointerleave="mouse.x = mouse.y = 0"
    />
    <div ref="piede" class="piede">
      <div class="invito">
        <p aria-hidden="true">Borse<br />all’uncinetto</p>
        <button class="bottone" @click="prenotala">Richiedi la tua borsa</button>
      </div>
      <div v-if="!niente3d" class="gioco" :class="{ via: !finita }">
        <button class="tocca" :disabled="!finita" @click="cambia"><i :style="{ background: colori[scelto].lana }" /><span>{{ toccata ? colore : 'Cambia colore' }}</span></button>
        <button v-if="!calma" class="collega" :disabled="!finita" @click="componi">Rifalla da capo</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.apertura { position: relative; isolation: isolate; height: clamp(310px, calc(100svh - 72px), 1000px); overflow: hidden; background: var(--giallo); }
canvas { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; touch-action: pan-y; }
.riserva { position: absolute; z-index: 1; left: 50%; bottom: 0; translate: -50% 0; width: min(56%, 90svh); height: 66%; object-fit: cover; border-radius: 40px 40px 0 0; }

h1 { position: absolute; left: 0; right: 0; top: 0; text-align: center; white-space: nowrap; }
.nome { display: block; font-size: min(25vw, 46svh); line-height: 0.92; letter-spacing: -0.02em; }
.solo { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } /* il titolo per Google e per chi usa la voce: la O qui sotto è un disegno */
.cosa { display: none; }
h1 i { display: inline-block; font-style: inherit; animation: arriva 0.7s var(--molla) calc(var(--i) * 0.035s) backwards; }
@keyframes arriva { from { transform: translateY(0.9em) rotate(18deg); opacity: 0; } }
h1 .rotola { width: 0.66em; vertical-align: -0.035em; animation: rotola 1.25s cubic-bezier(0.25, 0.9, 0.35, 1.06) 0.2s backwards; }
.rotola img { width: 100%; height: auto; }
@keyframes rotola { from { transform: translateX(-60vw) rotate(-520deg); } }

.piede { position: absolute; z-index: 2; left: var(--lato); right: var(--lato); bottom: 74px; display: flex; align-items: end; justify-content: space-between; pointer-events: none; }
.piede button { pointer-events: auto; }
.invito { display: grid; justify-items: start; gap: clamp(8px, 2svh, 18px); }
.invito p { font: 650 clamp(var(--t-grande), 2.3vw, var(--titolo-3))/1.02 var(--titoli); }
.gioco { display: grid; justify-items: end; transition: opacity 0.4s; }
.gioco.via { opacity: 0; }
.tocca { display: flex; align-items: center; gap: 10px; min-height: 44px; font-weight: 800; }
.tocca span::first-letter { text-transform: uppercase; }
.tocca span { display: block; }
.tocca i { width: 22px; height: 22px; border-radius: 50%; border: 2.5px solid var(--marrone); transition: background-color 0.5s; }
.collega { min-height: 44px; text-decoration: underline dashed 2px; }

@media (max-width: 899px) and (max-height: 480px) {
  .piede { bottom: 40px; }
  .piede .bottone { min-height: 46px; }
  .gioco .collega { display: none; }
}
@media (max-width: 640px), (max-width: 899px) and (min-height: 700px) {
  .apertura { height: clamp(540px, calc(100svh - 70px), 1000px); }
  .nome { font-size: min(26.6vw, 21svh); line-height: 0.95; }
  .cosa { display: block; font-size: min(8.4vw, 6svh); line-height: 1; }
  .invito { display: block; }
  .invito p { display: none; }
  .invito .bottone { width: 100%; }
  .piede { bottom: 44px; flex-direction: column-reverse; align-items: stretch; gap: 6px; }
  .gioco { display: flex; justify-content: space-between; align-items: center; }
  .riserva { width: 100%; height: 46%; bottom: 170px; border-radius: 0; }
}
</style>

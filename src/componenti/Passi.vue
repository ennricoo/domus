<script setup>
// I tre passi della prenotazione: il filo si disegna tra un passo e l'altro mentre si scorre.
// Centrini e icone sono fogli separati, disegnati una volta sola: poi il browser li sposta e basta, e lo scorrimento resta liscio.
import { ref } from 'vue'
import { seguiScroll } from '../lib/movimento'
import { livello } from '../lib/potenza'

const passi = [
  { titolo: 'Scegli', testo: "Sfoglia le collezioni e trova la borsa che ti fa dire: è lei. Il cuore ne vuole due? Scrivilo.", colore: '#dc9c93' },
  { titolo: 'Scrivi', testo: 'Tocca Richiedi: il messaggio è già pronto, tu aggiungi solo nome e dettagli. Colori e tempi li decidiamo insieme.', colore: '#ffb813' },
  { titolo: 'Si uncinetta', testo: 'Quando siamo d’accordo su tutto, il gomitolo parte e la tua borsa nasce punto dopo punto.', colore: '#7397a8' },
]
const el = ref()
const largo = ref()
const stretto = ref()
const petali = ref([])
let avanti = 0
seguiScroll(el, (cima, altezza) => {
  const meta = Math.max(0, Math.min(1, (innerHeight * 0.85 - cima) / (altezza * 0.55 + innerHeight * 0.3)))
  const arrivato = livello.value >= 3 || Math.abs(meta - avanti) < 0.001
  avanti = arrivato ? meta : avanti + (meta - avanti) * 0.12
  const manca = `${(1 - avanti) * 100}%`
  largo.value.style.clipPath = `inset(-20px ${manca} -20px 0)`
  stretto.value.style.clipPath = `inset(0 -20px ${manca} -20px)`
  if (livello.value < 3) petali.value.forEach((p, i) => (p.style.transform = `rotate(${(i % 2 ? -200 : 200) * avanti}deg)`))
  return !arrivato
})

// Dodici petali in un tracciato solo: distanza dal centro, mezza larghezza, mezza altezza, angolo di partenza
function corona(dist, rx, ry, da) {
  return Array.from({ length: 12 }, (_, i) => {
    const g = da + i * 30
    const a = (g * Math.PI) / 180
    const punto = (r) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`
    const arco = (r) => `A${rx} ${ry} ${g} 0 1 ${punto(r)}`
    return `M${punto(dist + ry)}${arco(dist - ry)}${arco(dist + ry)}Z`
  }).join('')
}
const fuori = corona(74, 21, 24, 0)
const dentro = corona(60, 15, 26, 15)
</script>

<template>
  <ol ref="el" class="passi">
    <svg ref="largo" class="filo largo" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
      <path d="M-40 60C80 200 200 20 340 100S560 190 680 90 900 20 1040 130" vector-effect="non-scaling-stroke" />
    </svg>
    <svg ref="stretto" class="filo stretto" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
      <path d="M50 60C110 200 -10 300 50 480S110 760 50 930" vector-effect="non-scaling-stroke" />
    </svg>
    <li v-for="(p, i) in passi" :key="p.titolo" v-spunta="i * 0.15">
      <div class="centrino" aria-hidden="true">
        <svg ref="petali" class="petali" viewBox="-100 -100 200 200"><path :d="fuori" fill="#662c26" /><path :d="dentro" :fill="p.colore" stroke="#4a1d18" stroke-width="3" /></svg>
        <svg viewBox="-100 -100 200 200">
          <circle r="50" fill="#fff3d6" stroke="#4a1d18" stroke-width="3" />
          <path v-if="i === 1" d="M-30 -22Q-30 -30 -22 -30H22Q30 -30 30 -22V8Q30 16 22 16H-4L-18 30V16H-22Q-30 16 -30 8Z" fill="#ffb813" stroke="#662c26" stroke-width="5" stroke-linejoin="round" />
        </svg>
        <svg v-if="i === 0" class="dondola" viewBox="-100 -100 200 200" fill="none" stroke="#662c26" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-24 -6C-22 -40 22 -40 24 -6" /><path d="M-30 -6H30L25 27Q0 33 -25 27Z" fill="#f19301" /><path d="M-19 8l6 6 6-6 7 6 6-6 6 6 6-6" stroke-width="3.5" />
        </svg>
        <template v-else-if="i === 1"><i v-for="n in 3" :key="n" class="parla" :style="{ left: `${36 + n * 7}%`, animationDelay: `${(n - 1) * 0.15}s` }" /></template>
        <template v-else>
          <svg class="lavora" viewBox="-100 -100 200 200" fill="none" stroke-linecap="round">
            <path d="M-26 28L18 -20Q27 -32 17 -35 8 -36 9 -27" stroke="#4a1d18" stroke-width="9" /><path d="M-26 28L18 -20Q27 -32 17 -35 8 -36 9 -27" stroke="#f19301" stroke-width="4" />
          </svg>
          <svg viewBox="-100 -100 200 200"><path d="M-34 -8C-18 -24 -10 6 6 -4S28 8 34 0" fill="none" stroke="#5f8799" stroke-width="5" stroke-linecap="round" /></svg>
        </template>
      </div>
      <h3>{{ i + 1 }}. {{ p.titolo }}</h3>
      <p>{{ p.testo }}</p>
    </li>
  </ol>
</template>

<style scoped>
.passi { list-style: none; padding: 0; margin: clamp(22px, min(5vw, 6svh), 60px) 0 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 4vw, 56px); position: relative; }
li { position: relative; text-align: center; display: grid; justify-items: center; align-content: start; gap: 12px; }
li p { max-width: 21em; }
.passi { --c: clamp(120px, min(19vw, 30svh), 220px); }
.centrino { position: relative; width: var(--c); aspect-ratio: 1; }
.centrino svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.petali { will-change: transform; }
.filo { position: absolute; left: -3vw; top: 0; width: calc(100% + 6vw); height: var(--c); overflow: visible; will-change: clip-path; }
.filo path { fill: none; stroke: var(--arancio); stroke-width: 9; stroke-linecap: round; }
.stretto { display: none; }
.dondola { animation: dondola 1.6s ease-in-out infinite alternate; transform-origin: 50% 34%; }
@keyframes dondola { from { transform: rotate(-11deg); } to { transform: rotate(11deg); } }
.parla { position: absolute; top: 46.5%; width: 5%; aspect-ratio: 1; margin: -2.5%; border-radius: 50%; background: #662c26; animation: parla 1.1s ease-in-out infinite; }
@keyframes parla { 0%, 60%, 100% { transform: none; } 30% { transform: translateY(-80%); } }
.lavora { animation: lavora 0.9s ease-in-out infinite alternate; }
@keyframes lavora { from { transform: translate(-2.5%, 3%) rotate(-6deg); } to { transform: translate(2.5%, -2%) rotate(8deg); } }
.leggero-2 .dondola, .leggero-2 .parla, .leggero-2 .lavora { animation: none; }
@media (max-width: 720px) {
  .passi { grid-template-columns: 1fr; gap: 30px; max-width: 480px; margin-inline: auto; }
  li { grid-template-columns: 104px 1fr; column-gap: 18px; row-gap: 4px; text-align: left; justify-items: start; align-content: center; }
  .centrino { width: 104px; grid-row: 1 / 3; align-self: center; }
  h3 { align-self: end; }
  .largo { display: none; }
  .stretto { display: block; left: 0; width: 104px; height: 100%; }
}
</style>

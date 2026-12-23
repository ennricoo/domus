<script setup>
// I tre passi della prenotazione: il filo si disegna tra un passo e l'altro mentre si scorre.
import { ref } from 'vue'
import { calma, usaCiclo } from '../lib/movimento'

const passi = [
  { titolo: 'Scegli', testo: "Sfoglia le collezioni e trova la borsa che ti fa dire: è lei. Il cuore ne vuole due? Scrivilo.", colore: '#dc9c93' },
  { titolo: 'Scrivi', testo: 'Tocca Richiedi: il messaggio è già pronto, tu aggiungi solo nome e dettagli. Colori e tempi li decidiamo insieme.', colore: '#ffb813' },
  { titolo: 'Si uncinetta', testo: 'Quando siamo d’accordo su tutto, il gomitolo parte e la tua borsa nasce punto dopo punto.', colore: '#7397a8' },
]
const el = ref()
const avanti = ref(calma ? 1 : 0)
const giro = ref(0)
usaCiclo(el, () => {
  const r = el.value.getBoundingClientRect()
  const meta = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (r.height * 0.55 + innerHeight * 0.3)))
  avanti.value += (meta - avanti.value) * 0.12
  giro.value = avanti.value * 200
})
const petali = Array.from({ length: 12 }, (_, i) => i * 30)
</script>

<template>
  <ol ref="el" class="passi">
    <svg class="filo largo" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
      <path d="M-40 60C80 200 200 20 340 100S560 190 680 90 900 20 1040 130" pathLength="1" :stroke-dashoffset="1 - avanti" vector-effect="non-scaling-stroke" />
    </svg>
    <svg class="filo stretto" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
      <path d="M50 60C110 200 -10 300 50 480S110 760 50 930" pathLength="1" :stroke-dashoffset="1 - avanti" vector-effect="non-scaling-stroke" />
    </svg>
    <li v-for="(p, i) in passi" :key="p.titolo" v-spunta="i * 0.15">
      <svg viewBox="-100 -100 200 200" class="centrino" aria-hidden="true">
        <g :transform="`rotate(${i % 2 ? -giro : giro})`">
          <ellipse v-for="g in petali" :key="g" cx="0" cy="-74" rx="21" ry="24" :transform="`rotate(${g})`" fill="#662c26" />
          <ellipse v-for="g in petali" :key="`b${g}`" cx="0" cy="-60" rx="15" ry="26" :transform="`rotate(${g + 15})`" :fill="p.colore" stroke="#4a1d18" stroke-width="3" />
        </g>
        <circle r="50" fill="#fff3d6" stroke="#4a1d18" stroke-width="3" />
        <g v-if="i === 0" class="dondola" fill="none" stroke="#662c26" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-24 -6C-22 -40 22 -40 24 -6" /><path d="M-30 -6H30L25 27Q0 33 -25 27Z" fill="#f19301" /><path d="M-19 8l6 6 6-6 7 6 6-6 6 6 6-6" stroke-width="3.5" />
        </g>
        <g v-else-if="i === 1" class="parla" stroke="#662c26" stroke-width="5" stroke-linejoin="round">
          <path d="M-30 -22Q-30 -30 -22 -30H22Q30 -30 30 -22V8Q30 16 22 16H-4L-18 30V16H-22Q-30 16 -30 8Z" fill="#ffb813" /><circle cx="-14" cy="-7" r="2.5" fill="#662c26" /><circle cx="0" cy="-7" r="2.5" fill="#662c26" /><circle cx="14" cy="-7" r="2.5" fill="#662c26" />
        </g>
        <g v-else class="lavora" fill="none" stroke-linecap="round">
          <path d="M-26 28L18 -20Q27 -32 17 -35 8 -36 9 -27" stroke="#4a1d18" stroke-width="9" /><path d="M-26 28L18 -20Q27 -32 17 -35 8 -36 9 -27" stroke="#f19301" stroke-width="4" /><path d="M-34 -8C-18 -24 -10 6 6 -4S28 8 34 0" stroke="#5f8799" stroke-width="5" />
        </g>
      </svg>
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
.centrino { width: var(--c); }
.filo { position: absolute; left: -3vw; top: 0; width: calc(100% + 6vw); height: var(--c); overflow: visible; }
.filo path { fill: none; stroke: var(--arancio); stroke-width: 9; stroke-dasharray: 1; stroke-linecap: round; }
.stretto { display: none; }
.dondola { animation: dondola 1.6s ease-in-out infinite alternate; transform-origin: 0 -32px; }
@keyframes dondola { from { transform: rotate(-11deg); } to { transform: rotate(11deg); } }
.parla circle { animation: parla 1.1s ease-in-out infinite; }
.parla circle:nth-of-type(2) { animation-delay: 0.15s; }
.parla circle:nth-of-type(3) { animation-delay: 0.3s; }
@keyframes parla { 0%, 60%, 100% { transform: none; } 30% { transform: translateY(-8px); } }
.lavora path:not(:last-child) { animation: lavora 0.9s ease-in-out infinite alternate; }
@keyframes lavora { from { transform: translate(-5px, 6px) rotate(-6deg); } to { transform: translate(5px, -4px) rotate(8deg); } }
@media (max-width: 720px) {
  .passi { grid-template-columns: 1fr; gap: 30px; max-width: 480px; margin-inline: auto; }
  li { grid-template-columns: 104px 1fr; column-gap: 18px; row-gap: 4px; text-align: left; justify-items: start; align-content: center; }
  .centrino { width: 104px; grid-row: 1 / 3; align-self: center; }
  h3 { align-self: end; }
  .largo { display: none; }
  .stretto { display: block; left: 0; width: 104px; height: 100%; }
}
</style>

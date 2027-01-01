<script setup>
// Cose che volano sullo sfondo di una collezione. Per aggiungerne una nuova basta un'altra voce in "forme".
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { caso } from '../lib/punto'

const props = defineProps({ tipo: { type: String, default: '' }, seme: { type: String, default: 'x' } })
const forme = {
  foglie: { verso: 'giu', d: 'M20 2C31 9 36 20 29 31 25 36 21 36 20 38 19 36 15 36 11 31 4 20 9 9 20 2ZM20 9V37M20 18l7-5M20 18l-7-5M20 26l7-5M20 26l-7-5', tratto: true },
  bolle: { verso: 'su', d: 'M20 4A16 16 0 1 0 20 36 16 16 0 1 0 20 4ZM10 18A11 11 0 0 1 17 10', tratto: true },
  neve: { verso: 'giu', d: 'M20 3V37M5 11.5 35 28.5M35 11.5 5 28.5M20 10l-5-5M20 10l5-5M20 30l-5 5M20 30l5 5M11 15l-7 1M11 15l-1-7M29 25l7-1M29 25l1 7M29 15l1-7M29 15l7 1M11 25l-1 7M11 25l-7-1', tratto: true },
  fiori: { verso: 'giu', d: 'M20 14A6 6 0 1 1 26 20 6 6 0 1 1 20 26 6 6 0 1 1 14 20 6 6 0 1 1 20 14ZM18 20h4', tratto: true },
}
const forma = forme[props.tipo]
const r = caso(props.seme)
const pezzi = Array.from({ length: 16 }, (_, i) => ({
  left: `${((i + r()) / 16) * 100}%`,
  width: `${22 + r() * 34}px`,
  animationDuration: `${11 + r() * 12}s`,
  animationDelay: `${-r() * 22}s`,
  '--deriva': `${(r() * 160 - 80).toFixed(0)}px`,
}))
const el = ref()
const fermo = ref(true)
let io
onMounted(() => {
  if (!el.value) return
  io = new IntersectionObserver(([v]) => (fermo.value = !v.isIntersecting))
  io.observe(el.value)
})
onBeforeUnmount(() => io?.disconnect())
</script>

<template>
  <div v-if="forma" ref="el" class="volo" :class="[forma.verso, tipo, { fermo }]" aria-hidden="true">
    <i v-for="(s, i) in pezzi" :key="i" :style="s">
      <svg viewBox="0 0 40 40"><path :d="forma.d" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </i>
  </div>
</template>

<style scoped>
/* Sfuma ogni pezzetto da solo: una maschera su tutta la sezione pesa a ogni fotogramma */
.volo { --vela: 0.6; position: absolute; inset: 0; overflow: hidden; pointer-events: none; color: var(--accento); container-type: size; }
.neve, .bolle { color: var(--panna); } /* neve e bolle gialle non si sono mai viste */
i { position: absolute; top: 0; opacity: var(--vela); animation: cade linear infinite; }
.su i { animation-direction: reverse; }
svg { display: block; animation: ondeggia 3.6s ease-in-out infinite alternate; }
i:nth-child(odd) svg { animation-duration: 4.8s; animation-direction: alternate-reverse; }
.fermo i, .fermo svg { animation-play-state: paused; }
@keyframes cade { from { transform: translate(0, -60px); opacity: 0; } 18%, 85% { opacity: var(--vela); } to { transform: translate(var(--deriva), calc(100cqh + 20px)); opacity: 0; } }
@keyframes ondeggia { from { transform: translateX(-22px) rotate(-50deg); } to { transform: translateX(22px) rotate(60deg); } }
@media (max-width: 640px) {
  .volo { --vela: 0.35; }
  i:nth-child(even) { display: none; } /* sullo schermo piccolo ne basta la metà */
}
.leggero-1 i:nth-child(even) { display: none; }
.leggero-1 i:nth-child(n) svg { animation: none; }
.leggero-2 .volo { display: none; }
@media (prefers-reduced-motion: reduce) {
  i { top: 8%; }
  i:nth-child(3n) { top: 70%; }
  i:nth-child(3n + 1) { top: 40%; }
}
</style>

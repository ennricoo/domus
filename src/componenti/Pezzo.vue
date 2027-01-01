<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { gomitolo, misureGomitolo, nomeTessuto, trovaTessuto } from '../lib/dati'
import { richiedi } from '../lib/percorso'
import { apriScheda } from '../lib/prenota'
import { calma } from '../lib/movimento'
import Foto from './Foto.vue'
import Prezzo from './Prezzo.vue'

defineProps({ pezzo: { type: Object, required: true }, grande: Boolean })
const router = useRouter()
const carta = ref()
const rotta = ref(false)
function inclina(e) {
  if (calma || e.pointerType !== 'mouse') return
  const r = carta.value.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  carta.value.style.transform = `perspective(800px) rotateY(${x * 16}deg) rotateX(${-y * 14}deg) scale(1.02)`
}
const raddrizza = () => (carta.value.style.transform = '')
</script>

<template>
  <article :class="{ grande }">
    <button ref="carta" class="foto" :aria-label="`Apri la scheda di ${pezzo.nome}`" @pointermove="inclina" @pointerleave="raddrizza" @click="apriScheda(pezzo)">
      <Foto v-if="!rotta" :misure="pezzo.misure" :sizes="grande ? '(max-width: 720px) 90vw, 560px' : '(max-width: 899px) 78vw, 290px'"><img :src="pezzo.piccola" :srcset="pezzo.misure.jpg" :sizes="grande ? '(max-width: 720px) 90vw, 560px' : '(max-width: 899px) 78vw, 290px'" :alt="pezzo.alt" width="560" height="700" loading="lazy" @error="rotta = true" /></Foto>
      <Foto v-else :misure="misureGomitolo"><img class="manca" :src="gomitolo" alt="Foto in arrivo" /></Foto>
      <svg aria-hidden="true"><rect x="10" y="10" rx="20" /></svg>
      <span v-if="pezzo.fotoAI" class="ai">Sfondo modificato con AI</span>
    </button>
    <div class="testo">
      <p class="tipo">{{ pezzo.tipo }}</p>
      <h3>{{ pezzo.nome }}</h3>
      <p v-if="grande && pezzo.materiali?.length">Materiale: <template v-for="m in pezzo.materiali" :key="m"><RouterLink v-if="trovaTessuto(m)" class="collega" :to="`/tessuti#${m}`">{{ nomeTessuto(m) }}</RouterLink><span v-else>{{ nomeTessuto(m) }}</span></template></p>
      <div class="fondo">
        <!-- In grande si legge già tutto: si passa subito al percorso in home -->
        <button v-if="grande" class="bottone" @click="richiedi(router, pezzo)">Compila la richiesta</button>
        <button v-else class="bottone" :aria-label="`Scopri ${pezzo.nome}`" @click="apriScheda(pezzo)">Scopri</button>
        <Prezzo :pezzo="pezzo" :modulo="grande" />
      </div>
    </div>
  </article>
</template>

<style scoped>
article { display: grid; grid-template-rows: auto 1fr; gap: 18px; }
.foto { position: relative; display: block; border-radius: var(--a-grande); overflow: hidden; transition: transform 0.35s ease-out, scale 0.16s ease-out; background: var(--giallo); width: 100%; aspect-ratio: 4 / 5; }
.foto:active { scale: 0.98; }
.foto img { width: 100%; height: 100%; object-fit: cover; transition: scale 0.8s var(--molla); }
.foto .manca { object-fit: contain; padding: 22%; }
@media (hover: hover) and (pointer: fine) {
  .foto:hover img { scale: 1.07; }
}
.foto svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.foto rect { width: calc(100% - 20px); height: calc(100% - 20px); fill: none; stroke: #fff; stroke-width: 2; }
.ai { position: absolute; left: 20px; bottom: 20px; background: var(--panna); color: var(--scuro); font-size: var(--t-foto); font-weight: 800; padding: 4px 11px; border-radius: 99px; }
.testo { display: flex; flex-direction: column; gap: 7px; }
.tipo { font-weight: 800; }
.fondo { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: auto; padding-top: 12px; font-weight: 700; }
.bottone { background: var(--accento); color: var(--scuro); min-height: 50px; padding: 10px 26px; }
.grande { grid-template: auto / minmax(0, 1fr) minmax(0, 1fr); gap: clamp(24px, 5vw, 72px); align-items: center; }
.grande .foto { max-width: calc(74svh * 0.8); justify-self: end; }
.grande .testo { font-size: var(--t-testo); gap: 14px; }
.grande h3 { font-size: clamp(var(--titolo-2), 4vw, var(--titolo-4)); word-spacing: normal; }
.grande .fondo { margin-top: 0; }
@media (max-width: 1100px) { .bottone { padding-inline: 20px; } }
@media (max-width: 640px) { .grande { grid-template: auto auto / 1fr; } .grande .foto { justify-self: start; } }
</style>

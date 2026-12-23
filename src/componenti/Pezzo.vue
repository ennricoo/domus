<script setup>
import { ref } from 'vue'
import { gomitolo, trovaTessuto } from '../lib/dati'
import { apriPrenota } from '../lib/prenota'
import { calma } from '../lib/movimento'

defineProps({ pezzo: { type: Object, required: true }, grande: Boolean })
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
    <button ref="carta" class="foto" :aria-label="`Guarda e richiedi ${pezzo.nome}`" @pointermove="inclina" @pointerleave="raddrizza" @click="apriPrenota({ pezzo })">
      <img v-if="!rotta" :src="pezzo.piccola" :srcset="pezzo.misure" :sizes="grande ? '(max-width: 720px) 90vw, 560px' : '(max-width: 899px) 78vw, 290px'" :alt="pezzo.alt" width="560" height="700" loading="lazy" @error="rotta = true" />
      <img v-else class="manca" :src="gomitolo" alt="Foto in arrivo" />
      <svg aria-hidden="true"><rect x="10" y="10" rx="20" /></svg>
      <span v-if="pezzo.fotoAI" class="ai">Sfondo modificato con AI</span>
    </button>
    <div class="testo">
      <p class="tipo">{{ pezzo.tipo }}</p>
      <h3>{{ pezzo.nome }}</h3>
      <p>{{ pezzo.descrizione }}</p>
      <p v-if="grande && pezzo.materiali?.length">Materiale: <RouterLink v-for="m in pezzo.materiali" :key="m" class="collega" :to="`/tessuti/${m}`">{{ trovaTessuto(m)?.nome ?? m }}</RouterLink></p>
      <div class="fondo">
        <button class="bottone" @click="apriPrenota({ pezzo })">Richiedi</button>
        <span>{{ pezzo.prezzo ? `${pezzo.prezzo} €` : 'Prezzo su richiesta' }}</span>
      </div>
    </div>
  </article>
</template>

<style scoped>
article { display: grid; grid-template-rows: auto 1fr; gap: 18px; }
.foto { position: relative; display: block; border-radius: 28px; overflow: hidden; transition: transform 0.35s ease-out; background: var(--giallo); width: 100%; aspect-ratio: 4 / 5; }
.foto img { width: 100%; height: 100%; object-fit: cover; transition: scale 0.8s var(--molla); }
.foto .manca { object-fit: contain; padding: 22%; }
.foto:hover img { scale: 1.07; }
.foto svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.foto rect { width: calc(100% - 20px); height: calc(100% - 20px); fill: none; stroke: #fff; stroke-width: 3; stroke-dasharray: 13 9; stroke-linecap: round; }
.foto:hover rect { animation: cuci 0.7s linear infinite; }
@keyframes cuci { to { stroke-dashoffset: -22; } }
.ai { position: absolute; left: 20px; bottom: 20px; background: var(--panna); color: var(--scuro); font-size: 0.82rem; font-weight: 800; padding: 4px 11px; border-radius: 99px; }
.testo { display: flex; flex-direction: column; gap: 7px; }
.tipo { font-weight: 800; color: var(--tenue, inherit); }
.fondo { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: auto; padding-top: 12px; font-weight: 700; }
.bottone { background: var(--accento); color: var(--scuro); min-height: 50px; padding: 10px 26px; }
.grande { grid-template: auto / minmax(0, 1fr) minmax(0, 1fr); gap: clamp(24px, 5vw, 72px); align-items: center; }
.grande .foto { max-width: calc(74svh * 0.8); justify-self: end; }
.grande .testo { font-size: 1.12rem; gap: 14px; }
.grande h3 { font-size: clamp(1.9rem, 4vw, 3rem); }
.grande .fondo { margin-top: 0; }
@media (max-width: 1100px) { .bottone { padding-inline: 20px; } }
@media (max-width: 640px) { .grande { grid-template: auto auto / 1fr; } .grande .foto { justify-self: start; } }
</style>

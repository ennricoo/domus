<script setup>
// I gomitoli dei colori, nel percorso. Il primo è la borsa com'è in foto, in fondo c'è "Sono indeciso".
// v-model è il nome del colore: vuoto = come in foto, INDECISO = da scegliere insieme. I colori si cambiano in src/data/colori.json
import dati from '../data/colori.json'
import { INDECISO } from '../lib/prenota'

defineProps({ foto: { type: String, required: true } })
const colore = defineModel({ type: String, default: '' })
</script>

<template>
  <div class="colori" role="group" aria-label="Colore della borsa">
    <button type="button" class="originale" aria-label="Come in foto" :aria-pressed="!colore" @click="colore = ''"><img :src="foto" alt="" /></button>
    <button v-for="c in dati.colori" :key="c.nome" type="button" :aria-label="c.nome" :aria-pressed="c.nome === colore" :style="{ '--c': c.hex }" @click="colore = c.nome" />
    <button type="button" class="indeciso" :aria-pressed="colore === INDECISO" @click="colore = INDECISO">Sono indeciso</button>
  </div>
</template>

<style scoped>
.colori { display: grid; grid-template-columns: repeat(6, 54px); gap: 16px 18px; }
button:not(.indeciso) { width: 54px; height: 54px; border-radius: 50%; background: var(--c) var(--fili) 50% / 100% no-repeat; border: 4px solid var(--panna); outline: 3px solid rgb(102 44 38 / 0.22); overflow: hidden; transition: transform 0.4s var(--molla); }
[aria-pressed='true']:not(.indeciso) { outline-color: var(--marrone); transform: scale(1.06); }
.indeciso { grid-column: 1 / -1; justify-self: start; min-height: 46px; padding: 4px 18px; border: 2px dashed var(--marrone); border-radius: 99px; font-weight: 800; transition: transform 0.4s var(--molla), background-color 0.2s; }
.indeciso[aria-pressed='true'] { background: var(--giallo); color: var(--scuro); border-style: solid; }
.indeciso:active { transform: scale(0.95); }
img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
button:focus-visible { outline: 3px dashed var(--marrone); }
button:not(.indeciso):focus-visible { border-radius: 50%; }
@media (hover: hover) and (pointer: fine) {
  button:not(.indeciso):hover { transform: rotate(60deg) scale(1.1); }
  .indeciso:hover { transform: rotate(-2deg) scale(1.04); }
}
@media (max-width: 899px) {
  .colori { grid-template-columns: repeat(6, minmax(0, 50px)); justify-content: space-between; gap: 14px 8px; width: 100%; max-width: 380px; }
  button:not(.indeciso) { width: 100%; height: auto; aspect-ratio: 1; }
}
</style>

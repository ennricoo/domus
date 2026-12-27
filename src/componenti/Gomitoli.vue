<script setup>
// I gomitoli dei colori, nel percorso e nella scheda di una borsa. Il primo è la borsa com'è in foto.
// v-model è il nome del colore: vuoto = come in foto. I colori si cambiano in src/data/colori.json
import dati from '../data/colori.json'

defineProps({ foto: { type: String, required: true } })
const colore = defineModel({ type: String, default: '' })
</script>

<template>
  <div class="colori" role="group" aria-label="Colore della borsa">
    <button type="button" class="originale" aria-label="Come in foto" :aria-pressed="!colore" @click="colore = ''"><img :src="foto" alt="" /></button>
    <button v-for="c in dati.colori" :key="c.nome" type="button" :aria-label="c.nome" :aria-pressed="c.nome === colore" :style="{ '--c': c.hex }" @click="colore = c.nome" />
  </div>
</template>

<style scoped>
.colori { display: grid; grid-template-columns: repeat(6, var(--g, 54px)); gap: 16px 18px; }
button { width: var(--g, 54px); height: var(--g, 54px); border-radius: 50%; background: var(--c) var(--fili) 50% / 100% no-repeat; border: 4px solid var(--panna); outline: 3px solid rgb(102 44 38 / 0.22); overflow: hidden; transition: transform 0.4s var(--molla); }
[aria-pressed='true'] { outline-color: var(--marrone); transform: scale(1.14); }
img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
button:focus-visible { outline: 3px dashed var(--marrone); border-radius: 50%; }
@media (hover: hover) and (pointer: fine) {
  button:hover { transform: rotate(60deg) scale(1.1); }
}
@media (max-width: 899px) {
  .colori { grid-template-columns: repeat(6, minmax(0, 50px)); justify-content: space-between; gap: 14px 8px; width: 100%; max-width: 380px; }
  button { width: 100%; height: auto; aspect-ratio: 1; }
}
</style>

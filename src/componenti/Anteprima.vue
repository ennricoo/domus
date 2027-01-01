<script setup>
// La borsa scelta, con il colore scelto. Di una sola c'è la foto senza sfondo (campo "pezzo" in src/data/colori.json) e cambia colore davvero;
// le altre restano com'è la foto: il nome del colore si legge nel percorso. La usano il percorso in home e la scheda delle Collezioni
import { computed } from 'vue'
import dati from '../data/colori.json'
import Colora from './Colora.vue'
import Foto from './Foto.vue'

const props = defineProps({ pezzo: { type: Object, required: true }, colore: { type: String, default: '' }, sizes: { type: String, required: true } })
const tinta = computed(() => dati.colori.find((c) => c.nome === props.colore))
const siRicolora = computed(() => props.pezzo.chiave === dati.pezzo)
</script>

<template>
  <div class="anteprima">
    <div class="ritratto">
      <Colora v-if="siRicolora" v-show="tinta" :hex="tinta?.hex ?? dati.colori[0].hex" :descrizione="`${pezzo.nome}, color ${tinta?.nome}`" />
      <Foto v-show="!siRicolora || !tinta" :misure="pezzo.misure" :sizes="sizes"><img :src="pezzo.grande" :srcset="pezzo.misure.jpg" :sizes="sizes" :alt="pezzo.alt" /></Foto>
      <span v-if="pezzo.fotoAI" class="ai">Sfondo modificato con AI</span>
    </div>
  </div>
</template>

<style scoped>
.anteprima { position: relative; }
.ritratto { position: relative; aspect-ratio: 4 / 5; border-radius: var(--a-grande); overflow: hidden; background: var(--burro); }
.ritratto :deep(picture > img) { width: 100%; height: 100%; object-fit: cover; }
.ai { position: absolute; left: 14px; top: 14px; background: var(--panna); color: var(--scuro); font-size: var(--t-foto); font-weight: 800; padding: 3px 10px; border-radius: 99px; }
</style>

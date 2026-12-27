<script setup>
// La borsa scelta, con il colore scelto. Di una sola c'è la foto senza sfondo (campo "pezzo" in src/data/colori.json) e cambia colore davvero;
// sulle altre compare un ritaglio di punti di quel colore. La usano il percorso in home e la scheda delle Collezioni
import { computed } from 'vue'
import dati from '../data/colori.json'
import { tessuti } from '../lib/dati'
import Colora from './Colora.vue'
import Foto from './Foto.vue'

const props = defineProps({ pezzo: { type: Object, required: true }, colore: { type: String, default: '' }, sizes: { type: String, required: true } })
const punti = tessuti.find((t) => t.id === dati.punti) ?? tessuti[0]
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
    <Transition name="pezza">
      <div v-if="tinta && !siRicolora" class="pezza" :style="{ '--c': tinta.hex }">
        <span><img :src="punti.piccola.jpg" alt="" width="560" height="455" /></span><b>{{ tinta.nome }}</b>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.anteprima { position: relative; }
.ritratto { position: relative; aspect-ratio: 4 / 5; border-radius: 28px; overflow: hidden; background: var(--burro); }
.ritratto > img, .ritratto :deep(picture > img) { width: 100%; height: 100%; object-fit: cover; }
.ai { position: absolute; left: 14px; top: 14px; background: var(--panna); color: var(--scuro); font-size: 0.8rem; font-weight: 800; padding: 3px 10px; border-radius: 99px; }
/* Un ritaglio di punti del colore scelto, appuntato sulla foto */
.pezza { position: absolute; right: -26px; bottom: -14px; width: 48%; rotate: 5deg; filter: drop-shadow(0 5px 7px rgb(74 29 24 / 0.38)); }
.pezza span { display: block; aspect-ratio: 5 / 4; background: var(--c); --z: 12px; mask: conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / var(--z) 51% repeat-x, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / var(--z) 51% repeat-x; transition: background-color 0.35s; }
.pezza img { width: 100%; height: 100%; object-fit: cover; mix-blend-mode: multiply; }
.pezza b { position: absolute; left: 50%; bottom: -10px; translate: -50% 0; background: var(--panna); color: var(--scuro); font: 600 1rem/1 var(--titoli); word-spacing: var(--respiro); white-space: nowrap; padding: 8px 14px; border-radius: 99px; }
.pezza b::first-letter { text-transform: uppercase; }
.pezza-enter-active { transition: transform 0.45s var(--molla), opacity 0.15s; }
.pezza-leave-active { transition: transform 0.18s ease-out, opacity 0.18s; }
.pezza-enter-from, .pezza-leave-to { opacity: 0; transform: translateY(-24px) rotate(9deg) scale(0.92); }
</style>

<script setup>
// Una borsa vera a cui si cambia colore. La foto è in bianco e nero e il colore ci passa sopra, così i punti restano.
// Colori e foto si cambiano in src/data/colori.json
import { onBeforeUnmount, ref, watch } from 'vue'
import gsap from 'gsap'
import dati from '../data/colori.json'
import { calma } from '../lib/movimento'
import Foto from './Foto.vue'

const props = defineProps({ hex: { type: String, required: true }, descrizione: { type: String, default: '' } })
// Indirizzo completo: dentro al CSS uno relativo partirebbe dalla cartella dei fogli di stile
const indirizzo = (formato) => new URL(`${import.meta.env.BASE_URL}foto/colora/${dati.foto}.${formato}`, document.baseURI).href
const misure = { avif: indirizzo('avif'), webp: indirizzo('webp') }
const arrivata = ref('') // il colore aspetta la foto: qui c'è quella scelta dal browser
const sfuma = (nuovo, vecchio, s) => `linear-gradient(to top, ${nuovo} ${s}%, ${vecchio} ${s}%)`
const tinta = ref(sfuma(props.hex, props.hex, 100))
const borsa = ref()

let corsa
watch(() => props.hex, (nuovo, vecchio) => {
  corsa?.kill()
  tinta.value = sfuma(nuovo, vecchio, calma ? 100 : 0)
  if (calma) return
  // Il colore nuovo sale dal fondo, come righe di punti
  const o = { s: 0 }
  corsa = gsap.to(o, { s: 100, duration: 0.6, ease: 'steps(14)', onUpdate: () => (tinta.value = sfuma(nuovo, vecchio, o.s)) })
  gsap.fromTo(borsa.value, { rotation: -4, y: -10 }, { rotation: 0, y: 0, duration: 0.6, ease: 'back.out(2)' })
})
onBeforeUnmount(() => corsa?.kill())
</script>

<template>
  <div class="toppa">
    <div ref="borsa" class="borsa" role="img" :aria-label="descrizione" :style="arrivata && { '--foto': `url(${arrivata})` }">
      <Foto :misure="misure"><img :src="indirizzo('png')" alt="" width="916" height="515" loading="lazy" draggable="false" @load="arrivata = $event.target.currentSrc || $event.target.src" /></Foto>
      <template v-if="arrivata">
        <i class="tinta" :style="{ background: tinta }" />
        <i class="luce" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.toppa { display: grid; place-items: center; width: 100%; height: 100%; background: var(--burro); padding: 4%; }
.borsa { position: relative; isolation: isolate; aspect-ratio: 916 / 515; width: 100%; transform-origin: 50% 0; }
.borsa img { width: 100%; height: 100%; }
.borsa i { position: absolute; inset: 0; mask: var(--foto) 0 0 / 100% 100% no-repeat; }
.tinta { mix-blend-mode: multiply; }
/* Un velo di luce sui punti: serve ai colori scuri */
.luce { background: var(--foto) 0 0 / 100% 100% no-repeat; mix-blend-mode: soft-light; opacity: 0.55; }
</style>

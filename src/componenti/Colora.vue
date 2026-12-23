<script setup>
// Una borsa vera a cui si cambia colore. La foto è in bianco e nero e il colore ci passa sopra, così i punti restano.
// Colori, foto e pezzo si cambiano in src/data/colori.json
import { computed, onBeforeUnmount, ref } from 'vue'
import gsap from 'gsap'
import dati from '../data/colori.json'
import { pezzi } from '../lib/dati'
import { calma, usaCiclo } from '../lib/movimento'
import { apriPrenota, prenota } from '../lib/prenota'

const { colori } = dati
const pezzo = pezzi.find((p) => p.chiave === dati.pezzo)
// Indirizzo completo: dentro al CSS uno relativo partirebbe dalla cartella dei fogli di stile
const foto = new URL(`${import.meta.env.BASE_URL}foto/colora/${dati.foto}.webp`, document.baseURI).href
const arrivata = ref(false) // la foto si scarica solo quando ci si avvicina, e il colore la aspetta
const scelto = ref(0)
const prima = ref(colori[0].hex)
const salita = ref(100) // il colore nuovo sale dal fondo, come righe di punti
const borsa = ref()
const nome = computed(() => colori[scelto.value].nome)
const tinta = computed(() => `linear-gradient(to top, ${colori[scelto.value].hex} ${salita.value}%, ${prima.value} ${salita.value}%)`)

let corsa
function cambia(i) {
  if (i === scelto.value) return
  corsa?.kill()
  prima.value = colori[scelto.value].hex
  scelto.value = i
  if (calma) return
  const o = { s: 0 }
  salita.value = 0
  corsa = gsap.to(o, { s: 100, duration: 0.7, ease: 'steps(14)', onUpdate: () => (salita.value = o.s) })
  gsap.fromTo(borsa.value, { rotation: -5, y: -16 }, { rotation: 0, y: 0, duration: 0.95, ease: 'elastic.out(1, 0.4)' })
}
let toccata = false
function scegli(i) {
  toccata = true
  cambia(i)
}
// Finché nessuno tocca, i colori girano da soli
const el = ref()
let attesa = 0
usaCiclo(el, (dt) => {
  if (toccata || prenota.aperta) return
  if ((attesa += dt) > 2.2) {
    attesa = 0
    cambia((scelto.value + 1) % colori.length)
  }
})
function chiedi() {
  toccata = true
  apriPrenota({ pezzo, nota: `La vorrei in color ${nome.value}.` })
}
onBeforeUnmount(() => corsa?.kill())
</script>

<template>
  <div ref="el" class="colora">
    <div class="testo">
      <h2 v-spunta>Di che colore la vuoi?</h2>
      <p class="nome">{{ nome }}</p>
      <div class="colori" role="group" aria-label="Colore della borsa">
        <button v-for="(c, i) in colori" :key="c.hex" :aria-label="c.nome" :aria-pressed="i === scelto" :style="{ '--c': c.hex }" @click="scegli(i)" />
      </div>
      <button class="bottone chiaro" @click="chiedi">Chiedi una borsa così</button>
      <p class="nota">I colori sullo schermo sono indicativi.</p>
    </div>
    <div class="toppa">
      <div ref="borsa" class="borsa" role="img" :aria-label="`${pezzo.tipo} all’uncinetto color ${nome}`" :style="arrivata && { '--foto': `url(${foto})` }">
        <img :src="foto" alt="" width="916" height="515" loading="lazy" draggable="false" @load="arrivata = true" />
        <template v-if="arrivata">
          <i class="tinta" :style="{ background: tinta }" />
          <i class="luce" />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.colora { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: clamp(24px, 5vw, 70px); align-items: center; }
.testo { display: grid; justify-items: start; }
.nome { font: 600 1.45rem/1.2 var(--titoli); color: var(--giallo); margin-top: 12px; }
.nome::first-letter { text-transform: uppercase; }
.colori { display: grid; grid-template-columns: repeat(5, 48px); gap: 12px 14px; margin: 16px 0 24px; }
/* Gomitoli */
.colori button { width: 48px; height: 48px; border-radius: 50%; background: repeating-conic-gradient(from 20deg, rgb(74 29 24 / 0.2) 0 6deg, transparent 6deg 24deg) var(--c); border: 4px solid var(--fondo); outline: 3px solid rgb(255 243 214 / 0.25); transition: transform 0.4s var(--molla); }
.colori button:hover { transform: rotate(60deg) scale(1.1); }
.colori button[aria-pressed='true'] { outline-color: var(--panna); transform: scale(1.16); }
.nota { font-size: 0.95rem; margin-top: 14px; opacity: 0.85; }
.toppa { position: relative; background: var(--burro); border-radius: 40px; padding: clamp(24px, 4.6svh, 56px) clamp(18px, 3vw, 46px); }
.toppa::before { content: ''; position: absolute; inset: 10px; border: 3px dashed var(--arancio); border-radius: 31px; }
.borsa { position: relative; isolation: isolate; aspect-ratio: 916 / 515; width: min(100%, 90svh); margin-inline: auto; transform-origin: 50% 0; }
.borsa img { width: 100%; height: 100%; }
.borsa i { position: absolute; inset: 0; mask: var(--foto) 0 0 / 100% 100% no-repeat; }
.tinta { mix-blend-mode: multiply; }
/* Un velo di luce sui punti: serve ai colori scuri */
.luce { background: var(--foto) 0 0 / 100% 100% no-repeat; mix-blend-mode: soft-light; opacity: 0.55; }
@media (max-width: 899px) {
  .colora { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .toppa { grid-row: 1; border-radius: 30px; }
  .toppa::before { border-radius: 21px; }
  .borsa { width: min(100%, 60svh); }
  .colori { grid-template-columns: repeat(5, minmax(0, 48px)); justify-content: space-between; width: 100%; max-width: 380px; }
}
@media (max-width: 640px) { .testo .bottone { width: 100%; } }
</style>

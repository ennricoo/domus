<script setup>
// Le collezioni dell'anno in una sola fascia: si cambia con le linguette, e cambiano colori e animazione.
// Le foto stanno strette una accanto all'altra: quella sotto al mouse si allarga, si vede intera e mostra "Richiedi" (col dito si vede sempre).
import { computed, nextTick, ref } from 'vue'
import { annoNuovo, gomitolo, nuove } from '../lib/dati'
import { apriPrenota } from '../lib/prenota'
import { coloriDi } from '../lib/colori'
import Bordo from './Bordo.vue'
import Particelle from './Particelle.vue'

const MASSIMO = 4
const attiva = ref(nuove[0].id)
const aperta = ref(0)
const c = computed(() => nuove.find((x) => x.id === attiva.value))
const visibili = computed(() => c.value.pezzi.slice(0, MASSIMO))
const linguette = ref()
const rotte = ref(new Set())
const forme = ref({}) // larghezza / altezza di ogni foto, per aprirla intera

function mostra(id) {
  attiva.value = id
  aperta.value = 0
}

async function scorri(k) {
  const i = nuove.indexOf(c.value)
  mostra(nuove[(i + k + nuove.length) % nuove.length].id)
  await nextTick()
  linguette.value.querySelector('[aria-selected="true"]').focus()
}
function scegli(id, e) {
  mostra(id)
  const b = e.currentTarget
  b.parentElement.scrollTo({ left: b.offsetLeft - (b.parentElement.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' })
}
</script>

<template>
  <section id="collezioni" class="fascia collezioni" :style="coloriDi(c)" :aria-label="`Collezioni ${annoNuovo}`">
    <Bordo seme="collezioni" />
    <Particelle :key="c.id" :tipo="c.animazione" :seme="c.id" />
    <div class="dentro">
      <div class="testa">
        <h2 v-spunta>Collezioni {{ annoNuovo }}</h2>
        <div ref="linguette" class="linguette" role="tablist" aria-label="Scegli la collezione" @keydown.right.prevent="scorri(1)" @keydown.left.prevent="scorri(-1)">
          <button v-for="x in nuove" :id="`l-${x.id}`" :key="x.id" role="tab" aria-controls="pannello-collezione" :aria-selected="x.id === attiva" :tabindex="x.id === attiva ? 0 : -1" @click="scegli(x.id, $event)">{{ x.nome }}</button>
        </div>
      </div>

      <div id="pannello-collezione" role="tabpanel" :aria-labelledby="`l-${c.id}`">
        <ul :key="c.id" class="pezzi">
          <li v-for="(p, i) in visibili" :key="p.chiave" :class="{ aperta: i === aperta }" :style="{ '--i': i, '--r': forme[p.chiave] }" @pointerenter="$event.pointerType === 'mouse' && (aperta = i)">
            <button class="carta" :aria-label="`Guarda e richiedi ${p.nome}, ${p.tipo}`" @focus="aperta = i" @click="apriPrenota({ pezzo: p })">
              <img v-if="!rotte.has(p.chiave)" :src="p.piccola" :srcset="p.misure" sizes="(max-width: 899px) 74vw, 400px" :alt="p.alt" :style="{ objectPosition: p.fuoco }" loading="lazy" @load="forme[p.chiave] = $event.target.naturalWidth / $event.target.naturalHeight" @error="rotte.add(p.chiave)" />
              <img v-else class="manca" :src="gomitolo" alt="Foto in arrivo" />
              <i v-if="p.fotoAI">Sfondo modificato con AI</i>
              <span class="etichetta">{{ p.nome }}</span>
              <span class="vai">Richiedi</span>
            </button>
          </li>
        </ul>
      </div>
      <p class="tutti">
        <RouterLink class="bottone" to="/collezioni">Guarda tutte le collezioni</RouterLink>
        <RouterLink v-if="c.pezzi.length > MASSIMO" class="collega" :to="{ name: 'collezione', params: { id: c.id } }">Tutti i {{ c.pezzi.length }} pezzi di {{ c.nome }}</RouterLink>
      </p>
    </div>
  </section>
</template>

<style scoped>
.collezioni { background: var(--fondo); color: var(--testo); transition: background-color 0.5s, color 0.3s; }
.dentro { --aria: clamp(24px, 4.6svh, 44px); position: relative; z-index: 1; }
.testa { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 32px; }
h2 { font-size: clamp(2rem, min(4vw, 7svh), 3.4rem); }
.linguette { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 4px; margin: -4px; }
.linguette button { flex: none; min-height: 48px; padding: 8px 20px; border: 2px dashed currentColor; border-radius: 99px; font: 600 1.08rem/1 var(--titoli); transition: transform 0.4s var(--molla); }
.linguette button:hover { transform: rotate(-2deg) scale(1.04); }
.linguette button[aria-selected='true'] { background: var(--accento); color: var(--scuro); border-style: solid; border-color: var(--accento); }

/* --h è l'altezza delle foto. Quella aperta è larga quanto la foto intera, le altre si dividono il resto */
.pezzi { --h: clamp(300px, max(30vw, min(calc(100svh - 350px), 36vw)), 480px); list-style: none; margin: var(--aria) 0 0; padding: 0; display: flex; gap: clamp(14px, 1.6vw, 22px); }
li { --f: calc(var(--h) * var(--r, 0.8)); flex: 1 1 0; animation: arriva 0.75s var(--molla) calc(var(--i) * 0.08s) backwards; transition: flex-grow 0.5s cubic-bezier(0.25, 0.8, 0.3, 1), flex-basis 0.5s cubic-bezier(0.25, 0.8, 0.3, 1); }
li.aperta { flex: 0 0 var(--f); }
@keyframes arriva { from { transform: translateY(90px) rotate(8deg) scale(0.8); opacity: 0; } }
.carta { display: block; position: relative; width: 100%; height: var(--h); border-radius: 26px; overflow: hidden; }
.carta img { width: 100%; height: 100%; object-fit: cover; }
.carta .manca { background: var(--giallo); object-fit: contain; padding: 20%; }
.carta i { position: absolute; left: 12px; top: 12px; background: var(--panna); color: var(--scuro); font: 800 0.74rem/1.3 var(--testi); padding: 3px 9px; border-radius: 99px; }
.etichetta, .vai { position: absolute; left: 14px; bottom: 14px; font: 600 1.12rem/1 var(--titoli); padding: 11px 16px; border-radius: 99px; transition: transform 0.45s var(--molla), opacity 0.2s; }
.etichetta { background: var(--panna); color: var(--scuro); }
.vai { background: var(--giallo); color: var(--scuro); opacity: 0; transform: translateY(60px) rotate(8deg); }
.carta:hover .etichetta, .carta:focus-visible .etichetta { transform: translateY(-48px); }
.carta:hover .vai, .carta:focus-visible .vai { opacity: 1; transform: none; }
@media (hover: none) {
  .etichetta { transform: translateY(-48px); }
  .vai { opacity: 1; transform: none; }
}
.tutti { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 26px; margin-top: var(--aria); }
.tutti .bottone { background: var(--accento); color: var(--scuro); }

/* Telefono e tablet: si scorre col dito */
@media (max-width: 899px) {
  .dentro { --aria: 24px; }
  .testa { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .linguette { margin-inline: calc(-1 * max(5vw, 18px)); padding-inline: max(5vw, 18px); }
  /* 30px in piu' sotto, ripresi dal margine: le carte inclinate ci stanno e la fila non scorre in verticale */
  .pezzi { display: flex; gap: 14px; overflow: auto hidden; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 10px calc(-1 * max(5vw, 18px)) -30px; padding: 14px max(5vw, 18px) 44px; scroll-padding-inline: max(5vw, 18px); }
  li, li.aperta { flex: 0 0 min(76vw, clamp(200px, 50svh, 350px)); scroll-snap-align: start; }
  .carta { height: auto; aspect-ratio: 4 / 5; }
  .tutti { position: relative; z-index: 1; margin-top: 10px; }
}
/* Scorrendo col dito le carte si inclinano e si raddrizzano quando arrivano al centro */
@supports (animation-timeline: view()) {
  @media (max-width: 899px) and (prefers-reduced-motion: no-preference) {
    .carta { transform-origin: 50% 90%; animation: sfila linear both; animation-timeline: view(inline); }
  }
}
.leggero-2 .carta, .leggero-3 li { animation: none; }
@keyframes sfila {
  0% { transform: translateY(26px) rotate(9deg) scale(0.86); }
  42%, 58% { transform: none; }
  100% { transform: translateY(26px) rotate(-9deg) scale(0.86); }
}
</style>

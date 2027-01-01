<script setup>
// Le collezioni dell'anno in una sola fascia: si cambia con le linguette, e cambiano colori e animazione.
// Le borse stanno a ventaglio. Quella sotto al mouse viene avanti in 3D e si inclina seguendo il cursore; le altre si scostano e vanno in ombra.
// Sul telefono succede scorrendo: viene avanti quella al centro. Se il pezzo è uno solo sta in grande, con il suo materiale.
// Toccando una borsa si scende al percorso, con quel modello già scelto. Chi nel percorso non c'è apre la sua scheda.
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import gsap from 'gsap'
import { annoNuovo, gomitolo, misureGomitolo, nuove } from '../lib/dati'
import { calma, scendi } from '../lib/movimento'
import { borse, scegliBorsa } from '../lib/percorso'
import { livello } from '../lib/potenza'
import { apriScheda } from '../lib/prenota'
import { coloriDi } from '../lib/colori'
import Bordo from './Bordo.vue'
import Foto from './Foto.vue'
import Particelle from './Particelle.vue'
import Pezzo from './Pezzo.vue'

const MASSIMO = 4
const attiva = ref(nuove[0].id)
const c = computed(() => nuove.find((x) => x.id === attiva.value))
const visibili = computed(() => c.value.pezzi.slice(0, MASSIMO))
const linguette = ref()
const rotte = ref(new Set())

// Chi è davanti lo decide la colonna sotto al cursore e non la carta: le carte si spostano, le colonne no, e così niente trema
const fila = ref()
const davanti = ref(-1)
let mosse = [] // per ogni carta: l'inclinazione e la foto che le scivola dentro
function prepara(li) {
  const [piano, foto] = ['.piano', '.foto img'].map((s) => li.querySelector(s))
  const verso = (el, cosa) => gsap.quickTo(el, cosa, { duration: 0.55, ease: 'power3' })
  return { rx: verso(piano, 'rotationX'), ry: verso(piano, 'rotationY'), fx: verso(foto, 'x'), fy: verso(foto, 'y') }
}
const muovi = (i, x, y) => {
  if (calma || livello.value >= 2) return
  const li = fila.value?.children[i]
  if (!li?.querySelector('.foto img')) return
  const m = mosse[i]?.li === li ? mosse[i] : (mosse[i] = { li, ...prepara(li) })
  m.ry(x * 26); m.rx(-y * 20); m.fx(-x * 22); m.fy(-y * 22)
}
function porta(i) {
  if (i === davanti.value) return
  if (davanti.value >= 0) muovi(davanti.value, 0, 0)
  davanti.value = i
}
function segui(e) {
  if (e.pointerType !== 'mouse' || matchMedia('(max-width: 899px)').matches) return
  const r = fila.value.getBoundingClientRect()
  const n = visibili.value.length
  const colonna = ((e.clientX - r.left) / r.width) * n
  const i = Math.max(0, Math.min(n - 1, Math.floor(colonna)))
  porta(i)
  muovi(i, colonna - i - 0.5, Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)))
}
const daTastiera = (i, e) => e.target.matches(':focus-visible') && porta(i)
const posa = (i) => {
  const d = davanti.value < 0 ? 0 : i - davanti.value
  return { '--i': i, '--k': i - (visibili.value.length - 1) / 2, '--verso': Math.sign(d), '--lontano': Math.abs(d) }
}
onBeforeUnmount(() => mosse.forEach((m) => m && gsap.killTweensOf([...m.li.querySelectorAll('.piano, .foto img')])))

function prendi(p) {
  if (!borse.includes(p)) return apriScheda(p)
  scegliBorsa(p)
  scendi('#percorso')
}

async function scorri(k) {
  const i = nuove.indexOf(c.value)
  attiva.value = nuove[(i + k + nuove.length) % nuove.length].id
  await nextTick()
  linguette.value.querySelector('[aria-selected="true"]').focus()
}
function scegli(id, e) {
  davanti.value = -1
  attiva.value = id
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
        <ul v-if="visibili.length > 1" ref="fila" :key="c.id" class="pezzi" :class="{ scelta: davanti >= 0 }" :style="{ '--n': visibili.length }" @pointermove="segui" @pointerleave="porta(-1)">
          <li v-for="(p, i) in visibili" :key="p.chiave" :class="{ davanti: i === davanti }" :style="posa(i)">
            <button class="carta" :aria-label="`Scegli ${p.nome}, ${p.tipo}`" @focus="daTastiera(i, $event)" @blur="porta(-1)" @click="prendi(p)">
              <span class="corpo"><span class="piano">
                <span class="foto">
                  <Foto v-if="!rotte.has(p.chiave)" :misure="p.misure" sizes="(max-width: 899px) 66vw, 400px"><img :src="p.piccola" :srcset="p.misure.jpg" sizes="(max-width: 899px) 66vw, 400px" :alt="p.alt" :style="{ objectPosition: p.fuoco }" loading="lazy" decoding="async" @error="rotte.add(p.chiave)" /></Foto>
                  <Foto v-else :misure="misureGomitolo"><img class="manca" :src="gomitolo" alt="Foto in arrivo" /></Foto>
                </span>
                <span class="ombra" />
                <i v-if="p.fotoAI">Sfondo modificato con AI</i>
                <span class="etichetta">{{ p.nome }}</span>
                <span class="vai">La voglio</span>
              </span></span>
            </button>
          </li>
        </ul>
        <Pezzo v-else-if="visibili.length" :key="visibili[0].chiave" class="uno" :pezzo="visibili[0]" grande />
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
.linguette { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 4px; margin: -4px; }
.linguette button { flex: none; min-height: 48px; padding: 8px 20px; border: 2px dashed currentColor; border-radius: 99px; font: 600 var(--t-testo)/1 var(--titoli); word-spacing: var(--respiro); transition: transform 0.4s var(--molla), scale 0.16s ease-out; }
.linguette button:active { scale: 0.95; }
.linguette button[aria-selected='true'] { background: var(--accento); color: var(--scuro); border-style: solid; border-color: var(--accento); }

.pezzi { --vuoto: clamp(14px, 1.6vw, 22px); --spazio: clamp(50px, 5.2vw, 72px); list-style: none; display: flex; gap: var(--vuoto); max-width: calc(340px * var(--n) + var(--vuoto) * (var(--n) - 1)); margin: var(--spazio) 0 calc(var(--spazio) + 4px); padding: 0; }
li { position: relative; flex: 1 1 0; animation: arriva 0.75s var(--molla) calc(var(--i) * 0.08s) backwards; }
@keyframes arriva { from { transform: translateY(90px) rotate(8deg) scale(0.8); opacity: 0; } }
.carta { display: block; width: 100%; aspect-ratio: 4 / 5; border-radius: var(--a-grande); }
/* Tre strati: il corpo prende la posa, il piano si inclina col cursore, e sopra galleggiano il nome e "La voglio" */
.corpo, .piano { display: block; position: relative; width: 100%; height: 100%; transform-style: preserve-3d; pointer-events: none; }
.corpo { transition: transform 0.65s cubic-bezier(0.22, 1.12, 0.36, 1); }
.foto { position: absolute; inset: 0; overflow: hidden; border-radius: var(--a-grande); box-shadow: 0 10px 24px -8px rgb(30 10 8 / 0.45); transition: box-shadow 0.4s; } /* l'ombra stacca dal fondo anche le foto dello stesso colore */
.foto img { width: 100%; height: 100%; object-fit: cover; }
.foto .manca { background: var(--giallo); object-fit: contain; padding: 20%; }
.ombra { position: absolute; inset: 0; border-radius: var(--a-grande); background: var(--scuro); opacity: 0; transition: opacity 0.4s; }
.piano i { position: absolute; left: 12px; top: 12px; background: var(--panna); color: var(--scuro); font: 800 var(--t-foto)/1.3 var(--testi); padding: 3px 9px; border-radius: 99px; }
.etichetta, .vai { position: absolute; left: 14px; bottom: 14px; font: 600 var(--t-testo)/1 var(--titoli); word-spacing: var(--respiro); padding: 11px 16px; border-radius: 99px; transition: transform 0.55s cubic-bezier(0.22, 1.2, 0.36, 1), opacity 0.2s; }
.etichetta { background: var(--panna); color: var(--scuro); }
.vai { background: var(--giallo); color: var(--scuro); opacity: 0; transform: translateY(40px); }

@media (hover: hover) and (pointer: fine) {
  .linguette button:hover { transform: rotate(-2deg) scale(1.04); }
}
/* Computer: a riposo un ventaglio leggero, con tutte le borse uguali */
@media (min-width: 900px) {
  .carta::before { content: ''; position: absolute; inset: 0 calc(var(--vuoto) / -2); } /* niente buchi tra una borsa e l'altra */
  .foto img { width: calc(100% + 28px); height: calc(100% + 28px); max-width: none; margin: -14px; } /* più grande della cornice: scivola di 11px al massimo e non scopre il bordo */
  .corpo { transform: perspective(1100px) translateY(calc(var(--k) * var(--k) * 6px)) rotate(calc(var(--k) * 1.8deg)); }
  .scelta .corpo { transform: perspective(1100px) translate3d(calc(var(--verso) * 20px), calc(var(--lontano) * 5px), calc(-90px - var(--lontano) * 45px)) rotateY(calc(var(--verso) * -34deg)) rotate(calc(var(--verso) * 2deg)); transition-delay: calc(var(--lontano) * 0.03s); }
  .scelta .ombra { opacity: calc(0.22 + var(--lontano) * 0.1); }
  li.davanti { z-index: 5; }
  .davanti .corpo { transform: perspective(1100px) translateZ(215px); }
  .davanti .foto { box-shadow: 0 36px 46px -14px rgb(30 10 8 / 0.6); }
  .davanti .ombra { opacity: 0; }
  .davanti .etichetta { transform: translate3d(0, -48px, 62px); }
  .davanti .vai { opacity: 1; transform: translateZ(88px); }
}
/* Un pezzo solo: foto a sinistra, accanto nome, materiale e bottone */
article.uno { margin-top: var(--aria); animation: arriva 0.75s var(--molla) backwards; }
@media (min-width: 641px) {
  article.uno { grid-template: auto / minmax(0, calc(58svh * 0.8)) minmax(0, 30em); justify-content: start; }
  article.uno :deep(.foto) { max-width: none; justify-self: stretch; }
}
.tutti { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 26px; margin-top: var(--aria); }
.tutti .bottone { background: var(--accento); color: var(--scuro); }

/* Telefono e tablet: si scorre col dito */
@media (max-width: 899px) {
  .dentro { --aria: 24px; }
  .testa { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .linguette { margin-inline: calc(-1 * var(--bordi)); padding-inline: var(--bordi); }
  /* La carta larga --l si ferma al centro: per questo ai lati resta mezzo schermo meno mezza carta */
  .pezzi { --l: min(70vw, clamp(200px, 48svh, 340px)); gap: 0; max-width: none; overflow: auto hidden; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 4px calc(-1 * var(--bordi)) -24px; padding: 26px calc(50% - var(--l) / 2) 50px; }
  li { flex: 0 0 var(--l); scroll-snap-align: center; }
  .corpo, .piano { transform-style: flat; } /* qui i livelli 3D dentro alla carta non servono: ogni carta è un'immagine sola da muovere */
  /* Il nome è una scritta sulla foto, scurita in basso per leggerla; l'unico bottone è "La voglio", sulla stessa riga */
  .foto::after { content: ''; position: absolute; inset: 55% 0 0; background: linear-gradient(transparent, rgb(40 14 10 / 0.82)); }
  .etichetta { display: grid; align-content: center; left: 18px; min-height: 40px; max-width: calc(100% - 148px); padding: 0; line-height: 1.1; text-align: left; background: none; color: var(--panna); }
  .vai { left: auto; right: 14px; opacity: 1; transform: none; }
  article.uno { margin-top: 24px; }
  .tutti { position: relative; z-index: 1; margin-top: 10px; }
}
/* Viene avanti la borsa al centro, le altre girano di lato e vanno in ombra.
   Solo transform e opacity: con altre proprietà (anche z-index) il telefono deve rifare i conti a ogni fotogramma e va a scatti.
   Lo spostamento di lato è al 27%: di più le carte si coprirebbero, e servirebbe z-index */
@supports (animation-timeline: view()) {
  @media (max-width: 899px) and (prefers-reduced-motion: no-preference) {
    li { view-timeline: --carta inline; }
    .corpo { animation: sfila linear both; animation-timeline: --carta; }
    .ombra { animation: ombra linear both; animation-timeline: --carta; }
  }
}
@keyframes sfila {
  0% { transform: perspective(800px) translate3d(-27%, 0, -230px) rotateY(-58deg); }
  47%, 53% { transform: perspective(800px) translateZ(46px); }
  100% { transform: perspective(800px) translate3d(27%, 0, -230px) rotateY(58deg); }
}
@keyframes ombra { 0%, 100% { opacity: 0.6; } 46%, 54% { opacity: 0; } }
/* Dispositivi lenti o movimento ridotto: niente 3D, compare solo "La voglio" */
.leggero-2 .corpo, .leggero-2 .ombra, .leggero-3 .corpo, .leggero-3 .ombra, .leggero-3 li, .leggero-3 .uno { animation: none; }
.leggero-3 .corpo { transform: none; transition: none; }
@media (prefers-reduced-motion: reduce) {
  .corpo { transform: none !important; }
  .scelta .ombra { opacity: 0; }
}
</style>

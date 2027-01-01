<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { gomitolo, linkWhatsapp, misureGomitolo, numeroWhatsapp, sito } from '../lib/dati'
import Foto from './Foto.vue'
import { vaiAlPercorso } from '../lib/percorso'

// In cima alla pagina il gomitolo non si vede: entra appena si scende e srotola il filo.
const testata = ref()
const filo = ref()
const palla = ref()
const scesa = ref(false)
const partito = ref(false)
// In apertura il nome è già enorme sullo schermo: nella barra gomitolo e nome compaiono insieme appena quello grande è uscito di vista
const oltre = ref(false)
const route = useRoute()
const router = useRouter()
// Il menu dei telefoni: si chiude toccando fuori, con Esc, scegliendo una voce e quando il logo se ne va
const aperto = ref(false)
const hamburger = ref()
const chiudi = () => (aperto.value = false)
const fuori = (e) => testata.value.contains(e.target) || chiudi()
function esci(e) {
  if (e.key !== 'Escape' || !aperto.value) return
  chiudi()
  hamburger.value.focus()
}
const muto = computed(() => (!route.name || route.name === 'home') && !oltre.value)
watch(muto, chiudi)
// Finché il gomitolo non c'è il menu sta a sinistra, al suo posto: quando entra lo spinge a destra
const menu = ref()
const spazio = ref(0)
const pronto = ref(false) // al primo caricamento il menu è già al suo posto, senza scivolare
// Le posizioni si leggono solo quando cambia la pagina: farlo a ogni fotogramma rallenta lo scorrimento
let m = { tot: 0, larga: 0, barra: 0, nome: Infinity, zone: [], percorso: null }
const dove = (s) => {
  const r = s.getBoundingClientRect()
  return { su: r.top + scrollY, giu: r.bottom + scrollY }
}
function misura() {
  if (!testata.value) return
  const nome = document.querySelector('.apertura .nome')
  const percorso = document.querySelector('#percorso')
  m = {
    tot: document.documentElement.scrollHeight - innerHeight,
    larga: document.documentElement.clientWidth,
    barra: testata.value.offsetHeight,
    nome: nome ? dove(nome).giu : Infinity,
    zone: [...document.querySelectorAll('.gioca, .percorso, .collezioni, .collezione, .galleria, .enciclopedia, .datiPersonali')].map(dove),
    percorso: percorso && dove(percorso),
  }
  const bordo = (el) => parseFloat(getComputedStyle(el).paddingLeft)
  spazio.value = menu.value.offsetLeft + bordo(menu.value.firstElementChild) - bordo(testata.value)
  chiedi()
}
// Quanta strada ha fatto il gomitolo, da 0 a 1. Nel percorso guidato resta fermo: lì ogni passo ha un'altezza diversa e la pagina si allunga e si accorcia,
// quindi fino al percorso conta solo quello che c'è sopra, poi si aspetta la fine del percorso e si riparte
function strada(y) {
  const { tot, percorso } = m
  if (tot <= 0) return 0
  if (!percorso) return Math.min(y / tot, 1)
  const inizio = percorso.su - 95
  const sosta = inizio / (inizio + document.documentElement.clientHeight)
  // Resta fermo anche scorrendo un po' più giù, senza però mangiarsi tutta la strada che manca
  const fine = Math.max(inizio, percorso.giu - innerHeight, Math.min(inizio + innerHeight * 0.35, (inizio + tot) / 2))
  if (y <= fine || tot <= fine) return Math.min(y / Math.min(inizio, tot), 1) * sosta
  return sosta + Math.min((y - fine) / (tot - fine), 1) * (1 - sosta)
}
// Mentre si passa da una scelta all'altra non si muove proprio, a meno che sia la persona a scorrere
let fermo = 0
function trattieni(e) {
  if (!e.target.closest?.('#percorso')) return
  clearTimeout(fermo)
  fermo = setTimeout(lascia, 2200)
}
function lascia() {
  if (!fermo) return
  clearTimeout(fermo)
  fermo = 0
  chiedi()
}
let id = 0
function aggiorna() {
  id = 0
  const { tot, larga } = m
  const y = scrollY
  if (!fermo) {
    const x = strada(y) * (larga - 34)
    palla.value.style.transform = `translateX(${x}px) rotate(${(x / 17) * 57.3}deg)`
    filo.value.style.clipPath = `inset(0 ${larga - x - 17}px 0 0)`
  }
  partito.value = y > 6
  oltre.value = m.nome - y <= m.barra
  // Il bottone fisso si toglie di mezzo dove ce n'è già uno: tra le borse, nella prova colori e nel percorso. Nelle pagine Filati e Gestione dei dati perché lì si legge soltanto
  const gioca = m.zone.some((z) => z.su - y < innerHeight * 0.75 && z.giu - y > innerHeight * 0.5)
  scesa.value = y > innerHeight * 0.7 && y < tot - 420 && !gioca
}
const chiedi = () => (id ||= requestAnimationFrame(aggiorna))
let ro
watch(() => route.path, () => nextTick(misura))
onMounted(() => {
  addEventListener('scroll', chiedi, { passive: true })
  addEventListener('pointerdown', fuori)
  addEventListener('click', trattieni, true)
  addEventListener('wheel', lascia, { passive: true })
  addEventListener('touchmove', lascia, { passive: true })
  misura()
  ro = new ResizeObserver(misura)
  ro.observe(document.body)
  ro.observe(menu.value)
  router.isReady().then(() => setTimeout(() => (pronto.value = true), 100))
})
onBeforeUnmount(() => {
  removeEventListener('scroll', chiedi)
  removeEventListener('pointerdown', fuori)
  removeEventListener('click', trattieni, true)
  removeEventListener('wheel', lascia)
  removeEventListener('touchmove', lascia)
  clearTimeout(fermo)
  ro.disconnect()
})
</script>

<template>
  <header ref="testata" :class="{ solo: muto, pronto, aperto }" :style="{ '--spazio': `${spazio}px` }" @keydown="esci">
    <RouterLink to="/" class="marchio" :class="{ muto }">
      <Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="46" height="46" /></Foto>
      <span>{{ sito.nome }}</span>
    </RouterLink>
    <nav ref="menu" aria-label="Principale">
      <RouterLink to="/collezioni">Collezioni</RouterLink>
      <RouterLink :to="{ path: '/', query: { a: 'come' } }" aria-label="Aiutami a scegliere">Aiutami<span class="resto">&nbsp;a scegliere</span></RouterLink>
      <RouterLink to="/tessuti">Filati</RouterLink>
    </nav>
    <a v-if="numeroWhatsapp" class="bottone piccolo" :href="linkWhatsapp()" target="_blank" rel="noopener">Contattami</a>
    <button ref="hamburger" class="apri" :aria-label="aperto ? 'Chiudi il menu' : 'Apri il menu'" :aria-expanded="aperto" aria-controls="tendina" @click="aperto = !aperto">
      <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><path d="M4 7H24" /><path d="M4 14H24" /><path d="M4 21H24" /></svg>
    </button>
    <div id="tendina" class="tendina" role="navigation" aria-label="Menu" @click="chiudi">
      <RouterLink to="/collezioni">Collezioni</RouterLink>
      <RouterLink :to="{ path: '/', query: { a: 'come' } }">Aiutami a scegliere</RouterLink>
      <RouterLink to="/tessuti">Filati</RouterLink>
      <a v-if="numeroWhatsapp" :href="linkWhatsapp()" target="_blank" rel="noopener">Contattami</a>
    </div>
    <div class="avanzamento" :class="{ partito }" aria-hidden="true">
      <i ref="filo" /><Foto :misure="misureGomitolo"><img ref="palla" :src="gomitolo" alt="" width="34" height="34" /></Foto>
    </div>
  </header>
  <button class="bottone fluttua" :class="{ su: scesa }" :tabindex="scesa ? 0 : -1" :aria-hidden="!scesa" @click="vaiAlPercorso(router)">Richiedi la tua borsa</button>
</template>

<style scoped>
header {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: clamp(10px, 3vw, 34px);
  padding: 9px var(--lato) 13px;
  min-height: 69px; /* altezza intera: con 68,34 restava una riga sporca tra menu e pagina */
  background: var(--giallo);
  color: var(--marrone);
}
.marchio { display: flex; align-items: center; min-height: 44px; gap: 10px; margin-right: auto; text-decoration: none; font: 650 var(--titolo-1)/1 var(--titoli); white-space: nowrap; transition: visibility 0.3s; }
.marchio img { transition: transform 0.9s var(--molla), opacity 0.3s; }
.marchio span { transition: opacity 0.25s 0.2s, transform 0.5s var(--molla) 0.2s; } /* aspetta che il menu si sia spostato */
.marchio.muto span { transition-delay: 0s; }
.marchio.muto { visibility: hidden; }
.marchio.muto img { opacity: 0; transform: translateX(-70px) rotate(-300deg); }
.marchio.muto span { opacity: 0; transform: translateX(-24px) scale(0.8); }
@media (hover: hover) and (pointer: fine) {
  .marchio:hover img { transform: rotate(360deg); }
  nav a:hover::after { transform: none; }
}
nav { display: flex; gap: clamp(2px, 1.6vw, 18px); }
nav a { text-decoration: none; font-weight: 800; padding: 10px 8px; position: relative; white-space: nowrap; }
/* La prima voce, toccata per prima dal gomitolo, parte per ultima: così non si scontrano */
.pronto nav a { transition: translate 0.65s cubic-bezier(0.3, 1.2, 0.5, 1); }
.pronto:not(.solo) nav a:nth-child(1) { transition-delay: 0.08s; }
.pronto:not(.solo) nav a:nth-child(2) { transition-delay: 0.04s; }
.solo nav a { translate: calc(-1 * var(--spazio)) 0; }
nav a::after {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 5px;
  border-bottom: 3px dashed;
  transform: scaleX(0);
  transform-origin: 0 0;
  transition: transform 0.4s ease;
}
.piccolo { min-height: 46px; padding: 8px 22px; font-size: var(--t-testo); }
.piccolo::after { inset: 4px; }
/* Il gomitolo sta a cavallo del filo e passa davanti a "Contattami" */
.avanzamento { position: absolute; inset: auto 0 0; height: 5px; background: rgb(102 44 38 / 0.14); pointer-events: none; overflow-x: clip; opacity: 0; transition: opacity 0.25s; }
.avanzamento.partito { opacity: 1; }
.avanzamento i { position: absolute; inset: 0; background: repeating-linear-gradient(115deg, var(--marrone) 0 7px, var(--arancio) 7px 10px); clip-path: inset(0 100% 0 0); }
.avanzamento img { position: absolute; top: -14px; left: 0; translate: -44px 0; scale: 0.4; transition: translate 0.5s var(--molla), scale 0.5s var(--molla); }
.avanzamento.partito img { translate: 0 0; scale: 1; }
.fluttua { display: none; }

/* L'hamburger: tre fili che si incrociano in una X. La tendina si srotola da sotto la barra, dietro al gomitolo */
.apri { display: none; place-items: center; width: 48px; height: 48px; margin: -2px -10px -2px 0; border-radius: 50%; transition: opacity 0.25s 0.15s, visibility 0.25s 0.15s, scale 0.16s ease-out; }
.solo .apri { opacity: 0; visibility: hidden; transition-delay: 0s; }
.apri:active { scale: 0.92; }
.apri path { fill: none; stroke: currentColor; stroke-width: 4; stroke-linecap: round; transform-origin: 14px 14px; transition: transform 0.3s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.15s; }
.aperto .apri path:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.aperto .apri path:nth-child(2) { opacity: 0; }
.aperto .apri path:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
.tendina { display: none; position: absolute; top: 100%; left: 0; right: 0; padding: 14px var(--lato) 12px; background: var(--panna); border-radius: 0 0 var(--a-grande) var(--a-grande); box-shadow: 0 16px 26px -10px rgb(30 10 8 / 0.45); clip-path: inset(0 0 100%); visibility: hidden; transition: clip-path 0.2s ease-out, visibility 0.2s; }
.aperto .tendina { clip-path: inset(0 0 -44px); visibility: visible; transition: clip-path 0.32s cubic-bezier(0.2, 0.9, 0.3, 1), visibility 0s; }
.tendina a { display: flex; align-items: center; min-height: 58px; text-decoration: none; font: 600 var(--t-grande)/1.1 var(--titoli); word-spacing: var(--respiro); }
.tendina a + a { border-top: 2px dashed rgb(102 44 38 / 0.35); }
.tendina a:active { color: var(--ruggine); }

@media (max-width: 720px) {
  /* In cima, senza logo, le tre voci si dividono tutta la barra */
  .solo nav a:nth-child(2) { translate: calc(var(--spazio) / -2) 0; }
  .solo nav a:last-child { translate: 0 0; }
  header { gap: 8px; }
  .marchio span { font-size: var(--t-grande); }
  .marchio img { width: 40px; height: 40px; }
  .fluttua {
    display: flex;
    position: fixed;
    z-index: 40;
    inset: auto max(16px, var(--tacca)) calc(14px + env(safe-area-inset-bottom));
    background: var(--panna);
    color: var(--scuro);
    box-shadow: 0 0 0 3px var(--scuro), 0 7px 0 3px var(--scuro);
    transform: translateY(140%);
    transition: transform 0.6s var(--molla);
  }
  .fluttua.su { transform: none; }
}
/* Telefoni: in cima le tre voci si dividono la barra. Quando entra "Domus" lasciano il posto all'hamburger.
   In em e non in px: chi ha ingrandito i testi lo trova anche su schermi un po' più larghi */
@media (max-width: 40em) {
  nav { position: absolute; top: 9px; left: var(--lato); right: var(--lato); margin-inline: -7px; gap: 0; justify-content: space-between; transition: opacity 0.2s, visibility 0.2s; }
  nav a { padding-inline: 7px; font-size: var(--t-piccolo); line-height: 24px; }
  nav a::after { left: 7px; right: 7px; }
  header:not(.solo) nav { opacity: 0; visibility: hidden; }
  .piccolo { display: none; } /* "Contattami" passa nella tendina */
  .apri { display: grid; }
  .tendina { display: block; }
}
/* Piccoli tablet: la seconda voce si accorcia, così "Contattami" ci sta */
@media (min-width: 40.01em) and (max-width: 720px) {
  .resto { display: none; }
}
@media (max-width: 349px) {
  .resto { display: none; }
}
</style>

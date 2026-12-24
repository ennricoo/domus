<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { gomitolo, sito } from '../lib/dati'
import { apriPrenota } from '../lib/prenota'

// In cima alla pagina il gomitolo non si vede: entra appena si scende e srotola il filo.
const testata = ref()
const filo = ref()
const palla = ref()
const scesa = ref(false)
const partito = ref(false)
// In apertura il nome è già enorme sullo schermo: nella barra gomitolo e nome compaiono insieme quando la prima schermata è finita
const oltre = ref(false)
const route = useRoute()
const router = useRouter()
const muto = computed(() => (!route.name || route.name === 'home') && !oltre.value)
// Finché il gomitolo non c'è il menu sta a sinistra, al suo posto: quando entra lo spinge a destra
const menu = ref()
const spazio = ref(0)
const pronto = ref(false) // al primo caricamento il menu è già al suo posto, senza scivolare
// Le posizioni si leggono solo quando cambia la pagina: farlo a ogni fotogramma rallenta lo scorrimento
let m = { tot: 0, larga: 0, barra: 0, apertura: Infinity, zone: [] }
const dove = (s) => {
  const r = s.getBoundingClientRect()
  return { su: r.top + scrollY, giu: r.bottom + scrollY }
}
function misura() {
  if (!testata.value) return
  const apertura = document.querySelector('.apertura')
  m = {
    tot: document.documentElement.scrollHeight - innerHeight,
    larga: document.documentElement.clientWidth,
    barra: testata.value.offsetHeight,
    apertura: apertura ? dove(apertura).giu : Infinity,
    zone: [...document.querySelectorAll('.gioca, .collezioni, .collezione, .galleria')].map(dove),
  }
  spazio.value = menu.value.offsetLeft + 8 - parseFloat(getComputedStyle(testata.value).paddingLeft)
  chiedi()
}
let id = 0
function aggiorna() {
  id = 0
  const { tot, larga } = m
  const y = scrollY
  const x = (tot > 0 ? Math.min(y / tot, 1) : 0) * (larga - 34)
  palla.value.style.transform = `translateX(${x}px) rotate(${(x / 17) * 57.3}deg)`
  filo.value.style.clipPath = `inset(0 ${larga - x - 17}px 0 0)`
  partito.value = y > 6
  oltre.value = m.apertura - y <= m.barra + 4
  // Il bottone fisso si toglie di mezzo dove ce n'è già uno: tra le borse e nella prova colori
  const gioca = m.zone.some((z) => z.su - y < innerHeight * 0.75 && z.giu - y > innerHeight * 0.5)
  scesa.value = y > innerHeight * 0.7 && y < tot - 420 && !gioca
}
const chiedi = () => (id ||= requestAnimationFrame(aggiorna))
let ro
watch(() => route.path, () => nextTick(misura))
onMounted(() => {
  addEventListener('scroll', chiedi, { passive: true })
  misura()
  ro = new ResizeObserver(misura)
  ro.observe(document.body)
  ro.observe(menu.value)
  router.isReady().then(() => setTimeout(() => (pronto.value = true), 100))
})
onBeforeUnmount(() => {
  removeEventListener('scroll', chiedi)
  ro.disconnect()
})
</script>

<template>
  <header ref="testata" :class="{ solo: muto, pronto }" :style="{ '--spazio': `${spazio}px` }">
    <RouterLink to="/" class="marchio" :class="{ muto }">
      <img :src="gomitolo" alt="" width="46" height="46" />
      <span>{{ sito.nome }}</span>
    </RouterLink>
    <nav ref="menu" aria-label="Principale">
      <RouterLink to="/collezioni">Collezioni</RouterLink>
      <RouterLink :to="{ path: '/', query: { a: 'come' } }" class="largo">Come si richiede</RouterLink>
      <RouterLink to="/tessuti">Tessuti</RouterLink>
    </nav>
    <button class="bottone piccolo" @click="apriPrenota()">Richiedi</button>
    <div class="avanzamento" :class="{ partito }" aria-hidden="true">
      <i ref="filo" /><img ref="palla" :src="gomitolo" alt="" width="34" height="34" />
    </div>
  </header>
  <button class="bottone fluttua" :class="{ su: scesa }" :tabindex="scesa ? 0 : -1" :aria-hidden="!scesa" @click="apriPrenota()">Richiedi la tua borsa</button>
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
  background: var(--giallo);
  color: var(--marrone);
}
.marchio { display: flex; align-items: center; gap: 10px; margin-right: auto; text-decoration: none; font: 650 1.5rem/1 var(--titoli); white-space: nowrap; transition: visibility 0.3s; }
.marchio img { transition: transform 0.9s var(--molla), opacity 0.3s; }
.marchio span { transition: opacity 0.25s 0.2s, transform 0.5s var(--molla) 0.2s; } /* aspetta che il menu si sia spostato */
.marchio.muto span { transition-delay: 0s; }
.marchio.muto { visibility: hidden; }
.marchio.muto img { opacity: 0; transform: translateX(-70px) rotate(-300deg); }
.marchio.muto span { opacity: 0; transform: translateX(-24px) scale(0.8); }
.marchio:hover img { transform: rotate(360deg); }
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
nav a:hover::after { transform: none; }
.piccolo { min-height: 46px; padding: 8px 22px; font-size: 1rem; }
.piccolo::after { inset: 4px; }
.avanzamento { position: absolute; inset: auto 0 0; height: 5px; background: rgb(102 44 38 / 0.14); pointer-events: none; overflow-x: clip; opacity: 0; transition: opacity 0.25s; }
.avanzamento.partito { opacity: 1; }
.avanzamento i { position: absolute; inset: 0; background: repeating-linear-gradient(115deg, var(--marrone) 0 7px, var(--arancio) 7px 10px); clip-path: inset(0 100% 0 0); }
.avanzamento img { position: absolute; top: -14px; left: 0; translate: -44px 0; scale: 0.4; transition: translate 0.5s var(--molla), scale 0.5s var(--molla); }
.avanzamento.partito img { translate: 0 0; scale: 1; }
.fluttua { display: none; }

@media (max-width: 720px) {
  .largo { display: none; }
  .solo nav a:last-child { translate: 0 0; }
  header { gap: 8px; }
  .marchio span { font-size: 1.35rem; }
  .marchio img { width: 40px; height: 40px; }
  .piccolo { display: none; }
  .fluttua {
    display: flex;
    position: fixed;
    z-index: 40;
    inset: auto 16px calc(14px + env(safe-area-inset-bottom));
    background: var(--panna);
    color: var(--scuro);
    box-shadow: 0 0 0 3px var(--scuro), 0 7px 0 3px var(--scuro);
    transform: translateY(140%);
    transition: transform 0.6s var(--molla);
  }
  .fluttua.su { transform: none; }
}
</style>

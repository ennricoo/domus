<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { gomitolo, sito } from '../lib/dati'
import { apriPrenota } from '../lib/prenota'

// In cima alla pagina il gomitolo non si vede: entra appena si scende e srotola il filo.
const filo = ref()
const palla = ref()
const scesa = ref(false)
const partito = ref(false)
// In apertura il nome è già enorme sullo schermo: nella barra compare quando quello se ne va
const oltre = ref(false)
const route = useRoute()
let id = 0
function aggiorna() {
  id = 0
  const tot = document.documentElement.scrollHeight - innerHeight
  const larga = document.documentElement.clientWidth
  const x = (tot > 0 ? Math.min(scrollY / tot, 1) : 0) * (larga - 34)
  palla.value.style.transform = `translateX(${x}px) rotate(${(x / 17) * 57.3}deg)`
  filo.value.style.clipPath = `inset(0 ${larga - x - 17}px 0 0)`
  partito.value = scrollY > 6
  oltre.value = scrollY > innerHeight * 0.3
  // Il bottone fisso si toglie di mezzo dove ce n'è già uno: tra le borse e nella prova colori
  const gioca = [...document.querySelectorAll('.gioca, .collezioni, .collezione, .galleria')].some((s) => {
    const g = s.getBoundingClientRect()
    return g.top < innerHeight * 0.75 && g.bottom > innerHeight * 0.5
  })
  scesa.value = scrollY > innerHeight * 0.7 && scrollY < tot - 420 && !gioca
}
const chiedi = () => (id ||= requestAnimationFrame(aggiorna))
let ro
onMounted(() => {
  addEventListener('scroll', chiedi, { passive: true })
  ro = new ResizeObserver(chiedi)
  ro.observe(document.body)
})
onBeforeUnmount(() => {
  removeEventListener('scroll', chiedi)
  ro.disconnect()
})
</script>

<template>
  <header>
    <RouterLink to="/" class="marchio" :class="{ muto: route.name === 'home' && !oltre }">
      <img :src="gomitolo" alt="" width="46" height="46" />
      <span>{{ sito.nome }}</span>
    </RouterLink>
    <nav aria-label="Principale">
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
.marchio { display: flex; align-items: center; gap: 10px; margin-right: auto; text-decoration: none; font: 650 1.5rem/1 var(--titoli); white-space: nowrap; }
.marchio img { transition: transform 0.9s var(--molla); }
.marchio span { transition: opacity 0.3s, transform 0.5s var(--molla); }
.marchio.muto span { opacity: 0; transform: translateX(-24px) scale(0.8); }
.marchio:hover img { transform: rotate(360deg); }
nav { display: flex; gap: clamp(2px, 1.6vw, 18px); }
nav a { text-decoration: none; font-weight: 800; padding: 10px 8px; position: relative; white-space: nowrap; }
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

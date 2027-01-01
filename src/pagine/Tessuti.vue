<script setup>
// Ogni materiale con la sua foto e, sotto, le borse in cui si usa. Non si apre niente, a parte la scheda della borsa toccata.
// Chi arriva da una borsa (/tessuti#lycra) finisce sul materiale giusto, che fa un saluto
import { useRoute } from 'vue-router'
import Campione from '../componenti/Campione.vue'
import Foto from '../componenti/Foto.vue'
import { pezziCon, tessuti } from '../lib/dati'
import { apriScheda } from '../lib/prenota'

const route = useRoute()
const elenco = tessuti.map((t) => ({ ...t, borse: pezziCon(t.id) }))
</script>

<template>
  <section class="fascia enciclopedia">
    <div class="dentro">
      <h1 v-spunta>L’enciclopedia dei Filati</h1>
      <p v-spunta="0.08" class="intro">I materiali delle nostre borse visti da vicino. Sotto a ognuno trovi le borse in cui si usa: toccane una per conoscerla.</p>

      <ul class="griglia">
        <li v-for="t in elenco" :id="t.id" :key="t.id" :class="{ qui: route.hash === `#${t.id}` }">
          <div class="telaio">
            <div class="ritaglio"><Campione :tessuto="t" /></div>
            <span v-if="t.fotoAI" class="ai">Foto modificata con AI</span>
          </div>
          <h2>{{ t.nome }}</h2>
          <p>{{ t.inBreve }}</p>
          <div v-if="t.borse.length" class="usato">
            <b>Si usa per</b>
            <button v-for="p in t.borse" :key="p.chiave" :title="p.nome" :aria-label="`Apri la scheda di ${p.nome}`" @click="apriScheda(p)"><Foto :misure="p.misure" sizes="72px"><img :src="p.piccola" alt="" width="72" height="72" loading="lazy" /></Foto></button>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.enciclopedia { background: var(--giallo); padding-top: clamp(30px, 5vw, 64px); min-height: 80svh; }

.griglia { list-style: none; padding: 0; margin-bottom: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 245px), 1fr)); gap: 44px 26px; margin-top: clamp(30px, 5vw, 54px); }
li { scroll-margin-top: 100px; }
li h2 { font-size: var(--t-grande); word-spacing: var(--respiro); margin: 18px 0 6px; }
li p { min-height: 3.1em; } /* due righe per tutti: così le borse partono alla stessa altezza */
.telaio { position: relative; }
.ai { position: absolute; left: 12px; bottom: 20px; max-width: calc(100% - 24px); background: var(--panna); color: var(--scuro); font-size: var(--t-foto); font-weight: 800; line-height: 1.3; padding: 4px 12px; border-radius: 99px; }
/* Il bordo a zig zag delle forbici da sarta */
.ritaglio {
  aspect-ratio: 5 / 4;
  --z: 14px;
  mask: conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / var(--z) 51% repeat-x, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / var(--z) 51% repeat-x;
}
li:nth-child(3n + 1) .ritaglio { transform: rotate(-2deg); }
li:nth-child(3n) .ritaglio { transform: rotate(1.6deg); }
.qui .telaio { animation: saluta 0.9s 0.5s ease-in-out; }
@keyframes saluta { 25% { transform: rotate(-4deg) scale(1.05); } 60% { transform: rotate(3deg) scale(1.05); } }

/* Le borse in cui si usa */
.usato { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.usato b { flex-basis: 100%; font: 600 var(--t-testo)/1.2 var(--titoli); word-spacing: var(--respiro); }
.usato button { border-radius: var(--a-piccolo); transition: transform 0.4s var(--molla); }
.usato img { width: 50px; height: 50px; object-fit: cover; border-radius: var(--a-piccolo); }
.usato button:active { transform: scale(0.92); }
@media (hover: hover) and (pointer: fine) {
  .usato button:hover { transform: rotate(-5deg) scale(1.16); }
}
/* Sul telefono foto piccola a sinistra, testo a destra e borse sotto */
@media (max-width: 560px) {
  .griglia { grid-template-columns: minmax(0, 1fr); gap: 30px; }
  li { display: grid; grid-template-columns: 128px minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 16px; }
  .telaio { grid-row: span 2; }
  li h2 { margin: 6px 0 4px; }
  li p { min-height: 0; line-height: 1.4; }
  .usato { grid-column: 1 / -1; }
  .ritaglio { --z: 11px; }
  .ritaglio :deep(.attesa) { font-size: var(--t-piccolo); padding: 8px; gap: 4px; }
  .ritaglio :deep(.attesa img) { width: 44px; }
  .ai { left: 6px; bottom: 12px; max-width: calc(100% - 12px); border-radius: var(--a-piccolo); padding: 2px 7px; }
}
</style>

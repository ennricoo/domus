<script setup>
import { gomitolo, misureGomitolo, nuove, sito } from '../lib/dati'
import { apriDomanda } from '../lib/prenota'
import { pomponDa } from '../lib/movimento'
import { livello } from '../lib/potenza'
import Bordo from './Bordo.vue'
import Foto from './Foto.vue'
</script>

<template>
  <footer class="fascia">
    <Bordo seme="piede" />
    <div class="dentro">
      <button class="palla" aria-label="Fai saltare il gomitolo" @click="pomponDa($event.currentTarget, 30)">
        <Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="190" height="190" loading="lazy" /></Foto>
      </button>
      <div class="invito">
        <h2 v-spunta>Hai qualche dubbio?<br />Scrivimi!</h2>
        <p v-spunta="0.06">Un colore, un regalo o solo una curiosità:<br />ti rispondo con piacere.</p>
        <button v-spunta="0.12" class="bottone chiaro" @click="apriDomanda()">Fammi una domanda</button>
      </div>
      <nav aria-label="Pagine">
        <RouterLink to="/collezioni">Tutte le collezioni</RouterLink>
        <RouterLink v-for="c in nuove" :key="c.id" :to="{ name: 'collezione', params: { id: c.id } }">{{ c.nome }}</RouterLink>
        <RouterLink to="/tessuti">Enciclopedia dei tessuti</RouterLink>
        <a v-if="sito.instagram" :href="sito.instagram" target="_blank" rel="noopener">Instagram</a>
      </nav>
      <p>{{ sito.nome }}. {{ sito.descrizione }}<span v-if="livello">Stai vedendo la versione leggera del sito, con meno animazioni per scorrere meglio.</span></p>
    </div>
  </footer>
</template>

<style scoped>
footer { --fondo: var(--scuro); background: var(--fondo); color: var(--panna); padding-bottom: 40px; }
.dentro { display: grid; grid-template-columns: auto 1fr; gap: 36px clamp(28px, 6vw, 80px); align-items: center; }
.invito { display: grid; gap: 26px; justify-items: start; }
.palla { transition: transform 0.6s var(--molla); }
.palla img { animation: rimbalza 1.5s cubic-bezier(0.3, 0, 0.7, 1) infinite alternate; width: clamp(110px, 16vw, 190px); height: auto; }
.leggero-2 .palla img { animation: none; }
@media (hover: hover) and (pointer: fine) {
  .palla:hover { transform: scale(1.1) rotate(14deg); }
}
.palla:active { transform: scale(1.15, 0.75); }
@keyframes rimbalza {
  0% { transform: translateY(10px) scale(1.06, 0.92) rotate(0); }
  12% { transform: translateY(4px) scale(1) rotate(6deg); }
  100% { transform: translateY(-34px) rotate(46deg); }
}
nav { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 4px 26px; padding-top: 26px; border-top: 3px dashed rgb(255 243 214 / 0.3); }
nav a { padding: 10px 0; font-weight: 800; text-decoration-style: dashed; text-underline-offset: 5px; }
p { grid-column: 1 / -1; font-size: 0.95rem; color: #e9c9a4; }
p span { display: block; margin-top: 8px; }
.invito p { margin-top: -10px; font-size: clamp(1.1rem, 1.6vw, 1.35rem); font-weight: 700; line-height: 1.4; color: var(--panna); }
@media (max-width: 640px) {
  .dentro { grid-template-columns: 84px minmax(0, 1fr); gap: 28px 18px; }
  .palla img { width: 84px; }
  .invito { display: contents; }
  .invito h2 { font-size: 1.6rem; }
  .invito p { margin: -10px 0; }
  .invito .bottone { grid-column: 1 / -1; width: 100%; }
}
</style>

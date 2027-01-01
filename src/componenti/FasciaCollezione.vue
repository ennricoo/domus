<script setup>
// La pagina di una singola collezione, con tutti i pezzi.
import { coloriDi } from '../lib/colori'
import Particelle from './Particelle.vue'
import Pezzo from './Pezzo.vue'

const props = defineProps({ collezione: { type: Object, required: true } })
const solo = props.collezione.pezzi.length === 1
</script>

<template>
  <section class="fascia collezione" :style="coloriDi(collezione)" :aria-label="collezione.nome">
    <Particelle :tipo="collezione.animazione" :seme="collezione.id" />
    <div class="dentro">
      <h1 v-spunta>{{ collezione.titolo }}</h1>
      <p v-spunta="0.08" class="intro">{{ collezione.testo }}</p>
      <h2 class="nascosto">Tutti i pezzi</h2>
      <div class="griglia" :class="{ solo }">
        <Pezzo v-for="(p, i) in collezione.pezzi" :key="p.id" v-spunta="(i % 4) * 0.1" :pezzo="p" :grande="solo" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.collezione { background: var(--fondo); color: var(--testo); }
.dentro { position: relative; z-index: 1; }
h1 { font-size: clamp(var(--titolo-2), 4.6vw, var(--titolo-5)); }
.nascosto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } /* solo per chi ascolta la pagina */
.griglia { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 48px clamp(18px, 2.4vw, 32px); margin-top: clamp(26px, 4vw, 52px); }
@media (max-width: 899px) { .griglia { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .griglia { grid-template-columns: minmax(0, 1fr); } }
.griglia.solo { grid-template-columns: minmax(0, 1fr); max-width: 1040px; }
</style>

<script setup>
// La scheda di una borsa, che si apre dalle Collezioni: com'è fatta, che cosa si può cambiare e il bottone per richiederla.
// "materiali", "possibili" e "cambia" si scrivono in src/data/collezioni. Dove manca un dato la scheda invita a chiederlo, non inventa
import { computed } from 'vue'
import { nomeTessuto, possibiliDi, trovaTessuto } from '../lib/dati'
import { collezioneDi, prenota } from '../lib/prenota'
import Foto from './Foto.vue'
import Gomitoli from './Gomitoli.vue'

const props = defineProps({ pezzo: { type: Object, required: true } })
defineEmits(['richiedi', 'tessuto'])
const possibili = computed(() => possibiliDi(props.pezzo))
const siCambia = (cosa) => !!props.pezzo.cambia?.includes(cosa)
</script>

<template>
  <div class="scheda">
    <p class="tipo">{{ pezzo.tipo }}, {{ collezioneDi(pezzo) }}</p>
    <h2 id="titolo-prenota" tabindex="-1">{{ pezzo.nome }}</h2>
    <p>{{ pezzo.descrizione }}</p>

    <dl>
      <div :class="{ larga: !pezzo.cambia }">
        <dt>Materiale</dt>
        <dd v-if="pezzo.materiali?.length" class="nomi">
          <template v-for="m in pezzo.materiali" :key="m">
            <button v-if="trovaTessuto(m)" type="button" class="collega" @click="$emit('tessuto', m)">{{ nomeTessuto(m) }}</button>
            <span v-else>{{ nomeTessuto(m) }}</span>
          </template>
        </dd>
        <dd v-else>Scrivimi e te lo dico</dd>
      </div>
      <div v-if="pezzo.cambia" :class="{ larga: possibili.length }">
        <dt id="scheda-possibili">Materiali possibili</dt>
        <dd v-if="!siCambia('filo')">Solo quello della foto</dd>
        <dd v-else-if="!possibili.length">Li scegliamo insieme</dd>
        <dd v-else class="fili" role="group" aria-labelledby="scheda-possibili">
          <button v-for="t in possibili" :key="t.id" type="button" :aria-pressed="prenota.filo === t.id" @click="prenota.filo = t.id">
            <Foto v-if="t.piccola" :misure="t.piccola"><img :src="t.piccola.jpg" alt="" width="36" height="36" /></Foto>{{ t.nome }}
          </button>
          <button type="button" :aria-pressed="!prenota.filo" @click="prenota.filo = ''">Consigliami tu</button>
        </dd>
      </div>
      <div v-if="siCambia('colore')" class="larga">
        <dt>Colore: <span aria-live="polite">{{ prenota.colore || 'come in foto' }}</span></dt>
        <dd><Gomitoli v-model="prenota.colore" class="gomitoli" :foto="pezzo.piccola" /><small>I colori sullo schermo sono indicativi.</small></dd>
      </div>
    </dl>

    <div class="fondo">
      <button type="button" class="bottone" @click="$emit('richiedi')">Richiedi</button>
      <span>{{ pezzo.prezzo ? `${pezzo.prezzo} €` : 'Prezzo su richiesta' }}</span>
    </div>
  </div>
</template>

<style scoped>
.scheda { display: grid; gap: 12px; align-content: center; }
.tipo { font-weight: 800; color: var(--ruggine); padding-right: 60px; }
h2 { font-size: clamp(1.9rem, 3.6vw, 2.7rem); outline: none; margin-top: -6px; }
/* Le voci sono separate da una cucitura, come il bordo dei bottoni */
dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 20px; margin: 4px 0 0; }
dl > div { padding: 12px 0; border-top: 2px dashed rgb(102 44 38 / 0.35); }
.larga { grid-column: 1 / -1; }
dt { font: 600 1.08rem/1.25 var(--titoli); word-spacing: var(--respiro); }
dt span { color: var(--ruggine); }
dd { margin: 3px 0 0; }
.nomi { display: flex; flex-wrap: wrap; gap: 2px 14px; }
.nomi .collega { min-height: 28px; position: relative; }
.nomi .collega::after { content: ''; position: absolute; inset: -9px -8px; } /* il dito ha più posto della scritta */
.gomitoli { --g: 46px; padding: 12px 6px 14px; }
small { font-size: 0.92rem; }
.fili { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 7px; }
.fili button { display: flex; align-items: center; gap: 9px; min-height: 46px; padding: 4px 16px; border: 2px dashed var(--marrone); border-radius: 99px; font-weight: 800; transition: transform 0.4s var(--molla), background-color 0.2s; }
.fili button:has(img) { padding-left: 5px; }
.fili img { width: 36px; height: 36px; object-fit: cover; border-radius: 50%; }
.fili [aria-pressed='true'] { background: var(--giallo); color: var(--scuro); border-style: solid; }
.fili button:active { transform: scale(0.95); }
.fondo { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; font-weight: 700; }
.fondo .bottone { min-width: 11em; }
@media (hover: hover) and (pointer: fine) {
  .fili button:hover { transform: rotate(-2deg) scale(1.04); }
}
/* Schermi bassi e telefoni: "Richiedi" resta sempre in vista */
@media (max-height: 780px), (max-width: 700px) {
  .fondo { position: sticky; bottom: 0; z-index: 1; margin: 0 -10px -10px; padding: 10px; background: var(--panna); }
}
@media (max-width: 700px) {
  .tipo { padding-right: 0; }
  .fondo { flex-wrap: nowrap; justify-content: space-between; }
  .fondo .bottone { flex: 1; min-width: 0; }
  .fondo span { line-height: 1.25; max-width: 6.5em; }
}
</style>

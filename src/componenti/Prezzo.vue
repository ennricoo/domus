<script setup>
// Accanto al bottone di ogni borsa: il prezzo, se è scritto in src/data/collezioni, e il link che apre la chat vuota.
// "modulo" si mette dove il bottone porta a compilare la richiesta: così si capisce che le strade sono due
import { linkWhatsapp, sito } from '../lib/dati'

defineProps({ pezzo: { type: Object, required: true }, modulo: Boolean })
const chat = linkWhatsapp() || sito.instagram
</script>

<template>
  <span v-if="pezzo.prezzo">{{ pezzo.prezzo }} €</span>
  <p v-if="chat && modulo" class="oppure">oppure <a :href="chat" target="_blank" rel="noopener">scrivimi direttamente</a></p>
  <a v-else-if="chat && !pezzo.prezzo" class="sola" :href="chat" target="_blank" rel="noopener">Contattami per maggiori informazioni</a>
</template>

<style scoped>
a { text-decoration: underline dashed 2px; text-underline-offset: 4px; }
.sola { flex: 1 1 8.5em; padding-block: 6px; font-size: var(--t-piccolo); line-height: 1.35; text-wrap: balance; }
.oppure a { display: inline-block; padding-block: 8px; white-space: nowrap; }
@media (hover: hover) and (pointer: fine) {
  a:hover { text-decoration-style: solid; }
}
</style>

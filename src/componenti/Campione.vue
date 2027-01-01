<script setup>
// Foto ravvicinata di un tessuto. Chi non ce l'ha ancora mostra il gomitolo e "Foto in arrivo"
import { gomitolo, misureGomitolo } from '../lib/dati'
import Foto from './Foto.vue'

defineProps({ tessuto: { type: Object, required: true } })
</script>

<template>
  <Foto v-if="tessuto.foto" :misure="tessuto.piccola"><img :src="tessuto.piccola.jpg" :alt="`${tessuto.nome} visto da vicino`" width="560" height="455" loading="lazy" /></Foto>
  <span v-else class="attesa"><Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="96" height="96" /></Foto>Foto in arrivo</span>
</template>

<style scoped>
img { display: block; width: 100%; height: 100%; object-fit: cover; }
.attesa { display: grid; place-content: center; justify-items: center; gap: 8px; width: 100%; height: 100%; padding: 18px; background: var(--burro); text-align: center; font: 600 var(--t-testo)/1.2 var(--titoli); word-spacing: var(--respiro); }
.attesa img { position: static !important; width: clamp(56px, 40%, 96px); height: auto; }
</style>

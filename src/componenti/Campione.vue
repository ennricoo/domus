<script setup>
// Foto ravvicinata di un tessuto: piccola nelle card, grande nella scheda.
import Foto from './Foto.vue'

defineProps({
  tessuto: { type: Object, required: true },
  grande: Boolean,
})
</script>

<template>
  <Foto :misure="grande ? tessuto.grande : tessuto.piccola"><img :src="(grande ? tessuto.grande : tessuto.piccola).jpg" :alt="`${tessuto.nome} visto da vicino`" width="560" height="455" :loading="grande ? 'eager' : 'lazy'" /></Foto>
</template>

<style scoped>
img { display: block; width: 100%; height: 100%; object-fit: cover; }
</style>

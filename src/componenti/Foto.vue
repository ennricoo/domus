<script setup>
// Dà a una foto i formati migliori: il browser prende AVIF, se non lo sa leggere WebP, altrimenti quella scritta nell'<img> (JPG o PNG).
// Si usa mettendoci dentro la <img>:  <Foto :misure="pezzo.misure" sizes="…"><img :src="pezzo.piccola" … /></Foto>
defineProps({ misure: { type: Object, required: true }, sizes: String })
</script>

<template>
  <picture>
    <source type="image/avif" :srcset="misure.avif" :sizes="sizes" />
    <source type="image/webp" :srcset="misure.webp" :sizes="sizes" />
    <slot />
  </picture>
</template>

<style scoped>
/* Per l'impaginazione è come se non ci fosse: conta solo la <img> */
picture { display: contents; }
/* Anche le <source> vanno nascoste: dentro a una griglia o a una fila occuperebbero un posto vuoto ciascuna */
source { display: none; }
</style>

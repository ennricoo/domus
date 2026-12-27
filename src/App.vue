<script setup>
import { onMounted, ref } from 'vue'
import Testata from './componenti/Testata.vue'
import Piede from './componenti/Piede.vue'
import Prenota from './componenti/Prenota.vue'
import Scorrimento from './componenti/Scorrimento.vue'
import Foto from './componenti/Foto.vue'
import { gomitolo, misureGomitolo } from './lib/dati'
import { sipario } from './lib/sipario'

const telo = ref()
onMounted(() => (sipario.el = telo.value))
</script>

<template>
  <Testata />
  <main>
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.name + (route.name === 'collezione' ? route.params.id : '')" />
    </RouterView>
  </main>
  <Piede />
  <Prenota />
  <Scorrimento />
  <div ref="telo" class="sipario" aria-hidden="true"><Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="180" height="180" /></Foto></div>
</template>

<style scoped>
.sipario {
  --fondo: var(--arancio);
  position: fixed;
  inset: -7vh 0; /* sopra e sotto avanza un po' di stoffa, tagliata a mano */
  clip-path: polygon(0 4.6%, 17% 3.9%, 17.4% 4.2%, 41% 2.6%, 68% 2%, 68.3% 1.6%, 100% 0.2%, 100% 95.8%, 74% 96.6%, 73.6% 96.2%, 47% 97.9%, 21% 98.3%, 20.7% 98.8%, 0 99.8%);
  z-index: 100;
  visibility: hidden;
  display: grid;
  place-items: center;
  background: var(--fondo);
}
</style>

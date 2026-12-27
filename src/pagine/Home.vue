<script setup>
import Apertura from '../componenti/Apertura.vue'
import Bordo from '../componenti/Bordo.vue'
import Percorso from '../componenti/Percorso.vue'
import ProvaColori from '../componenti/ProvaColori.vue'
import VetrinaCollezioni from '../componenti/VetrinaCollezioni.vue'
import { pezzi } from '../lib/dati'

const panna = pezzi.find((p) => p.chiave === 'estate/panna') // il modello 3D della prima schermata è questa borsa
</script>

<template>
  <Apertura :pezzo="panna" />

  <VetrinaCollezioni />

  <ProvaColori />

  <section id="come" class="fascia come">
    <Bordo seme="passi" sale="sinistra" />
    <div class="dentro">
      <h2 v-spunta>Ti serve un aiuto a decidere la tua prossima borsetta?</h2>
      <p v-spunta="0.08" class="intro">Una scelta alla volta, e alla fine il messaggio è già scritto. Se cambi idea, tocca un nodo.</p>
      <Percorso />
    </div>
  </section>
</template>

<style scoped>
.come { --fondo: var(--panna); background: var(--fondo); }
.come h2, .come .intro { text-align: center; margin-inline: auto; }
.come .dentro > .intro { margin-top: 14px; }
</style>

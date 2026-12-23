<script setup>
import Bordo from '../componenti/Bordo.vue'
import FasciaCollezione from '../componenti/FasciaCollezione.vue'
import { collezioni } from '../lib/dati'

const props = defineProps({ id: { type: String, required: true } })
const collezione = collezioni.find((c) => c.id === props.id)
const altre = collezioni.filter((c) => c.id !== props.id)
</script>

<template>
  <FasciaCollezione :collezione="collezione" />
  <section v-if="altre.length" class="fascia altre">
    <Bordo seme="altre" />
    <div class="dentro">
      <h2 v-spunta>Continua a curiosare</h2>
      <nav aria-label="Altre collezioni">
        <RouterLink v-for="c in altre" :key="c.id" class="bottone" :to="{ name: 'collezione', params: { id: c.id } }">{{ c.nome }} {{ c.anno }}</RouterLink>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.collezione { padding-bottom: calc(clamp(46px, min(8vw, 10svh), 112px) + 44px); } /* posto per il taglio */
.altre { --fondo: var(--giallo); background: var(--fondo); }
nav { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 26px; }
</style>

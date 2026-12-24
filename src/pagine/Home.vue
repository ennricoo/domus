<script setup>
import Apertura from '../componenti/Apertura.vue'
import Bordo from '../componenti/Bordo.vue'
import Campione from '../componenti/Campione.vue'
import Colora from '../componenti/Colora.vue'
import Passi from '../componenti/Passi.vue'
import VetrinaCollezioni from '../componenti/VetrinaCollezioni.vue'
import { pezzi, tessuti } from '../lib/dati'

const panna = pezzi.find((p) => p.chiave === 'estate/panna') // il modello 3D della prima schermata è questa borsa
const assaggi = tessuti.slice(0, 5)
</script>

<template>
  <Apertura :pezzo="panna" />

  <VetrinaCollezioni />

  <section id="come" class="fascia come">
    <Bordo seme="passi" sale="sinistra" />
    <div class="dentro">
      <h2 v-spunta>Richiederla è facile come fare un nodo</h2>
      <Passi />
    </div>
  </section>

  <section class="fascia gioca">
    <Bordo seme="colori" />
    <div class="dentro"><Colora /></div>
  </section>

  <section v-if="assaggi.length" class="fascia assaggio">
    <Bordo seme="filo" sale="sinistra" />
    <div class="dentro">
      <div class="testa">
        <h2 v-spunta>Di che filo è fatta?</h2>
        <p v-spunta="0.08" class="intro">Prendi la lente e guarda i tessuti punto per punto: com’è al tatto, come si lava e quale borsa ne è uscita.</p>
        <RouterLink v-spunta="0.16" class="bottone" to="/tessuti">Apri l’enciclopedia dei tessuti</RouterLink>
      </div>
      <div class="ventaglio" :style="{ '--passo': assaggi.length < 4 ? '9deg' : '14deg', '--q': assaggi.length }" :class="{ poche: assaggi.length < 4 }">
        <RouterLink v-for="(t, i) in assaggi" :key="t.id" :to="`/tessuti/${t.id}`" :style="{ '--n': i - (assaggi.length - 1) / 2 }">
          <Campione :tessuto="t" /><b>{{ t.nome }}</b>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.come { --fondo: var(--panna); background: var(--fondo); }
.come h2 { text-align: center; margin-inline: auto; }
.gioca { --fondo: var(--marrone); background: var(--fondo); color: var(--panna); }
.assaggio { --fondo: var(--giallo); background: var(--fondo); overflow-x: clip; }
.assaggio .dentro { display: grid; grid-template-columns: 1fr 1.15fr; gap: 50px clamp(24px, 5vw, 70px); align-items: center; }
.testa { display: grid; justify-items: start; gap: 18px; }
.testa .intro { margin: 0; }
.ventaglio { --w: clamp(130px, min(17vw, 30svh), 210px); position: relative; height: calc(var(--w) * 2); }
/* Con pochi campioni le card stanno affiancate, così i nomi si leggono tutti */
.ventaglio.poche { --spazio: min(44vw, 560px); --w: min(clamp(150px, min(20vw, 36svh), 240px), var(--spazio) / var(--q)); height: calc(var(--w) * 1.7); }
.ventaglio a { position: absolute; left: 50%; bottom: -3px; width: calc(var(--w) + 6px); margin-left: calc(var(--w) / -2 - 3px); aspect-ratio: 3 / 4.4; background: var(--panna); border: 3px solid var(--marrone); border-radius: 21px; padding: 10px 10px 0; display: grid; grid-template-rows: 1fr auto; text-decoration: none; transform-origin: 50% 125%; rotate: calc(var(--n) * var(--passo)); transition: rotate 0.6s var(--molla), translate 0.6s var(--molla); animation: respira 3s ease-in-out calc(var(--n) * 0.3s) infinite alternate; }
.ventaglio img { border-radius: 10px; min-height: 0; }
.ventaglio.poche a { margin-left: calc(var(--w) * (var(--n) * 0.86 - 0.5) - 3px); }
.ventaglio b { font: 600 1.05rem/1 var(--titoli); padding: 13px 4px; text-align: center; }
.ventaglio:hover a { rotate: calc(var(--n) * var(--passo) * 1.15); }
.ventaglio a:hover, .ventaglio a:focus-visible { translate: 0 -34px; }
.leggero-2 .ventaglio a { animation: none; }
@keyframes respira { to { transform: translateY(-9px) rotate(1.5deg); } }

@media (max-width: 640px) {
  .assaggio .dentro { grid-template-columns: 1fr; }
  .testa .bottone { width: 100%; }
  .ventaglio { width: 100%; }
  .ventaglio.poche { --spazio: calc(100vw - 60px); }
}
</style>

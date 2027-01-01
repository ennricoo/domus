<script setup>
// La galleria: una fascia per ogni anno, e dentro le sue collezioni (autunno, estate…). Solo foto e targhetta con il nome.
// Toccando una borsa si apre la sua scheda, con materiale, colori e il bottone per richiederla.
import { ref } from 'vue'
import Bordo from '../componenti/Bordo.vue'
import Foto from '../componenti/Foto.vue'
import { anni, gomitolo, misureGomitolo } from '../lib/dati'
import { apriScheda } from '../lib/prenota'
import { calma } from '../lib/movimento'

const rotte = ref(new Set())
const vai = (anno) => document.getElementById(`anno-${anno}`).scrollIntoView({ behavior: calma ? 'auto' : 'smooth' })
</script>

<template>
  <div class="galleria">
    <section v-for="({ anno, collezioni }, n) in anni" :key="anno" class="fascia" :class="{ prima: !n }" :aria-labelledby="`anno-${anno}`">
      <Bordo v-if="n" :seme="`anno-${anno}`" :sale="n % 2 ? 'destra' : 'sinistra'" />
      <div class="dentro">
        <template v-if="!n">
          <h1 v-spunta>Tutte le collezioni</h1>
          <p v-spunta="0.08" class="intro">Tocca una borsa per conoscerla e richiederla.</p>
          <nav v-if="anni.length > 1" v-spunta="0.14" aria-label="Vai all’anno">
            <button v-for="a in anni" :key="a.anno" @click="vai(a.anno)">{{ a.anno }}</button>
          </nav>
        </template>
        <h2 :id="`anno-${anno}`" v-spunta>{{ anno }}</h2>

        <div v-for="c in collezioni" :key="c.id" class="stagione">
          <h3 v-spunta>{{ c.nome }}</h3>
          <ul>
            <li v-for="(p, i) in c.pezzi" :key="p.chiave" v-spunta="(i % 4) * 0.08">
              <button :aria-label="`Apri la scheda di ${p.nome}, ${p.tipo}`" @click="apriScheda(p)">
                <span class="foto">
                  <Foto v-if="!rotte.has(p.chiave)" :misure="p.misure" sizes="(max-width: 899px) 46vw, 300px"><img :src="p.piccola" :srcset="p.misure.jpg" sizes="(max-width: 899px) 46vw, 300px" :alt="p.alt" width="560" height="700" loading="lazy" @error="rotte.add(p.chiave)" /></Foto>
                  <Foto v-else :misure="misureGomitolo"><img class="manca" :src="gomitolo" alt="Foto in arrivo" /></Foto>
                  <i v-if="p.fotoAI">Sfondo modificato con AI</i>
                </span>
                <span class="targhetta">{{ p.nome }}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.fascia { --fondo: var(--panna); background: var(--fondo); padding-bottom: calc(clamp(46px, min(8vw, 10svh), 112px) + 20px); }
.fascia:nth-child(even) { --fondo: var(--burro); }
.prima { padding-top: clamp(30px, 5vw, 64px); }
nav { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
nav button { min-height: 48px; padding: 8px 22px; border-radius: 99px; border: 2px dashed var(--marrone); font: 600 var(--t-testo)/1 var(--titoli); }
@media (hover: hover) and (pointer: fine) {
  nav button:hover { background: var(--marrone); color: var(--panna); border-style: solid; }
}
h2 { color: var(--ruggine); scroll-margin-top: 84px; }
.prima h2 { margin-top: clamp(30px, 4vw, 48px); }
.stagione { margin-top: clamp(14px, 1.8vw, 22px); }
.stagione + .stagione { margin-top: clamp(44px, 6vw, 76px); }
h3 { font-size: clamp(var(--titolo-1), 3.2vw, var(--titolo-3)); }

/* Una foto sì e una no sta un po' più in basso, come quadri appesi a occhio */
ul { --giu: 30px; list-style: none; margin: 20px 0 0; padding: 0 0 var(--giu); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 40px clamp(16px, 2vw, 28px); }
li { position: relative; }
li:nth-child(even) { top: var(--giu); }
li button { display: block; position: relative; width: 100%; padding-bottom: 18px; }
.foto { display: block; position: relative; aspect-ratio: 4 / 5; border-radius: var(--a-medio); overflow: hidden; background: var(--giallo); transition: scale 0.16s ease-out; }
li button:active .foto { scale: 0.98; }
.foto img { width: 100%; height: 100%; object-fit: cover; transition: scale 0.7s ease-out; }
.foto .manca { object-fit: contain; padding: 22%; }
.foto i { position: absolute; left: 10px; top: 10px; background: var(--panna); color: var(--scuro); font: 800 var(--t-foto)/1.3 var(--testi); padding: 3px 9px; border-radius: 99px; }
.targhetta { position: absolute; left: 16px; bottom: 0; max-width: calc(100% - 26px); background: var(--giallo); color: var(--scuro); font: 600 var(--t-testo)/1.1 var(--titoli); word-spacing: var(--respiro); padding: 10px 15px; border-radius: var(--a-piccolo); rotate: -2deg; transition: rotate 0.5s var(--molla), translate 0.5s var(--molla); }
li:nth-child(even) .targhetta { rotate: 1.5deg; }
@media (hover: hover) and (pointer: fine) {
  li button:hover .foto img { scale: 1.05; }
  li button:hover .targhetta { rotate: 3deg; translate: 0 -6px; }
}
li button:focus-visible { border-radius: var(--a-medio); }

@media (max-width: 899px) { ul { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 14px; } }
@media (max-width: 560px) {
  .foto i { left: 5px; top: 5px; max-width: calc(100% - 10px); padding: 2px 6px; }
  /* Il nome sta sotto: qui le foto sono piccole e la targhetta coprirebbe la borsa */
  li button { padding-bottom: 0; }
  .targhetta, li:nth-child(even) .targhetta { display: block; position: static; max-width: none; margin-top: 9px; padding: 0 4px; background: none; color: inherit; text-align: left; rotate: none; }
}
</style>

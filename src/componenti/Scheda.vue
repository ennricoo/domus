<script setup>
// La scheda di una borsa, che si apre toccandola in home, in Collezioni e in Filati: nome, materiali, colori e il bottone che porta al percorso. Qui non si sceglie niente: colore e filo si decidono solo lì.
// "materiali", "possibili" e "cambia" si scrivono in src/data/collezioni. Dove manca un dato la scheda invita a chiederlo, non inventa
import { computed } from 'vue'
import dati from '../data/colori.json'
import { gomitolo, misureGomitolo, nomeTessuto, possibiliDi, trovaTessuto } from '../lib/dati'
import Foto from './Foto.vue'
import Prezzo from './Prezzo.vue'

const props = defineProps({ pezzo: { type: Object, required: true } })
defineEmits(['richiedi', 'tessuto'])
const siCambia = (cosa) => !!props.pezzo.cambia?.includes(cosa)
// Il materiale della foto sta per conto suo, sotto ci sono gli altri con cui si può fare
const gruppi = computed(() => {
  const suoi = props.pezzo.materiali ?? []
  const altri = siCambia('filo') ? possibiliDi(props.pezzo).map((t) => t.id).filter((id) => !suoi.includes(id)) : []
  const scritti = (ids) => ids.map((id) => ({ id, nome: nomeTessuto(id), foto: trovaTessuto(id)?.piccola, pagina: !!trovaTessuto(id) }))
  return [
    { titolo: suoi.length ? 'Materiale in foto' : 'Materiale', voci: scritti(suoi), suo: true },
    altri.length && { titolo: 'Si può fare anche in', voci: scritti(altri) },
  ].filter(Boolean)
})
</script>

<template>
  <div class="scheda">
    <div>
      <p class="tipo">{{ pezzo.tipo }}</p>
      <h2 id="titolo-prenota" tabindex="-1">{{ pezzo.nome }}</h2>
    </div>

    <div class="gruppi">
      <section v-for="g in gruppi" :key="g.titolo" :class="{ suo: g.suo }">
        <h3>{{ g.titolo }}</h3>
        <ul v-if="g.voci.length" class="materiali">
          <li v-for="m in g.voci" :key="m.id">
            <component :is="m.pagina ? 'button' : 'span'" :type="m.pagina ? 'button' : undefined" class="pezzetto" @click="m.pagina && $emit('tessuto', m.id)">
              <Foto :misure="m.foto ?? misureGomitolo"><img :src="m.foto?.jpg ?? gomitolo" alt="" width="34" height="34" /></Foto>{{ m.nome }}
            </component>
          </li>
        </ul>
        <p v-else>Scrivimi e te lo dico</p>
      </section>
    </div>

    <section v-if="siCambia('colore')">
      <h3>Colori</h3>
      <div class="tinte" role="img" :aria-label="dati.colori.map((t) => t.nome).join(', ')"><i v-for="t in dati.colori" :key="t.nome" :style="{ '--c': t.hex }" /></div>
    </section>

    <div class="fondo">
      <button type="button" class="bottone" @click="$emit('richiedi')">Compila la richiesta</button>
      <Prezzo :pezzo="pezzo" modulo />
    </div>
  </div>
</template>

<style scoped>
.scheda { --righe: clamp(20px, 3.4svh, 30px); display: grid; gap: var(--righe); align-content: center; }
.tipo { font-weight: 800; color: var(--ruggine); padding-right: 60px; }
h2 { font-size: clamp(var(--titolo-2), 3.6vw, var(--titolo-5)); outline: none; margin-top: 4px; }
h3 { margin-bottom: 10px; font-size: var(--t-testo); }
/* I due gruppi di materiali vanno insieme: tra loro c'è meno spazio che con il resto */
.gruppi { display: grid; gap: 18px; }
/* Pastiglie tutte larghe uguali su due colonne, così i bordi restano in fila */
.materiali { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 0; padding: 0; list-style: none; }
.pezzetto { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 46px; padding: 5px 12px 5px 6px; border-radius: 99px; background: var(--burro); font-weight: 700; line-height: 1.15; text-align: left; transition: transform 0.35s var(--molla), background-color 0.2s; }
.pezzetto img { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; }
.suo .pezzetto { background: var(--giallo); color: var(--scuro); } /* quello della foto */
button.pezzetto:active { transform: scale(0.96); }
.tinte { display: grid; grid-template-columns: repeat(10, minmax(0, 34px)); justify-content: space-between; gap: 6px; }
.tinte i { aspect-ratio: 1; border-radius: 50%; background: var(--c) var(--fili) 50% / 100% no-repeat; }
.fondo { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 20px; font-weight: 700; }
.fondo .bottone { flex: 1 0 100%; }
@media (hover: hover) and (pointer: fine) {
  button.pezzetto:hover { background: var(--giallo); }
}
/* Schermi bassi e telefoni: il bottone resta sempre in vista */
@media (max-height: 760px), (max-width: 700px) {
  .fondo { position: sticky; bottom: 0; z-index: 1; margin: 0 -10px -10px; padding: 10px; background: var(--panna); box-shadow: 0 36px 0 var(--panna); } /* l'ombra copre la striscia che resta sotto */
}
@media (max-width: 700px) {
  .scheda { --righe: 16px; }
  .tipo { padding-right: 0; }
  h2 { margin-top: 0; }
  h3 { margin-bottom: 6px; }
  .gruppi { gap: 12px; }
  .pezzetto { min-height: 44px; gap: 7px; padding: 4px 8px 4px 5px; font-size: var(--t-piccolo); }
  .pezzetto img { width: 32px; height: 32px; }
  .fondo { row-gap: 2px; padding-bottom: 4px; }
}
</style>

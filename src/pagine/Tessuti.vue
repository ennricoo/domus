<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import Campione from '../componenti/Campione.vue'
import { gomitolo, misureGomitolo, pezziCon, tessuti, trovaTessuto } from '../lib/dati'
import Foto from '../componenti/Foto.vue'
import { calma } from '../lib/movimento'
import { apriScheda } from '../lib/prenota'

const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()

const pochi = tessuti.length < 5 // con pochi campioni niente filtri, e foto più grandi
const cerca = ref('')
const tipo = ref('')
const stagione = ref('')
const tipi = [['', 'Tutti'], ['filato', 'Filati'], ['tessuto', 'Tessuti']]
const stagioni = ['primavera', 'estate', 'autunno', 'inverno']
const piatto = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const trovati = computed(() => {
  const q = piatto(cerca.value.trim())
  return tessuti.filter((t) =>
    (!tipo.value || t.tipo === tipo.value) &&
    (!stagione.value || t.stagioni.includes(stagione.value)) &&
    (!q || piatto(`${t.nome} ${t.inBreve} ${t.descrizione} ${t.perfettoPer} ${t.cura} ${t.origine ?? ''}`).includes(q)))
})

// Scheda aperta: l'indirizzo cambia (/tessuti/lycra), così si può condividere.
const scelto = computed(() => trovaTessuto(props.id))
const usato = computed(() => (scelto.value ? pezziCon(scelto.value.id) : []))
const dialogo = ref()
const scheda = ref()
const chiudi = () => router.push('/tessuti')
const vicino = (n) => {
  const lista = trovati.value.includes(scelto.value) ? trovati.value : tessuti
  router.replace(`/tessuti/${lista[(lista.indexOf(scelto.value) + n + lista.length) % lista.length].id}`)
}
function mostra(t, prima) {
  if (!t) {
    dialogo.value.open && dialogo.value.close()
    document.documentElement.style.overflow = ''
    return
  }
  if (!dialogo.value.open) dialogo.value.showModal()
  document.documentElement.style.overflow = 'hidden'
  dialogo.value.scrollTop = 0
  if (calma) return
  gsap.fromTo(scheda.value, prima ? { rotation: 2, scale: 0.97 } : { y: innerHeight * 0.4, rotation: 4, scale: 0.92 }, { y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(1.2)', clearProps: 'transform' })
}
watch(scelto, async (t, prima) => { await nextTick(); mostra(t, prima) })
onMounted(() => scelto.value && mostra(scelto.value))
onBeforeUnmount(() => (document.documentElement.style.overflow = ''))
const voci = [['morbidezza', 'Morbidezza'], ['calore', 'Calore'], ['resistenza', 'Resistenza']]
</script>

<template>
  <section class="fascia enciclopedia">
    <div class="dentro">
      <h1 v-spunta>L’enciclopedia dei tessuti</h1>
      <p v-spunta="0.08" class="intro">I materiali delle nostre borse visti da vicino: come sono al tatto, a cosa servono e come si lavano. Tocca un campione per aprire la sua scheda.</p>

      <div v-if="!pochi" class="filtri">
        <label for="t-cerca" class="cerca"><span>Cerca</span><input id="t-cerca" v-model="cerca" type="search" placeholder="nome, uso, lavaggio…" /></label>
        <div role="group" aria-label="Tipo"><button v-for="[v, n] in tipi" :key="v" :aria-pressed="tipo === v" @click="tipo = v">{{ n }}</button></div>
        <div role="group" aria-label="Stagione"><button v-for="s in stagioni" :key="s" :aria-pressed="stagione === s" @click="stagione = stagione === s ? '' : s">{{ s }}</button></div>
      </div>

      <TransitionGroup tag="ul" name="stoffe" class="griglia" :class="{ pochi }">
        <li v-for="t in trovati" :key="t.id">
          <RouterLink :to="`/tessuti/${t.id}`">
            <span class="telaio">
              <span class="ritaglio"><Campione :tessuto="t" /></span>
              <span v-if="t.fotoAI" class="ai">Foto modificata con AI</span>
            </span>
            <h2>{{ t.nome }}</h2>
            <p>{{ t.inBreve }}</p>
          </RouterLink>
        </li>
        <li v-if="pochi" key="arrivo" class="arrivo">
          <Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="120" height="120" /></Foto>
          <h2>Altri in arrivo</h2>
          <p>Il gomitolo sta ancora rotolando.</p>
        </li>
      </TransitionGroup>
      <p v-if="!trovati.length" class="niente" role="status">Nessun tessuto con questo nome nel cestino. <button class="collega" @click="cerca = tipo = stagione = ''">Mostrali tutti</button></p>
    </div>

    <dialog ref="dialogo" aria-labelledby="titolo-tessuto" @cancel.prevent="chiudi" @click.self="chiudi">
      <article v-if="scelto" ref="scheda">
        <div class="vista"><Campione :key="scelto.id" :tessuto="scelto" grande /><span v-if="scelto.fotoAI" class="ai">Foto modificata con AI</span></div>
        <div class="dati">
          <p class="tipo">{{ scelto.tipo === 'filato' ? 'Filato' : 'Tessuto' }}<template v-if="scelto.origine">, origine {{ scelto.origine }}</template></p>
          <h2 id="titolo-tessuto">{{ scelto.nome }}</h2>
          <p>{{ scelto.descrizione }}</p>
          <dl v-if="scelto.voti" class="voti">
            <template v-for="[k, n] in voci" :key="k">
              <dt>{{ n }}</dt>
              <dd><span class="solo">{{ scelto.voti[k] }} su 5</span><i :key="scelto.id" :style="{ width: `${scelto.voti[k] * 20}%` }" /></dd>
            </template>
          </dl>
          <dl class="info">
            <dt>Perfetto per</dt><dd>{{ scelto.perfettoPer }}</dd>
            <dt>Come si cura</dt><dd>{{ scelto.cura }}</dd>
          </dl>
          <p class="curiosita"><b>Lo sapevi?</b> {{ scelto.curiosita }}</p>
          <div v-if="usato.length" class="usato">
            <b>{{ usato.length > 1 ? 'Le borse fatte così' : 'La borsa fatta così' }}</b>
            <div><button v-for="p in usato" :key="p.chiave" :aria-label="`Apri la scheda di ${p.nome}`" @click="apriScheda(p)"><Foto :misure="p.misure" sizes="72px"><img :src="p.piccola" :alt="p.nome" width="72" height="72" loading="lazy" /></Foto></button></div>
          </div>
        </div>
        <div class="comandi">
          <button v-if="tessuti.length > 1" aria-label="Precedente" @click="vicino(-1)"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" /></svg></button>
          <button v-if="tessuti.length > 1" aria-label="Successivo" @click="vicino(1)"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8" /></svg></button>
          <button aria-label="Chiudi" @click="chiudi"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19" /></svg></button>
        </div>
      </article>
    </dialog>
  </section>
</template>

<style scoped>
.enciclopedia { background: var(--giallo); padding-top: clamp(30px, 5vw, 64px); min-height: 80svh; }
.filtri { display: flex; flex-wrap: wrap; align-items: end; gap: 14px 26px; margin: 34px 0 40px; }
.filtri div { display: flex; flex-wrap: wrap; gap: 8px; }
.filtri button { min-height: 46px; padding: 8px 17px; border-radius: 99px; border: 2px dashed var(--marrone); font-weight: 800; transition: transform 0.4s var(--molla), background-color 0.2s; }
.filtri button::first-letter { text-transform: uppercase; }
.filtri button[aria-pressed='true'] { background: var(--marrone); color: var(--panna); border-style: solid; }
.cerca { display: grid; gap: 4px; font-weight: 800; flex: 1 1 230px; max-width: 330px; }
.cerca input { width: 100%; min-height: 46px; border: 2px solid var(--marrone); border-radius: 99px; background: var(--panna); padding: 8px 18px; font-weight: 600; }
::placeholder { color: #8a5d52; opacity: 1; }

.griglia { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 245px), 1fr)); gap: 38px 26px; position: relative; }
.pochi { grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); margin-top: clamp(30px, 5vw, 54px); }
.ai { display: inline-block; background: var(--panna); color: var(--scuro); font-size: 0.85rem; font-weight: 800; padding: 4px 12px; border-radius: 99px; position: absolute; left: 16px; bottom: 16px; }
.telaio { display: block; position: relative; }
.telaio .ai { left: 12px; bottom: 20px; max-width: calc(100% - 24px); font-size: 0.75rem; line-height: 1.3; }
.arrivo { display: grid; place-content: center; justify-items: center; text-align: center; padding: 26px; border: 3px solid var(--marrone); border-radius: 28px; min-height: 230px; }
.arrivo img { animation: dondolio 1.7s ease-in-out infinite alternate; }
@keyframes dondolio { from { transform: translateX(-34px) rotate(-70deg); } to { transform: translateX(34px) rotate(70deg); } }
li a { display: block; text-decoration: none; }
li h2 { font-size: 1.45rem; word-spacing: var(--respiro); margin: 18px 0 6px; }
/* Il bordo a zig zag delle forbici da sarta */
.ritaglio {
  display: block;
  aspect-ratio: 5 / 4;
  transition: transform 0.6s var(--molla), scale 0.16s ease-out;
  --z: 14px;
  mask: conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / var(--z) 51% repeat-x, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / var(--z) 51% repeat-x;
}
li a:active .ritaglio { scale: 0.98; }
.ritaglio :deep(img) { transition: transform 0.9s ease-out; }
li:nth-child(3n + 1) .ritaglio { transform: rotate(-2deg); }
li:nth-child(3n) .ritaglio { transform: rotate(1.6deg); }
@media (hover: hover) and (pointer: fine) {
  .filtri button:hover { transform: translateY(-3px) rotate(-2deg); }
  li a:hover .ritaglio { transform: rotate(3deg) scale(1.05); }
  li a:hover .ritaglio :deep(img) { transform: scale(1.35); }
  .usato button:hover { transform: rotate(-6deg) scale(1.14); }
  .comandi button:hover { transform: scale(1.14) rotate(-8deg); }
}
.niente { font-size: 1.2rem; }

.stoffe-move, .stoffe-enter-active, .stoffe-leave-active { transition: transform 0.6s var(--molla), opacity 0.3s; }
.stoffe-enter-from, .stoffe-leave-to { opacity: 0; transform: scale(0.6) rotate(-10deg); }
.stoffe-leave-active { position: absolute; width: 245px; transition-duration: 0.25s; }

dialog { border: 0; padding: 16px max(16px, var(--tacca)) max(16px, env(safe-area-inset-bottom)); margin: 0; width: 100%; height: 100%; max-width: none; max-height: none; background: transparent; color: var(--marrone); overflow: hidden auto; }
dialog[open] { display: grid; place-items: safe center; }
dialog::backdrop { background: rgb(74 29 24 / 0.78); }
article { position: relative; width: min(100%, 1020px); background: var(--panna); border-radius: 34px; overflow: clip; display: grid; grid-template-columns: 1fr 1.05fr; }
.vista { position: relative; min-height: 260px; }
.vista :deep(img) { position: absolute; inset: 0; }
.dati { padding: 34px clamp(20px, 3.4vw, 40px) 30px; display: grid; gap: 12px; align-content: start; }
.dati h2 { font-size: clamp(2rem, 4vw, 2.9rem); }
.tipo { font-weight: 800; margin-bottom: -8px; min-height: 48px; padding-right: 172px; }
dl { margin: 0; }
.voti { display: grid; grid-template-columns: auto 1fr; gap: 9px 16px; align-items: center; }
dt { font-weight: 800; }
dd { margin: 0; }
.voti dd { height: 15px; border-radius: 9px; background: var(--burro); }
.voti i { display: block; height: 100%; border-radius: 9px; background: repeating-linear-gradient(115deg, var(--arancio) 0 9px, var(--marrone) 9px 12px); animation: srotola 1s cubic-bezier(0.2, 0.9, 0.3, 1) 0.2s backwards; }
@keyframes srotola { from { width: 0; } }
.solo { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
.info { display: grid; gap: 2px; }
.info dd { margin-bottom: 8px; }
.curiosita { background: var(--giallo); border-radius: 20px; padding: 14px 18px; }
.usato { display: grid; gap: 8px; }
.usato div { display: flex; flex-wrap: wrap; gap: 9px; }
.usato img { width: 66px; height: 66px; object-fit: cover; border-radius: 14px; }
.usato button { transition: transform 0.4s var(--molla); border-radius: 14px; }
.comandi { position: absolute; right: 16px; top: 16px; display: flex; gap: 8px; }
.comandi button { width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: var(--giallo); transition: transform 0.4s var(--molla); }
.comandi svg { width: 24px; fill: none; stroke: currentColor; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
@media (max-width: 760px) {
  dialog { padding: 10px max(10px, var(--tacca)) max(10px, env(safe-area-inset-bottom)); }
  article { grid-template: auto auto / 1fr; border-radius: 26px; }
  .vista { grid-area: 1 / 1; height: clamp(210px, 38svh, 320px); min-height: 0; }
  .dati { grid-area: 2 / 1; }
  .comandi { position: sticky; grid-area: 1 / 1 / 3 / 2; top: 4px; right: auto; margin: 12px; justify-self: end; align-self: start; z-index: 1; }
  .dati { padding-top: 24px; }
  .tipo { min-height: 0; padding: 0; }
  .filtri div { gap: 6px; }
  .filtri button { padding: 8px 13px; }
}
@media (max-width: 560px) {
  .griglia:not(.pochi) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 16px; }
  li h2 { font-size: 1.2rem; }
  li p { font-size: 0.95rem; line-height: 1.4; }
  .griglia:not(.pochi) .telaio .ai { left: 8px; bottom: 16px; max-width: calc(100% - 16px); border-radius: 12px; padding: 3px 8px; text-wrap: balance; }
}
</style>

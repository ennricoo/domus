<script setup>
// "Ti serve un aiuto a decidere la tua prossima borsetta?": modello, colore, filo, richiesta. A ogni passo il filo fa un nodo, e toccandolo si torna indietro.
// Che cosa si può cambiare di ogni borsa sta nei file di src/data/collezioni, i colori in src/data/colori.json
import { computed, ref } from 'vue'
import { gomitolo, linkWhatsapp, misureGomitolo, nomeTessuto, numeroWhatsapp, trovaTessuto } from '../lib/dati'
import { calma, pomponDa, staScorrendo } from '../lib/movimento'
import { COLORE, FILO, MODELLO, RICHIESTA, borsa, borse, consiglia, dettagli, fili, filoFisso, modi, nomeFilo, occasioni, ricomincia, scegliBorsa, scelte, siSalta, tinta, vai } from '../lib/percorso'
import { apriPrenota, scriviMessaggio } from '../lib/prenota'
import Anteprima from './Anteprima.vue'
import Foto from './Foto.vue'
import Gomitoli from './Gomitoli.vue'

const passi = computed(() => [
  { nome: 'Modello', scelta: borsa.value?.nome },
  { nome: 'Colore', scelta: tinta.value?.nome ?? 'come in foto' },
  { nome: 'Filo', scelta: filoFisso.value ? 'quello della foto' : (nomeFilo.value || 'lo vediamo insieme') },
  { nome: 'È tua' },
])
const fatto = (i) => i < scelte.passo

// Chi non ha ancora un modello: 0 = guarda le borse, 1 e 2 = le domande, 3 = i consigli
const aiuto = ref(0)
const occasione = ref('')
const modo = ref('')
const consigli = computed(() => consiglia(occasione.value, modo.value))
const inBreve = (p) => [...occasioni.filter(([v]) => p.occasioni?.includes(v)), ...modi.filter(([v]) => v && v === p.porto)].map(([, n], i) => (i ? n.toLowerCase() : n)).join(', ')

const vista = computed(() => (scelte.passo === MODELLO ? `aiuto${aiuto.value}` : `passo${scelte.passo}`))
const serveFoto = () => scelte.passo > MODELLO
const conFoto = ref(serveFoto()) // cambia tra una vista e l'altra, così niente si sposta mentre la vecchia esce

const el = ref()
function entra(vista) {
  vista.querySelector('h3')?.focus({ preventScroll: true })
  if (staScorrendo()) return // la pagina sta già scendendo qui: un secondo scorrimento la fermerebbe prima del punto giusto
  const { top } = el.value.getBoundingClientRect()
  if (top < 70 || top > innerHeight * 0.45) el.value.scrollIntoView({ behavior: calma ? 'auto' : 'smooth' })
}
function scegli(p) {
  aiuto.value = 0
  scegliBorsa(p)
}
function scegliFilo(id) {
  scelte.filo = id
  vai(RICHIESTA)
}
function daCapo() {
  aiuto.value = 0
  ricomincia()
}
const messaggio = computed(() => scriviMessaggio({ pezzo: borsa.value, nome: scelte.nome, nota: dettagli.value }))
</script>

<template>
  <div id="percorso" ref="el" class="percorso">
    <ol class="corda" :style="{ '--passo': scelte.passo, '--quanti': passi.length }" aria-label="I passi della richiesta">
      <i class="traccia" /><i class="tirato" />
      <i class="palla"><Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="54" height="54" /></Foto></i>
      <li v-for="(p, i) in passi" :key="p.nome" :class="{ fatto: fatto(i) }" :aria-current="i === scelte.passo ? 'step' : undefined">
        <button :disabled="!fatto(i) || siSalta(i)" :aria-label="fatto(i) ? `${p.nome}: ${p.scelta}. Tocca per cambiare` : p.nome" @click="vai(i)">
          <span class="punto">
            <svg v-if="fatto(i)" class="nodo" viewBox="-42 -24 84 48" aria-hidden="true">
              <g v-for="d in ['M-42 0C-24 0 -12 -3 1 7S25 9 19 -5', 'M19 -5C13 -18 -14 -18 -19 -5S-10 17 3 7', 'M3 7C14 -2 24 0 42 0']" :key="d"><path :d="d" pathLength="1" /><path :d="d" pathLength="1" /></g>
            </svg>
          </span>
          <b>{{ p.nome }}</b>
          <small v-if="fatto(i)">{{ p.scelta }}</small>
        </button>
      </li>
    </ol>

    <div class="palco" :class="{ conFoto }">
      <Anteprima v-if="conFoto && borsa" class="anteprima" :pezzo="borsa" :colore="scelte.colore" sizes="(max-width: 899px) 60vw, 380px" />

      <Transition name="passo" mode="out-in" @after-leave="conFoto = serveFoto()" @enter="entra">
        <div :key="vista" class="vista" :class="vista">
          <template v-if="vista === 'aiuto0'">
            <h3 tabindex="-1">Hai visto un modello che ti piace?</h3>
            <p>Toccalo e lo facciamo diventare tuo.</p>
            <ul class="modelli">
              <li v-for="p in borse" :key="p.chiave">
                <button :aria-label="`Scegli ${p.nome}, ${p.tipo}`" :aria-pressed="p.chiave === scelte.chiave" @click="scegli(p)">
                  <span class="mini"><Foto :misure="p.misure" sizes="(max-width: 899px) 30vw, 190px"><img :src="p.piccola" :alt="p.alt" :style="{ objectPosition: p.fuoco }" loading="lazy" /></Foto></span>
                  <b>{{ p.nome }}</b>
                </button>
              </li>
              <li class="indeciso">
                <button @click="aiuto = 1">
                  <Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="84" height="84" loading="lazy" /></Foto>
                  <b>Non ancora, aiutami</b>
                </button>
              </li>
            </ul>
          </template>

          <template v-else-if="vista === 'aiuto1'">
            <h3 tabindex="-1">Per quando ti serve?</h3>
            <p>Due domande e ti dico quali vedrei bene su di te.</p>
            <div class="risposte"><button v-for="[v, n] in occasioni" :key="v" @click="occasione = v; aiuto = 2">{{ n }}</button></div>
            <button class="collega" @click="aiuto = 0">Torna ai modelli</button>
          </template>

          <template v-else-if="vista === 'aiuto2'">
            <h3 tabindex="-1">Come ti piace portarla?</h3>
            <p>Mani libere o sempre in vista?</p>
            <div class="risposte"><button v-for="[v, n] in modi" :key="v" @click="modo = v; aiuto = 3">{{ n }}</button></div>
            <button class="collega" @click="aiuto = 1">Indietro</button>
          </template>

          <template v-else-if="vista === 'aiuto3'">
            <h3 tabindex="-1">Io ti vedrei con una di queste</h3>
            <ul class="consigli">
              <li v-for="p in consigli" :key="p.chiave">
                <span class="mini"><Foto :misure="p.misure" sizes="(max-width: 899px) 40vw, 240px"><img :src="p.piccola" :alt="p.alt" /></Foto></span>
                <div>
                  <b>{{ p.nome }}</b>
                  <p>{{ p.descrizione }}</p>
                  <small>{{ inBreve(p) }}</small>
                  <button class="bottone" @click="scegli(p)">È lei</button>
                </div>
              </li>
            </ul>
            <div class="sotto"><button class="collega" @click="aiuto = 1">Rifai le domande</button><button class="collega" @click="aiuto = 0">Vedi tutti i modelli</button></div>
          </template>

          <template v-else-if="scelte.passo === COLORE">
            <h3 tabindex="-1">E il colore?</h3>
            <p class="nome" aria-live="polite">{{ tinta?.nome ?? 'come in foto' }}<small v-if="tinta && tinta.nome === scelte.provato">, come sulla clutch</small></p>
            <Gomitoli v-model="scelte.colore" class="colori" :foto="borsa.piccola" />
            <button class="bottone" @click="vai(FILO)">{{ tinta ? 'Tengo questo colore' : 'Mi piace così com’è' }}</button>
            <p class="nota">I colori sullo schermo sono indicativi.</p>
          </template>

          <template v-else-if="scelte.passo === FILO && filoFisso">
            <h3 tabindex="-1">Il filo è già quello giusto</h3>
            <p>Questa borsa si fa solo con il filo che vedi in foto<template v-if="borsa.materiali?.length">: <template v-for="(m, i) in borsa.materiali" :key="m">{{ i ? ', ' : '' }}<RouterLink v-if="trovaTessuto(m)" class="collega" :to="`/tessuti/${m}`">{{ nomeTessuto(m) }}</RouterLink><b v-else>{{ nomeTessuto(m) }}</b></template></template>.</p>
            <button class="bottone avanti" @click="vai(RICHIESTA)">Prepara il messaggio</button>
          </template>

          <template v-else-if="scelte.passo === FILO">
            <h3 tabindex="-1">Hai già in mente un filo?</h3>
            <p>Dimmi che cosa ti ispira: quello giusto per la tua borsa lo scegliamo insieme.</p>
            <ul class="fili">
              <li v-for="t in fili" :key="t.id">
                <button :aria-pressed="scelte.filo === t.id" @click="scegliFilo(t.id)">
                  <span class="mini" :class="{ tondo: !t.piccola }"><Foto :misure="t.piccola ?? misureGomitolo"><img :src="t.piccola?.jpg ?? gomitolo" alt="" width="560" height="455" /></Foto></span>
                  <span><b>{{ t.nome }}</b>{{ t.inBreve }}</span>
                </button>
                <RouterLink v-if="t.piccola" class="collega" :to="`/tessuti/${t.id}`">Guardalo da vicino</RouterLink>
              </li>
              <li>
                <button @click="scegliFilo('')">
                  <span class="mini tondo"><Foto :misure="misureGomitolo"><img :src="gomitolo" alt="" width="96" height="96" /></Foto></span>
                  <span><b>Consigliami tu</b>Partiamo dalla borsa e troviamo il filo che le sta meglio.</span>
                </button>
              </li>
            </ul>
          </template>

          <form v-else @submit.prevent>
            <h3 tabindex="-1">Eccola, manca solo l’ultimo nodo</h3>
            <label for="r-nome">Come ti chiami?<input id="r-nome" v-model="scelte.nome" autocomplete="given-name" maxlength="60" /></label>
            <label for="r-nota">Qualcosa da aggiungere?<textarea id="r-nota" v-model="scelte.nota" rows="2" maxlength="300" placeholder="Una data, un regalo, un dettaglio…" /></label>
            <p class="fumetto" aria-label="Anteprima del messaggio">{{ messaggio }}</p>
            <a v-if="numeroWhatsapp" class="bottone" :href="linkWhatsapp(messaggio)" target="_blank" rel="noopener" @click="pomponDa($event.currentTarget, 26)">Invia su WhatsApp</a>
            <button v-else class="bottone" type="button" @click="apriPrenota({ pezzo: borsa, colore: scelte.colore, filo: scelte.filo, nota: scelte.nota, viste: true })">Prepara il messaggio</button>
            <p class="nota">Scrivere non impegna: il gomitolo parte solo quando siamo d’accordo su tutto.</p>
            <button class="collega" type="button" @click="daCapo">Ricomincia da capo</button>
          </form>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.percorso { margin-top: clamp(26px, 4vw, 48px); scroll-margin-top: 26px; }
h3 { font-size: clamp(1.55rem, 2.7vw, 2.3rem); word-spacing: normal; outline: none; }
ul, ol { list-style: none; margin: 0; padding: 0; }

/* Il filo: si srotola fino al passo di adesso, dietro al gomitolo */
.corda { --x: calc((var(--passo) + 0.5) * 100% / var(--quanti)); position: relative; display: grid; grid-template-columns: repeat(var(--quanti), minmax(0, 1fr)); max-width: 1060px; margin-inline: auto; overflow-x: clip; } /* il gomitolo si sposta con tutto il suo strato: senza clip allargherebbe la pagina */
.corda > i { position: absolute; left: 0; right: 0; top: 23px; height: 8px; border-radius: 9px; }
.corda > .traccia { background: rgb(102 44 38 / 0.14); }
.corda > .tirato { background: repeating-linear-gradient(115deg, var(--arancio) 0 9px, var(--marrone) 9px 12px); clip-path: inset(0 calc(100% - var(--x)) 0 0); transition: clip-path 0.75s cubic-bezier(0.3, 0.9, 0.3, 1); }
.corda > .palla { top: 0; height: 54px; transform: translateX(var(--x)); transition: transform 0.75s cubic-bezier(0.3, 0.9, 0.3, 1); z-index: 2; pointer-events: none; }
.palla img { margin-left: -27px; transform: rotate(calc(var(--passo) * 420deg)); transition: transform 0.75s cubic-bezier(0.3, 0.9, 0.3, 1); }
.corda li { position: relative; z-index: 1; }
.corda button { display: grid; justify-items: center; align-content: start; width: 100%; min-height: 104px; padding: 0 4px; line-height: 1.25; }
.corda button:disabled { cursor: default; }
.punto { display: grid; place-items: center; width: 84px; height: 54px; margin-bottom: 4px; }
.punto::before { content: ''; grid-area: 1 / 1; width: 20px; height: 20px; border-radius: 50%; background: var(--panna); border: 4px solid #c9a08c; }
.fatto .punto::before { display: none; }
.corda b { font: 600 1.12rem/1.2 var(--titoli); opacity: 0.75; transition: opacity 0.3s; }
.fatto b, [aria-current] b { opacity: 1; }
.corda small { font-size: 0.95rem; font-weight: 700; text-align: center; color: var(--ruggine); }
.corda button:enabled small { text-decoration: underline dashed 2px; text-underline-offset: 4px; }
.nodo { grid-area: 1 / 1; width: 84px; height: 48px; fill: none; }
.nodo path { stroke: var(--scuro); stroke-width: 14; stroke-dasharray: 1; animation: annoda 0.24s linear backwards; }
.nodo path + path { stroke: var(--arancio); stroke-width: 8; }
.nodo g:nth-child(2) path { animation-delay: 0.22s; }
.nodo g:nth-child(3) path { animation-delay: 0.44s; }
@keyframes annoda { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }

.palco { margin-top: clamp(18px, 2.6vw, 34px); }
.vista { display: grid; justify-items: center; text-align: center; gap: 10px; }
.vista > p { max-width: 36em; }
.passo-enter-active { transition: opacity 0.3s ease-out, transform 0.42s cubic-bezier(0.2, 0.9, 0.3, 1); }
.passo-leave-active { transition: opacity 0.14s ease-out; }
.passo-enter-from { opacity: 0; transform: translateX(44px); }
.passo-leave-to { opacity: 0; }

.mini { display: block; overflow: hidden; border-radius: 20px; background: var(--burro); }
.mini img { width: 100%; height: 100%; object-fit: cover; }

/* 1. Modello */
.modelli { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 18px 16px; width: 100%; max-width: 960px; margin-top: 16px; }
.modelli button { display: grid; gap: 8px; width: 100%; font: 600 1.06rem/1.15 var(--titoli); word-spacing: var(--respiro); border-radius: 20px; }
.modelli b { font-weight: 600; }
.modelli .mini { aspect-ratio: 4 / 5; outline: 3px solid transparent; outline-offset: 3px; transition: transform 0.45s var(--molla), outline-color 0.2s; }
.modelli [aria-pressed='true'] .mini { outline-color: var(--arancio); }
.modelli button:active .mini { transform: scale(0.96); }
.indeciso { grid-column: span 2; }
.indeciso button { height: calc(100% - 1.15 * 1.06rem - 8px); place-content: center; justify-items: center; gap: 14px; padding: 12px; background: var(--burro); border: 3px dashed var(--marrone); font-size: 1.3rem; transition: transform 0.45s var(--molla); }
.indeciso img { transition: transform 0.7s var(--molla); }

/* Le due domande e i consigli */
.risposte { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin: 20px 0 14px; }
.risposte button { min-height: 72px; padding: 14px 30px; border: 3px dashed var(--marrone); border-radius: 99px; font: 600 1.3rem/1.1 var(--titoli); word-spacing: var(--respiro); transition: transform 0.4s var(--molla), background-color 0.2s; }
.risposte button:active { transform: scale(0.96); background: var(--giallo); }
.consigli { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px clamp(24px, 4vw, 54px); max-width: 1040px; margin: 16px 0 10px; text-align: left; }
.consigli li { display: grid; grid-template-columns: 0.8fr 1fr; gap: 20px; align-items: center; }
.consigli .mini { aspect-ratio: 4 / 5; }
.consigli div { display: grid; justify-items: start; gap: 8px; }
.consigli b { font: 650 1.5rem/1.1 var(--titoli); }
.consigli small { font-size: 0.95rem; font-weight: 800; color: var(--ruggine); }
.consigli .bottone { margin-top: 6px; }
.sotto { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 26px; }
.vista .collega { min-height: 44px; display: inline-flex; align-items: center; }

/* Dal secondo passo la borsa scelta resta a fianco */
.conFoto { display: grid; grid-template-columns: minmax(0, 350px) minmax(0, 560px); justify-content: center; align-items: center; gap: clamp(30px, 5vw, 76px); min-height: 470px; }
.conFoto .vista { justify-items: start; text-align: left; }
.anteprima { animation: arriva 0.5s cubic-bezier(0.2, 0.9, 0.3, 1); }
@keyframes arriva { from { opacity: 0; transform: translateY(26px) rotate(-3deg); } }

/* 2. Colore */
.nome { font: 600 1.35rem/1.2 var(--titoli); word-spacing: var(--respiro); color: var(--ruggine); }
.nome::first-letter { text-transform: uppercase; }
.nome small { font: 700 0.98rem/1.2 var(--testi); word-spacing: normal; }
.colori { margin: 14px 4px 20px; }
.nota { font-size: 0.98rem; }

/* 3. Filo */
.fili { display: grid; gap: 12px; width: 100%; margin-top: 10px; }
.fili li { position: relative; }
.fili button { display: grid; grid-template-columns: 124px 1fr; gap: 18px; align-items: center; width: 100%; min-height: 104px; padding: 10px; text-align: left; line-height: 1.35; border: 3px dashed var(--marrone); border-radius: 24px; transition: background-color 0.2s, transform 0.35s var(--molla); }
.fili li:has(a) button { padding-bottom: 10px; }
.fili li:has(a) button > span + span { padding-bottom: 34px; }
.fili .mini { height: 92px; border-radius: 15px; }
.fili .tondo { display: grid; place-items: center; background: none; }
.fili .tondo img { width: 80px; height: 80px; }
.fili b { display: block; font: 600 1.25rem/1.2 var(--titoli); word-spacing: var(--respiro); margin-bottom: 3px; }
.avanti { margin-top: 12px; }
.fili a { position: absolute; left: 155px; bottom: 8px; min-height: 36px !important; font-size: 0.98rem; }
.fili [aria-pressed='true'] { background: var(--burro); border-style: solid; }
.fili button:active { transform: scale(0.98); }

/* 4. Richiesta */
form { display: grid; justify-items: start; gap: 14px; width: 100%; }
label { display: grid; gap: 5px; width: 100%; font-weight: 800; }
input, textarea { width: 100%; min-height: 48px; padding: 10px 14px; border: 2px solid var(--marrone); border-radius: 14px; background: #fff; font-weight: 500; resize: vertical; }
::placeholder { color: #8a5d52; opacity: 1; }
.fumetto { background: var(--burro); padding: 14px 18px; border-radius: 22px 22px 22px 6px; margin-block: 6px; overflow-wrap: anywhere; }

@media (hover: hover) and (pointer: fine) {
  .modelli button:hover .mini { transform: translateY(-6px) rotate(-2deg); }
  .indeciso button:hover { transform: rotate(-1deg) scale(1.02); }
  .indeciso button:hover img { transform: rotate(200deg); }
  .risposte button:hover { transform: rotate(-2deg) scale(1.05); background: var(--giallo); }
  .fili button:hover { background: var(--burro); }
  .corda button:enabled:hover .nodo { scale: 1.1; }
}
@media (max-width: 899px) {
  .conFoto { grid-template-columns: minmax(0, 1fr); gap: 26px; min-height: 0; }
  .conFoto .vista { justify-items: center; text-align: center; }
  .anteprima { width: min(58vw, calc(36svh * 0.8)); margin-inline: auto; }
  .modelli { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 12px; }
  .modelli button { font-size: 0.98rem; }
  .mini { border-radius: 16px; }
  .indeciso { grid-column: span 1; }
  .indeciso button { height: auto; aspect-ratio: 4 / 5; padding: 6px; font-size: 1rem; gap: 8px; }
  .indeciso img { width: 52px; height: 52px; }
  .consigli { grid-template-columns: minmax(0, 1fr); }
  .consigli li { grid-template-columns: 0.7fr 1fr; gap: 16px; }
  .vista > .bottone, form .bottone { width: 100%; }
  .corda > i { top: 19px; }
  .corda > .palla { top: 0; height: 46px; }
  .palla img { width: 46px; height: 46px; margin-left: -23px; }
  .punto { height: 46px; width: 100%; }
  .nodo { width: 58px; height: 34px; }
  .corda b { font-size: 0.96rem; white-space: nowrap; }
  .corda button { padding: 0; }
  .corda small { font-size: 0.86rem; line-height: 1.2; }
  .fili button { grid-template-columns: 96px 1fr; gap: 14px; text-align: left; }
  .fili a { left: 126px; }
  form { text-align: left; gap: 12px; }
  form h3, form .nota { text-align: center; justify-self: center; }
}
@media (max-width: 359px) {
  .corda b { font-size: 0.8rem; }
  .corda small { font-size: 0.78rem; }
}
</style>

<script setup>
// La finestra che si apre sopra la pagina: la scheda di una borsa (Scheda.vue), che poi porta al percorso in home, e il modulo che prepara il messaggio per WhatsApp
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import { gomitolo, linkWhatsapp, misureGomitolo, numeroWhatsapp, pezzi, sito } from '../lib/dati'
import { calma, pomponDa } from '../lib/movimento'
import { richiedi } from '../lib/percorso'
import { descriviScelte, prenota, scriviMessaggio } from '../lib/prenota'
import Anteprima from './Anteprima.vue'
import Foto from './Foto.vue'
import Scheda from './Scheda.vue'

const router = useRouter()
const dialogo = ref()
const pannello = ref()
const nome = ref('')
const copiato = ref(false)
const errore = ref(false)

const pezzo = computed(() => pezzi.find((p) => p.chiave === prenota.chiave))
const daScegliere = computed(() => pezzo.value?.cambia?.length)
const scelte = computed(() => (prenota.viste ? descriviScelte(pezzo.value, prenota.colore, prenota.filo) : ''))
const messaggio = computed(() => scriviMessaggio({ pezzo: pezzo.value, nome: nome.value, nota: `${scelte.value} ${prenota.nota}` }))
const link = computed(() => linkWhatsapp(messaggio.value))

watch(() => prenota.aperta, async (aperta) => {
  await nextTick()
  if (!aperta) return dialogo.value.open && dialogo.value.close()
  copiato.value = errore.value = false
  dialogo.value.showModal()
  dialogo.value.scrollTop = 0
  document.documentElement.style.overflow = 'hidden'
  if (!calma) gsap.fromTo(pannello.value, { y: innerHeight * 0.4, rotation: -4, scale: 0.92 }, { y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(1.2)', clearProps: 'transform' })
})
function chiusa() {
  prenota.aperta = false
  document.documentElement.style.overflow = ''
}
async function copia(e) {
  const b = e.currentTarget
  try {
    await navigator.clipboard.writeText(messaggio.value)
    copiato.value = true
    errore.value = false
    pomponDa(b, 20, dialogo.value)
  } catch {
    errore.value = true
  }
}
// Dal modulo alla scheda. Chi usa la tastiera si ritrova sul titolo nuovo
function apriScelte() {
  prenota.viste = true
  prenota.vista = 'scheda'
}
function alPercorso() {
  const { colore, filo, nota } = prenota
  const scelto = pezzo.value
  prenota.aperta = false
  richiedi(router, scelto, { colore, filo, nota, nome: nome.value })
}
function entrata(vista) {
  dialogo.value.scrollTop = 0
  vista.querySelector('h2')?.focus({ preventScroll: true })
}
function vaiAlTessuto(id) {
  prenota.aperta = false
  router.push(`/tessuti/${id}`)
}
</script>

<template>
  <dialog ref="dialogo" aria-labelledby="titolo-prenota" @close="chiusa" @click.self="prenota.aperta = false">
    <!-- La chiave rifà la finestra a ogni apertura: così nasce già sulla vista giusta, senza far vedere il passaggio -->
    <div ref="pannello" :key="prenota.volta" class="pannello">
      <button class="chiudi" aria-label="Chiudi" @click="prenota.aperta = false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round" /></svg></button>
      <div class="figura" :class="{ vuota: !pezzo }">
        <Anteprima v-if="pezzo" class="borsa" :pezzo="pezzo" :colore="prenota.colore" sizes="(max-width: 700px) 100vw, 440px" />
        <div v-else class="borsa"><Foto :misure="misureGomitolo"><img class="gira" :src="gomitolo" alt="" /></Foto></div>
      </div>

      <Transition name="volta" mode="out-in" @enter="entrata">
        <Scheda v-if="pezzo && prenota.vista === 'scheda'" key="scheda" class="lato" :pezzo="pezzo" @richiedi="alPercorso" @tessuto="vaiAlTessuto" />
        <div v-else key="modulo" class="lato modulo">
          <h2 id="titolo-prenota" tabindex="-1">{{ pezzo ? `Richiedi ${pezzo.nome}` : 'Dimmi tutto!' }}</h2>
          <p v-if="!pezzo">Chiedi pure quello che vuoi, anche se non hai ancora scelto.</p>
          <button v-if="daScegliere" type="button" class="collega" @click="apriScelte">{{ prenota.viste ? 'Cambia' : 'Scegli' }} {{ pezzo.cambia.includes('filo') ? 'colore e materiale' : 'colore' }}</button>
          <label for="p-nome">Come ti chiami?<input id="p-nome" v-model="nome" autocomplete="given-name" maxlength="60" /></label>
          <label for="p-nota">{{ pezzo ? 'Qualcosa da aggiungere?' : 'Che cosa vuoi sapere?' }}<textarea id="p-nota" v-model="prenota.nota" :rows="pezzo ? 2 : 3" maxlength="400" :placeholder="pezzo ? 'Una data, un regalo, un dettaglio…' : 'Colori, misure, un regalo…'" /></label>
          <p class="fumetto" aria-label="Anteprima del messaggio">{{ messaggio }}</p>
          <a v-if="numeroWhatsapp" class="bottone" :href="link" target="_blank" rel="noopener" @click="pomponDa($event.currentTarget, 20, dialogo)">Invia su WhatsApp</a>
          <p v-if="numeroWhatsapp" class="nota">{{ pezzo ? 'Scrivere non impegna: il gomitolo parte solo quando siamo d’accordo su tutto.' : 'Scrivere non impegna a niente.' }}</p>
          <template v-else>
            <button class="bottone" @click="copia">{{ copiato ? 'Copiato!' : 'Copia il messaggio' }}</button>
            <p class="nota">Il numero WhatsApp sta per arrivare. Intanto copia il messaggio e tienilo pronto<template v-if="sito.instagram">, oppure <a :href="sito.instagram" target="_blank" rel="noopener">scrivi su Instagram</a></template>.</p>
            <p v-if="errore" class="nota" role="alert">Non riesco a copiarlo da qui: seleziona il testo del fumetto e copialo a mano.</p>
          </template>
        </div>
      </Transition>
    </div>
  </dialog>
</template>

<style scoped>
dialog { border: 0; padding: 16px max(16px, var(--tacca)) max(16px, env(safe-area-inset-bottom)); margin: 0; width: 100%; height: 100%; max-width: none; max-height: none; background: transparent; color: var(--marrone); overflow: hidden auto; }
dialog[open] { display: grid; place-items: safe center; }
dialog::backdrop { background: rgb(74 29 24 / 0.78); }
.pannello { position: relative; width: min(100%, 940px); background: var(--panna); border-radius: 34px; overflow: clip; display: grid; grid-template-columns: 0.85fr 1fr; }
.chiudi { position: absolute; z-index: 2; right: 14px; top: 14px; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: var(--giallo); transition: transform 0.5s var(--molla); }
@media (hover: hover) and (pointer: fine) {
  .chiudi:hover { transform: rotate(180deg); }
}
.figura { background: var(--giallo); position: relative; min-height: 220px; overflow: hidden; }
/* La borsa riempie tutto il lato; il ritaglio del colore resta dentro */
.borsa { position: absolute; inset: 0; }
.borsa :deep(.ritratto) { height: 100%; aspect-ratio: auto; border-radius: 0; }
.borsa :deep(.pezza) { right: 18px; bottom: 26px; width: min(46%, 200px); }
.figura .gira { width: 100%; height: 100%; object-fit: contain; padding: 16%; animation: gira 9s linear infinite; }
@keyframes gira { to { transform: rotate(360deg); } }
.lato { padding: clamp(22px, 3.4vw, 38px); }
.modulo { display: grid; gap: 13px; align-content: center; }
h2 { font-size: clamp(1.8rem, 3.6vw, 2.5rem); padding-right: 56px; outline: none; }
.modulo > .collega { justify-self: start; min-height: 36px; }
label { display: grid; gap: 5px; font-weight: 800; }
input, textarea { width: 100%; min-height: 48px; padding: 10px 14px; border: 2px solid var(--marrone); border-radius: 14px; background: #fff; font-weight: 600; resize: vertical; }
input:focus, textarea:focus { outline: 3px solid var(--arancio); outline-offset: 1px; }
::placeholder { color: #8a5d52; opacity: 1; }
.fumetto { background: var(--burro); border-radius: 18px 18px 18px 4px; padding: 12px 16px; font-weight: 600; overflow-wrap: anywhere; }
.nota { font-size: 0.95rem; }
.volta-enter-active { transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.22s ease-out; }
.volta-leave-active { transition: opacity 0.12s ease-out; }
.volta-enter-from { transform: translateX(28px); opacity: 0; }
.volta-leave-to { opacity: 0; }
/* Schermi bassi: il bottone per inviare resta in vista */
@media (max-height: 780px) and (min-width: 701px) {
  .modulo > .bottone { position: sticky; bottom: 0; z-index: 1; box-shadow: 0 0 0 7px var(--panna); }
}
@media (max-width: 700px) {
  dialog { padding: 10px max(10px, var(--tacca)) max(10px, env(safe-area-inset-bottom)); }
  .pannello { grid-template: auto auto / 1fr; border-radius: 26px; }
  .figura { grid-area: 1 / 1; height: clamp(190px, 34svh, 290px); min-height: 0; }
  .borsa :deep(picture > img) { object-position: 50% 62%; }
  .borsa :deep(.ai) { max-width: calc(100% - 96px); }
  .borsa :deep(.pezza) { width: 128px; right: 14px; bottom: 20px; }
  .figura.vuota { height: 130px; }
  .lato { grid-area: 2 / 1; }
  h2 { padding-right: 0; }
  /* La X e il bottone restano sempre a portata di pollice */
  .chiudi { position: sticky; grid-area: 1 / 1 / 3 / 2; top: 4px; right: auto; margin: 12px; justify-self: end; align-self: start; }
  .modulo > .bottone { position: sticky; bottom: 2px; z-index: 1; box-shadow: 0 0 0 7px var(--panna); }
  .figura .gira { padding: 14px; }
}
</style>

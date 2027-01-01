<script setup>
// La finestra che si apre sopra la pagina con la scheda di una borsa (Scheda.vue). Da lì si va al percorso in home: è l'unico posto dove si sceglie e si scrive
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import { pezzi } from '../lib/dati'
import { calma } from '../lib/movimento'
import { richiedi } from '../lib/percorso'
import { prenota } from '../lib/prenota'
import Anteprima from './Anteprima.vue'
import Scheda from './Scheda.vue'

const router = useRouter()
const dialogo = ref()
const pannello = ref()
const pezzo = computed(() => pezzi.find((p) => p.chiave === prenota.chiave))

watch(() => prenota.aperta, async (aperta) => {
  await nextTick()
  if (!aperta) return dialogo.value.open && dialogo.value.close()
  dialogo.value.showModal()
  dialogo.value.scrollTop = 0
  document.documentElement.style.overflow = 'hidden'
  if (!calma) gsap.fromTo(pannello.value, { y: innerHeight * 0.4, rotation: -4, scale: 0.92 }, { y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(1.2)', clearProps: 'transform' })
})
function chiusa() {
  prenota.aperta = false
  document.documentElement.style.overflow = ''
}
function alPercorso() {
  prenota.aperta = false
  richiedi(router, pezzo.value)
}
function vaiAlTessuto(id) {
  prenota.aperta = false
  router.push(`/tessuti#${id}`)
}
</script>

<template>
  <dialog ref="dialogo" aria-labelledby="titolo-prenota" @close="chiusa" @click.self="prenota.aperta = false">
    <!-- La chiave rifà la finestra a ogni apertura: così parte sempre dall'inizio -->
    <div v-if="pezzo" ref="pannello" :key="prenota.volta" class="pannello">
      <button class="chiudi" aria-label="Chiudi" @click="prenota.aperta = false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round" /></svg></button>
      <div class="figura"><Anteprima class="borsa" :pezzo="pezzo" sizes="(max-width: 700px) 100vw, 440px" /></div>
      <Scheda class="lato" :pezzo="pezzo" @richiedi="alPercorso" @tessuto="vaiAlTessuto" />
    </div>
  </dialog>
</template>

<style scoped>
dialog { border: 0; padding: 16px max(16px, var(--tacca)) max(16px, env(safe-area-inset-bottom)); margin: 0; width: 100%; height: 100%; max-width: none; max-height: none; background: transparent; color: var(--marrone); overflow: hidden auto; }
dialog[open] { display: grid; place-items: safe center; }
dialog::backdrop { background: rgb(74 29 24 / 0.78); }
.pannello { position: relative; width: min(100%, 940px); background: var(--panna); border-radius: var(--a-grande); overflow: clip; display: grid; grid-template-columns: 0.85fr 1fr; }
.chiudi { position: absolute; z-index: 2; right: 14px; top: 14px; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: var(--giallo); transition: transform 0.5s var(--molla); }
@media (hover: hover) and (pointer: fine) {
  .chiudi:hover { transform: rotate(180deg); }
}
.figura { background: var(--giallo); position: relative; min-height: 220px; overflow: hidden; }
.borsa { position: absolute; inset: 0; }
.borsa :deep(.ritratto) { height: 100%; aspect-ratio: auto; border-radius: 0; }
.lato { padding: clamp(22px, 3.4vw, 38px); }
@media (max-width: 700px) {
  dialog { padding: 10px max(10px, var(--tacca)) max(10px, env(safe-area-inset-bottom)); }
  .pannello { grid-template: auto auto / 1fr; }
  .figura { grid-area: 1 / 1; height: clamp(150px, calc(100svh - 470px), 290px); min-height: 0; }
  .borsa :deep(picture > img) { object-position: 50% 62%; }
  .borsa :deep(.ai) { max-width: calc(100% - 96px); }
  .lato { grid-area: 2 / 1; padding: 18px 20px; }
  /* La X resta sempre a portata di pollice */
  .chiudi { position: sticky; grid-area: 1 / 1 / 3 / 2; top: 4px; right: auto; margin: 12px; justify-self: end; align-self: start; }
}
</style>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import { collezioni, gomitolo, linkWhatsapp, numeroWhatsapp, pezzi, sito, trovaTessuto } from '../lib/dati'
import { prenota } from '../lib/prenota'
import { calma, pomponDa } from '../lib/movimento'

const router = useRouter()
const dialogo = ref()
const pannello = ref()
const nome = ref('')
const copiato = ref(false)
const errore = ref(false)

const nomeCollezione = (c) => `${c.nome} ${c.anno}`
const pezzo = computed(() => pezzi.find((p) => p.chiave === prenota.chiave))
const messaggio = computed(() => {
  const chi = nome.value.trim() ? `Ciao, sono ${nome.value.trim()}!` : 'Ciao!'
  const cosa = pezzo.value
    ? `Vorrei richiedere "${pezzo.value.nome}" (${pezzo.value.tipo.toLowerCase()}, collezione ${nomeCollezione(collezioni.find((c) => c.id === pezzo.value.collezione))}).`
    : 'Vorrei richiedere una borsa, mi aiuti a scegliere?'
  return [chi, cosa, prenota.nota.trim()].filter(Boolean).join(' ')
})
const link = computed(() => linkWhatsapp(messaggio.value))

watch(() => prenota.aperta, async (aperta) => {
  await nextTick()
  if (!aperta) return dialogo.value.open && dialogo.value.close()
  copiato.value = errore.value = false
  dialogo.value.showModal()
  document.documentElement.style.overflow = 'hidden'
  if (!calma) gsap.fromTo(pannello.value, { y: innerHeight * 0.7, rotation: -7, scale: 0.85 }, { y: 0, rotation: 0, scale: 1, duration: 0.85, ease: 'elastic.out(1,0.75)', clearProps: 'transform' })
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
function vaiAlTessuto(id) {
  prenota.aperta = false
  router.push(`/tessuti/${id}`)
}
</script>

<template>
  <dialog ref="dialogo" aria-labelledby="titolo-prenota" @close="chiusa" @click.self="prenota.aperta = false">
    <div ref="pannello" class="pannello">
      <button class="chiudi" aria-label="Chiudi" @click="prenota.aperta = false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round" /></svg></button>
      <div class="figura" :class="{ vuota: !pezzo }">
        <Transition name="scambio" type="transition" mode="out-in">
          <img v-if="pezzo" :key="pezzo.chiave" :src="pezzo.grande" :srcset="pezzo.misure" sizes="(max-width: 700px) 100vw, 440px" :alt="pezzo.alt" />
          <img v-else key="nessuno" class="gira" :src="gomitolo" alt="" />
        </Transition>
        <span v-if="pezzo?.fotoAI">Sfondo modificato con AI</span>
      </div>
      <div class="modulo">
        <h2 id="titolo-prenota">{{ pezzo ? pezzo.nome : 'Richiedi la tua borsa' }}</h2>
        <p v-if="pezzo">{{ pezzo.descrizione }}</p>
        <p v-else>Dimmi quale ti piace, oppure lasciati consigliare.</p>
        <p v-if="pezzo?.materiali?.length" class="fili">
          Materiale:
          <button v-for="m in pezzo.materiali" :key="m" class="collega" @click="vaiAlTessuto(m)">{{ trovaTessuto(m)?.nome ?? m }}</button>
        </p>
        <label for="p-pezzo">Quale vuoi?
          <select id="p-pezzo" v-model="prenota.chiave">
            <option value="">Non lo so ancora</option>
            <optgroup v-for="c in collezioni" :key="c.id" :label="nomeCollezione(c)">
              <option v-for="p in c.pezzi" :key="p.chiave" :value="p.chiave">{{ p.nome }}, {{ p.tipo.toLowerCase() }}</option>
            </optgroup>
          </select>
        </label>
        <label for="p-nome">Come ti chiami?<input id="p-nome" v-model="nome" autocomplete="given-name" maxlength="60" /></label>
        <label for="p-nota">Qualcosa da aggiungere?<textarea id="p-nota" v-model="prenota.nota" rows="2" maxlength="400" placeholder="Un colore, una data, un regalo…" /></label>
        <p class="fumetto" aria-label="Anteprima del messaggio">{{ messaggio }}</p>
        <a v-if="numeroWhatsapp" class="bottone" :href="link" target="_blank" rel="noopener" @click="pomponDa($event.currentTarget, 20, dialogo)">Invia su WhatsApp</a>
        <template v-else>
          <button class="bottone" @click="copia">{{ copiato ? 'Copiato!' : 'Copia il messaggio' }}</button>
          <p class="nota">Il numero WhatsApp sta per arrivare. Intanto copia il messaggio e tienilo pronto<template v-if="sito.instagram">, oppure <a :href="sito.instagram" target="_blank" rel="noopener">scrivi su Instagram</a></template>.</p>
          <p v-if="errore" class="nota" role="alert">Non riesco a copiarlo da qui: seleziona il testo del fumetto e copialo a mano.</p>
        </template>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
dialog { border: 0; padding: 16px; margin: 0; width: 100%; height: 100%; max-width: none; max-height: none; background: transparent; color: var(--marrone); overflow: hidden auto; }
dialog[open] { display: grid; place-items: safe center; }
dialog::backdrop { background: rgb(74 29 24 / 0.78); }
.pannello { position: relative; width: min(100%, 940px); background: var(--panna); border-radius: 34px; overflow: clip; display: grid; grid-template-columns: 0.85fr 1fr; }
.chiudi { position: absolute; z-index: 2; right: 14px; top: 14px; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: var(--giallo); transition: transform 0.5s var(--molla); }
.chiudi:hover { transform: rotate(180deg); }
.figura { background: var(--giallo); position: relative; min-height: 220px; overflow: hidden; }
.figura img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.figura .gira { object-fit: contain; padding: 16%; animation: gira 9s linear infinite; }
@keyframes gira { to { transform: rotate(360deg); } }
.figura span { position: absolute; inset: auto 14px 14px; background: var(--panna); color: var(--scuro); border-radius: 14px; padding: 7px 12px; font-size: 0.88rem; font-weight: 700; line-height: 1.3; }
.modulo { padding: clamp(22px, 3.4vw, 38px); display: grid; gap: 13px; align-content: center; }
h2 { font-size: clamp(1.8rem, 3.6vw, 2.5rem); padding-right: 56px; }
.fili { display: flex; flex-wrap: wrap; gap: 4px 12px; }
label { display: grid; gap: 5px; font-weight: 800; }
input, select, textarea { width: 100%; min-height: 48px; padding: 10px 14px; border: 2px dashed var(--marrone); border-radius: 14px; background: #fff; font-weight: 600; resize: vertical; }
input:focus, select:focus, textarea:focus { outline: 3px solid var(--arancio); outline-offset: 1px; border-style: solid; }
::placeholder { color: #8a5d52; opacity: 1; }
.fumetto { background: var(--burro); border-radius: 18px 18px 18px 4px; padding: 12px 16px; font-weight: 600; overflow-wrap: anywhere; }
.nota { font-size: 0.95rem; }
.scambio-enter-active, .scambio-leave-active { transition: transform 0.3s ease, opacity 0.25s; }
.scambio-enter-from { transform: translateY(40px) rotate(4deg) scale(1.1); opacity: 0; }
.scambio-leave-to { transform: translateY(-40px) scale(0.95); opacity: 0; }
/* Schermi bassi: il bottone per inviare resta in vista */
@media (max-height: 780px) and (min-width: 701px) {
  .modulo > .bottone { position: sticky; bottom: 0; z-index: 1; box-shadow: 0 0 0 7px var(--panna); }
}
@media (max-width: 700px) {
  dialog { padding: 10px; }
  .pannello { grid-template: auto auto / 1fr; border-radius: 26px; }
  .figura { grid-area: 1 / 1; height: clamp(190px, 34svh, 290px); min-height: 0; }
  .figura img { object-position: 50% 62%; }
  .figura.vuota { height: 130px; }
  .modulo { grid-area: 2 / 1; }
  h2 { padding-right: 0; }
  /* La X e il bottone restano sempre a portata di pollice */
  .chiudi { position: sticky; grid-area: 1 / 1 / 3 / 2; top: 4px; right: auto; margin: 12px; justify-self: end; align-self: start; }
  .modulo > .bottone { position: sticky; bottom: 2px; z-index: 1; box-shadow: 0 0 0 7px var(--panna); }
  .figura .gira { padding: 14px; }
}
</style>

<script setup>
// Per chi è indeciso sul colore: si provano le varianti su una clutch vera. I colori sono divisi in gruppi, così si parte da tre scelte e non da dieci. Il colore toccato resta da parte: il percorso lo propone sulla borsa scelta dopo.
// A ogni colore cambia tutta la scena: il fondo nuovo si allarga dal gomitolo toccato, dietro alla borsa c'è il nome del colore, enorme.
// Sul telefono i gruppi sono una barra sola e si vede un gruppo alla volta, con i nomi sotto ai gomitoli e un fondo panna: così ogni colore si stacca da qualsiasi scena.
// Colori, gruppi, fondi ("scena"), foto e pezzo si cambiano in src/data/colori.json
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import dati from '../data/colori.json'
import { pezzi } from '../lib/dati'
import { calma, ogniTanto, scendi } from '../lib/movimento'
import { scegliConColore, scelte } from '../lib/percorso'
import { livello } from '../lib/potenza'
import { prenota } from '../lib/prenota'
import Bordo from './Bordo.vue'
import Colora from './Colora.vue'

const pezzo = pezzi.find((p) => p.chiave === dati.pezzo)
const gruppi = [
  ...dati.gruppi.map((nome) => ({ nome, colori: dati.colori.filter((c) => c.gruppo === nome) })),
  { nome: 'Altri colori', colori: dati.colori.filter((c) => !dati.gruppi.includes(c.gruppo)) },
].filter((g) => g.colori.length)
const colori = gruppi.flatMap((g) => g.colori) // nell'ordine in cui si vedono
const scelto = ref(Math.max(0, colori.findIndex((c) => c.nome === scelte.provato)))
const nome = computed(() => colori[scelto.value].nome)
const gruppo = ref('') // quello toccato: gli altri si fanno da parte
const schermo = matchMedia('(max-width: 640px)') // la stessa misura del CSS qui sotto
const telefono = ref(schermo.matches)
const cambiaSchermo = () => (telefono.value = schermo.matches)
const provato = (g) => g.colori.includes(colori[scelto.value]) // il gruppo del colore in mostra: sul telefono è quello aperto
const scena = computed(() => colori[scelto.value].scena ?? '#662c26')
// Sui fondi chiari si scrive in marrone, su quelli scuri in panna
const fondoChiaro = computed(() => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(scena.value.slice(i, i + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 > 140
})

const el = ref()
const onda = ref()
const steso = ref(scena.value) // il fondo già arrivato dappertutto, sotto all'onda
let corsa
watch(scena, (nuova, vecchia) => {
  corsa?.kill()
  if (calma || livello.value >= 2) return (steso.value = nuova)
  steso.value = vecchia
  const s = el.value.getBoundingClientRect()
  const g = el.value.querySelector(`[data-colore="${nome.value}"]`).getBoundingClientRect()
  const x = g.left + g.width / 2 - s.left
  const y = g.top + g.height / 2 - s.top
  const o = { r: 0 }
  const disegna = () => (onda.value.style.clipPath = `circle(${o.r}px at ${x}px ${y}px)`)
  onda.value.style.background = nuova
  corsa = gsap.to(o, {
    r: Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y)),
    duration: 0.75,
    ease: 'power2.inOut',
    onStart: disegna,
    onUpdate: disegna,
    onComplete: () => (steso.value = nuova),
  })
})

// Finché nessuno tocca, e solo se della sezione si vede più di metà, i colori girano da soli: un giro completo e poi basta.
// Li ferma anche il mouse, ma solo se si muove davvero: la pagina che gli scorre sotto non conta
let toccata = !!scelte.provato
let girati = 0
const ferma = () => (toccata = true)
ogniTanto(el, 2600, () => {
  if (toccata || girati >= colori.length || prenota.aperta || livello.value >= 3) return
  girati++
  scelto.value = (scelto.value + 1) % colori.length
})

// Col mouse la borsa e il nome dietro si spostano in senso opposto: si vede che uno sta davanti all'altro
const borsetta = ref()
const scritta = ref()
let verso
onMounted(() => {
  schermo.addEventListener('change', cambiaSchermo)
  const va = (chi, cosa) => gsap.quickTo(chi, cosa, { duration: 0.8, ease: 'power3' })
  verso = { bx: va(borsetta.value, 'x'), by: va(borsetta.value, 'y'), sx: va(scritta.value, 'x') }
})
function muovi(e) {
  if (e.pointerType !== 'mouse') return
  if (e.movementX || e.movementY) ferma()
  if (calma || livello.value >= 2) return
  const x = e.clientX / innerWidth - 0.5
  verso.bx(x * 44); verso.by((e.clientY / innerHeight - 0.5) * 18); verso.sx(x * -56)
}
onBeforeUnmount(() => {
  schermo.removeEventListener('change', cambiaSchermo)
  corsa?.kill()
  gsap.killTweensOf([borsetta.value, scritta.value])
})

function scegli(c) {
  ferma()
  scelto.value = colori.indexOf(c)
  scelte.provato = c.nome
  if (gruppo.value && !gruppi.find((g) => g.nome === gruppo.value).colori.includes(c)) gruppo.value = ''
}
// Toccando un gruppo si prova subito il suo primo colore. Toccandolo di nuovo tornano tutti
function apri(g) {
  if (telefono.value) return provato(g) ? ferma() : scegli(g.colori[0])
  if (gruppo.value === g.nome) return (gruppo.value = '')
  gruppo.value = g.nome
  if (!provato(g)) scegli(g.colori[0])
  else ferma()
}
function continua() {
  ferma()
  scelte.provato = nome.value
  scegliConColore(pezzo, nome.value)
  scendi('#percorso')
}
</script>

<template>
  <section ref="el" class="fascia gioca" :class="{ chiara: fondoChiaro }" :style="{ '--fondo': scena, background: steso }" @pointermove="muovi" @focusin="ferma">
    <Bordo seme="colori" />
    <i ref="onda" class="onda" aria-hidden="true" />
    <div class="dentro">
      <h2 v-spunta>Sei indeciso sul colore?</h2>
      <p v-spunta="0.08" class="intro">Prova diverse varianti su una nostra {{ pezzo.tipo.toLowerCase() }}.</p>
      <div class="palco">
        <div ref="scritta" class="scritta"><p :key="nome" :style="{ '--lettere': nome.length }">{{ nome }}</p></div>
        <div ref="borsetta" class="borsetta"><Colora :hex="colori[scelto].hex" :descrizione="`${pezzo.tipo} all’uncinetto color ${nome}`" /></div>
      </div>
      <div class="gruppi" :style="{ '--quanti': gruppi.length }">
        <div v-for="(g, i) in gruppi" :key="g.nome" :style="{ '--posto': i + 1 }" class="gruppo" :class="{ daParte: gruppo && gruppo !== g.nome, aperto: provato(g) }" role="group" :aria-label="g.nome">
          <button class="titolo" :aria-pressed="telefono ? provato(g) : gruppo === g.nome" @click="apri(g)">{{ g.nome }}</button>
          <div class="colori">
            <button v-for="c in g.colori" :key="c.nome" :aria-label="c.nome" :aria-pressed="c === colori[scelto]" :style="{ '--c': c.hex }" @click="scegli(c)"><i :data-colore="c.nome" /><span>{{ c.nome }}</span></button>
          </div>
        </div>
      </div>
      <button class="bottone" :class="{ chiaro: !fondoChiaro }" @click="continua">La voglio in {{ nome }}</button>
      <p class="nota">I colori sullo schermo sono indicativi. <button class="collega" @click="ferma(), scendi('#come')">Non sai quale modello? Ti aiuto qui sotto</button></p>
    </div>
  </section>
</template>

<style scoped>
.gioca { --scritto: var(--panna); color: var(--scritto); overflow-x: clip; padding-block: clamp(36px, 5.6svh, 84px) clamp(70px, 10svh, 116px); transition: color 0.3s 0.15s; }
.gioca.chiara { --scritto: var(--scuro); }
.onda { position: absolute; inset: 0; clip-path: circle(0); }
.dentro { position: relative; z-index: 1; display: grid; justify-items: center; text-align: center; }

.intro { margin-top: 6px; }

/* Il nome si allarga finché ci sta, sempre appoggiato alla stessa riga. La borsa gli sta davanti e ne copre solo il piede */
.palco { --alta: clamp(84px, min(18svh, 21vw), 250px); container-type: inline-size; width: 100%; display: grid; justify-items: center; }
.scritta { user-select: none; -webkit-user-select: none; display: grid; align-items: end; justify-items: center; height: var(--alta); font-size: var(--alta); }
.scritta p { font: 700 min(1em, 100cqw / (var(--lettere) * 0.56))/1 var(--titoli); letter-spacing: -0.02em; white-space: nowrap; margin-bottom: calc((var(--alta) - 1em) * 0.2); color: var(--giallo); animation: sale 0.6s var(--molla); }
.chiara .scritta p { color: var(--scuro); }
.scritta p::first-letter { text-transform: uppercase; }
@keyframes sale { from { transform: translateY(38%) rotate(-3deg); opacity: 0; } }
.borsetta { position: relative; width: min(100%, 56svh, 720px); margin-top: calc(var(--alta) * -0.2); }
.borsetta::before { content: ''; position: absolute; left: 4%; right: 4%; bottom: -5%; height: 16%; background: radial-gradient(closest-side, rgb(30 10 8 / 0.5), transparent); }
.borsetta .toppa { position: relative; height: auto; background: none; padding: 0; }
.borsetta :deep(.borsa) { filter: brightness(1.12); } /* senza un riquadro chiaro attorno la panna sembrerebbe grigia */

/* I gruppi stanno in fila, ognuno col suo nome sopra ai gomitoli. Quando se ne tocca uno gli altri si rimpiccioliscono */
.gruppi { display: flex; justify-content: center; gap: clamp(26px, 4vw, 60px); margin: clamp(16px, 2.8svh, 34px) 0 clamp(16px, 2.6svh, 32px); }
.gruppo { display: grid; justify-items: center; align-content: start; gap: 14px; transition: transform 0.45s var(--molla), opacity 0.25s; }
.daParte { opacity: 0.45; transform: scale(0.84); }
.titolo { min-height: 44px; padding: 6px 18px; border: 2px dashed currentColor; border-radius: 99px; font: 600 var(--t-testo)/1.1 var(--titoli); word-spacing: var(--respiro); white-space: nowrap; transition: transform 0.4s var(--molla), scale 0.16s ease-out; }
.titolo[aria-pressed='true'] { border-color: var(--scritto); border-style: solid; background: var(--scritto); color: var(--fondo); }
.colori { display: flex; gap: clamp(15px, 2.4vw, 24px); }
.colori button { position: relative; transition: scale 0.16s ease-out; }
.colori button::after { content: ''; position: absolute; inset: -4px; } /* un po' di margine attorno, per chi non è preciso */
.colori i { display: block; width: clamp(40px, 5.8vw, 54px); aspect-ratio: 1; border-radius: 50%; background: var(--c) var(--fili) 50% / 100% no-repeat; outline: 3px solid transparent; outline-offset: 4px; box-shadow: 0 6px 12px -4px rgb(30 10 8 / 0.5); transition: transform 0.45s var(--molla), outline-color 0.2s; }
.colori span { display: none; }
:is(.titolo, .colori button):active { scale: 0.93; }
.colori button[aria-pressed='true'] i { outline-color: var(--scritto); transform: scale(1.08) rotate(60deg); }
.colori button:focus-visible { outline: none; }
.colori button:focus-visible i { outline: 3px dashed var(--scritto); }
.bottone { min-width: 17em; }
.nota { font-size: var(--t-piccolo); margin-top: 10px; }
.nota .collega { min-height: 44px; margin-left: 8px; }

@media (hover: hover) and (pointer: fine) {
  .titolo:hover { transform: rotate(-2deg) scale(1.04); }
  .colori button:not([aria-pressed='true']):hover i { transform: translateY(-6px) rotate(60deg); }
}
@media (max-width: 640px) {
  .palco { margin-top: 6px; }
  .borsetta { width: min(100%, 50svh); }
  .intro { font-size: clamp(var(--t-piccolo), 4.3vw, var(--t-testo)); } /* sta su una riga sola */
  /* Sopra la barra con i nomi dei gruppi, sotto il riquadro panna con i gomitoli di quello aperto.
     Gli altri restano al loro posto, invisibili: così il riquadro è sempre alto uguale e il bottone non si sposta */
  .gruppi { --scritto: var(--scuro); display: grid; grid-template-columns: repeat(var(--quanti), auto); justify-content: stretch; gap: 10px 0; width: 100%; max-width: 420px; color: var(--scritto); }
  .gruppi::before, .gruppi::after { content: ''; grid-column: 1 / -1; background: var(--panna); }
  .gruppi::before { grid-row: 1; border-radius: 99px; }
  .gruppi::after { grid-row: 2; border-radius: var(--a-grande); }
  .gruppo { display: contents; }
  .titolo { grid-area: 1 / var(--posto); z-index: 1; margin: 4px; padding: 6px 4px; border: 0; font-size: var(--t-piccolo); word-spacing: normal; transition: background-color 0.2s, color 0.2s, scale 0.16s ease-out; }
  .titolo[aria-pressed='true'] { background: var(--marrone); color: var(--panna); }
  .colori { grid-area: 2 / 1 / auto / -1; z-index: 1; width: 0; min-width: 100%; justify-content: center; gap: 0; padding: 14px 6px 12px; visibility: hidden; opacity: 0; }
  .aperto .colori { visibility: visible; opacity: 1; transition: opacity 0.25s ease-out; }
  .colori button { flex: 0 0 25%; display: grid; justify-items: center; align-content: start; gap: 9px; }
  .colori button::after { inset: -6px 0; }
  .colori i { width: 58px; height: 58px; border: 4px solid var(--panna); outline-color: rgb(102 44 38 / 0.22); outline-offset: 0; box-shadow: none; }
  .colori button[aria-pressed='true'] i { outline-color: var(--marrone); transform: scale(1.1) rotate(60deg); }
  .colori span { display: block; width: max-content; max-width: calc(100% + 12px); font: 800 var(--t-piccolo)/1.15 var(--testi); } /* i nomi lunghi sporgono un filo e restano su una riga */
  .colori span::first-letter { text-transform: uppercase; }
  .nota .collega { display: block; margin: 4px auto 0; }
  .bottone { width: 100%; }
}
/* Telefoni bassi: tutto un po' più raccolto, così "La voglio" resta sullo schermo insieme alla borsa */
@media (max-width: 640px) and (max-height: 740px) {
  .gioca { padding-top: 18px; }
  .borsetta { width: min(100%, 41svh); }
  .colori i { width: 50px; height: 50px; }
}
@media (max-width: 359px) {
  .titolo { font-size: var(--t-foto); }
  .colori i { width: 50px; height: 50px; }
}
</style>

<script setup>
// La barra di scorrimento a destra, solo dove c'è il mouse: sta sopra alla pagina e non le ruba una striscia di lato.
// A scorrere è sempre il browser: qui si disegna il cursore e lo si può trascinare. Sul telefono resta quella del telefono.
import { onBeforeUnmount, onMounted, ref } from 'vue'

const binario = ref()
const cursore = ref()
const serve = ref(false)
const presa = ref(false)
let tot = 0 // quanto si può scorrere la pagina
let corsa = 0 // quanto può scendere il cursore
let alto = 0
let id = 0
let punto = 0 // dove il mouse ha preso il cursore

const quanto = () => (tot > 0 ? Math.min(1, Math.max(0, scrollY / tot)) : 0)
function posa() {
  id = 0
  cursore.value.style.transform = `translateY(${corsa * quanto()}px)`
}
const chiedi = () => (id ||= requestAnimationFrame(posa))
function misura() {
  const tutta = document.documentElement.scrollHeight
  const spazio = binario.value.clientHeight
  tot = tutta - innerHeight
  serve.value = tot > 4
  alto = Math.max(60, (spazio * innerHeight) / tutta)
  corsa = spazio - alto
  cursore.value.style.height = `${alto}px`
  chiedi()
}

function vai(e) {
  const y = e.clientY - binario.value.getBoundingClientRect().top - punto
  scrollTo({ top: (y / corsa) * tot, behavior: 'instant' })
}
function prendi(e) {
  if (e.button) return
  e.preventDefault() // niente testo selezionato mentre si trascina
  const c = cursore.value.getBoundingClientRect()
  const sopra = e.clientY >= c.top && e.clientY <= c.bottom
  punto = sopra ? e.clientY - c.top : alto / 2
  presa.value = true
  binario.value.setPointerCapture(e.pointerId)
  if (!sopra) vai(e)
}

let ro
onMounted(() => {
  misura()
  ro = new ResizeObserver(misura)
  ro.observe(document.body)
  ro.observe(binario.value)
  addEventListener('scroll', chiedi, { passive: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(id)
  ro.disconnect()
  removeEventListener('scroll', chiedi)
})
</script>

<template>
  <div
    ref="binario" class="binario" :class="{ serve, presa }" aria-hidden="true"
    @pointerdown="prendi" @pointermove="presa && vai($event)" @pointerup="presa = false" @pointercancel="presa = false"
  >
    <div ref="cursore" class="cursore"><i /></div>
  </div>
</template>

<style scoped>
.binario { display: none; }
@media (hover: hover) and (pointer: fine) {
  .binario { display: block; position: fixed; z-index: 45; top: 84px; right: 0; bottom: 10px; width: 20px; visibility: hidden; }
  .serve { visibility: visible; }
  .cursore { will-change: transform; }
  /* Arancione col bordo marrone: si vede su tutti i colori delle sezioni */
  i { display: block; height: 100%; width: 10px; margin-left: 4px; border-radius: 99px; background: var(--arancio); border: 2px solid var(--marrone); transition: width 0.25s var(--molla), margin 0.25s var(--molla), background-color 0.2s; }
  .binario:hover i, .presa i { width: 14px; margin-left: 2px; }
  .presa i { background: var(--panna); }
}
</style>

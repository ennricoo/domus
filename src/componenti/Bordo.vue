<script setup>
// Il passaggio tra due sezioni: un taglio di forbici fatto a mano libera, un po' storto e mai uguale a un altro.
// Va messo dentro la sezione che dà il colore (--fondo). Arriva inclinato e scendendo si raddrizza, come una stoffa che si posa.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { calma, seguiScroll } from '../lib/movimento'
import { livello } from '../lib/potenza'
import { caso } from '../lib/punto'

const props = defineProps({
  seme: { type: String, required: true }, // cambia la forma del taglio
  sale: { type: String, default: 'destra' }, // il lato più alto
})
const el = ref()
const stoffa = ref()
const d = ref('')
let larga = 0
let alto = 0
let posa = calma ? 0.5 : 1 // 1 appena spunta dal fondo, 0 quando è in cima allo schermo

// Un colpo di forbici ogni tanto: tratti lunghi e corti, e dove le forbici ripartono resta un piccolo dente
function taglia() {
  const w = el.value.clientWidth
  if (w === larga) return
  larga = w
  alto = Math.min(40, Math.max(22, w * 0.03))
  const r = caso(props.seme)
  const p = (x, y) => `${x.toFixed(1)} ${(50 - y).toFixed(1)}`
  let linea = 'M-12 114'
  let x = -10
  let y = 3
  while (x < w + 12) {
    const lungo = (0.5 + r()) * Math.max(120, w * 0.13)
    const fine = Math.max(1, Math.min(8, y + (r() - 0.5) * 7))
    linea += `L${p(x, y)}Q${p(x + lungo * (0.35 + r() * 0.3), (y + fine) / 2 + (r() - 0.5) * 5)} ${p(x + lungo, fine)}`
    x += lungo - 1.5
    y = Math.max(1, Math.min(8, fine + (r() - 0.45) * 4))
  }
  d.value = `${linea}V114Z`
  inclina()
}
// Il disegno resta quello: si inclina tutto insieme, così non va rifatto a ogni passo
function inclina() {
  const pendio = (alto * (0.3 + 0.7 * posa)) / larga
  stoffa.value.style.transform = `matrix(1,${props.sale === 'destra' ? -pendio : pendio},0,1,0,0)`
}
seguiScroll(el, (cima, altezza) => {
  if (livello.value >= 3) return false
  const meta = Math.max(0, Math.min(1, (cima + altezza) / innerHeight))
  if (Math.abs(meta - posa) < 0.002) return false
  posa += (meta - posa) * 0.14
  inclina()
  return true
})

let ro
onMounted(() => {
  ro = new ResizeObserver(taglia)
  ro.observe(el.value) // chiama subito anche la prima volta, prima che la pagina si veda
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <div ref="el" class="bordo" aria-hidden="true"><svg ref="stoffa" :class="sale"><path :d="d" transform="translate(10)" /></svg></div>
</template>

<style scoped>
.bordo { position: absolute; left: 0; right: 0; bottom: calc(100% - 2px); height: 52px; z-index: 2; overflow: hidden; pointer-events: none; }
svg { display: block; width: calc(100% + 20px); height: 104px; margin-left: -10px; transform-origin: 0 0; will-change: transform; }
.sinistra { transform-origin: 100% 0; }
path { fill: var(--fondo); transition: fill 0.5s; }
</style>

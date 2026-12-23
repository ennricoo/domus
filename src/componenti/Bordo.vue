<script setup>
// Il passaggio tra due sezioni: un taglio di forbici fatto a mano libera, un po' storto e mai uguale a un altro.
// Va messo dentro la sezione che dà il colore (--fondo). Arriva inclinato e scendendo si raddrizza, come una stoffa che si posa.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { calma, usaCiclo } from '../lib/movimento'
import { caso } from '../lib/punto'

const props = defineProps({
  seme: { type: String, required: true }, // cambia la forma del taglio
  sale: { type: String, default: 'destra' }, // il lato più alto
})
const el = ref()
const d = ref('')
let larga = 0
let alto = 0
let colpi = []
let posa = calma ? 0.5 : 1 // 1 appena spunta dal fondo, 0 quando è in cima allo schermo

// Un colpo di forbici ogni tanto: tratti lunghi e corti, e dove le forbici ripartono resta un piccolo dente
function taglia() {
  const w = el.value.clientWidth
  if (w === larga) return
  larga = w
  alto = Math.min(40, Math.max(22, w * 0.03))
  const r = caso(props.seme)
  colpi = []
  let x = -10
  let y = 3
  while (x < w) {
    const lungo = (0.5 + r()) * Math.max(120, w * 0.13)
    const fine = Math.max(1, Math.min(8, y + (r() - 0.5) * 7))
    colpi.push({ x1: x, y1: y, xm: x + lungo * (0.35 + r() * 0.3), ym: (y + fine) / 2 + (r() - 0.5) * 5, x2: x + lungo, y2: fine })
    x += lungo - 1.5
    y = Math.max(1, Math.min(8, fine + (r() - 0.45) * 4))
  }
  disegna()
}
function disegna() {
  const pendio = alto * (0.3 + 0.7 * posa)
  const p = (x, y) => {
    const u = props.sale === 'destra' ? x / larga : 1 - x / larga
    return `${x.toFixed(1)} ${(50 - y - Math.max(0, u) * pendio).toFixed(1)}`
  }
  d.value = `M-10 60${colpi.map((c) => `L${p(c.x1, c.y1)}Q${p(c.xm, c.ym)} ${p(c.x2, c.y2)}`).join('')}V60Z`
}
usaCiclo(el, () => {
  const meta = Math.max(0, Math.min(1, el.value.getBoundingClientRect().bottom / innerHeight))
  if (Math.abs(meta - posa) < 0.002) return
  posa += (meta - posa) * 0.14
  disegna()
})

let ro
onMounted(() => {
  ro = new ResizeObserver(taglia)
  ro.observe(el.value)
  taglia()
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <div ref="el" class="bordo" aria-hidden="true"><svg width="100%" height="52"><path :d="d" /></svg></div>
</template>

<style scoped>
.bordo { position: absolute; left: 0; right: 0; bottom: calc(100% - 2px); height: 52px; z-index: 2; overflow: hidden; pointer-events: none; }
svg { display: block; }
path { fill: var(--fondo); transition: fill 0.5s; }
</style>

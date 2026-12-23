<script setup>
// Foto ravvicinata di un tessuto, con lente d'ingrandimento opzionale.
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import gsap from 'gsap'
import { calma } from '../lib/movimento'

const props = defineProps({
  tessuto: { type: Object, required: true },
  lente: Boolean,
})
const L = 320
const A = 260
const id = `c${useId().replace(/\W/g, '')}`

// La lente gironzola da sola finché non la guidi tu.
const svg = ref()
const pos = ref({ x: L * 0.62, y: A * 0.5 })
const zoom = 2.2
let giro
function muovi(e) {
  giro?.pause()
  const r = svg.value.getBoundingClientRect()
  const k = Math.max(r.width / L, r.height / A)
  pos.value = { x: L / 2 + (e.clientX - r.left - r.width / 2) / k, y: A / 2 + (e.clientY - r.top - r.height / 2) / k }
}
onMounted(() => {
  if (!props.lente || calma) return
  const o = { t: 0 }
  giro = gsap.to(o, {
    t: Math.PI * 2,
    duration: 9,
    ease: 'none',
    repeat: -1,
    onUpdate: () => (pos.value = { x: L / 2 + Math.sin(o.t) * 50, y: A / 2 + Math.sin(o.t * 2) * 42 }),
  })
})
onBeforeUnmount(() => giro?.kill())
</script>

<template>
  <img v-if="!lente" :src="tessuto.piccola" :alt="`${tessuto.nome} visto da vicino`" width="560" height="455" loading="lazy" />
  <svg v-else ref="svg" :viewBox="`0 0 ${L} ${A}`" preserveAspectRatio="xMidYMid slice" role="img" :aria-label="`${tessuto.nome} visto da vicino`" @pointermove="muovi" @pointerleave="giro?.play()">
    <image :id="`${id}f`" :href="tessuto.grande" :width="L" :height="A" preserveAspectRatio="xMidYMid slice" />
    <clipPath :id="`${id}l`"><circle :cx="pos.x" :cy="pos.y" r="58" /></clipPath>
    <path :d="`M${pos.x + 43} ${pos.y + 43}l32 32`" stroke="#4a1d18" stroke-width="14" stroke-linecap="round" />
    <g :clip-path="`url(#${id}l)`">
      <use :href="`#${id}f`" :transform="`translate(${pos.x * (1 - zoom)} ${pos.y * (1 - zoom)}) scale(${zoom})`" />
    </g>
    <circle :cx="pos.x" :cy="pos.y" r="58" fill="none" stroke="#4a1d18" stroke-width="7" />
    <path :d="`M${pos.x - 41} ${pos.y - 17}a45 45 0 0 1 24 -25`" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round" />
  </svg>
</template>

<style scoped>
img, svg { display: block; width: 100%; height: 100%; object-fit: cover; }
svg { touch-action: pan-y; }
</style>

import gsap from 'gsap'
import { onBeforeUnmount, onMounted } from 'vue'

export const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// v-spunta: l'elemento entra con un rimbalzo quando arriva sullo schermo. Il valore è il ritardo in secondi.
const guardiano = new IntersectionObserver(
  (voci) => {
    for (const v of voci) {
      if (!v.isIntersecting) continue
      v.target.classList.add('spuntato')
      guardiano.unobserve(v.target)
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
)
export const spunta = {
  mounted(el, { value }) {
    if (calma) return
    el.classList.add('spunta')
    if (value) el.style.setProperty('--ritardo', `${value}s`)
    guardiano.observe(el)
  },
  unmounted: (el) => guardiano.unobserve(el),
}

// Esegue fn a ogni fotogramma, ma solo mentre l'elemento è visibile.
export function usaCiclo(elemento, fn) {
  let id = 0
  let prima = 0
  let osserva
  const giro = (t) => {
    fn(Math.min((t - prima) / 1000 || 0.016, 0.04), t / 1000)
    prima = t
    id = requestAnimationFrame(giro)
  }
  onMounted(() => {
    if (calma) return
    osserva = new IntersectionObserver(([v]) => {
      cancelAnimationFrame(id)
      if (v.isIntersecting) {
        prima = performance.now()
        id = requestAnimationFrame(giro)
      }
    })
    osserva.observe(elemento.value)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(id)
    osserva?.disconnect()
  })
}

// Lancia una manciata di pompon colorati da un punto dello schermo.
const tinte = ['#ffb813', '#f19301', '#662c26', '#f57fae', '#2f8fc4', '#fff3d6']
export function pompon(x, y, quanti = 22, dentro = document.body) {
  if (calma) return
  for (let i = 0; i < quanti; i++) {
    const p = document.createElement('i')
    p.className = 'pompon'
    p.style.cssText = `left:${x}px;top:${y}px;background-color:${tinte[i % tinte.length]}`
    dentro.append(p)
    const a = Math.random() * Math.PI * 2
    const f = 70 + Math.random() * 170
    gsap.set(p, { scale: 0.4 + Math.random() * 0.9 })
    gsap.to(p, { x: Math.cos(a) * f, duration: 1.3, ease: 'power2.out' })
    gsap.to(p, { keyframes: [{ y: Math.sin(a) * f - 90, duration: 0.45, ease: 'power2.out' }, { y: 420, duration: 0.95, ease: 'power2.in' }] })
    gsap.to(p, { rotation: 400 * (Math.random() - 0.5), opacity: 0, duration: 0.5, delay: 0.85, onComplete: () => p.remove() })
  }
}
export function pomponDa(el, quanti, dentro) {
  const r = el.getBoundingClientRect()
  pompon(r.left + r.width / 2, r.top + r.height / 2, quanti, dentro)
}

import gsap from 'gsap'
import { onBeforeUnmount, onMounted } from 'vue'

export const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Porta la pagina fino a una sezione, per esempio scendi('#percorso')
export const scendi = (dove) => document.querySelector(dove)?.scrollIntoView({ behavior: calma ? 'auto' : 'smooth' })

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

let ultimo = -1000
addEventListener('scroll', () => (ultimo = performance.now()), { passive: true })
export const staScorrendo = () => performance.now() - ultimo < 250

// Segue lo scorrimento, ma lavora solo finché serve. fn riceve quanto dista l'elemento dalla cima dello schermo e quanto è alto,
// e risponde true se deve ancora muoversi. Le posizioni si misurano solo quando cambia l'impaginazione: farlo a ogni fotogramma rallenta.
export function seguiScroll(elemento, fn) {
  let id = 0
  let alto = 0
  let altezza = 0
  let vista = false
  let osserva
  let ro
  const giro = () => {
    id = 0
    if (vista && fn(alto - scrollY, altezza)) chiedi()
  }
  const chiedi = () => (id ||= requestAnimationFrame(giro))
  const misura = () => {
    const r = elemento.value.getBoundingClientRect()
    alto = r.top + scrollY
    altezza = r.height
    chiedi()
  }
  onMounted(() => {
    if (calma) return
    addEventListener('scroll', chiedi, { passive: true })
    ro = new ResizeObserver(misura)
    ro.observe(document.body)
    osserva = new IntersectionObserver(([v]) => {
      vista = v.isIntersecting
      if (vista) misura()
    }, { rootMargin: '20% 0px' })
    osserva.observe(elemento.value)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(id)
    removeEventListener('scroll', chiedi)
    ro?.disconnect()
    osserva?.disconnect()
  })
}

// Esegue fn ogni tot millisecondi, solo mentre dell'elemento si vede più di metà e nessuno sta scorrendo.
// Se è più alto dello schermo, la metà si conta sullo schermo: altrimenti col telefono di lato non partirebbe mai.
export function ogniTanto(elemento, ms, fn) {
  let id
  let acceso = false
  let osserva
  onMounted(() => {
    if (calma) return
    osserva = new IntersectionObserver(([v]) => {
      const siVede = v.intersectionRect.height > Math.min(v.boundingClientRect.height, v.rootBounds?.height ?? innerHeight) / 2
      if (siVede === acceso) return
      acceso = siVede
      clearInterval(id)
      if (acceso) id = setInterval(() => staScorrendo() || document.hidden || fn(), ms)
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) })
    osserva.observe(elemento.value)
  })
  onBeforeUnmount(() => {
    clearInterval(id)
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

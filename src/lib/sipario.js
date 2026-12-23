// Il sipario che scorre tra una pagina e l'altra, con il gomitolo che ci rotola sopra.
import gsap from 'gsap'
import { calma } from './movimento'

let chiuso = false
export const sipario = {
  el: null,
  async chiudi() {
    if (calma || !this.el) return
    chiuso = true
    gsap.set(this.el, { visibility: 'visible' })
    gsap.fromTo(this.el.querySelector('img'), { x: '-60vw', rotation: -500 }, { x: '60vw', rotation: 500, duration: 1.15, ease: 'power1.inOut' })
    await gsap.fromTo(this.el, { yPercent: 115 }, { yPercent: 0, duration: 0.5, ease: 'power3.inOut', overwrite: true })
  },
  apri() {
    if (!chiuso) return
    chiuso = false
    gsap.to(this.el, { yPercent: -115, duration: 0.6, delay: 0.18, ease: 'power3.inOut', onComplete: () => gsap.set(this.el, { visibility: 'hidden' }) })
  },
}

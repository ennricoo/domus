import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import '@fontsource-variable/dynapuff'
import '@fontsource-variable/nunito'
import './style.css'
import App from './App.vue'
import Home from './pagine/Home.vue'
import Collezione from './pagine/Collezione.vue'
import Collezioni from './pagine/Collezioni.vue'
import Privacy from './pagine/Privacy.vue'
import Tessuti from './pagine/Tessuti.vue'
import { collezioni, sito, tessuti, trovaTessuto } from './lib/dati'
import { calma, spunta } from './lib/movimento'
import { sorveglia } from './lib/potenza'
import { elencoPagine, trovaPagina } from './lib/seo'
import { sipario } from './lib/sipario'

const pagine = elencoPagine({ sito, collezioni, tessuti })

const router = createRouter({
  // Indirizzi puliti, senza #. Le pagine vere le crea vite.config.js quando si pubblica
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/collezioni', name: 'collezioni', component: Collezioni },
    {
      path: '/collezioni/:id',
      name: 'collezione',
      component: Collezione,
      props: true,
      beforeEnter: (to) => collezioni.some((c) => c.id === to.params.id) || { name: 'home' },
    },
    { path: '/tessuti', name: 'tessuti', component: Tessuti },
    { path: '/tessuti/:id', redirect: (to) => ({ path: '/tessuti', hash: `#${to.params.id}` }) }, // i vecchi indirizzi dei singoli materiali
    { path: '/privacy', name: 'privacy', component: Privacy },
    { path: '/:altro(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, salvata) {
    if (salvata) return salvata
    if (to.query.a === 'percorso') return { el: '#percorso', top: 94, behavior: 'instant' } // si arriva da "Richiedi", dietro al sipario
    if (to.query.a) return { el: `#${CSS.escape(to.query.a)}`, top: 60, behavior: calma ? 'auto' : 'smooth' }
    if (to.name === 'tessuti' && trovaTessuto(to.hash.slice(1))) return { el: `#${CSS.escape(to.hash.slice(1))}`, top: 100, behavior: 'instant' }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (to.hash.startsWith('#/')) return to.hash.slice(1) // i vecchi indirizzi col # continuano a funzionare
  if (to.path.length > 1 && to.path.endsWith('/')) return { path: to.path.replace(/\/+$/, ''), query: to.query, hash: to.hash }
})
router.beforeResolve(async (to, from) => {
  if (from.matched.length && to.name !== from.name) await sipario.chiudi()
})
router.afterEach((to) => {
  // Ogni pagina nasce già con i suoi testi: qui si aggiornano passando da una all'altra, anche per il tasto Condividi del telefono
  const { titolo, descrizione, percorso } = trovaPagina(pagine, to.path)
  document.title = titolo
  document.querySelector('meta[name="description"]')?.setAttribute('content', descrizione)
  if (sito.indirizzo) document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${sito.indirizzo.replace(/\/+$/, '')}/${percorso}`)
  sipario.apri()
})

createApp(App).directive('spunta', spunta).use(router).mount('#app')
sorveglia()

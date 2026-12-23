import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import '@fontsource-variable/dynapuff'
import '@fontsource-variable/nunito'
import './style.css'
import App from './App.vue'
import Home from './pagine/Home.vue'
import Collezione from './pagine/Collezione.vue'
import Collezioni from './pagine/Collezioni.vue'
import Tessuti from './pagine/Tessuti.vue'
import { collezioni, sito } from './lib/dati'
import { calma, spunta } from './lib/movimento'
import { sipario } from './lib/sipario'

const router = createRouter({
  // Gli indirizzi con # funzionano su GitHub Pages senza configurare nulla
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/collezioni', name: 'collezioni', component: Collezioni, meta: { titolo: 'Tutte le collezioni' } },
    {
      path: '/collezioni/:id',
      name: 'collezione',
      component: Collezione,
      props: true,
      beforeEnter: (to) => collezioni.some((c) => c.id === to.params.id) || { name: 'home' },
    },
    { path: '/tessuti/:id?', name: 'tessuti', component: Tessuti, props: true, meta: { titolo: 'Enciclopedia dei tessuti' } },
    { path: '/:altro(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, salvata) {
    if (salvata) return salvata
    if (to.query.a) return { el: `#${CSS.escape(to.query.a)}`, top: 60, behavior: calma ? 'auto' : 'smooth' }
    if (to.name === 'tessuti' && from.name === 'tessuti') return false
    return { top: 0 }
  },
})

router.beforeResolve(async (to, from) => {
  if (from.matched.length && to.name !== from.name) await sipario.chiudi()
})
router.afterEach((to) => {
  const titolo = to.meta.titolo ?? collezioni.find((c) => c.id === to.params.id)?.nome
  document.title = titolo ? `${titolo} | ${sito.nome}` : `${sito.nome}, borse all'uncinetto`
  sipario.apri()
})

createApp(App).directive('spunta', spunta).use(router).mount('#app')

import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const pulisci = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

export default defineConfig({
  // Percorsi relativi: il sito funziona sia su utente.github.io sia su utente.github.io/nome-repo
  base: './',
  define: { __VUE_OPTIONS_API__: false }, // il sito non la usa: qualche KB in meno
  plugins: [
    vue(),
    {
      name: 'testi-da-sito-json',
      transformIndexHtml(html) {
        const sito = JSON.parse(readFileSync(new URL('./src/data/sito.json', import.meta.url), 'utf8'))
        return html.replaceAll('{{nome}}', pulisci(sito.nome)).replaceAll('{{descrizione}}', pulisci(sito.descrizione))
      },
    },
    {
      // Caratteri e borsetta 3D (solo per chi apre la home) cominciano a scaricarsi subito, insieme alla pagina
      name: 'parti-subito',
      transformIndexHtml: {
        order: 'post',
        handler(html, { bundle }) {
          if (!bundle) return
          const file = Object.keys(bundle)
          const caratteri = file.filter((f) => /(dynapuff|nunito)-latin-wght.*woff2$/.test(f))
          const borsa = file.find((f) => /borsa3d.*js$/.test(f))
          return [
            ...caratteri.map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `./${f}` }, injectTo: 'head-prepend' })),
            borsa && { tag: 'script', injectTo: 'head', children: `if(/^(#\\/?(\\?.*)?)?$/.test(location.hash))document.head.append(Object.assign(document.createElement('link'),{rel:'modulepreload',href:'./${borsa}'}))` },
          ].filter(Boolean)
        },
      },
    },
  ],
})

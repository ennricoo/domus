import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { elencoPagine } from './src/lib/seo.js'

const pulisci = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const leggi = (f) => JSON.parse(readFileSync(new URL(`./src/data/${f}`, import.meta.url), 'utf8'))
let cfg

// Tutto quello che serve a Google e alle anteprime dei link. I testi stanno in src/lib/seo.js
function contenuti() {
  const sito = leggi('sito.json')
  const collezioni = readdirSync(new URL('./src/data/collezioni', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => leggi(`collezioni/${f}`))
    .sort((a, b) => b.anno - a.anno || (a.ordine ?? 99) - (b.ordine ?? 99))
  const pagine = elencoPagine({ sito, collezioni, tessuti: leggi('tessuti.json').filter((t) => t.foto || t.fotoInArrivo) })
  const radice = sito.indirizzo ? `${sito.indirizzo.replace(/\/+$/, '')}/` : '' // senza indirizzo niente sitemap
  return { sito, pagine, radice }
}
function schede({ sito, pagine, radice }, pagina) {
  if (!pagina.percorso) return [
    { '@type': 'WebSite', name: sito.nome, alternateName: new URL(radice).hostname.replace(/^www\./, ''), url: radice, inLanguage: 'it' },
    { '@type': 'Organization', name: sito.nome, url: radice, logo: `${radice}icona.png`, description: sito.descrizione, ...(sito.instagram && { sameAs: [sito.instagram] }) },
  ]
  const strada = [pagine[0], pagine.find((p) => p.percorso === pagina.sopra), pagina].filter(Boolean)
  return [{ '@type': 'BreadcrumbList', itemListElement: strada.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nome, item: radice + p.percorso })) }]
}
function testata(tutto, pagina) {
  const { sito, radice } = tutto
  const [titolo, descrizione] = [pulisci(pagina.titolo), pulisci(pagina.descrizione)]
  return [
    `<title>${titolo}</title>`,
    `<meta name="description" content="${descrizione}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="it_IT" />',
    `<meta property="og:site_name" content="${pulisci(sito.nome)}" />`,
    `<meta property="og:title" content="${titolo}" />`,
    `<meta property="og:description" content="${descrizione}" />`,
    ...(radice ? [
      `<link rel="canonical" href="${radice}${pagina.percorso}" />`,
      `<meta property="og:url" content="${radice}${pagina.percorso}" />`,
      // Serve l'indirizzo intero: con uno a metà WhatsApp e i social non trovano la foto
      `<meta property="og:image" content="${radice}anteprima.jpg" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="1200" />',
      '<meta name="twitter:card" content="summary" />',
      `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': schede(tutto, pagina) }).replace(/</g, '\\u003c')}</script>`,
    ] : []),
  ].join('\n    ')
}
const sitemap = ({ pagine, radice }) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pagine.map((p) => `  <url>
    <loc>${pulisci(radice + p.percorso)}</loc>${(p.foto ?? []).map((f) => `
    <image:image><image:loc>${pulisci(radice + f)}</image:loc></image:image>`).join('')}
  </url>`).join('\n')}
</urlset>
`

export default defineConfig({
  // La cartella in cui sta il sito (per esempio /domus/) la passa deploy.yml quando pubblica: sul computer è /
  base: '/',
  define: { __VUE_OPTIONS_API__: false }, // il sito non la usa: qualche KB in meno
  plugins: [
    vue(),
    {
      name: 'testi-da-sito-json',
      transformIndexHtml(html) {
        const tutto = contenuti()
        return html.replace('<!--seo--><!--/seo-->', () => `<!--seo-->${testata(tutto, tutto.pagine[0])}<!--/seo-->`)
      },
    },
    {
      // Caratteri e borsetta 3D (solo per chi apre la home) cominciano a scaricarsi subito, insieme alla pagina
      name: 'parti-subito',
      configResolved: (c) => { cfg = c },
      transformIndexHtml: {
        order: 'post',
        handler(html, { bundle }) {
          if (!bundle) return
          const file = Object.keys(bundle)
          const caratteri = file.filter((f) => /(dynapuff|nunito)-latin-wght.*woff2$/.test(f))
          const borsa = file.find((f) => /borsa3d.*js$/.test(f))
          return [
            ...caratteri.map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: cfg.base + f }, injectTo: 'head-prepend' })),
            borsa && { tag: 'script', injectTo: 'head', children: `if(location.pathname===${JSON.stringify(cfg.base)}&&/^(#\\/?(\\?.*)?)?$/.test(location.hash))document.head.append(Object.assign(document.createElement('link'),{rel:'modulepreload',href:'${cfg.base}${borsa}'}))` },
          ].filter(Boolean)
        },
      },
    },
    {
      // Una pagina vera per ogni indirizzo, così si possono ricaricare e condividere. 404.html raccoglie quelli sbagliati e porta alla home
      name: 'una-pagina-per-indirizzo',
      apply: 'build',
      closeBundle() {
        const cartella = resolve(cfg.root, cfg.build.outDir)
        const html = readFileSync(resolve(cartella, 'index.html'), 'utf8')
        const tutto = contenuti()
        const con = (testa) => html.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => testa)
        for (const pagina of tutto.pagine) {
          const file = resolve(cartella, pagina.percorso, 'index.html')
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(file, con(testata(tutto, pagina)))
        }
        writeFileSync(resolve(cartella, '404.html'), con(`<title>${pulisci(tutto.pagine[0].titolo)}</title>\n    <meta name="robots" content="noindex" />`))
        if (!tutto.radice) return
        writeFileSync(resolve(cartella, 'sitemap.xml'), sitemap(tutto))
        writeFileSync(resolve(cartella, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${tutto.radice}sitemap.xml\n`)
      },
    },
  ],
})

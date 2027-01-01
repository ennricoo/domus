// Titolo, descrizione e indirizzo di ogni pagina, per Google e per le anteprime dei link.
// Lo usano sia il sito (main.js) sia vite.config.js, che quando si pubblica crea le pagine, la sitemap e robots.txt.
// Le collezioni e i tessuti nuovi entrano da soli.
const elenco = (nomi) => (nomi.length > 1 ? `${nomi.slice(0, -1).join(', ')} e ${nomi.at(-1)}` : nomi.join(''))

export function elencoPagine({ sito, collezioni, tessuti }) {
  const di = (titolo) => `${titolo} | ${sito.nome}`
  // GitHub Pages serve le pagine interne con la barra finale: qui va scritta, altrimenti Google trova un rimando
  return [
    { percorso: '', nome: sito.nome, titolo: `${sito.nome}, borse all'uncinetto fatte a mano`, descrizione: `${sito.descrizione} Scegli il modello e il colore, poi richiedi la tua.` },
    { percorso: 'collezioni/', nome: 'Collezioni', titolo: di("Tutte le collezioni di borse all'uncinetto"), descrizione: `Tutte le borse e gli accessori ${sito.nome} fatti a mano all'uncinetto: ${elenco(collezioni.map((c) => `${c.nome} ${c.anno}`))}.` },
    ...collezioni.map((c) => ({
      percorso: `collezioni/${c.id}/`,
      sopra: 'collezioni/',
      nome: `${c.nome} ${c.anno}`,
      // Chi cerca scrive "borse all'uncinetto": la parola entra da sola, tranne dove di borse non ce n'è, come negli accessori invernali
      titolo: di(c.pezzi.some((p) => p.percorso !== false) ? `Borse all'uncinetto ${c.nome} ${c.anno}` : `${c.nome} ${c.anno} all'uncinetto`),
      descrizione: `${c.testo} Fatto a mano all'uncinetto: ${elenco(c.pezzi.map((p) => p.nome))}.`,
      foto: c.pezzi.map((p) => `foto/${c.id}/${p.foto}.webp`),
    })),
    { percorso: 'tessuti/', nome: 'Filati', titolo: di("Tessuti e filati per borse all'uncinetto"), descrizione: `I materiali delle borse ${sito.nome} visti da vicino, con le borse in cui si usano: ${elenco(tessuti.map((t) => t.nome))}.`, foto: tessuti.filter((t) => t.foto).map((t) => `foto/tessuti/${t.foto}.webp`) },
    { percorso: 'privacy/', nome: 'Gestione dei dati', titolo: di('Gestione dei dati'), descrizione: `Quali dati passano dal sito ${sito.nome}, a chi arrivano e che cosa puoi chiedere.` },
  ]
}

// Dal percorso che si vede in alto alla sua pagina. Se non esiste vale quella che la contiene, poi la prima
export function trovaPagina(pagine, percorso) {
  const pezzi = percorso.split('/').filter(Boolean)
  const cerca = (n) => pagine.find((p) => p.percorso === pezzi.slice(0, n).map((x) => `${x}/`).join(''))
  return cerca(pezzi.length) ?? cerca(1) ?? pagine[0]
}

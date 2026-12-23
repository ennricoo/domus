# Sito delle borse all'uncinetto

Sito statico in Vue 3 + Vite. Nessun database: tutti i contenuti stanno in file JSON.

## Vederlo sul computer

```
npm install
npm run dev
```

## Nome, WhatsApp e Instagram

Tutto in `src/data/sito.json`:

```json
{
  "nome": "Domus",
  "descrizione": "…",
  "whatsapp": "+39 …",
  "instagram": "https://www.instagram.com/…"
}
```

- `whatsapp`: numero con il prefisso +39. Finché è vuoto, il sito propone "Copia il messaggio". Quando c'è, il bottone diventa "Invia su WhatsApp" con il messaggio già scritto.
- `instagram`: facoltativo. Se è vuoto il link non compare.

## Aggiungere una collezione

1. Metti le foto in `foto-originali/primavera/` (per esempio `margherita.jpg`).
2. Lancia `npm run foto`: crea le versioni leggere in `public/foto/primavera/` e toglie i dati GPS.
3. Crea `src/data/collezioni/primavera.json` copiando uno di quelli esistenti.

Il sito la trova da solo: la aggiunge alla galleria con tutte le collezioni, al modulo di prenotazione, ai link in fondo e crea la sua pagina.

Nella pagina iniziale ci sono solo le collezioni dell'anno più recente ("Collezioni 2026"). Appena ne aggiungi una con `"anno": 2027` il titolo diventa "Collezioni 2027" e quelle del 2026 restano nella galleria.

La galleria è divisa per anno, e dentro ogni anno ci sono le sue collezioni. Se il nome si ripete (un altro autunno), usa un `id` e una cartella con l'anno, per esempio `autunno-2027`, e lascia `"nome": "Autunno"`.

| Campo | Cosa fa |
| --- | --- |
| `id` | Uguale al nome della cartella delle foto |
| `ordine` | Posizione nella pagina: 1 è la prima |
| `anno` | Un numero, per esempio `2026`: obbligatorio, decide in quale anno della galleria sta |
| `titolo`, `testo` | Titolo e frase della pagina della collezione |
| `animazione` | `foglie`, `bolle`, `neve`, `fiori` oppure vuoto |
| `colori` | `fondo`, `testo`, `accento` (il colore dei bottoni) |
| `pezzi` | L'elenco delle borse |

Per ogni pezzo:

| Campo | Cosa fa |
| --- | --- |
| `foto` | Nome del file senza estensione |
| `prezzo` | Un numero, per esempio `45`. Con `null` compare "Prezzo su richiesta" |
| `materiali` | Gli `id` di `tessuti.json`: collegano la borsa all'enciclopedia |
| `fotoAI` | `true` per mostrare la scritta "Sfondo modificato con AI" (sui tessuti: "Foto modificata con AI") |

La pagina iniziale mostra al massimo 4 pezzi per collezione, poi compare il link per vederli tutti. La galleria (`src/pagine/Collezioni.vue`) li mostra sempre tutti.

### La prova colori

I colori della sezione "Di che colore la vuoi?" stanno in `src/data/colori.json`: `nome` finisce nel messaggio di prenotazione, `hex` è il colore sullo schermo, `lana` quello della borsetta 3D. Per usare un'altra borsa metti il suo PNG senza sfondo in `foto-originali/colora/`, lancia `npm run foto` e cambia `foto` e `pezzo`.

### La borsetta 3D in apertura

Nella prima schermata la borsetta cresce un giro alla volta. Toccandola cambia colore, trascinandola gira.

È disegnata dal codice, non è una foto: il modello sta in `src/lib/borsa3d.js` ed è fatto su Panna. Cosa si può cambiare lì dentro:

- `spessa`: la profondità della borsa
- `DURATA`: in quanti secondi si compone
- `IN_VOLO`: quanti punti arrivano volando (0 = nessuno)
- `environmentIntensity` e `sole`: la luce

I colori che prende quando la tocchi sono quelli di `src/data/colori.json`, campo `lana`: versioni più smorzate di `hex`.

Se un telefono non riesce a mostrare il 3D, al suo posto compare la foto di Panna.

### I cambi di sezione

Sono tagli di forbici un po' storti, disegnati da `src/componenti/Bordo.vue`. Ognuno ha un `seme`: cambiando quella parola cambia la forma del taglio.

## Aggiungere un tessuto all'enciclopedia

1. Metti una foto ravvicinata del tessuto in `foto-originali/tessuti/` (per esempio `rafia.jpg`) e lancia `npm run foto`.
2. In `src/data/tessuti.json` aggiungi la voce, oppure completa una di quelle già scritte, con `"foto": "rafia"`.
3. Nella borsa fatta con quel tessuto scrivi il suo `id` in `materiali`.

Le voci senza `foto` sono bozze: restano nel file ma non compaiono sul sito. `voti`, `origine` e `fotoAI` sono facoltativi. Ricerca e filtri compaiono da soli quando i campioni sono almeno 5.

## Pubblicare su GitHub Pages

1. Crea un repository su GitHub e carica questa cartella sul ramo `main`. Lascia fuori `node_modules`, `dist` e `foto-originali`: con GitHub Desktop succede da solo.
2. Nel repository apri Settings, poi Pages, e in Source scegli **GitHub Actions**.
3. A ogni modifica caricata il sito si aggiorna da solo. L'indirizzo compare nella stessa pagina.

La cartella `foto-originali` resta solo sul tuo computer: conservane una copia.

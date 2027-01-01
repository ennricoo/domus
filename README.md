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
  "indirizzo": "https://www.madebydomus.com",
  "whatsapp": "+39 …",
  "instagram": "https://www.instagram.com/…",
  "titolare": "",
  "email": ""
}
```

- `indirizzo`: il dominio del sito. Serve a Google, alla sitemap e alla foto che compare quando si condivide un link.
- `whatsapp`: numero con il prefisso +39. Finché è vuoto, il sito propone "Copia il messaggio". Quando c'è, il bottone diventa "Invia su WhatsApp" con il messaggio già scritto.
- `instagram`: facoltativo. Se è vuoto il link non compare.
- `titolare` ed `email`: chi gestisce il sito e dove scrivergli. Compaiono nella pagina "Gestione dei dati" (`src/pagine/Privacy.vue`, indirizzo `/privacy`). Senza `titolare` la pagina mostra "[nome da inserire]". Senza `email` il contatto è WhatsApp. Se si aggiunge un servizio esterno, come statistiche o mappe, va scritto anche in quella pagina.

## Aggiungere una collezione

1. Metti le foto in `foto-originali/primavera/` (per esempio `margherita.jpg`).
2. Lancia `npm run foto`: crea le versioni leggere in `public/foto/primavera/` (in AVIF, WebP e JPG: ogni browser prende la prima che sa leggere) e toglie i dati GPS.
3. Crea `src/data/collezioni/primavera.json` copiando uno di quelli esistenti.

Il sito la trova da solo: la aggiunge alla galleria con tutte le collezioni, ai link in fondo e crea la sua pagina.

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
| `prezzo` | Un numero, per esempio `45`. Con `null` non compare. Accanto al bottone c'è sempre il modo di scrivere su WhatsApp: "Contattami per maggiori informazioni", oppure "scrivimi direttamente" dove il bottone è "Compila la richiesta" |
| `materiali` | Gli `id` di `tessuti.json`: collegano la borsa all'enciclopedia |
| `possibili` | Facoltativo: gli `id` dei tessuti con cui si può rifare la borsa. Compaiono nella scheda, solo da leggere, e si scelgono nel passo "Materiale" |
| `altri` | Facoltativo: una frase sotto ai materiali possibili, per esempio se vanno bene anche altri |
| `cambia` | Che cosa si può scegliere: `["colore", "filo"]`, solo `["colore"]` oppure `[]`. Senza `"filo"` il percorso dice che la borsa si fa solo con il materiale della foto; senza `"colore"` il passo del colore si salta |
| `occasioni` | Per chi non sa scegliere: `giorni`, `sera`, `mare`, `regalo` (anche più di una) |
| `porto` | Come si porta: `mano` oppure `spalla` |
| `percorso` | `false` per lasciare il pezzo fuori dal percorso, come la pallina di Natale |
| `fotoAI` | `true` per mostrare la scritta "Sfondo modificato con AI" (sui tessuti: "Foto modificata con AI") |

La pagina iniziale mostra al massimo 4 pezzi per collezione, poi compare il link per vederli tutti. La galleria (`src/pagine/Collezioni.vue`) li mostra sempre tutti.

### Che cosa succede quando si tocca una borsa

- **Nella pagina iniziale, in Collezioni e in Filati**, toccando una borsa, si apre la scheda (`src/componenti/Scheda.vue`): nome, materiale della foto, altri materiali possibili e colori, solo da guardare, il bottone "Compila la richiesta" e, sotto, "oppure scrivimi direttamente", che apre la chat WhatsApp vuota. Il bottone porta al percorso della pagina iniziale con la borsa già scelta: colore e filo si decidono solo lì (`richiedi` in `src/lib/percorso.js`).
- **"Fammi una domanda"**, in fondo a ogni pagina, e "Contattami", nel menu, aprono la chat WhatsApp senza messaggio già scritto. "Richiedi la tua borsa" nella prima schermata porta invece al percorso guidato (`vaiAlPercorso` in `src/lib/percorso.js`). Il testo della fascia sta in `src/componenti/Piede.vue`.

### Il percorso "Creiamo la tua prossima borsetta"

Quattro passi: modello, materiale, colore e richiesta. È l'unico posto del sito dove si sceglie e si prepara il messaggio. A ogni passo il filo fa un nodo, e toccando un nodo si torna indietro. Alla fine il messaggio per WhatsApp è già scritto. Chi non ha ancora un modello risponde a due domande e riceve due consigli: contano i campi `occasioni` e `porto` di ogni pezzo. Le scelte e le regole stanno in `src/lib/percorso.js`, l'aspetto in `src/componenti/Percorso.vue`.

Prima del percorso c'è **Sei indeciso sul colore?** (`src/componenti/ProvaColori.vue`): la clutch a cui si cambia colore, con i colori divisi in gruppi. Il colore toccato lì si ritrova già scelto sulla borsa che si prende dopo, e il suo bottone entra nel percorso con borsa e colore già scelti: si dice solo il materiale e si arriva alla richiesta. Sul telefono si vede un gruppo alla volta, con i nomi sotto ai gomitoli.

I colori stanno in `src/data/colori.json`: `nome` finisce nel messaggio, `hex` è il colore sullo schermo, `lana` quello della borsetta 3D, `scena` il fondo che compare dietro alla clutch (scritto come `#662c26`; la scritta diventa chiara o scura da sola), `gruppo` dice sotto quale nome sta il gomitolo. I nomi dei gruppi e il loro ordine sono in `gruppi`, in cima al file. Una sola borsa cambia colore davvero (`pezzo`, oggi Panna), perché serve la foto senza sfondo; sulle altre la foto resta com'è e si legge il nome del colore. Per usare un'altra borsa metti il suo PNG senza sfondo in `foto-originali/colora/`, lancia `npm run foto` e cambia `foto` e `pezzo`.

### La borsetta 3D in apertura

Nella prima schermata la borsetta cresce un giro alla volta. Toccandola cambia colore, trascinandola gira.

È disegnata dal codice, non è una foto: il modello sta in `src/lib/borsa3d.js` ed è fatto su Panna. Cosa si può cambiare lì dentro:

- `spessa`: la profondità della borsa
- `DURATA`: in quanti secondi si compone
- `IN_VOLO`: quanti punti arrivano volando (0 = nessuno)
- `environmentIntensity` e `sole`: la luce

I colori che prende quando la tocchi sono quelli di `src/data/colori.json`, campo `lana`: versioni più smorzate di `hex`.

Se un telefono non riesce a mostrare il 3D, al suo posto compare la foto di Panna.

La grandezza si decide in `misura()`, dentro `src/componenti/Apertura.vue`: sui portatili la borsa è grande e copre un pezzo di "Domus", dai 1800 pixel in su (PC fissi) è più piccola per non finire sopra alle scritte.

### Le grandezze dei testi

Stanno tutte in cima a `src/style.css`. Si parte dai 17px del testo normale (`--t-testo`) e ogni gradino è il precedente per 1,2 (`--scala`): `--t-foto`, `--t-piccolo`, `--t-testo`, `--t-grande` e i titoli da `--titolo-1` a `--titolo-6`. I titoli di pagina usano `--t-pagina`, quelli di sezione `--t-sezione`. Per ingrandire tutto basta cambiare `--t-testo`. Sono fuori scala solo il nome "Domus" e quello del colore, che riempiono lo schermo.

### I cambi di sezione

Sono tagli di forbici un po' storti, disegnati da `src/componenti/Bordo.vue`. Ognuno ha un `seme`: cambiando quella parola cambia la forma del taglio.

### I dispositivi lenti

Se un telefono o un computer va a scatti, il sito toglie le animazioni un gradino alla volta (da 1 a 3): le regole stanno in `src/lib/potenza.js`. Per vedere un gradino aggiungi `?leggero=2` all'indirizzo. Quando succede, in fondo alla pagina compare una riga che lo dice.

## Aggiungere un tessuto all'enciclopedia

1. Metti una foto ravvicinata del tessuto in `foto-originali/tessuti/` (per esempio `rafia.jpg`) e lancia `npm run foto`.
2. In `src/data/tessuti.json` aggiungi la voce, oppure completa una di quelle già scritte, con `"foto": "rafia"`.
3. Nella borsa fatta con quel tessuto scrivi il suo `id` in `materiali`; in quelle che si possono rifare così, scrivilo in `possibili`. Le borse compaiono da sole sotto al materiale, in "Si usa per".

Le voci senza `foto` sono bozze: restano nel file ma non compaiono sul sito. Per mostrarle lo stesso, con "Foto in arrivo", scrivi `"fotoInArrivo": true`: quando la foto c'è, quella riga si toglie. Sul sito si leggono `nome` e `inBreve`; gli altri testi (`descrizione`, `cura`, `voti`, `origine`, `perfettoPer`, `curiosita`…) restano nel file ma non compaiono. `fotoAI` è facoltativo.

## Pubblicare su GitHub Pages

1. Crea un repository su GitHub e carica questa cartella sul ramo `main`. Lascia fuori `node_modules`, `dist` e `foto-originali`: con GitHub Desktop succede da solo.
2. Nel repository apri Settings, poi Pages, e in Source scegli **GitHub Actions**.
3. A ogni modifica caricata il sito si aggiorna da solo. L'indirizzo compare nella stessa pagina.

Gli indirizzi sono puliti, senza `#`: quando si pubblica viene creata una pagina per ogni collezione. I materiali stanno tutti in `/tessuti`, e `/tessuti#lycra` porta a uno preciso. I vecchi link col `#` portano da soli a quelli nuovi.

## Google e la sitemap

A ogni pubblicazione si creano da soli `sitemap.xml` (tutte le pagine e le foto), `robots.txt` e, per ogni pagina, titolo, descrizione e indirizzo ufficiale. Le collezioni e i tessuti nuovi entrano da soli. I testi stanno in `src/lib/seo.js`.

Per farsi trovare prima, una volta sola:

1. Apri [Google Search Console](https://search.google.com/search-console) e aggiungi `https://www.madebydomus.com` come "Prefisso URL".
2. Per la verifica scegli "File HTML", metti il file in `public/` e pubblica. Il file c'è già (`googlebdcddfb11562b38f.html`) e non va cancellato, nemmeno dopo la verifica.
3. In "Sitemap" scrivi `sitemap.xml` e invia.

## Copia delle foto

La cartella `foto-originali` resta solo sul tuo computer: conservane una copia.

## Novità

### Update 1.3.1 (1 gennaio 2027)

**Scegliere e richiedere una borsa**

- Nella pagina iniziale, toccando una borsa si apre la sua scheda, la stessa di Collezioni e Filati. Prima si finiva subito nel percorso: ora ci si arriva da "Compila la richiesta", con la borsa già scelta.
- Sulle borse della pagina iniziale c'è scritto "Scopri" al posto di "La voglio".

**Telefono**

- Tolto da tutte le pagine il bottone fisso in basso "Richiedi la tua borsa". Su alcuni telefoni, come il Galaxy A55, ne spuntava la parte alta anche quando doveva restare nascosto.

**Google**

- I titoli delle collezioni con almeno una borsa cominciano con "Borse all'uncinetto", per esempio "Borse all'uncinetto Estate 2026".
- Aggiunto in `public/` il file di verifica di Google Search Console.

### Update 1.3 (1 gennaio 2027)

**Scegliere e richiedere una borsa**

- Nel percorso si sceglie prima il materiale e poi il colore. Il titolo ora è "Creiamo la tua prossima borsetta".
- Per ogni borsa ci sono i materiali con cui si può fare davvero. Chi non sa decidere tocca "Consigliami tu" per il materiale o "Sono indeciso" per il colore.
- Nome e note sono segnati come facoltativi.
- La scheda di una borsa serve solo a conoscerla: materiale della foto, altri materiali possibili e colori. Sotto ci sono "Compila la richiesta" e "oppure scrivimi direttamente".
- "Contattami" nel menu e "Fammi una domanda" in fondo alle pagine aprono la chat WhatsApp senza messaggio già scritto.
- Al posto di "Prezzo su richiesta" c'è "Contattami per maggiori informazioni", che apre la chat.
- Tolte le descrizioni delle borse.

**Filati**

- L'enciclopedia dei tessuti ora si chiama "L'enciclopedia dei Filati". I materiali non si aprono più: sotto a ognuno ci sono le borse in cui si usa.
- Cinque materiali nuovi, con la foto in arrivo: cordino thai, ecopelle, metallizzato, cotone rigido e cotone morbido.

**Gestione dei dati**

- Pagina nuova, collegata in fondo al sito: chi gestisce i dati, che cosa registra GitHub, che cosa succede quando si scrive su WhatsApp e che cosa si può chiedere.

**Telefono e aspetto**

- Sul telefono il passo del colore ha la foto a sinistra e i colori a destra, con cerchi più grandi.
- Le borse della pagina iniziale scorrono di lato con meno lavoro per il telefono, e il sito si accorge dei rallentamenti anche lì.
- Il gomitolo del menu resta fermo mentre si passa da una scelta all'altra.
- In "Sei indeciso sul colore?" il cerchio scelto non tocca più quelli accanto.
- Tutti i testi seguono la stessa scala di grandezze, e bottoni e foto non si selezionano più per sbaglio.

**Dietro le quinte**

- I singoli materiali non hanno più una pagina loro: i vecchi indirizzi portano al punto giusto di `/tessuti`.
- Campi nuovi: `altri` nelle collezioni, `fotoInArrivo` nei tessuti, `titolare` ed `email` in `sito.json`.
- Tolti il modulo dei messaggi nella finestra delle borse, la ricerca e i filtri dei tessuti e il ritaglio di stoffa sopra alle foto.

### Update 1.2 (28 dicembre 2026)

**Scegliere e richiedere una borsa**

- Nella pagina iniziale c'è un percorso guidato in quattro passi: modello, colore, filo e richiesta. Alla fine il messaggio per WhatsApp è già scritto. Prende il posto di "Richiederla è facile come fare un nodo".
- Chi non sa quale borsa scegliere risponde a due domande e riceve due consigli.
- "Richiedi" nel menu, nella prima schermata e nelle schede porta sempre al percorso. Se borsa e colore sono già scelti, si riparte da lì.
- In Collezioni e in Tessuti, toccando una borsa si apre la sua scheda: materiale, colori e bottone per richiederla.
- In fondo a ogni pagina c'è "Hai qualche dubbio? Scrivimi!", con il bottone "Fammi una domanda".
- Il numero WhatsApp e il profilo Instagram sono collegati: il messaggio si invia con un tocco.

**Pagina iniziale**

- "Sei indeciso sul colore?" prende il posto di "Di che colore la vuoi?": dietro alla clutch c'è il nome del colore in grande, cambia tutto lo sfondo e i dieci colori sono divisi in tre gruppi. Il colore provato viene proposto sulla borsa scelta dopo.
- Nelle Collezioni 2026 le borse stanno a ventaglio e quella sotto al mouse viene avanti in 3D. Sul telefono viene avanti quella al centro. Un pezzo da solo si vede in grande, con la sua descrizione.
- La borsetta 3D si forma in 3 secondi invece di 5. Sui portatili è grande e copre un pezzo di "Domus", sui PC fissi sta tra le due scritte.
- Tolta la sezione "Di che filo è fatta?": i tessuti stanno nella loro pagina.

**Menu e telefono**

- Il gomitolo piccolo con la scritta "Domus" entra nella barra appena la scritta grande esce dallo schermo.
- Sui telefoni, da quel momento, le tre voci diventano un menu ad hamburger.
- "Come si richiede" ora si chiama "Aiutami a scegliere" e si vede anche sul telefono.
- Sul telefono i colori si vedono un gruppo alla volta, con il nome sotto a ognuno.
- I bottoni rispondono subito al tocco, e col telefono girato di lato niente finisce sotto la tacca.

**Aspetto**

- Colori nuovi per Estate (verde acqua) e Accessori invernali (verde scuro). Neve e bolle ora si vedono.
- In Collezioni gli anni sono scritti più piccoli, così le borse si vedono prima.
- Nei Tessuti non c'è più la lente: toccando un campione si apre la foto grande.

**Dietro le quinte**

- Ogni foto c'è in tre formati (AVIF, WebP e JPG, o PNG se è senza sfondo) e il browser sceglie il più leggero che sa leggere. Li crea `npm run foto`.
- Nei file delle collezioni ci sono campi nuovi: `possibili`, `cambia`, `occasioni`, `porto` e `percorso`.
- Tolti il vecchio elenco delle borse nella finestra dei messaggi e le parti di codice che non servivano più.

### Versione 1.1 (24 dicembre 2026)

**Prima schermata**

- Il gomitolo prende il posto della O di "Domus": entra rotolando e poi gira insieme alla borsetta.
- Il menu sta a sinistra. Il gomitolo piccolo con la scritta "Domus" compare in alto solo dopo la prima schermata.
- Sul computer il mouse resta una freccia anche sopra la borsetta.
- Sul telefono la borsetta è centrata meglio e non tocca più i bordi.
- Al primo caricamento la borsetta si prepara un pezzetto alla volta, così la pagina va meno a scatti.

**Scorrimento**

- La pagina scorre più liscia, soprattutto in "Come si richiede".
- Sui dispositivi lenti le animazioni si riducono un po' alla volta, e in fondo alla pagina una riga avvisa che è la versione leggera.
- Sul computer c'è una nuova barra di scorrimento, arancione e sottile. Sui telefoni resta quella normale.
- Sul telefono le foto delle Collezioni 2026 non si spostano più in su e in giù da sole.

**Indirizzi e contenuti**

- Gli indirizzi non hanno più il `#`. I vecchi link funzionano ancora.
- Ogni pagina ha titolo e descrizione suoi per Google, e c'è la sitemap.
- "Stella di Natale" ora si chiama "Pallina di Natale", decorazione da appendere.

<script setup>
// Gestione dei dati. Il nome di chi gestisce il sito e l'email stanno in src/data/sito.json ("titolare", "email"):
// senza nome si vede un segnaposto, senza email il contatto è WhatsApp.
// Se si aggiunge un servizio esterno (statistiche, mappe, video…) va scritto anche qui, con la data nuova
import { linkWhatsapp, sito } from '../lib/dati'
</script>

<template>
  <section class="fascia datiPersonali">
    <div class="dentro">
      <h1 v-spunta>Gestione dei dati</h1>
      <p v-spunta="0.08" class="intro">Quali dati passano da questo sito, a chi arrivano e che cosa puoi chiedermi.</p>

      <section class="riquadro">
        <h2>Chi gestisce i dati</h2>
        <div>
          <p>Il titolare del trattamento è <template v-if="sito.titolare">{{ sito.titolare }}</template><mark v-else>[nome da inserire]</mark>, che gestisce il sito {{ sito.nome }}. Per qualsiasi domanda sui tuoi dati <template v-if="sito.email">scrivi a <a :href="`mailto:${sito.email}`">{{ sito.email }}</a></template><template v-else>scrivimi <a :href="linkWhatsapp()" target="_blank" rel="noopener">su WhatsApp</a></template>.</p>
        </div>
      </section>
      <section class="riquadro">
        <h2>Quando visiti il sito</h2>
        <div>
          <p>Il sito è ospitato su GitHub Pages, un servizio di GitHub. Quando apri una pagina, GitHub registra e conserva il tuo indirizzo IP per motivi di sicurezza. La base giuridica è il legittimo interesse a tenere il sito sicuro e funzionante. Io non uso questi dati per riconoscerti.</p>
          <p>GitHub ha sede negli Stati Uniti, quindi i dati possono essere trattati anche fuori dall’Unione europea. Tempi e garanzie sono nell’<a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">informativa di GitHub</a> (in inglese).</p>
          <p>Il sito non usa cookie, statistiche o pubblicità. Il tuo browser può ricordare, finché non chiudi la scheda, se mostrarti la versione leggera del sito. È un’informazione tecnica che resta sul tuo dispositivo.</p>
        </div>
      </section>
      <section class="riquadro">
        <h2>Quando mi scrivi su WhatsApp</h2>
        <div>
          <p>Quando richiedi una borsa, le tue scelte, il nome e le note servono a preparare un primo messaggio, così posso aiutarti meglio a scegliere. Il sito non li salva: passano a WhatsApp quando tocchi il bottone per aprire la chat, e sei tu a decidere se inviare il messaggio.</p>
          <p>Il nome e le note sono facoltativi: puoi inviare il messaggio anche senza. Se invece preferisci scrivere tu da zero, tocca <a :href="linkWhatsapp()" target="_blank" rel="noopener">Contattami</a>: si apre la chat senza nessun testo già pronto.</p>
          <p>In tutti i casi, se mi scrivi ricevo il tuo numero, il nome del tuo profilo e quello che c’è nei messaggi. Li uso per risponderti e, se decidi di ordinare, per realizzare e consegnare la borsa. La base giuridica è la tua richiesta, cioè i passi prima di un ordine e l’ordine stesso. Sei libero di non scrivermi, ma senza questi dati non posso risponderti.</p>
          <p>Puoi chiedermi in qualsiasi momento di eliminare la nostra chat. Fino ad allora può restare tra i miei messaggi.</p>
          <p>Anche WhatsApp tratta i tuoi dati per conto suo, come spiega nella sua <a href="https://www.whatsapp.com/legal/privacy-policy-eea" target="_blank" rel="noopener">informativa</a>.</p>
        </div>
      </section>
      <section class="riquadro">
        <h2>Che cosa puoi chiedere</h2>
        <div>
          <p>Puoi chiedermi di vedere i tuoi dati, correggerli, cancellarli, limitarne l’uso o riceverne una copia da portare altrove. Puoi anche opporti al loro uso. Basta scrivermi<template v-if="sito.email"> all’indirizzo qui sopra o</template> <a :href="linkWhatsapp()" target="_blank" rel="noopener">su WhatsApp</a>.</p>
          <p>Se pensi che i tuoi dati non siano trattati bene, puoi fare reclamo al <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">Garante per la protezione dei dati personali</a>.</p>
        </div>
      </section>
      <p class="data">Ultimo aggiornamento: 1 gennaio 2027.</p>
    </div>
  </section>
</template>

<style scoped>
.datiPersonali { background: var(--panna); padding-top: clamp(30px, 5vw, 64px); min-height: 80svh; }
/* Un argomento sotto l'altro, divisi da una cucitura: sul computer il titolo sta a sinistra e il testo a destra */
.riquadro { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 9fr); gap: 12px clamp(28px, 4vw, 60px); padding-block: clamp(28px, 3.4vw, 46px); color: var(--scuro); }
.riquadro + .riquadro { border-top: 3px dashed rgb(102 44 38 / 0.25); }
.intro + .riquadro { margin-top: 8px; }
h2 { font-size: var(--titolo-1); line-height: 1.15; word-spacing: var(--respiro); color: var(--marrone); }
.riquadro p { max-width: 38em; }
p + p { margin-top: 12px; }
a { font-weight: 800; text-decoration: underline dashed 2px; text-underline-offset: 4px; }
mark { background: var(--giallo); color: var(--scuro); font-weight: 800; padding: 1px 6px; border-radius: 6px; }
.data { margin-top: 8px; font-size: var(--t-piccolo); font-weight: 700; }
@media (hover: hover) and (pointer: fine) {
  a:hover { text-decoration-style: solid; }
}
@media (max-width: 899px) {
  .riquadro { grid-template-columns: minmax(0, 1fr); }
}
</style>

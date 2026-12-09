import type { PrivacyContent } from '../types';
import { site } from '../site';
import { chrome } from './chrome';

// Italian privacy policy. AI-drafted, not legally reviewed. Approved by the maintainer on 2026-12-06, who
// waived the professional check (D-020, D-040, task 003); `updated.date` is that approval day (gate G6).
// It describes the planned system of specs.md (form AD-003, Gmail D-029, Umami AD-004,
// retention D-027, backups AD-007). Tone D-035: informal "tu", first person singular.
// Never write that the site is compliant; no article numbers; no price; no private data.

const phone = { text: site.phone, href: site.phoneHref };
const pec = { text: site.pec, href: `mailto:${site.pec}` };
const mail = { text: site.email, href: `mailto:${site.email}` };

export const privacy: PrivacyContent = {
  lang: 'it',
  chrome,
  meta: {
    title: 'Informativa sulla privacy — Massimo Bergi',
    description:
      'Come tratto i tuoi dati: chi è il titolare, cosa raccoglie il modulo, niente cookie, richieste conservate 12 mesi e i tuoi diritti.',
    ogLocale: 'it_IT',
  },
  intro: {
    id: 'privacy',
    title: 'Informativa sulla privacy',
    text: "In questa pagina ti spiego quali dati personali raccolgo quando visiti il sito o mi scrivi dal modulo di contatto, perché li uso, per quanto tempo li conservo e come puoi far valere i tuoi diritti. Il titolare del trattamento, cioè chi decide come e perché si usano i tuoi dati, sono io: Massimo Bergi. In breve: dal modulo ti chiedo solo i dati che servono per risponderti, non uso cookie e non vendo i dati. Conservo per 12 mesi dall'ultimo contatto le richieste del modulo e le email che mi scrivi direttamente, salvo che diventino un incarico (un lavoro che svolgo per te).",
  },
  sections: [
    {
      id: 'titolare',
      title: 'Chi è il titolare del trattamento',
      blocks: [
        {
          type: 'p',
          parts: [
            'Il titolare del trattamento, cioè chi decide come e perché si usano i tuoi dati personali, sono io: Massimo Bergi, consulente IT e AI freelance a Lumezzane (BS). Puoi scrivermi a ',
            mail,
            ', chiamarmi al ',
            phone,
            ' o usare la PEC ',
            pec,
            '.',
          ],
        },
      ],
    },
    {
      id: 'modulo-di-contatto',
      title: 'Il modulo di contatto',
      blocks: [
        { type: 'h3', text: 'Quali dati raccolgo' },
        { type: 'p', parts: ['Quando mi scrivi dal modulo ricevo questi dati:'] },
        {
          type: 'ul',
          items: [
            ['nome;'],
            ['email;'],
            ['organizzazione, solo se vuoi indicarla (è facoltativa);'],
            ['telefono, solo se vuoi indicarlo (è facoltativo);'],
            ['tipo di richiesta (AI, consulenza IT, sviluppo, formazione, altro);'],
            ['il tuo messaggio.'],
          ],
        },
        {
          type: 'p',
          parts: [
            "Registro anche la tua conferma del consenso, con la data e l'ora.",
          ],
        },
        {
          type: 'p',
          parts: [
            "Per difendere il modulo dallo spam c'è un campo trappola che le persone non vedono (un honeypot) e un limite di richieste per indirizzo IP (l'indirizzo con cui il tuo dispositivo si collega a Internet).",
            ' Per il limite non conservo il tuo indirizzo IP in chiaro: tengo solo una versione codificata (un hash con "sale", da cui non si risale all\'indirizzo) insieme all\'ora della richiesta, e la cancello dopo 24 ore.',
          ],
        },
        {
          type: 'p',
          parts: [
            'Dare i dati è facoltativo, ma senza nome, email e messaggio non posso risponderti.',
          ],
        },
        { type: 'h3', text: 'Perché li uso e su quale base' },
        {
          type: 'p',
          parts: [
            'Uso questi dati solo per leggere la tua richiesta e risponderti, anche con una proposta o un preventivo se me lo chiedi.',
          ],
        },
        {
          type: 'p',
          parts: [
            "La base giuridica, cioè il motivo che rende lecito usare i tuoi dati, è doppia. Da una parte c'è il tuo consenso, che dai spuntando la casella nel modulo. Dall'altra ci sono le misure che mi chiedi tu prima di un eventuale incarico, come un preventivo.",
          ],
        },
        {
          type: 'p',
          parts: [
            'Puoi ritirare il consenso quando vuoi scrivendomi: il trattamento già fatto resta valido.',
          ],
        },
        {
          type: 'p',
          parts: [
            'Non uso i dati per altri scopi, non li vendo, non faccio profilazione (cioè non ti classifico in base ai tuoi comportamenti) e non prendo decisioni automatiche.',
          ],
        },
        {
          type: 'p',
          parts: ['Nel messaggio non scrivere dati particolari, per esempio sulla salute, né dati di altre persone.'],
        },
      ],
    },
    {
      id: 'cookie-e-statistiche',
      title: 'Cookie e statistiche del sito',
      blocks: [
        {
          type: 'p',
          parts: ["Questo sito non usa cookie, quindi non c'è nessun banner da accettare."],
        },
        {
          type: 'p',
          parts: [
            "Per capire quali pagine sono utili uso Umami, un programma di statistiche che gestisco io sul mio server, all'indirizzo stats.massimobergi.io. I dati delle visite non vengono inviati a servizi di statistica di terzi: restano sul mio server, ospitato da Hostinger. Ho disattivato l'invio di dati di utilizzo agli sviluppatori di Umami.",
          ],
        },
        {
          type: 'p',
          parts: [
            'Umami registra dati di visita come la pagina vista, il sito da cui arrivi, il tipo di browser, il sistema operativo e il dispositivo, la dimensione dello schermo, la lingua e il luogo di provenienza (Paese, regione e città). Non conserva il tuo indirizzo IP: lo usa solo nel momento della visita per ricavare il luogo. Non uso questi dati per identificarti e non li collego ai dati del modulo. Se nel tuo browser è attivo \"Non tracciare\" (Do Not Track), la visita non viene registrata. Non ho fissato un limite di tempo per le statistiche: restano finché non decido di cancellarle.',
          ],
        },
        {
          type: 'p',
          parts: ['La base giuridica è il mio interesse a capire come viene usato il sito.'],
        },
      ],
    },
    {
      id: 'dati-tecnici',
      title: 'Dati tecnici del server',
      blocks: [
        {
          type: 'p',
          parts: [
            "Il server web non tiene un registro di tutte le visite. Se qualcosa va storto, per esempio un errore, nel registro di sistema del server finiscono alcuni dati tecnici, come l'indirizzo IP, la data e l'ora e la pagina richiesta. Li uso solo per far funzionare il sito e proteggerlo da abusi, e il sistema li cancella da solo dopo 7 giorni. Il programma che riceve il modulo non scrive nei suoi registri il tuo messaggio né i tuoi dati personali.",
          ],
        },
      ],
    },
    {
      id: 'destinatari',
      title: 'Chi riceve i tuoi dati',
      blocks: [
        {
          type: 'p',
          parts: ['Per far funzionare il sito mi appoggio a due fornitori:'],
        },
        {
          type: 'ul',
          items: [
            ['Hostinger ospita il server su cui girano il sito, il modulo e le statistiche.'],
            [
              'Google, con il servizio Gmail, porta la tua richiesta nella mia casella email e conserva le email che ci scambiamo.',
            ],
          ],
        },
        {
          type: 'p',
          parts: ['Non comunico i tuoi dati a nessun altro.'],
        },
        {
          type: 'p',
          parts: [
            "Google ha sede negli Stati Uniti: per come tratta i dati valgono le sue condizioni e le garanzie che applica ai trasferimenti di dati fuori dall'UE (i Paesi dell'Unione di cui fa parte anche l'Italia).",
          ],
        },
        {
          type: 'p',
          parts: ['Se la legge lo richiede, i dati possono essere comunicati alle autorità competenti.'],
        },
      ],
    },
    {
      id: 'conservazione',
      title: 'Per quanto tempo conservo i dati',
      blocks: [
        {
          type: 'p',
          parts: [
            "Conservo le richieste del modulo e le mie risposte per 12 mesi dall'ultimo contatto, poi le cancello dal database del sito e dalla mia casella email. Anche le email che mi scrivi direttamente all'indirizzo pubblico le conservo 12 mesi dall'ultimo contatto, poi le cancello dalla mia casella. Le copie che Google conserva della casella seguono le sue regole.",
          ],
        },
        {
          type: 'p',
          parts: [
            'Se la richiesta diventa un incarico, cioè un lavoro che svolgo per te, conservo i documenti per il tempo che gli obblighi contrattuali e contabili richiedono.',
          ],
        },
        {
          type: 'p',
          parts: [
            "Il fornitore del server fa copie di sicurezza (snapshot, cioè copie complete del server in un dato momento). Possono contenere anche questi dati e il fornitore le sovrascrive secondo i tempi del fornitore. Per questo anche i dati cancellati escono dalle copie solo quando vengono sovrascritte.",
          ],
        },
      ],
    },
    {
      id: 'diritti',
      title: 'I tuoi diritti',
      blocks: [
        {
          type: 'p',
          parts: [
            'Secondo il GDPR (Regolamento generale sulla protezione dei dati), il regolamento UE sulla protezione dei dati personali, puoi chiedermi in ogni momento di:',
          ],
        },
        {
          type: 'ul',
          items: [
            ['accedere ai tuoi dati e averne una copia;'],
            ['correggerli se sono sbagliati;'],
            ['cancellarli;'],
            ['limitare il modo in cui li uso;'],
            ['riceverli in un formato di uso comune per darli a un altro soggetto (portabilità);'],
            ['oppormi al trattamento;'],
            ['ritirare il consenso che hai dato.'],
          ],
        },
      ],
    },
    {
      id: 'contatti-e-reclami',
      title: 'Come contattarmi e come presentare un reclamo',
      blocks: [
        {
          type: 'p',
          parts: ['Per esercitare i tuoi diritti scrivimi a ', mail, ': ti rispondo al più tardi entro un mese.'],
        },
        {
          type: 'p',
          parts: [
            'Se pensi che io non abbia trattato bene i tuoi dati, puoi presentare un reclamo al ',
            {
              text: 'Garante per la protezione dei dati personali',
              href: 'https://www.garanteprivacy.it',
              external: true,
            },
            ", l'autorità italiana che si occupa di privacy.",
          ],
        },
      ],
    },
    {
      id: 'altre-informazioni',
      title: 'Altre informazioni',
      blocks: [
        {
          type: 'p',
          parts: [
            'Il sito è pensato per aziende, scuole e persone adulte: non raccolgo consapevolmente dati di minori. Ti ricontatto solo per rispondere alla tua richiesta.',
          ],
        },
      ],
    },
    {
      id: 'aggiornamenti',
      title: 'Aggiornamenti',
      blocks: [
        {
          type: 'p',
          parts: ['Se cambia il modo in cui tratto i dati, aggiorno questa pagina e la data.'],
        },
      ],
      // Draft date. Release/Ops sets the final date on the day the maintainer approves the text (P13, G6).
      updated: { label: 'Ultimo aggiornamento', date: '2026-12-06' },
    },
  ],
};

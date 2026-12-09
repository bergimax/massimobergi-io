import type { FormazioneContent, ProgrammeCard } from '../types';
import { site } from '../site';
import { contactFormLive } from '../features';
import { chrome } from './chrome';
import { programmeCore, programmeLabels } from './programmes';

// Italian copy of the Formazione page. Every fact comes from the public facts extract
// (Confermato, Pubblico = si); tone per D-003/D-035: informal "tu", first person.
// No price (D-007), no certificate (D-038), no venue of his own (D-039).
// Public copy is approved by the maintainer before publishing.

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// "Richiedi questo programma": works without the contact form (mailto, public email,
// programme in the subject). It becomes a link to the form once the form exists.
const requestLink = (id: string, name: string) => ({
  label: 'Richiedi questo programma',
  href: contactFormLive
    ? `/contatti/?tipo=formazione&programma=${id}`
    : `mailto:${site.email}?subject=${encodeURIComponent(`Richiesta programma: ${name}`)}`,
});

const programme = (
  index: number,
  card: Pick<ProgrammeCard, 'audience' | 'contents'>,
): ProgrammeCard => {
  const core = programmeCore[index];
  return {
    id: core.id,
    name: core.name,
    audience: card.audience,
    contentsLabel: 'Di cosa parliamo',
    contents: card.contents,
    durationLabel: programmeLabels.duration,
    duration: core.duration,
    startLabel: programmeLabels.start,
    start: capitalise(core.start),
    request: requestLink(core.id, core.name),
    requestAriaLabel: `Richiedi questo programma: ${core.name}`,
  };
};

const [pInfo, pSec, pAi, pAdv, pItAdv] = programmeCore;

export const formazione: FormazioneContent = {
  lang: 'it',

  meta: {
    title: 'Formazione informatica per scuole e aziende — Brescia',
    description:
      'Corsi di informatica, sicurezza informatica e AI per scuole e aziende: online o in presenza a Brescia e provincia, Italia. Materiali inclusi.',
    ogLocale: 'it_IT',
  },

  chrome,

  structured: {
    jobTitle: 'Consulente IT e AI',
    courseInLanguage: 'it',
  },

  intro: {
    id: 'intro',
    title: 'Formazione per scuole e aziende',
    text: 'Sono Massimo Bergi, consulente IT e AI a Brescia e provincia. Tengo cinque corsi pratici per le scuole e per le aziende: informatica di base, informatica avanzata, sicurezza informatica di base, AI base e AI avanzata. Attualmente presso un centro di formazione sto svolgendo un corso di elettrotecnica nei corsi DDif. Tutti i corsi vengono svolti online e/o in presenza. In presenza vengo sempre presso la sede della tua azienda o della tua scuola. I corsi si tengono in italiano; in inglese su richiesta.',
    credibility:
      'Ho insegnato per due anni in enti di formazione: spiego le cose con parole semplici e con esempi concreti.',
  },

  programmes: {
    id: 'programmi',
    title: 'Cinque programmi per scuole e aziende',
    intro:
      'Per ogni programma trovi a chi è rivolto, di cosa parliamo, quanto dura (è una durata di riferimento) e cosa serve per partire.',
    programmes: [
      programme(0, {
        audience: [
          { label: 'Per le aziende', text: 'Personale amministrativo e operativo.' },
          {
            label: 'Per le scuole',
            text: 'Docenti, personale ATA (amministrativo, tecnico e ausiliario) e studenti.',
          },
        ],
        contents: [
          'Gestione di file e cloud (spazi online dove salvare i file).',
          'Posta e calendario.',
          'Strumenti collaborativi (Microsoft 365 e Google Workspace): programmi per lavorare insieme sugli stessi documenti.',
          'Videoconferenza.',
          'Ordine digitale: tenere in ordine i tuoi file e le tue cartelle.',
          'Uso consapevole del web.',
        ],
      }),
      programme(1, {
        audience: [
          { label: 'Per le aziende', text: 'Tutti i dipendenti.' },
          { label: 'Per le scuole', text: 'Docenti, personale e studenti.' },
        ],
        contents: [
          'Phishing (messaggi falsi che cercano di rubare dati e password) e truffe, anche con voci e video falsi creati con l\'AI.',
          'Password e autenticazione a due fattori (un secondo controllo oltre alla password, per esempio un codice sul telefono).',
          'Backup (copie di sicurezza dei dati).',
          'Sicurezza di smartphone e Wi-Fi.',
          'Cosa fare in caso di incidente.',
          'Nozioni su GDPR (il regolamento europeo sulla protezione dei dati personali) e NIS2 (la direttiva europea sulla sicurezza informatica delle organizzazioni).',
        ],
      }),
      programme(2, {
        audience: [
          { label: 'Per le aziende', text: 'Tutti i ruoli.' },
          { label: 'Per le scuole', text: 'Docenti e studenti degli ultimi anni di scuola.' },
        ],
        contents: [
          "Cos'è l'AI generativa, cioè l'intelligenza artificiale che crea testi, immagini e altri contenuti a partire da una tua richiesta.",
          'Strumenti: ChatGPT, Claude, Copilot, Gemini.',
          'Scrivere buone richieste.',
          'Usi pratici nel lavoro e nella didattica.',
          'Limiti ed errori.',
          'Privacy e dati riservati.',
          "Regole d'uso interne: le regole su come usare l'AI nella tua azienda o nella tua scuola.",
          "Obbligo di alfabetizzazione sull'AI (AI Act, art. 4): la regola dell'AI Act, la legge UE sull'AI, che chiede alle organizzazioni di far acquisire competenze di base sull'AI a chi la usa.",
        ],
      }),
      programme(3, {
        audience: [
          { label: 'Per le aziende', text: 'Team tecnici, responsabili e professionisti.' },
          { label: 'Per le scuole', text: 'Docenti di informatica e istituti tecnici.' },
        ],
        contents: [
          'Automazioni con n8n o Make (strumenti per far svolgere al computer i compiti ripetitivi e collegare programmi diversi).',
          'Agenti AI (programmi che usano l\'AI per portare a termine un compito).',
          'Ricerca su documenti aziendali (RAG): far cercare all\'AI le risposte nei documenti dell\'azienda.',
          'Integrazione con API (i collegamenti che permettono a programmi diversi di scambiarsi dati).',
          'Sviluppo assistito dall\'AI: scrivere software con l\'aiuto dell\'AI.',
          'Costi e rischi.',
          'Modelli locali per dati riservati: modelli AI che girano sui tuoi computer, senza mandare i dati a servizi esterni.',
        ],
      }),
      programme(4, {
        audience: [
          { label: 'Per le aziende', text: 'Dipendenti e team che hanno già le basi dell\'informatica e vogliono andare oltre.' },
          { label: 'Per le scuole', text: 'Docenti e studenti che hanno già le basi dell\'informatica.' },
        ],
        contents: [
          'Reti: come funzionano una rete aziendale e una domestica, Wi-Fi, VPN (un collegamento protetto a una rete da remoto) e firewall (il filtro che controlla ciò che entra e esce dalla rete).',
          'Linux e riga di comando: usare il sistema operativo più diffuso sui server.',
          'Automatizzare i compiti ripetitivi con piccoli programmi in Python.',
          'Database e SQL: il linguaggio per leggere e gestire i dati archiviati in tabelle.',
          'Cloud e container (Docker): far funzionare le applicazioni in ambienti separati.',
          'Sicurezza oltre le basi: aggiornamenti, gestione degli account e backup ben fatti.',
          'Capire e risolvere i problemi: come cercare la causa di un guasto.',
        ],
      }),
    ],
  },

  packages: {
    id: 'formati-e-pacchetti',
    title: 'Formati e pacchetti',
    intro:
      'Puoi scegliere il formato e il pacchetto che ti servono. I materiali sono inclusi in tutti i pacchetti, e ogni programma ha tre pacchetti, con versioni separate per le scuole e per le aziende.',
    formatsLabel: 'I formati',
    formats: [
      'Workshop di mezza giornata: un incontro pratico.',
      'Giornata intera.',
      'Corso strutturato in più incontri.',
      'Affiancamento: ti affianco mentre lavori.',
    ],
    packagesLabel: 'I tre pacchetti',
    packages: [
      { name: 'Pacchetto Base', text: 'Gruppo fino a 15 persone in azienda e fino a 25 a scuola.' },
      {
        name: 'Pacchetto Completo',
        text: 'Un percorso più lungo con esercizi pratici, materiali e 30 giorni di supporto tramite email.',
      },
      {
        name: 'Pacchetto Personalizzato',
        text: 'Lo definiamo insieme con un preventivo. Anche per gruppi più numerosi e programmi su misura.',
      },
    ],
  },

  request: {
    id: 'richiedi-il-programma',
    title: 'Richiedi il programma e il preventivo',
    intro:
      "Scrivimi quale programma ti interessa e se sei una scuola o un'azienda. La prima chiamata è gratuita e ti rispondo entro 24 ore lavorative.",
    cta: { label: 'Richiedi il programma e il preventivo', href: contactFormLive ? '/contatti/?tipo=formazione' : '/contatti/' },
    emailLead: 'Oppure scrivimi qui:',
  },

  faq: {
    id: 'domande-frequenti',
    title: 'Domande frequenti sulla formazione',
    items: [
      {
        question: 'A chi sono rivolti i corsi?',
        answer:
          'I corsi sono per le scuole e per le aziende. Ogni programma indica a chi è pensato: per esempio Informatica di base è per il personale amministrativo e operativo delle aziende e per docenti, personale ATA (amministrativo, tecnico e ausiliario) e studenti delle scuole; AI avanzata è per team tecnici, responsabili e professionisti e per i docenti di informatica e gli istituti tecnici.',
      },
      {
        question: 'Chi tiene i corsi?',
        answer:
          'I corsi li tengo io, Massimo Bergi, consulente IT e AI a Brescia, Italia. Sono laureato magistrale in Ingegneria informatica e ho insegnato per due anni in enti di formazione.',
      },
      {
        question: 'Fai formazione informatica alle scuole di Brescia?',
        answer:
          'Sì, sono Massimo Bergi e tengo formazione informatica per le scuole di Brescia e provincia. In presenza vengo presso la sede della tua scuola, e posso lavorare anche online. Per le scuole, a seconda del programma, ci sono corsi per docenti, personale ATA (amministrativo, tecnico e ausiliario) e studenti: ogni programma indica a chi è pensato.',
      },
      {
        question: 'C\'è un corso di sicurezza informatica per i dipendenti?',
        answer: `Sì: ${pSec.name} è il corso di sicurezza informatica per aziende, per tutti i dipendenti. Dura ${pSec.duration} e non richiede nessuna conoscenza di partenza.`,
      },
      {
        question: 'I corsi sono online o in presenza, e dove si tengono?',
        answer:
          'I corsi si tengono online e/o in presenza. In presenza vengo sempre presso la sede della tua azienda o della tua scuola: a Brescia e provincia, e in Lombardia e nelle zone limitrofe solo saltuariamente. Online lavoro con te in tutta Italia. Se sei fuori da Brescia e provincia e vuoi il corso in presenza, scrivimi e ne parliamo.',
      },
      {
        question: 'Quali formati e pacchetti ci sono?',
        answer:
          'I formati sono: workshop di mezza giornata (un incontro pratico), giornata intera, corso strutturato in più incontri e affiancamento (ti affianco mentre lavori). Ogni programma ha tre pacchetti, base, completo e personalizzato, con versioni separate per scuole e aziende. Il base è per gruppi fino a 15 persone in azienda e 25 a scuola; il completo è un percorso più lungo con esercizi pratici, materiali e 30 giorni di supporto tramite email; il personalizzato lo definiamo insieme con un preventivo.',
      },
      {
        question: 'Quanto durano i corsi?',
        answer: `Ogni programma ha una durata di riferimento: ${pInfo.name} ${pInfo.duration}, ${pSec.name} ${pSec.duration}, ${pAi.name} ${pAi.duration}, ${pAdv.name} ${pAdv.duration}, ${pItAdv.name} ${pItAdv.duration}.`,
      },
      {
        question: 'Servono conoscenze di partenza?',
        answer: `Per ${pInfo.name}, ${pSec.name} e ${pAi.name} non serve nessuna conoscenza di partenza. Per ${pAdv.name} serve qualche nozione di base. Per ${pItAdv.name} servono le basi dell'informatica, per esempio quelle del programma ${pInfo.name}.`,
      },
      {
        question: 'In che lingua si tengono i corsi?',
        answer: 'I corsi si tengono in italiano; in inglese su richiesta.',
      },
      {
        question: 'Posso personalizzare un corso o formare gruppi più numerosi?',
        answer:
          'Sì: c\'è il pacchetto personalizzato, che definiamo insieme con un preventivo. Lo stesso vale per i gruppi più numerosi di 15 persone in azienda o di 25 a scuola.',
      },
      {
        question: 'Quanto costa e come richiedo il programma?',
        answer:
          "Dipende dal pacchetto: richiedi il programma e il preventivo. Scrivimi quale corso ti interessa e se sei una scuola o un'azienda: la prima chiamata è gratuita e ti rispondo entro 24 ore lavorative.",
      },
    ],
  },
};

// Names, durations and starting knowledge of the five programmes, defined once and
// shared by the Home preview and the Formazione page (facts: Training, Confermato).
export const programmeLabels = {
  duration: 'Durata di riferimento',
  start: 'Conoscenze di partenza',
} as const;

export const programmeCore = [
  { id: 'informatica-di-base', name: 'Informatica di base', duration: '8 ore (due mezze giornate)', start: 'nessuna' },
  { id: 'sicurezza-informatica-di-base', name: 'Sicurezza informatica di base', duration: '4 ore (mezza giornata)', start: 'nessuna' },
  { id: 'ai-base', name: 'AI base', duration: '8 ore (due mezze giornate)', start: 'nessuna' },
  { id: 'ai-avanzata', name: 'AI avanzata', duration: '16 ore (due giornate)', start: 'qualche nozione di base' },
  { id: 'informatica-avanzata', name: 'Informatica avanzata', duration: '16 ore (due giornate)', start: "informatica di base" },
] as const;

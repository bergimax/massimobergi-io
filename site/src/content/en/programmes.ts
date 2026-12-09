// Names, durations and prior knowledge of the five programmes in English, defined once and
// shared by the Home preview and (task 007) the English Training page. Same five programmes
// and numbers as src/content/it/programmes.ts (facts: Training, Confermato).
export const programmeLabels = {
  duration: 'Reference duration',
  start: 'Prior knowledge',
} as const;

export const programmeCore = [
  { id: 'basic-it-skills', name: 'Basic IT skills', duration: '8 hours (two half-days)', start: 'none' },
  { id: 'cybersecurity-basics', name: 'Cybersecurity basics', duration: '4 hours (half-day)', start: 'none' },
  { id: 'ai-basics', name: 'AI basics', duration: '8 hours (two half-days)', start: 'none' },
  { id: 'advanced-ai', name: 'Advanced AI', duration: '16 hours (two days)', start: 'some basic knowledge' },
  { id: 'advanced-it', name: 'Advanced IT skills', duration: '16 hours (two days)', start: 'basic IT skills' },
] as const;

/* Patient Vitals popup (opens from the bed panel "Vitals" button) */
const VITALS = {
  title: 'Patient Vitals',
  chips: { ipd: 'IPD', mr: 'MR', bed: 'Bed' },
  recordCard: 'Record Patient Vitals',
  note: 'Nursing Note',
  notePh: 'Enter nursing notes...',
  save: 'Save Clinical Entry',
  saved: 'Clinical entry saved successfully',
  emptyError: 'Please enter Vitals',
  previousCard: 'Previous Clinical Entries',
  previousEmpty: 'No previous entries found.',
  columns: ['Ref No', 'Date', 'Pulse', 'BP', 'Temp', 'Resp', 'Weight', 'Height', 'O2Sat', 'Pain Grade'],
  chartCard: 'Vitals History Chart',
  chartEmpty: 'Save at least one entry to see the chart.',
  above: 'Above normal',
  below: 'Below normal',
  normal: 'Normal',
  brand: 'BBS HealthMatrix',
  close: 'Close',
  empty: '—',
  /* Voice typing (microphone button) */
  micStart: 'Start voice typing',
  micStop: 'Stop voice typing',
  micOn: 'Microphone is ON. Start speaking, then press the stop button to finish.',
  micNotSupported: 'Voice typing is not supported in this browser. Please use Google Chrome or Microsoft Edge.',
  micBlocked: 'Microphone permission is blocked. Please allow the microphone for this site.',
  micLang: 'en-US',
}

/* Vital signs in the form. range = normal [min, max]; values outside show a red arrow */
const FIELDS = [
  { key: 'pulse', label: 'PULSE', range: [60, 100] },
  { key: 'bp', label: 'BP', ph: '120/80', range: [90, 140] },
  { key: 'temp', label: 'TEMP', range: [97, 99.5] },
  { key: 'resp', label: 'RESP', range: [12, 20] },
  { key: 'weight', label: 'WEIGHT' },
  { key: 'height', label: 'HEIGHT' },
  { key: 'o2sat', label: 'O2SAT', range: [95, 100] },
  { key: 'pain', label: 'PAIN GRADE' },
]

/* Lines on the chart (BP uses the top number). Click a legend item to hide / show it */
const SERIES = [
  { key: 'pulse', label: 'Pulse', color: '#DC2626' },
  { key: 'bp', label: 'BP', color: '#2563EB' },
  { key: 'temp', label: 'Temp', color: '#D97706' },
  { key: 'o2sat', label: 'O2 Sat', color: '#15803D' },
]

/* Pain grade 0-3 shows green, 4 and above shows red */
const PAIN_ALERT = 4

/* Saved vitals (all patients) are kept in the browser under this key */
const STORE = 'hims_ward_vitals'

/* Sample earlier entries so the table and chart are not empty (at = yyyy-mm-ddThh:mm:ss) */
const SAMPLE = [
  { ipdNo: 'I-2026/000006', at: '2026-10-12T12:12:34', pulse: '88', bp: '130/85', temp: '99.8', resp: '20', weight: '72', height: '172', o2sat: '96', pain: '5', note: '' },
  { ipdNo: 'I-2026/000006', at: '2026-10-13T09:20:10', pulse: '102', bp: '142/90', temp: '100.4', resp: '22', weight: '72', height: '172', o2sat: '93', pain: '6', note: 'Fever spike at night.' },
  { ipdNo: 'I-2026/000006', at: '2026-10-14T17:28:20', pulse: '80', bp: '120/80', temp: '98.2', resp: '16', weight: '71', height: '172', o2sat: '98', pain: '2', note: 'Settled.' },
]

const ICONS = {
  heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', 'M8 11h2l1-2 2 4 1-2h2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  stethoscope: ['M6 3v6a5 5 0 0 0 10 0V3', 'M11 14v2a4 4 0 0 0 8 0v-2', 'M19 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  chart: ['M4 4v16h16', 'M7 15l4-5 3 3 5-6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  up: ['M12 19V5', 'M6 11l6-6 6 6'],
  down: ['M12 5v14', 'M6 13l6 6 6-6'],
  ok: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { VITALS, FIELDS, SERIES, PAIN_ALERT, STORE, SAMPLE, ICONS }
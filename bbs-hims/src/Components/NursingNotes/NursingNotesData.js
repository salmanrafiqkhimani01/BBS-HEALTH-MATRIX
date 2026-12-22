/* Nursing Notes (Wards > I.P.D Services > Nursing Notes) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D SERVICES',
  title: 'Nursing Notes',
}

/* Patient on this chart (shown in the header, like the old site) */
/* Patient on this chart (shown in the strip under the top bar) */
const PATIENT = { name: 'Hanzala Khan', bed: 'ICU-04', mrNo: '100293' }
const PATIENT_LABELS = { name: 'Patient:', bed: 'Bed:', mrNo: 'MR#:' }
/* Header counters: clinical logs saved (by save date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TABS = [
  { key: 'notes', label: 'Nursing Notes', icon: 'note' },
  { key: 'vitals', label: 'Vitals', icon: 'heart' },
  { key: 'io', label: 'Intake / Output', icon: 'drop' },
  { key: 'mar', label: 'Medication Admin', icon: 'pill' },
  { key: 'review', label: 'Doctor Review', icon: 'doctor' },
]

/* ---------- Nursing Notes tab ---------- */
const NOTES = {
  bar: 'Daily Clinical Observations',
  summary: 'Patient Condition / Shift Summary',
  summaryPh: 'Enter detailed nursing observations...',
  shift: 'Shift Timing',
  nurse: 'Nurse In-Charge',
  nursePh: 'Nurse ID / Name',
}
const SHIFTS = ['Morning(08:00 - 14:00)', 'Evening(14:00 - 20:00)', 'Night(20:00 - 08:00)']

/* ---------- Vitals tab ---------- */
const VITALS = {
  bar: 'Vital Signs Entry',
  fields: [
    { key: 'bp', label: 'BP(mmHg)', ph: '120/80' },
    { key: 'pulse', label: 'Pulse(BPM)' },
    { key: 'temp', label: 'Temp(°F)' },
    { key: 'spo2', label: 'SpO2(%)' },
    { key: 'rr', label: 'RR(Per Min)' },
  ],
}

/* ---------- Intake / Output tab ---------- */
const IO = {
  bar: 'Fluid Balance Chart',
  intake: 'Total Intake(Oral/IV) - ML',
  output: 'Total Output(Urine/Drain) - ML',
  remarks: 'Fluid Balance Remarks',
  balance: 'Balance:',
  ml: 'ml',
}

/* ---------- Medication Admin tab ---------- */
const MAR = {
  bar: 'Medication Administration Record(MAR)',
  columns: ['Medicine', 'Dose', 'Route', 'Time', 'Action'],
  given: 'Advice Given',
  givenDone: 'Given',
  givenToast: 'marked as given',
  /* Medicines ordered for this patient */
  rows: [{ medicine: 'Inj. Omeprazole', dose: '40mg', route: 'IV' }],
}

/* ---------- Doctor Review tab ---------- */
const REVIEW = {
  bar: 'Physician Review Panel',
  vitals: 'Latest Vitals Status',
  vitalsValue: 'BP: 90/60 (Low) | SpO2: 94%',
  trends: 'Nursing Observation Trends',
  trendsValue: 'Patient complained of mild chest pain at 10:00 AM.Stabilized after nebulization.',
  orders: "Doctor's Review / New Orders",
  ordersPh: 'Doctor enters instructions here...',
}

/* ---------- Bottom bar + messages ---------- */
const ACTIONS = {
  print: 'Print Chart',
  save: 'Save Clinical Log(F10)',
  validationTitle: 'Validation',
  nurseRequired: 'Please enter Nurse ID / Name first!',
  ok: 'OK',
  saved: 'Clinical log saved successfully',
}

/* Saved clinical logs are kept in the browser under this key */
const STORE = 'hims_nursing_notes'

const ICONS = {
  note: ['M5 4h11l3 3v13H5z', 'M9 10h6', 'M9 14h6', 'M9 18h3'],
  heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', 'M8 11h2l1-2 2 4 1-2h2'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  pill: ['M10 4a5 5 0 0 1 7 7l-6 6a5 5 0 0 1-7-7z', 'M7.5 7.5l7 7'],
  doctor: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M5 21a7 7 0 0 1 14 0', 'M12 15v4', 'M10 17h4'],
  check: ['M5 12l5 5L20 7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  printer: ['M7 8V3h10v5', 'M5 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-2', 'M7 14h10v7H7z'],
  warn: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16.5h.01'],
}

export { PAGE, PATIENT, PATIENT_LABELS, COUNTERS, ECG, TABS, NOTES, SHIFTS, VITALS, IO, MAR, REVIEW, ACTIONS, STORE, ICONS }
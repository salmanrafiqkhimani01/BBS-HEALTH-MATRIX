/* Doctor Progress Note popup (opens from the bed panel "Doctor Note" button) */
const NOTE = {
  title: 'Doctor Progress Note',
  templatesLabel: 'QUICK CLINICAL TEMPLATES:',
  chips: { ipd: 'IPD', mr: 'MR', name: 'Patient Name', bed: 'Bed ID', consultant: 'Consultant' },
  roundCard: 'Round Summary',
  timestamp: 'Rounds Timestamp',
  diagnosis: 'Primary Diagnosis Update',
  soapCard: 'SOAP Clinical Assessment',
  evolutionCard: 'Daily Clinical Evolution',
  evolution: 'Detailed Clinical Evolution / Progress Notes',
  treatmentCard: 'Treatment Plan',
  treatment: 'Long-Term Therapeutic Strategy',
  ordersCard: 'Clinical Orders & Prescriptions',
  orders: 'Clinical Orders & Prescriptions',
  historyCard: 'Previous Clinical Notes',
  historyEmpty: 'No previous clinical notes found.',
  noteType: 'PROGRESS NOTE',
  diagnosisLabel: 'Diagnosis/Update:',
  summaryLabel: 'CLINICAL PROGRESS SUMMARY:',
  treatmentLabel: 'Treatment Plan:',
  ordersLabel: 'Clinical Orders:',
  clear: 'Clear Form',
  save: 'Save Clinical Note',
  saved: 'Clinical note saved successfully',
  cleared: 'Form cleared',
  templateLoaded: 'Clinical template loaded successfully',
  notesRequired: 'Please fill clinical notes or progress summary',
  diagnosisRequired: 'Please enter Primary Diagnosis Update',
  brand: 'BBS HealthMatrix',
  close: 'Close',
  empty: '—',
}

const TABS = [
  { key: 'soap', label: 'SOAP Notes', icon: 'stethoscope' },
  { key: 'evolution', label: 'Daily Evolution', icon: 'history' },
  { key: 'treatment', label: 'Treatment & Orders', icon: 'note' },
  { key: 'history', label: 'Clinical History', icon: 'history' },
]

/* SOAP boxes (S, O, A, P). short = label used in Clinical History */
const SOAP = [
  { key: 's', label: 'Subjective (S) – Patient Complaints', short: 'S (Subjective):' },
  { key: 'o', label: 'Objective (O) – Vitals/Labs', short: 'O (Objective):' },
  { key: 'a', label: 'Assessment (A) – Clinical Impression', short: 'A (Assessment):' },
  { key: 'p', label: 'Plan (P) – Immediate Actions', short: 'P (Plan):' },
]

/* Header buttons that fill the SOAP boxes with ready text */
const TEMPLATES = [
  {
    key: 'icu',
    label: 'ICU',
    s: 'Patient reviewed in ICU. Sedation, comfort and overnight events assessed.',
    o: 'Hemodynamics, ventilator / oxygen support, urine output and ICU labs reviewed.',
    a: 'Critically ill but hemodynamically stable on current support.',
    p: 'Continue ICU care, titrate support as tolerated and repeat labs in the morning.',
  },
  {
    key: 'surgery',
    label: 'SURGERY',
    s: 'Patient reviewed after surgical intervention. Pain and recovery status assessed.',
    o: 'Surgical site inspected. Drain output, vitals, and mobility reviewed.',
    a: 'Stable post-surgical recovery with ongoing observation required.',
    p: 'Continue post-surgical management and monitor for complications.',
  },
  {
    key: 'postop',
    label: 'POST-OP',
    s: 'Patient seen for post-operative follow-up. Complaints reviewed.',
    o: 'Vitals stable. Wound condition satisfactory.',
    a: 'Recovery progressing appropriately post procedure.',
    p: 'Continue medications and monitor recovery progress.',
  },
  {
    key: 'consultant',
    label: 'CONSULTANT',
    s: 'Consultant round done. Patient and attendant concerns discussed.',
    o: 'Clinical findings, charts and investigation reports reviewed.',
    a: 'Condition reviewed by consultant; current management plan agreed.',
    p: 'Continue treatment as advised by consultant and review on next round.',
  },
]

/* Saved notes (all patients) are kept in the browser under this key */
const STORE = 'hims_ward_doctor_notes'

/* Sample earlier notes shown in Previous Clinical Notes (oldest first; the newest is shown on top).
   at = yyyy-mm-ddThh:mm */
const SAMPLE = [
  {
    ipdNo: 'I-2026/000006',
    at: '2026-08-24T12:13',
    doctor: 'OPD Consultation',
    diagnosis: 'fsdfsdf',
    s: 'sdfsdf',
    o: 'dsfsd',
    a: 'fdsf',
    p: 'dsfdsf',
    evolution: '',
    treatment: '',
    orders: '',
  },
  {
    ipdNo: 'I-2026/000006',
    at: '2026-10-24T20:03',
    doctor: '',
    diagnosis: 'Post-operative follow-up assessment',
    s: 'Patient seen for post-operative follow-up. Complaints reviewed.',
    o: 'Vitals stable. Wound condition satisfactory.',
    a: 'Recovery progressing appropriately post procedure.',
    p: 'Continue medications and monitor recovery progress.',
    evolution: 'Post-operative recovery reviewed. Patient stable with satisfactory healing progress.',
    treatment: 'Continue post-operative medications, wound care, and scheduled follow-up.',
    orders: '- Continue prescribed medications\n- Observe for fever or bleeding\n- Daily wound inspection\n- Maintain hydration\n- Follow-up surgical review',
  },
]

const ICONS = {
  note: ['M5 4h11l3 3v13H5z', 'M12 9v6', 'M9 12h6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  stethoscope: ['M6 3v6a5 5 0 0 0 10 0V3', 'M11 14v2a4 4 0 0 0 8 0v-2', 'M19 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4', 'M12 8v5l3 2'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  chart: ['M4 4v16h16', 'M7 15l4-5 3 3 5-6'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  rx: ['M6 4h6a4 4 0 0 1 0 8H6z', 'M6 12v8', 'M10 12l8 8', 'M18 12l-8 8'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
}

export { NOTE, TABS, SOAP, TEMPLATES, STORE, SAMPLE, ICONS }
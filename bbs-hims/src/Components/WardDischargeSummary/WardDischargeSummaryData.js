/* Patient Discharge Summary popup (opens from the bed panel "Discharge Summary" button) */
const SUMMARY = {
  title: 'Patient Discharge Summary',
  chips: { ipd: 'IPD:', mr: 'MR:', name: 'Patient Name:', bed: 'Bed ID:', consultant: 'Consultant:' },
  leftCard: 'Diagnosis & Complaints',
  rightCard: 'Procedures & Hospital Course',
  commit: 'Commit Discharge',
  saved: 'Discharge Summary Saved Successfully',
  finalRequired: 'Please enter Final Diagnosis',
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

/* Note boxes (each has voice typing). side = which card it is in. */
const FIELDS = [
  { key: 'complaints', label: 'Chief Complaints / Provisional Diagnosis', side: 'left' },
  { key: 'associated', label: 'Associated Diagnosis / Co-Morbidities', side: 'left' },
  { key: 'finalDiagnosis', label: 'Final Diagnosis', side: 'left' },
  { key: 'operativeFindings', label: 'Procedures / Operative Findings', side: 'left' },
  { key: 'medication', label: 'Medication On Discharge', side: 'left' },
  { key: 'opdFollowUp', label: 'OPD Follow Up', side: 'left' },
  { key: 'procedures', label: 'Procedures / Findings', side: 'right' },
  { key: 'brief', label: 'Brief Summary', side: 'right' },
  { key: 'course', label: 'Treatment And Hospitalization Course', side: 'right' },
  { key: 'investigation', label: 'Relevant Investigation', side: 'right' },
  { key: 'labFollowUp', label: 'Lab Follow Up', side: 'right' },
  { key: 'operationDate', label: 'Date Of Operation', side: 'right' },
]

/* One summary per IPD No is kept in the browser under this key (saving again updates it) */
const STORE = 'hims_ward_discharge_summaries'

const ICONS = {
  doc: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M12 11v6', 'M9 14h6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  doctor: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M5 21a7 7 0 0 1 14 0', 'M12 15v4', 'M10 17h4'],
  stethoscope: ['M5 3v6a5 5 0 0 0 10 0V3', 'M10 14v2a5 5 0 0 0 10 0v-2', 'M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  syringe: ['M18 2l4 4', 'M17 7l3-3', 'M19 9L9 19l-4 1 1-4L16 6z', 'M13 9l2 2', 'M10 12l2 2', 'M5 19l-3 3'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  check: ['M5 12l5 5L20 7'],
}

export { SUMMARY, FIELDS, STORE, ICONS }
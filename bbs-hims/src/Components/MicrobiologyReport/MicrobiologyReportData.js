/* Microbiology Report (L.M.S > Microbiology > Microbiology Report) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · MICROBIOLOGY',
  title: 'Microbiology Report',
}

/* Header counters: microbiology reports finalized (by finalized date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Dark panel next to the report */
const BAR = {
  title: 'Microbiology Report Preview',
  sub: 'Culture & Sensitivity',
  preview: 'PREVIEW',
  print: 'Print Report',
}

/* Report summary in the dark panel */
const SUMMARY = {
  title: 'Report Summary',
  result: 'Patient Result',
  patient: 'Patient',
  lab: 'LAB No',
  targetTat: 'Target TAT',
  actualTat: 'Actual TAT',
  technologist: 'Technologist',
  pathologist: 'Pathologist',
  finalized: 'Finalized',
  within: '{actual} of {target} target · within TAT',
  over: '{actual} of {target} target · over TAT',
  noTat: 'TAT is shown when the report is finalized.',
}

/* ---------- Report sheet ---------- */
const SHEET = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS',
  title: 'MICROBIOLOGY REPORT',
  sub: 'Culture & Sensitivity',
  badge: 'PREVIEW',
  badgeSub: 'Laboratory Diagnostic Report',
  patientTitle: 'PATIENT & SPECIMEN INFORMATION',
  patient: [
    { key: 'lab', label: 'LAB NO' },
    { key: 'mr', label: 'MR NO' },
    { key: 'patient', label: 'PATIENT NAME' },
    { key: 'ageSex', label: 'AGE / GENDER' },
    { key: 'test', label: 'TEST' },
    { key: 'specimen', label: 'SPECIMEN' },
    { key: 'visit', label: 'OPD / IPD' },
    { key: 'finalized', label: 'FINALIZED' },
  ],
  cultureTitle: 'CULTURE RESULT',
  patientResult: 'PATIENT RESULT',
  cultureColumns: ['Incubation', 'Growth', 'Colony Count', 'Identification Method'],
  reviewTitle: 'REVIEW & TURNAROUND TIME',
  review: [
    { key: 'targetTat', label: 'TARGET TAT' },
    { key: 'actualTat', label: 'ACTUAL TAT' },
    { key: 'technologist', label: 'TECHNOLOGIST' },
    { key: 'pathologist', label: 'PATHOLOGIST' },
  ],
  signs: ['Technologist / Verified By', 'Pathologist / Signed By', 'Finalized On'],
  footer: "This report should be interpreted in conjunction with clinical findings and specimen quality. Antimicrobial susceptibility interpretation is reported according to the laboratory's configured methodology.",
}

const ALERT = { ok: 'OK' }

const MSG = {
  notReady: { title: 'Report Not Ready', text: 'LAB No or Service Code is missing for this Microbiology report.' },
}

/* Finalized reports (empty like the old site; fill from Microbiology Result Entry / backend).
   Shape: { lab, serviceCode, mr, patient, age, gender, test, specimen, visit, finalized: '2026-11-06T14:00',
            result, culture: [{ incubation, growth, count, method }], targetTat, actualTat, technologist, pathologist } */
const REPORTS = []

/* Report shown on the page (empty preview until a LAB No is opened) */
const EMPTY_REPORT = {
  lab: '', serviceCode: '', mr: '', patient: '', age: '', gender: '', test: '', specimen: '', visit: '', finalized: '',
  result: '', culture: [], targetTat: '', actualTat: '', technologist: '', pathologist: '',
}

const ICONS = {
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h6'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
}

export { PAGE, COUNTERS, ECG, BAR, SUMMARY, SHEET, ALERT, MSG, REPORTS, EMPTY_REPORT, ICONS }
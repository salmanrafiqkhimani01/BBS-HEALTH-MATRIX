/* Microbiology Result Entry (L.M.S > Microbiology > Microbiology Result Entry) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS · MICROBIOLOGY',
  title: 'Microbiology Result Entry',
  subtitle: 'Culture Result · Organism Isolation · Antibiotic Susceptibility · Verification & Publish',
}

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Small tags next to the subtitle */
const TAGS = [
  { label: 'TAT Monitored', icon: 'clock', tone: 'light' },
  { label: 'READY', tone: 'green' },
]

/* ---------- Filter bar ---------- */
const FILTERS = {
  search: 'Search Case',
  searchHint: 'LAB No / MR No / Patient / Test',
  status: 'Status',
  from: 'From Date',
  to: 'To Date',
  load: 'Load Worklist',
}

const STATUSES = ['All', 'Pending Tech', 'Pending Path', 'Final']

/* Badge colour for each status */
const STATUS_TONE = { 'Pending Tech': 'amber', 'Pending Path': 'violet', Final: 'green' }

/* ---------- Right panel (no case selected) ---------- */
const EMPTY = {
  title: 'Select a Microbiology Case',
  text: 'Choose a case from the worklist to enter culture, organism and antibiotic susceptibility results.',
}

/* Selected case */
const CASE = {
  eyebrow: 'SELECTED CASE',
  tat: 'TAT {tat}',
}

/* Selected case boxes */
const CASE_INFO = [
  { key: 'lab', label: 'LAB No' },
  { key: 'mr', label: 'MR No' },
  { key: 'patient', label: 'Patient' },
  { key: 'test', label: 'Test' },
  { key: 'specimen', label: 'Specimen' },
  { key: 'received', label: 'Received' },
]

/* ---------- Worklist ---------- */
const WORKLIST = {
  title: 'Microbiology Worklist',
  cases: '{n} CASES',
  sub: 'Select a case to open result entry.',
  columns: ['LAB No', 'Patient', 'Test', 'Specimen', 'Culture', 'TAT', 'Status', 'Action'],
  empty: 'No microbiology cases found.',
  open: 'Open',
}

const ALERT = { ok: 'OK' }

const MSG = {
  range: { title: 'Invalid Date Range', text: 'From Date cannot be after To Date.' },
}

/* Microbiology cases received in the department (sample data for testing; replace with the backend later).
   Shape: { id, lab, mr, patient, test, specimen, culture, tat, status: 'Pending Tech' | 'Pending Path' | 'Final', received: '2026-11-06T09:30' } */
const CASES = [
  { id: 'mc1', lab: '26-08-201-0012', mr: 'MR-000610', patient: 'Hamza Raza', test: 'Urine C/S', specimen: 'Urine (MSU)', culture: 'Growth', tat: '18h', status: 'Pending Tech', received: '2026-11-11T08:30' },
  { id: 'mc2', lab: '26-08-201-0011', mr: 'MR-000611', patient: 'Sadia Khan', test: 'Blood C/S', specimen: 'Blood (Aerobic bottle)', culture: 'Incubating', tat: '26h', status: 'Pending Tech', received: '2026-11-11T07:10' },
  { id: 'mc3', lab: '26-08-201-0010', mr: 'MR-000245', patient: 'Ahmed Khan', test: 'Sputum C/S', specimen: 'Sputum', culture: 'Growth', tat: '30h', status: 'Pending Path', received: '2026-11-10T11:45' },
  { id: 'mc4', lab: '26-08-201-0009', mr: 'MR-000612', patient: 'Imran Ali', test: 'Pus C/S', specimen: 'Pus swab (wound)', culture: 'No Growth', tat: '40h', status: 'Final', received: '2026-11-09T09:00' },
  { id: 'mc5', lab: '26-08-201-0008', mr: 'MR-000312', patient: 'Fatima Bibi', test: 'High Vaginal Swab C/S', specimen: 'HVS', culture: 'Growth', tat: '44h', status: 'Pending Path', received: '2026-11-08T14:20' },
  { id: 'mc6', lab: '26-08-201-0007', mr: 'MR-000418', patient: 'Usman Ali', test: 'Stool C/S', specimen: 'Stool', culture: 'No Growth', tat: '52h', status: 'Final', received: '2026-11-07T10:05' },
  { id: 'mc7', lab: '26-08-201-0006', mr: 'MR-000501', patient: 'Ayesha Noor', test: 'CSF C/S', specimen: 'CSF', culture: 'Incubating', tat: '60h', status: 'Pending Tech', received: '2026-11-06T16:40' },
  { id: 'mc8', lab: '26-08-201-0005', mr: 'MR-000455', patient: 'Bilal Ahmed', test: 'Throat Swab C/S', specimen: 'Throat swab', culture: 'Growth', tat: '3d', status: 'Final', received: '2026-11-04T12:15' },
]

const ICONS = {
  bacteria: ['M8 8a4 4 0 1 0 8 8 4 4 0 0 0-8-8z', 'M12 2v3', 'M12 19v3', 'M2 12h3', 'M19 12h3', 'M5 5l2 2', 'M17 17l2 2', 'M5 19l2-2', 'M17 7l2-2'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
}

export { PAGE, ECG, TAGS, FILTERS, STATUSES, STATUS_TONE, EMPTY, CASE, CASE_INFO, WORKLIST, ALERT, MSG, CASES, ICONS }
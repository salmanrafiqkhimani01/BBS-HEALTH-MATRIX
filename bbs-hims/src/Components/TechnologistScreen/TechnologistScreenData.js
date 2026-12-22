/* Technologist Screen (L.M.S > LIMS Result Processing > Technologist Screen) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · LIMS RESULT PROCESSING',
  title: 'Technologist Screen',
  subtitle: 'Enter and tech verify lab results before they go to the pathologist.',
  refresh: 'Refresh',
}

/* Header counters: worklist tests received (by received date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Filters ---------- */
const FILTERS = {
  title: 'Filters',
  dept: 'Department',
  deptAll: 'All Departments',
  deptSearch: 'Search department',
  deptNone: 'No department found',
  priority: 'Priority',
  status: 'Tech Status',
  search: 'Search',
  searchHint: 'Search Lab No / MR No / Patient / Test...',
  button: 'Search',
}

const DEPARTMENTS = [
  'ABGS ARTERIAL BLOOD GASES',
  'BLOOD BANK',
  'BODY FLUID',
  'CLINICAL PATHOLOGY',
  'CLINICAL PATHOLOGY 1',
  'CLINICAL PATHOLOGY 2',
  'GENERAL HEMATOLOGY',
  'MICROBIOLOGY',
  'ROUTINE CHEMISTRY',
  'SEROLOGY',
  'SPECIAL CHEMISTRY I',
  'VIROLOGY',
]

const PRIORITIES = ['All', 'Routine', 'STAT', 'Urgent']
const STATUSES = ['All', 'Pending', 'Tech Verified']

/* ---------- Worklist ---------- */
const WORKLIST = {
  title: 'Technologist Worklist',
  sub: 'Latest 10 by default; search finds older records.',
  columns: ['#', 'Lab No', 'MR No', 'Patient No', 'Patient', 'Test', 'Priority', 'Received', 'Tech', 'Path', 'Action'],
  empty: 'No technologist record found.',
  enter: 'Enter Result',
  view: 'View',
       hint: 'Click a test to see its details and the Enter Result button.',
  latest: 10,
}

/* Status labels shown in the Tech / Path columns */
const TECH = { PENDING: 'Pending', DRAFT: 'Draft', VERIFIED: 'Tech Verified' }
const PATH = { PENDING: 'Pending', SIGNED: 'Signed' }

/* ---------- Result entry popup ---------- */
const ENTRY = {
  title: 'Result Entry',
  info: [
    { key: 'lab', label: 'Lab No' },
    { key: 'mr', label: 'MR No' },
    { key: 'patient', label: 'Patient' },
    { key: 'ageSex', label: 'Age / Gender' },
    { key: 'test', label: 'Test' },
    { key: 'dept', label: 'Department' },
  ],
  columns: ['Parameter', 'Result', 'Unit', 'Reference Range', 'Flag'],
  machine: 'Machine values loaded from {analyzer} (released on Lab Result Information From Machine).',
  remarks: 'Technologist Remarks',
  remarksHint: 'Optional remarks for the pathologist',
  save: 'Save Draft',
  verify: 'Tech Verify',
  close: 'Close',
  locked: 'This test is Tech Verified. Results are read only.',
}

const FLAGS = { L: 'LOW', H: 'HIGH', N: 'NORMAL' }

const ALERT = { ok: 'OK', cancel: 'Cancel' }

const MSG = {
  missing: { title: 'Result Required', text: 'Enter a result for {name}.' },
  number: { title: 'Invalid Result', text: '{name} result must be a number.' },
  verifyAsk: { title: 'Tech Verify Test?', text: '{test} of Lab No {lab} will be sent to the Pathologist screen.', ok: 'Tech Verify' },
  draft: 'Draft saved for {lab}',
  verified: '{test} of {lab} tech verified',
  refreshed: 'Worklist refreshed',
  found: '{n} record(s) found',
}

/* Results entered here are kept in the browser */
const STORE = 'hims_lims_tech_results'
/* Released machine results (from Lab Result Information From Machine) */
const MACHINE_STORE = 'hims_lims_machine_results'

/* Worklist tests (testCode = HIMS SER code; params = parameters to enter) */
const P = {
  cbc: [
    { code: '002001', name: 'Hemoglobin', unit: 'g/dL', low: 12, high: 16 },
    { code: '002002', name: 'WBC Count', unit: '10^3/uL', low: 4, high: 11 },
    { code: '002003', name: 'Platelet Count', unit: '10^3/uL', low: 150, high: 450 },
    { code: '002004', name: 'RBC Count', unit: '10^6/uL', low: 4.2, high: 5.4 },
    { code: '002005', name: 'Hematocrit (HCT)', unit: '%', low: 36, high: 46 },
  ],
  crea: [{ code: '003006', name: 'Creatinine', unit: 'mg/dl', low: 0.6, high: 1.2 }],
  amy: [{ code: '003043', name: 'Amylase Serum', unit: 'U/l', low: 28, high: 100 }],
  bun: [{ code: '003004', name: 'BUN', unit: 'mg/dl', low: 7, high: 20 }],
  crp: [{ code: '003070', name: 'CRP', unit: 'mg/L', low: 0, high: 5 }],
  lipid: [
    { code: '003020', name: 'Cholesterol', unit: 'mg/dl', low: 0, high: 200 },
    { code: '003021', name: 'Triglycerides', unit: 'mg/dl', low: 0, high: 150 },
    { code: '003022', name: 'HDL Cholesterol', unit: 'mg/dl', low: 40, high: 60 },
    { code: '003023', name: 'LDL Cholesterol', unit: 'mg/dl', low: 0, high: 130 },
  ],
  ca: [{ code: '003056', name: 'Calcium Serum', unit: 'mg/dl', low: 8.5, high: 10.5 }],
  urea: [{ code: '003005', name: 'Urea', unit: 'mg/dl', low: 15, high: 45 }],
  afp: [{ code: '003265', name: 'Alpha Fetoprotein', unit: 'ng/mL', low: 0, high: 10 }],
  abg: [
    { code: '009001', name: 'pH', unit: '', low: 7.35, high: 7.45 },
    { code: '009002', name: 'pCO2', unit: 'mmHg', low: 35, high: 45 },
    { code: '009003', name: 'pO2', unit: 'mmHg', low: 80, high: 100 },
  ],
  fluid: [
    { code: '008001', name: 'Total Cell Count', unit: '/cumm', low: 0, high: 500 },
    { code: '008002', name: 'Protein', unit: 'g/dL', low: 0, high: 3 },
  ],
  hbsag: [{ code: '010001', name: 'HBsAg (Index)', unit: 'S/CO', low: 0, high: 1 }],
}

const TESTS = [
  { id: 1, lab: '26-08-101-0030', mr: 'MR-000245', patientNo: 'PT-26-0245', patient: 'Ahmed Khan', age: '42 Y', gender: 'Male', testCode: '806', test: 'CBC Profile', dept: 'GENERAL HEMATOLOGY', priority: 'Routine', received: '2026-11-06T09:30', params: P.cbc },
  { id: 2, lab: '26-08-101-0030', mr: 'MR-000245', patientNo: 'PT-26-0245', patient: 'Ahmed Khan', age: '42 Y', gender: 'Male', testCode: '4509', test: 'Creatinine', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T09:30', params: P.crea },
  { id: 3, lab: '26-08-101-0030', mr: 'MR-000245', patientNo: 'PT-26-0245', patient: 'Ahmed Khan', age: '42 Y', gender: 'Male', testCode: '4513', test: 'Amylase Serum', dept: 'ROUTINE CHEMISTRY', priority: 'STAT', received: '2026-11-06T09:32', params: P.amy },
  { id: 4, lab: '26-08-101-0031', mr: 'MR-000312', patientNo: 'PT-26-0312', patient: 'Fatima Bibi', age: '35 Y', gender: 'Female', testCode: '809', test: 'Blood Urea Nitrogen (BUN)', dept: 'ROUTINE CHEMISTRY', priority: 'Urgent', received: '2026-11-06T10:05', params: P.bun },
  { id: 5, lab: '26-08-101-0031', mr: 'MR-000312', patientNo: 'PT-26-0312', patient: 'Fatima Bibi', age: '35 Y', gender: 'Female', testCode: '4517', test: 'CRP (C-Reactive Protein)', dept: 'SEROLOGY', priority: 'Routine', received: '2026-11-06T10:05', params: P.crp },
  { id: 6, lab: '26-08-101-0031', mr: 'MR-000312', patientNo: 'PT-26-0312', patient: 'Fatima Bibi', age: '35 Y', gender: 'Female', testCode: '4541', test: 'Lipid Profile', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T10:06', params: P.lipid },
  { id: 7, lab: '26-08-101-0032', mr: 'MR-000418', patientNo: 'PT-26-0418', patient: 'Usman Ali', age: '58 Y', gender: 'Male', testCode: '4514', test: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T10:20', params: P.ca },
  { id: 8, lab: '26-08-101-0032', mr: 'MR-000418', patientNo: 'PT-26-0418', patient: 'Usman Ali', age: '58 Y', gender: 'Male', testCode: '4510', test: 'Urea', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T10:20', params: P.urea },
  { id: 9, lab: '26-08-101-0032', mr: 'MR-000418', patientNo: 'PT-26-0418', patient: 'Usman Ali', age: '58 Y', gender: 'Male', testCode: '4534', test: 'Alpha Fetoprotein', dept: 'SPECIAL CHEMISTRY I', priority: 'Routine', received: '2026-11-06T10:21', params: P.afp },
  { id: 10, lab: '26-08-101-0033', mr: 'MR-000455', patientNo: 'PT-26-0455', patient: 'Bilal Ahmed', age: '61 Y', gender: 'Male', testCode: '4601', test: 'Arterial Blood Gases', dept: 'ABGS ARTERIAL BLOOD GASES', priority: 'STAT', received: '2026-11-06T10:40', params: P.abg },
  { id: 11, lab: '26-08-101-0024', mr: 'MR-000377', patientNo: 'PT-26-0377', patient: 'Sana Iqbal', age: '27 Y', gender: 'Female', testCode: '4602', test: 'Pleural Fluid Analysis', dept: 'BODY FLUID', priority: 'Urgent', received: '2026-11-04T15:10', params: P.fluid },
  { id: 12, lab: '26-08-101-0019', mr: 'MR-000301', patientNo: 'PT-26-0301', patient: 'Kashif Raza', age: '33 Y', gender: 'Male', testCode: '4603', test: 'HBsAg (ELISA)', dept: 'VIROLOGY', priority: 'Routine', received: '2026-10-29T11:45', params: P.hbsag },
]

const ICONS = {
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 4v4h4', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 20v-4h-4'],
  filter: ['M4 5h16l-6 8v6l-4-2v-4z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  chevDown: ['M6 9l6 6 6-6'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  check: ['M5 12l5 5 9-10'],
  chip: ['M7 7h10v10H7z', 'M9 3v4', 'M15 3v4', 'M9 17v4', 'M15 17v4', 'M3 9h4', 'M3 15h4', 'M17 9h4', 'M17 15h4'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, FILTERS, DEPARTMENTS, PRIORITIES, STATUSES, WORKLIST, TECH, PATH, ENTRY, FLAGS, ALERT, MSG, STORE, MACHINE_STORE, TESTS, ICONS }
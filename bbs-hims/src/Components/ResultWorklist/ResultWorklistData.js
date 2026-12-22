/* Laboratory Result Worklist (L.M.S > LIMS Result Processing > Result Worklist) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS',
  title: 'Laboratory Result Worklist',
  subtitle: 'Open the pending lookup and select the patient test for result entry.',
}

/* Header counters: tests still pending tech verify (by received date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Date range card */
const RANGE = {
  from: 'From Date',
  to: 'To Date',
  lookup: 'Lookup',
  lookupSub: 'Pending Patients',
}

/* ---------- Pending lookup popup ---------- */
const LOOKUP = {
  title: 'Search Patient Pending Record',
  sub: 'Department Received - Pending Technologist Result',
  from: 'From Date',
  to: 'To Date',
  search: 'Search (LAB / MR / Patient / Test)',
  searchHint: 'Type to search pending patient...',
  button: 'Search',
  refresh: 'Refresh',
  clear: 'Clear',
  barTitle: 'Pending Patients',
  barText: 'Only Department Received tests not yet Tech Verified are shown.',
  records: '{n} RECORDS',
  columns: ['Action', 'MR No', 'OPD / IPD No', 'Lab No', 'Patient Name', 'Gender', 'Age', 'Test', 'Department / Received', 'Priority'],
  select: 'Select',
  emptyTitle: 'No pending patient found',
  emptyText: 'There is no pending Department Received result for this date/search.',
         footNote: 'Click a test to open that exact patient test in Result Entry.',
  close: 'Close',
}

/* ---------- Result entry card ---------- */
const ENTRY = {
  title: 'Result Entry',
         empty: 'No test selected. Select a pending patient test from the list.',
  info: [
    { key: 'lab', label: 'Lab No' },
    { key: 'mr', label: 'MR No' },
    { key: 'visit', label: 'OPD / IPD No' },
    { key: 'patient', label: 'Patient' },
    { key: 'ageSex', label: 'Age / Gender' },
    { key: 'test', label: 'Test' },
  ],
  columns: ['Parameter', 'Result', 'Unit', 'Reference Range', 'Flag'],
  remarks: 'Technologist Remarks',
  remarksHint: 'Optional remarks for the pathologist',
  save: 'Save Draft',
  verify: 'Tech Verify',
  close: 'Close',
  draftTag: 'DRAFT SAVED',
}

const FLAGS = { L: 'LOW', H: 'HIGH', N: 'NORMAL' }

const ALERT = { ok: 'OK', cancel: 'Cancel' }

const MSG = {
  range: { title: 'Invalid Date Range', text: 'From Date cannot be after To Date.' },
  missing: { title: 'Result Required', text: 'Enter a result for {name}.' },
  number: { title: 'Invalid Result', text: '{name} result must be a number.' },
  verifyAsk: { title: 'Tech Verify Test?', text: '{test} of Lab No {lab} will be sent to the Pathologist screen.', ok: 'Tech Verify' },
  selected: '{test} of {lab} opened in Result Entry',
  draft: 'Draft saved for {lab}',
  verified: '{test} of {lab} tech verified',
  refreshed: 'Pending list refreshed',
}

/* Same store as the Technologist / Pathologist screens */
const STORE = 'hims_lims_tech_results'

/* Department received tests, same as the Technologist Screen (testCode = HIMS SER code; params = parameters to enter) */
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
  { id: 1, visit: 'OPD-26-1180', lab: '26-08-101-0030', mr: 'MR-000245', patientNo: 'PT-26-0245', patient: 'Ahmed Khan', age: '42 Y', gender: 'Male', testCode: '806', test: 'CBC Profile', dept: 'GENERAL HEMATOLOGY', priority: 'Routine', received: '2026-11-06T09:30', params: P.cbc },
  { id: 2, visit: 'OPD-26-1180', lab: '26-08-101-0030', mr: 'MR-000245', patientNo: 'PT-26-0245', patient: 'Ahmed Khan', age: '42 Y', gender: 'Male', testCode: '4509', test: 'Creatinine', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T09:30', params: P.crea },
  { id: 3, visit: 'OPD-26-1180', lab: '26-08-101-0030', mr: 'MR-000245', patientNo: 'PT-26-0245', patient: 'Ahmed Khan', age: '42 Y', gender: 'Male', testCode: '4513', test: 'Amylase Serum', dept: 'ROUTINE CHEMISTRY', priority: 'STAT', received: '2026-11-06T09:32', params: P.amy },
  { id: 4, visit: 'IPD-26-0441', lab: '26-08-101-0031', mr: 'MR-000312', patientNo: 'PT-26-0312', patient: 'Fatima Bibi', age: '35 Y', gender: 'Female', testCode: '809', test: 'Blood Urea Nitrogen (BUN)', dept: 'ROUTINE CHEMISTRY', priority: 'Urgent', received: '2026-11-06T10:05', params: P.bun },
  { id: 5, visit: 'IPD-26-0441', lab: '26-08-101-0031', mr: 'MR-000312', patientNo: 'PT-26-0312', patient: 'Fatima Bibi', age: '35 Y', gender: 'Female', testCode: '4517', test: 'CRP (C-Reactive Protein)', dept: 'SEROLOGY', priority: 'Routine', received: '2026-11-06T10:05', params: P.crp },
  { id: 6, visit: 'IPD-26-0441', lab: '26-08-101-0031', mr: 'MR-000312', patientNo: 'PT-26-0312', patient: 'Fatima Bibi', age: '35 Y', gender: 'Female', testCode: '4541', test: 'Lipid Profile', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T10:06', params: P.lipid },
  { id: 7, visit: 'OPD-26-1195', lab: '26-08-101-0032', mr: 'MR-000418', patientNo: 'PT-26-0418', patient: 'Usman Ali', age: '58 Y', gender: 'Male', testCode: '4514', test: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T10:20', params: P.ca },
  { id: 8, visit: 'OPD-26-1195', lab: '26-08-101-0032', mr: 'MR-000418', patientNo: 'PT-26-0418', patient: 'Usman Ali', age: '58 Y', gender: 'Male', testCode: '4510', test: 'Urea', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', received: '2026-11-06T10:20', params: P.urea },
  { id: 9, visit: 'OPD-26-1195', lab: '26-08-101-0032', mr: 'MR-000418', patientNo: 'PT-26-0418', patient: 'Usman Ali', age: '58 Y', gender: 'Male', testCode: '4534', test: 'Alpha Fetoprotein', dept: 'SPECIAL CHEMISTRY I', priority: 'Routine', received: '2026-11-06T10:21', params: P.afp },
  { id: 10, visit: 'IPD-26-0470', lab: '26-08-101-0033', mr: 'MR-000455', patientNo: 'PT-26-0455', patient: 'Bilal Ahmed', age: '61 Y', gender: 'Male', testCode: '4601', test: 'Arterial Blood Gases', dept: 'ABGS ARTERIAL BLOOD GASES', priority: 'STAT', received: '2026-11-06T10:40', params: P.abg },
  { id: 11, visit: 'IPD-26-0438', lab: '26-08-101-0024', mr: 'MR-000377', patientNo: 'PT-26-0377', patient: 'Sana Iqbal', age: '27 Y', gender: 'Female', testCode: '4602', test: 'Pleural Fluid Analysis', dept: 'BODY FLUID', priority: 'Urgent', received: '2026-11-04T15:10', params: P.fluid },
  { id: 12, visit: 'OPD-26-1088', lab: '26-08-101-0019', mr: 'MR-000301', patientNo: 'PT-26-0301', patient: 'Kashif Raza', age: '33 Y', gender: 'Male', testCode: '4603', test: 'HBsAg (ELISA)', dept: 'VIROLOGY', priority: 'Routine', received: '2026-10-29T11:45', params: P.hbsag },
]

const ICONS = {
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 4v4h4', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 20v-4h-4'],
  eraser: ['M7 21h13', 'M5 15l9-9 5 5-8 8H8z', 'M10 10l5 5'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  pointer: ['M9 11V5a2 2 0 0 1 4 0v6', 'M13 10a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2-4a2 2 0 0 1 3-2l2 2'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  check: ['M5 12l5 5 9-10'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, RANGE, LOOKUP, ENTRY, FLAGS, ALERT, MSG, STORE, TESTS, ICONS }
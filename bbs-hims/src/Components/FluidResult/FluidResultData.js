/* Fluid Examination Result (L.M.S > LIMS Result Processing > Fluid Examination Result) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · LIMS RESULT PROCESSING',
  title: 'Fluid Examination Result',
  subtitle: 'Physical examination, chemistry and microscopy of body fluids.',
}

/* Header counters: fluid results saved (by save date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'Fluid Examination Result',
  sample: 'Sample',
  sampleSub: 'LAB NO · FLUID · SPECIMEN',
  load: 'Load LAB No',
  labNo: 'LAB No',
  labNoHint: 'Enter LAB No and press Enter',
  fluidType: 'Fluid Type',
  specimen: 'Specimen',
  physical: 'Physical Examination',
  color: 'Color',
  appearance: 'Appearance',
  clot: 'Clot',
  chemistry: 'Chemistry / Microscopy',
  columns: ['Parameter', 'Machine Result', 'Final Result', 'Unit', 'Reference'],
  paramCount: '{n} PARAMETERS',
  machine: 'Machine',
  ref: 'Ref',
  noParams: 'No chemistry / microscopy parameters for this fluid type. Write the findings in Impression / Comments.',
  impression: 'Impression / Comments',
  patient: 'Patient: {patient} · {ageSex} · {mr}',
  save: 'Save Result',
  clear: 'Clear',
}

const FLUID_TYPES = ['CSF', 'Pleural', 'Ascitic', 'Synovial', 'Other']

/* Chemistry / microscopy parameters for each fluid type */
const PARAMS = {
  CSF: [
    { code: 'tlc', name: 'Total Leukocyte Count', unit: '/cumm', ref: '0 - 5' },
    { code: 'poly', name: 'Polymorphs', unit: '%', ref: '0 - 6' },
    { code: 'lymph', name: 'Lymphocytes', unit: '%', ref: '40 - 80' },
    { code: 'rbc', name: 'RBC', unit: '/cumm', ref: 'Nil' },
    { code: 'protein', name: 'Protein', unit: 'mg/dL', ref: '15 - 45' },
    { code: 'glucose', name: 'Glucose', unit: 'mg/dL', ref: '40 - 70' },
  ],
  Pleural: [
    { code: 'tlc', name: 'Total Leukocyte Count', unit: '/cumm', ref: '< 1000' },
    { code: 'poly', name: 'Polymorphs', unit: '%', ref: '-' },
    { code: 'lymph', name: 'Lymphocytes', unit: '%', ref: '-' },
    { code: 'protein', name: 'Protein', unit: 'g/dL', ref: '< 3.0' },
    { code: 'glucose', name: 'Glucose', unit: 'mg/dL', ref: '> 60' },
    { code: 'ldh', name: 'LDH', unit: 'U/L', ref: '< 200' },
  ],
  Ascitic: [
    { code: 'tlc', name: 'Total Leukocyte Count', unit: '/cumm', ref: '< 500' },
    { code: 'poly', name: 'Polymorphs', unit: '%', ref: '< 25' },
    { code: 'protein', name: 'Protein', unit: 'g/dL', ref: '< 2.5' },
    { code: 'albumin', name: 'Albumin', unit: 'g/dL', ref: '-' },
    { code: 'glucose', name: 'Glucose', unit: 'mg/dL', ref: '> 60' },
  ],
  Synovial: [
    { code: 'tlc', name: 'Total Leukocyte Count', unit: '/cumm', ref: '< 200' },
    { code: 'poly', name: 'Polymorphs', unit: '%', ref: '< 25' },
    { code: 'crystals', name: 'Crystals', unit: '', ref: 'Nil' },
    { code: 'protein', name: 'Protein', unit: 'g/dL', ref: '1 - 3' },
    { code: 'glucose', name: 'Glucose', unit: 'mg/dL', ref: '> 60' },
  ],
  Other: [],
}

/* Tag on each parameter card: cell count or chemistry */
const GROUPS = {
  tlc: 'CELLS',
  poly: 'CELLS',
  lymph: 'CELLS',
  rbc: 'CELLS',
  crystals: 'CELLS',
  protein: 'CHEM',
  glucose: 'CHEM',
  ldh: 'CHEM',
  albumin: 'CHEM',
}

const ALERT = { ok: 'OK' }

const MSG = {
  labNo: { title: 'LAB No', text: 'Enter LAB No.' },
  notFound: { title: 'Sample Not Found', text: 'No fluid sample found for LAB No {lab}.' },
  empty: { title: 'Result Required', text: 'Enter at least one Final Result or physical finding.' },
  loaded: 'LAB No {lab} loaded',
  saved: 'Fluid result saved for {lab}',
  cleared: 'Form cleared',
}

/* Saved fluid results are kept in the browser (key = LAB No) */
const STORE = 'hims_lims_fluid_results'

/* Fluid samples received (machine values come from the cell counter / chemistry analyzer) */
const SAMPLES = [
  { lab: '26-08-101-0024', mr: 'MR-000377', patient: 'Sana Iqbal', ageSex: '27 Y / Female', fluidType: 'Pleural', specimen: 'Pleural fluid, left, 40 ml', machine: { tlc: '820', protein: '3.6', glucose: '54', ldh: '310' } },
  { lab: '26-08-101-0035', mr: 'MR-000501', patient: 'Ayesha Noor', ageSex: '29 Y / Female', fluidType: 'CSF', specimen: 'CSF, lumbar puncture, 3 ml', machine: { tlc: '3', protein: '38', glucose: '58' } },
  { lab: '26-08-101-0036', mr: 'MR-000578', patient: 'Rabia Sultana', ageSex: '51 Y / Female', fluidType: 'Ascitic', specimen: 'Ascitic fluid, 60 ml', machine: { tlc: '240', protein: '1.8', albumin: '0.9', glucose: '96' } },
]

const ICONS = {
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', 'M7.5 15h9'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  eraser: ['M7 21h13', 'M5 15l9-9 5 5-8 8H8z', 'M10 10l5 5'],
  user: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M5 21a7 7 0 0 1 14 0'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, FORM, FLUID_TYPES, PARAMS, GROUPS, ALERT, MSG, STORE, SAMPLES, ICONS }
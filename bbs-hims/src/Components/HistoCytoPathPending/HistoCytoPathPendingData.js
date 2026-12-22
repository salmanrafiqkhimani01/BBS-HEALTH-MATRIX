/* B.M.S.I Pathologist Pending Reports (L.M.S > Histo / Cyto Processing > Histo/Cyto Path Pending) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · HISTO / CYTO PROCESSING',
  title: 'B.M.S.I Pathologist Pending Reports',
  subtitle: 'Cytology and histopathology cases waiting for the pathologist report.',
}

/* Header counters: pending cases of the open tab (by sample date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as the other pages) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Tabs. noLabel = header of the case number column */
const TABS = [
  { key: 'cyto', label: 'Cytology', noLabel: 'Cyto No', empty: 'No Cytology Records Found' },
  { key: 'histo', label: 'Histopathology', noLabel: 'Histo No', empty: 'No Histopathology Records Found' },
]

const SEARCH = {
  placeholder: 'Search by M.R.No, OPD No, IPD No, case no, patient or service',
  count: '{n} pending',
}

/* Table columns ({no} = Cyto No / Histo No) */
const COLUMNS = ['M.R.No', 'OPD No', 'IPD No', '{no}', 'Patient Name', 'Relative Name', 'Age', 'Service Name', 'Sample Date & Time', 'Img', 'Img', 'Img', 'Action']

const ACTION = {
  report: 'Report',
  draft: 'DRAFT',
  noImg: '—',
  viewImg: 'View image {n}',

       imgCount: '{n} img',
     images: 'Images (Img 1–3)',
     open: 'Open Report',
     hint: 'Click a case to see all details, images and the Report button.',
}

/* ---------- Report popup ---------- */
const REPORT = {
  title: '{type} Report',
  info: [
    { key: 'mr', label: 'M.R.No' },
    { key: 'no', label: 'Case No' },
    { key: 'patient', label: 'Patient' },
    { key: 'ageSex', label: 'Age / Gender' },
    { key: 'service', label: 'Service' },
    { key: 'sample', label: 'Sample Date & Time' },
  ],
  specimen: 'Specimen / Site',
  clinical: 'Clinical History',
  techNote: 'Technologist Note',
  gross: 'Gross Description',
  micro: 'Microscopic Description',
  diagnosis: 'Diagnosis / Impression',
  comments: 'Comments',
  images: 'Images',
  saveDraft: 'Save Draft',
  sign: 'Sign & Release Report',
  close: 'Close',
}

/* Image popup */
const VIEWER = {
  title: '{no} · Image {n} of {total}',
  prev: 'Previous',
  next: 'Next',
  close: 'Close',
}

const ALERT = { ok: 'OK', cancel: 'Cancel' }

/* Popup messages and toasts */
const MSG = {
  diagnosis: { title: 'Diagnosis Required', text: 'Enter Diagnosis / Impression before signing the report.' },
  micro: { title: 'Microscopy Required', text: 'Enter Microscopic Description before signing the report.' },
  signAsk: { title: 'Sign & Release Report?', text: 'Report {no} will be signed and sent to Histo/Cyto Report Printing.', ok: 'Sign & Release' },
  draftSaved: 'Draft saved for {no}',
  signed: 'Report {no} signed and released',
}

/* Report drafts and signed reports are kept in the browser */
const STORE = 'hims_lims_histo_cyto_reports'

/* Pending cases sent by Cyto Tech (imgs = number of slide images) */
const CASES = [
  {
    id: 'c1', type: 'cyto', mr: 'MR-000245', opd: 'OPD-26-1180', ipd: '', no: 'CY-26-0012', patient: 'Ahmed Khan', relative: 'S/O Abdul Karim', age: '42 Y', gender: 'Male',
    service: 'FNAC Thyroid', sampleAt: '2026-11-06T09:15', specimen: 'Thyroid nodule, right lobe (FNA)', clinical: 'Solitary thyroid nodule, 2 cm. Euthyroid.', techNote: '4 smears made, 2 Pap and 2 Giemsa.', imgs: 3,
  },
  {
    id: 'c2', type: 'cyto', mr: 'MR-000312', opd: '', ipd: 'IPD-26-0441', no: 'CY-26-0013', patient: 'Fatima Bibi', relative: 'W/O Muhammad Aslam', age: '35 Y', gender: 'Female',
    service: 'Pap Smear', sampleAt: '2026-11-05T11:40', specimen: 'Cervical smear (liquid based)', clinical: 'Routine screening. LMP 12 days back.', techNote: 'Adequate sample, LBC slide prepared.', imgs: 2,
  },
  {
    id: 'c3', type: 'cyto', mr: 'MR-000418', opd: 'OPD-26-1195', ipd: '', no: 'CY-26-0014', patient: 'Usman Ali', relative: 'S/O Ghulam Rasool', age: '58 Y', gender: 'Male',
    service: 'Pleural Fluid Cytology', sampleAt: '2026-10-28T14:05', specimen: 'Pleural fluid, left side, 50 ml', clinical: 'Left pleural effusion, weight loss.', techNote: 'Cytospin and cell block made.', imgs: 1,
  },
  {
    id: 'h1', type: 'histo', mr: 'MR-000501', opd: '', ipd: 'IPD-26-0452', no: 'HP-26-0034', patient: 'Ayesha Noor', relative: 'D/O Noor Muhammad', age: '29 Y', gender: 'Female',
    service: 'Histopathology Small Biopsy', sampleAt: '2026-11-06T08:50', specimen: 'Breast lump, left, core biopsy', clinical: 'Left breast lump, 3 cm, mobile.', techNote: '3 cores, all embedded. H&E done.', imgs: 3,
  },
  {
    id: 'h2', type: 'histo', mr: 'MR-000536', opd: 'OPD-26-1201', ipd: '', no: 'HP-26-0035', patient: 'Zahid Mehmood', relative: 'S/O Mehmood Ahmed', age: '47 Y', gender: 'Male',
    service: 'Histopathology Medium Specimen', sampleAt: '2026-11-04T16:20', specimen: 'Gall bladder (cholecystectomy)', clinical: 'Cholelithiasis, recurrent pain.', techNote: '2 blocks made from wall and neck.', imgs: 0,
  },
  {
    id: 'h3', type: 'histo', mr: 'MR-000578', opd: '', ipd: 'IPD-26-0460', no: 'HP-26-0036', patient: 'Rabia Sultana', relative: 'W/O Sultan Ali', age: '51 Y', gender: 'Female',
    service: 'Histopathology Large Specimen', sampleAt: '2026-10-30T10:10', specimen: 'Uterus with cervix (TAH)', clinical: 'Menorrhagia, fibroid uterus.', techNote: '8 blocks made. Special stains not needed.', imgs: 2,
  },
]

const ICONS = {
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  image: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 3-3 4 4', 'M15 9h.01'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  sign: ['M4 20h16', 'M5 16l9-9 3 3-9 9H5z', 'M13 8l3 3'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  left: ['M15 6l-6 6 6 6'],
  right: ['M9 6l6 6-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, TABS, SEARCH, COLUMNS, ACTION, REPORT, VIEWER, ALERT, MSG, STORE, CASES, ICONS }
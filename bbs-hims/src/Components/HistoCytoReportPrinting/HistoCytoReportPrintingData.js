/* B.M.S.I Print Reports (L.M.S > Histo / Cyto Processing > Histo/Cyto Report Printing) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · HISTO / CYTO PROCESSING',
  title: 'B.M.S.I Print Reports',
  subtitle: 'Signed cytology and histopathology reports ready to print.',
}

/* Header counters: signed reports of the open tab (by report date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Tabs. noLabel / imgLabel = column headers of the open tab */
const TABS = [
  { key: 'cyto', label: 'Cytology', noLabel: 'Cyto No', imgLabel: 'Cyto Img', empty: 'No Cytology Records Found' },
  { key: 'histo', label: 'Histopathology', noLabel: 'Histo No', imgLabel: 'Histo Img', empty: 'No Histopathology Records Found' },
]

const SEARCH = {
  placeholder: 'Search by M.R.No, OPD No, IPD No, case no, patient or service',
  count: '{n} report(s)',
}

/* Table columns ({no} = Cyto No / Histo No, {img} = Cyto Img / Histo Img) */
const COLUMNS = ['M.R.No', 'OPD No', 'IPD No', '{no}', 'Patient Name', 'Relative Name', 'Age', 'Service Name', 'Sample Date & Time', '{img}', '{img}', '{img}', 'Report']

const ACTION = {
  print: 'Print',
  printed: 'PRINTED',
  noImg: '—',
  viewImg: 'View image {n}',
       signed: 'SIGNED',
     imgCount: '{n} img',
     images: '{img} 1–3',
     open: 'Print Report',
     hint: 'Click a report to see all details, images and the Print button.',
}

/* ---------- Printed report ---------- */
const SHEET = {
  hospital: 'BBS HEALTH MATRIX',
  tagline: 'A Complete Hospital Intelligence Matrix',
  dept: 'Department of Pathology',
  title: { cyto: 'CYTOLOGY REPORT', histo: 'HISTOPATHOLOGY REPORT' },
  info: [
    { key: 'patient', label: 'Patient Name' },
    { key: 'mr', label: 'M.R.No' },
    { key: 'relative', label: 'Relative Name' },
    { key: 'ageSex', label: 'Age / Gender' },
    { key: 'visit', label: 'OPD / IPD No' },
    { key: 'no', label: 'Case No' },
    { key: 'service', label: 'Service' },
    { key: 'sample', label: 'Sample Date & Time' },
    { key: 'signedAt', label: 'Report Date & Time' },
  ],
  specimen: 'Specimen / Site',
  clinical: 'Clinical History',
  gross: 'Gross Description',
  micro: 'Microscopic Description',
  diagnosis: 'Diagnosis / Impression',
  comments: 'Comments',
  images: 'Images',
  signedBy: 'Consultant Pathologist',
  note: 'This is a computer generated report. Please correlate clinically.',
  preview: 'Report Preview',
  print: 'Print Report',
  close: 'Close',
}

const VIEWER = { title: '{no} · Image {n} of {total}', prev: 'Previous', next: 'Next', close: 'Close' }

const MSG = { printed: 'Report {no} sent to printer' }

/* Signed reports come from Histo/Cyto Path Pending; printed marks are kept here */
const REPORT_STORE = 'hims_lims_histo_cyto_reports'
const PRINT_STORE = 'hims_lims_histo_cyto_printed'

/* Same pending cases as Histo/Cyto Path Pending (shown here once signed there) */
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

/* Reports that were already signed (starting data) */
const SIGNED_SEED = [
  {
    id: 's1', type: 'cyto', mr: 'MR-000190', opd: 'OPD-26-1102', ipd: '', no: 'CY-26-0010', patient: 'Nasreen Akhtar', relative: 'W/O Akhtar Hussain', age: '44 Y', gender: 'Female',
    service: 'FNAC Breast', sampleAt: '2026-11-03T10:20', specimen: 'Breast lump, right (FNA)', clinical: 'Right breast lump, 1.5 cm.', imgs: 2,
    signedAt: '2026-11-04T12:30',
    form: { gross: '', micro: 'Smears show cohesive clusters of benign ductal cells with myoepithelial cells and bare nuclei in the background.', diagnosis: 'Benign breast lesion, consistent with fibroadenoma (C2).', comments: 'Clinical and radiological correlation advised.' },
  },
  {
    id: 's2', type: 'histo', mr: 'MR-000214', opd: '', ipd: 'IPD-26-0430', no: 'HP-26-0031', patient: 'Imran Shah', relative: 'S/O Shah Nawaz', age: '38 Y', gender: 'Male',
    service: 'Histopathology Small Biopsy', sampleAt: '2026-11-01T09:00', specimen: 'Appendix (appendectomy)', clinical: 'Acute right iliac fossa pain.', imgs: 3,
    signedAt: '2026-11-05T15:10',
    form: { gross: 'Received an appendix measuring 6 x 0.8 cm. Serosa is congested.', micro: 'Sections show transmural neutrophilic infiltrate with mucosal ulceration and serositis.', diagnosis: 'Acute suppurative appendicitis.', comments: '' },
  },
]

const ICONS = {
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  image: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 3-3 4 4', 'M15 9h.01'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h6'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  left: ['M15 6l-6 6 6 6'],
  right: ['M9 6l6 6-6 6'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, TABS, SEARCH, COLUMNS, ACTION, SHEET, VIEWER, MSG, REPORT_STORE, PRINT_STORE, CASES, SIGNED_SEED, ICONS }
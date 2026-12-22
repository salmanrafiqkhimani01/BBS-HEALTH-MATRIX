/* B.M.S.I Q.R Code (L.M.S > Histo / Cyto Processing > Histo/Cyto Barcode Printing) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · HISTO / CYTO PROCESSING',
  title: 'B.M.S.I Q.R Code',
  subtitle: 'Print Q.R code labels for cytology and bar code labels for histopathology samples.',
}

/* Header counters: samples of the open tab (by sample date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Tabs. noLabel / codeLabel = column headers, code = label type */
const TABS = [
  { key: 'cyto', label: 'Cytology', noLabel: 'Cyto No', codeLabel: 'Q.R Code', code: 'qr' },
  { key: 'histo', label: 'Histopathology', noLabel: 'Histo No', codeLabel: 'Bar Code', code: 'bar' },
]

const SEARCH = {
  placeholder: 'Search by M.R.No, OPD No, IPD No, case no, patient or service',
  count: '{n} sample(s)',
}

/* Table columns ({no} = Cyto No / Histo No, {code} = Q.R Code / Bar Code) */
const COLUMNS = ['M.R.No', 'OPD No', 'IPD No', '{no}', 'Patient Name', 'Relative Name', 'Age', 'Service Name', 'Sample Date & Time', '{code}']

const EMPTY = 'No Records Found'

const ACTION = {
  print: 'Print',
  printed: 'PRINTED',
       preview: '{code} label preview',
     open: 'Print {code} Label',
     hint: 'Click a sample to see its details, the label preview and the Print button.',
} 

/* ---------- Label preview ---------- */
const LABEL = {
  title: { qr: 'Q.R Code Label', bar: 'Bar Code Label' },
  hospital: 'BBS HEALTH MATRIX',
  copies: 'Copies',
  print: 'Print Label',
  close: 'Close',
}

const MSG = {
  copies: 'Copies must be between 1 and 20',
  printed: '{n} label(s) of {no} sent to printer',
}

/* Printed label marks are kept in the browser */
const PRINT_STORE = 'hims_lims_histo_cyto_labels'

/* Samples (same cases as Histo/Cyto Path Pending) */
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
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  qr: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h2v2h-2z', 'M18 18h2v2h-2z', 'M14 18h2'],
  barcode: ['M4 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M17 5v14', 'M20 5v14'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, TABS, SEARCH, COLUMNS, EMPTY, ACTION, LABEL, MSG, PRINT_STORE, CASES, ICONS } 
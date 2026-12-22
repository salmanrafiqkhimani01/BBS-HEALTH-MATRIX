/* Edit I.P.D Discount & Dr Share (Wards > I.P.D Discount, Dr Share) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D DISCOUNT, DR SHARE',
  title: 'Edit I.P.D Discount & Dr Share',
}

/* Header counters: patients whose services were updated (by admission date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'Edit Services',
  name: 'Patient Name',
  mr: 'MR No',
  ipd: 'IPD No',
  bed: 'Bed No',
  update: 'Update Services',
  clear: 'Clear',
}

const TABLE = {
  title: 'Patient Services',
  columns: ['S. No.', 'Doctor Name', 'Service Name', 'Service Rate', 'Dr. Share', 'Discount', 'Total Amount'],
  empty: 'Select a patient to load services.',
  grand: 'Grand Total',
  noMatch: 'No results found',
}

/* Select I.P.D No popup ({type} is filled in) */
const SEARCH = {
  close: 'Close',
  category: 'IPD Category',
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  searchPh: 'Patient no, MR no or name',
  columns: ['Action', 'Patient No', 'M.R.No', 'Patient Name', 'Relative Name', 'Age', 'Phone', 'Panel'],
  empty: 'No {type} records found.',
  selectWord: 'Select ',
  select: 'Select',
  footer: 'BBS HealthMatrix',
}

/* IPD category buttons (title = popup title for that category) */
const TYPES = [
  { key: 'ipd', label: 'IPD', icon: 'bed', title: 'Select I.P.D No' },
  { key: 'er', label: 'ER', icon: 'ambulance', title: 'Select I.P.D ER No' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand', title: 'Select I.P.D Welfare No' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth', title: 'Select I.P.D Dental No' },
]

/* Doctor dropdown in each service row */
const DOCTORS = ['SELF', 'OPD Consultation', 'ASIF ALI BURNEY (PROF)', 'FIDA HUSSAIN SHAIKH (PROF)', 'SHAMS SOLANGI', 'ADNAN BAWANI']

const DIALOG = {
  updated: '{n} service record(s) updated successfully.',
  ok: 'OK',
}

/* Saved doctor / share / discount changes are kept in the browser */
const STORE = 'hims_ipd_discounts'

/* One service line: doctor, service, rate, dr share, discount */
const svc = (service, rate = 1000, discount = 0, doctor = 'OPD Consultation') => ({ doctor, service, rate, share: 0, discount })

/* Admitted patients (admitted = yyyy-mm-dd) and their services */
const PATIENTS = [
  {
    type: 'ipd', ipdNo: 'I-2026/000004', mrNo: '2026/000090', name: 'Mr. rafey', relative: 'S/O abc', age: '22 YEARS', phone: '-', panel: 'HOSPITAL PATIENT', bed: 'BED-01', admitted: '2026-10-03',
    services: [svc('Ultrasound Abdomen And Chest', 1000, 500), svc('Ultrasound Abdomen', 1000, 500), svc('Ultrasound Anomaly', 1000, 500)],
  },
  {
    type: 'ipd', ipdNo: 'I-2026/000003', mrNo: '2026/000084', name: 'Mr. ABC', relative: 'S/O DEF', age: '22 YEARS', phone: '03216489789', panel: 'HOSPITAL PATIENT', bed: 'BED-03', admitted: '2026-09-30',
    services: [svc('Consultant Visit', 2000, 0, 'ADNAN BAWANI'), svc('Nursing Care (Per Day)', 1500)],
  },
  {
    type: 'ipd', ipdNo: 'I-2026/000002', mrNo: '2026/000083', name: 'Mr. WASEEM', relative: 'S/O DILDAR', age: '22 YEARS', phone: '-', panel: 'HOSPITAL PATIENT', bed: 'ICU-01', admitted: '2026-09-29',
    services: [svc('MRI Brain Plain Contrast'), svc('Bone X-Ray')],
  },
  {
    type: 'ipd', ipdNo: 'I-2026/000001', mrNo: '2026/000071', name: 'Mr. UZAIR KHAN', relative: 'S/O ARIF KHAN', age: '22 YEARS', phone: '03215648978', panel: 'HOSPITAL PATIENT', bed: 'ICU-01', admitted: '2026-09-28',
    services: [svc('Oxygen (Per Hour)', 300), svc('Nebulization', 400)],
  },
]

const ICONS = {
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M4 20l4-4h5a2 2 0 0 0 0-4h-3', 'M15 14l4-2'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 5 2 8 .5 3 1 5.5 2.5 5.5S9.5 17 12 17s2.5 4 4.5 4 2-2.5 2.5-5.5c.5-3 2-5 2-8C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  down: ['M6 9l6 6 6-6'],
  up: ['M6 15l6-6 6 6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, ECG, FORM, TABLE, SEARCH, TYPES, DOCTORS, DIALOG, STORE, PATIENTS, ICONS }
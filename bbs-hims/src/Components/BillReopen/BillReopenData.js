/* Un-Discharge Patient (Wards > I.P.D Services > Bill Reopen) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D SERVICES',
  title: 'Un-Discharge Patient',
}

/* Header counters: discharged patients in the list (by discharge date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FILTERS = {
  title: 'Search Filters',
  type: 'Patient Type',
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  searchPh: 'MR No, IPD No, bill or patient',
}

/* Patient type buttons */
const TYPES = [
  { key: 'all', label: 'ALL', icon: 'users' },
  { key: 'ipd', label: 'IPD', icon: 'bed' },
  { key: 'er', label: 'ER', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

const TABLE = {
  title: 'Un-Discharged Patients',
  columns: ['MR No', 'IPD No', 'Bill No', 'Admission', 'Discharge', 'Patient', 'Ward', 'Floor', 'Sub-Ward', 'Panel', 'Bed', 'Un-Discharge'],
  empty: 'No discharged patient record found.',
  unDis: 'Un-Dis',
}

/* Un-Discharge Patient popup */
const POPUP = {
  title: 'Un-Discharge Patient',
  close: 'Close',
  summary: 'Patient Summary',
  ipd: 'I.P.D No',
  mr: 'M.R. No',
  wardFloor: 'Ward / Floor',
  bed: 'Bed',
  status: 'Status',
  discharged: 'Discharged',
  patientInfo: 'Patient Information',
  name: 'Patient Name',
  father: 'Father / Husband Name',
  panel: 'Panel / Corporate',
  admission: 'Admission Date',
  wardInfo: 'Ward & Discharge Information',
  billNo: 'Bill No',
  dischargeDate: 'Discharge Date',
  ward: 'Ward',
  floor: 'Floor',
  subWard: 'Sub-Ward',
  bedStatus: 'Bed Status',
  closeBtn: 'Close',
  refresh: 'Refresh Details',
  save: 'Save',
  footer: 'BBS HealthMatrix',
}

/* Confirm and success messages ({ipd} and {bed} are filled in) */
const DIALOG = {
  confirmTitle: 'Confirm Un-Discharge',
  confirmText: 'Un-discharge {ipd} and assign {bed}?',
  yes: 'Yes, Un-Discharge',
  cancel: 'Cancel',
  successTitle: 'Un-Discharge Successful',
  successText: 'Patient successfully un-discharged.',
  ok: 'OK',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Rows un-discharged from this page are kept in the browser */
const STORE = 'hims_bill_reopened'

/* Fields that are the same for every sample patient */
const COMMON = { panel: 'HOSPITAL PATIENT', relation: 'S/O', bedStatus: 'Available' }

/* Discharged patients. admission / discharge = "yyyy-mm-dd hh:mm" (24 hour) */
const PATIENTS = [
  { ...COMMON, id: 'r1', type: 'er', mrNo: '2026/000083', ipdNo: 'E-2026/000001', billNo: 'IPDB-2026/001157', admission: '2026-09-29 22:02', discharge: '2026-10-28 11:42', patient: 'MR. WASEEM', relative: 'DILDAR', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'L-01' },
  { ...COMMON, id: 'r2', type: 'ipd', mrNo: '2026/000090', ipdNo: 'I-2026/000004', billNo: 'IPDB-2026/000758', admission: '2026-10-03 11:26', discharge: '2026-10-20 19:50', patient: 'MR. RAFEY', relative: 'ABC', ward: 'Gynea and Obstetrics', floor: '1ST FLOOR', subWard: 'HDU', bed: 'BED-01' },
  { ...COMMON, id: 'r3', type: 'welfare', mrNo: '2026/000089', ipdNo: 'W-2026/000002', billNo: 'IPDB-2026/001277', admission: '2026-10-01 14:08', discharge: '2026-10-01 14:16', patient: 'MR. WASEEM', relative: 'DILDAR', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'ICU-01' },
  { ...COMMON, id: 'r4', type: 'ipd', mrNo: '2026/000084', ipdNo: 'I-2026/000003', billNo: 'IPDB-2026/000874', admission: '2026-09-30 15:38', discharge: '2026-09-30 15:39', patient: 'MR. ABC', relative: 'DEF', ward: 'Gynea and Obstetrics', floor: '1ST FLOOR', subWard: 'HDU', bed: 'BED-03' },
  { ...COMMON, id: 'r5', type: 'ipd', mrNo: '2026/000083', ipdNo: 'I-2026/000002', billNo: 'IPDB-2026/000873', admission: '2026-09-29 22:04', discharge: '2026-09-30 14:21', patient: 'MR. WASEEM', relative: 'DILDAR', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'ICU-01' },
  { ...COMMON, id: 'r6', type: 'welfare', mrNo: '2026/000082', ipdNo: 'W-2026/000001', billNo: 'IPDB-2026/001215', admission: '2026-09-29 15:28', discharge: '2026-09-29 16:51', patient: 'MR. REWQERERWERW', relative: 'ABC', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'ICU-01' },
  { ...COMMON, id: 'r7', type: 'ipd', mrNo: '2026/000071', ipdNo: 'I-2026/000001', billNo: 'IPDB-2026/000448', admission: '2026-09-28 20:03', discharge: '2026-09-28 20:05', patient: 'MR. UZAIR KHAN', relative: 'ARIF KHAN', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'ICU-01' },
]

const ICONS = {
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21a7 7 0 0 1 14 0', 'M16 3.5a4 4 0 0 1 0 7', 'M18 14a6 6 0 0 1 4 7'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M4 20l4-4h5a2 2 0 0 0 0-4h-3', 'M15 14l4-2'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 5 2 8 .5 3 1 5.5 2.5 5.5S9.5 17 12 17s2.5 4 4.5 4 2-2.5 2.5-5.5c.5-3 2-5 2-8C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  idCard: ['M3 5h18v14H3z', 'M9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M5.5 16a3.5 3.5 0 0 1 7 0', 'M15 9h3', 'M15 13h3'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  hospital: ['M4 21V5h16v16', 'M2 21h20', 'M12 8v6', 'M9 11h6', 'M9 21v-3h6v3'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  upload: ['M12 16V4', 'M7 9l5-5 5 5', 'M4 20h16'],
  check: ['M5 12l5 5L20 7'],
  question: ['M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15', 'M12 19h.01'],
}

export { PAGE, COUNTERS, ECG, FILTERS, TYPES, TABLE, POPUP, DIALOG, MONTHS, STORE, PATIENTS, ICONS }
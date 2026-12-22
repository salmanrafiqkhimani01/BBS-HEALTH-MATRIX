/* Duplicate Final Bill Printing (Wards > I.P.D Services > Final Discharges) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D SERVICES',
  title: 'Duplicate Final Bill Printing',
}

/* Header counters: discharged patients (by discharge date) */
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
  title: 'Discharged Patients',
  columns: ['MR No', 'IPD No', 'Bill No', 'Admission', 'Discharge', 'Patient', 'Relation', 'Ward', 'Floor', 'Sub-Ward', 'Panel', 'Bed', 'Dis/Summary', 'Detail Bill', 'Summary Bill'],
  empty: 'No discharged patient record found.',
  disSummary: 'Dis Summary',
  detailReport: 'Dis Detail Report',
  summaryReport: 'Dis Summary Report',
}

/* Shared report texts */
const REPORT = {
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  printed: 'Printed:',
  page: 'Page 1 of 1',
  dash: '-',
}

/* Discharge summary PDF */
const SUMMARY = {
  file: 'DISCHARGE_SUMMARY',
  heading: 'DISCHARGE SUMMARY',
  patient: 'Patient',
  age: 'Age',
  gender: 'Gender',
  ipd: 'IPD No',
  mr: 'MR No',
  contact: 'Contact',
  admission: 'Admission',
  discharge: 'Discharge',
  consultant: 'Consultant',
  department: 'Department',
  bed: 'Bed',
  room: 'Room',
  address: 'Address',
  /* tall = a bigger empty box */
  sections: [
    { key: 'provisional', label: 'PROVISIONAL DIAGNOSIS' },
    { key: 'associated', label: 'ASSOCIATED DIAGNOSIS' },
    { key: 'clinical', label: 'BRIEF CLINICAL SUMMARY', tall: true },
    { key: 'treatment', label: 'TREATMENT DURING HOSPITALIZATION', tall: true },
    { key: 'investigations', label: 'RELEVANT INVESTIGATIONS', tall: true },
    { key: 'operation', label: 'DATE / DETAILS OF OPERATION OR PROCEDURE' },
    { key: 'findings', label: 'PROCEDURE / OPERATION FINDINGS' },
    { key: 'condition', label: 'CONDITION ON DISCHARGE' },
    { key: 'medication', label: 'MEDICATION ON DISCHARGE', tall: true },
    { key: 'instructions', label: 'DISCHARGE INSTRUCTIONS', tall: true },
    { key: 'opd', label: 'OPD FOLLOW-UP' },
    { key: 'lab', label: 'LABORATORY FOLLOW-UP' },
  ],
}

/* Final bill PDFs (Detail = FINAL BILL, Summary = DISCHARGE BILL) */
const BILL = {
  detailFile: 'IPD_DISCHARGE_DETAILS',
  summaryFile: 'IPD_DISCHARGE_BILL',
  detailHeading: 'FINAL BILL',
  summaryHeading: 'DISCHARGE BILL',
  patientInfo: 'PATIENT INFORMATION',
  billInfo: 'ADMISSION / BILL INFORMATION',
  patient: 'Patient',
  mr: 'MR No',
  ageSex: 'Age / Sex',
  phone: 'Phone',
  wardBed: 'Ward / Bed',
  consultant: 'Consultant',
  billNo: 'Bill No',
  billDate: 'Bill Date',
  ipd: 'IPD No',
  admitted: 'Admitted',
  discharged: 'Discharged',
  stay: 'Stay',
  days: 'day(s)',
  panel: 'Panel',
  details: 'BILL DETAILS',
  detailCols: ['Particulars', 'Qty', 'Rate', 'Discount', 'Amount'],
  visits: 'CONSULTANT VISITS',
  visitCols: ['Consultant', 'Visit Date', 'Visits'],
  totalVisits: 'GRAND TOTAL VISITS',
  payments: 'PAYMENT DETAILS / COLLECTION STATUS',
  paymentCols: ['Slip No', 'Date', 'Time', 'Status', 'User Name', 'Discount', 'Amount'],
  status: 'DISCHARGE STATUS',
  type: 'Type',
  condition: 'Condition',
  approvedBy: 'Approved by',
  preparedBy: 'Prepared by',
  statusLabel: 'Status',
  note: 'Payments are positive; refunds are negative.',
  summary: 'BILL SUMMARY',
  services: 'Services Amount',
  discount: 'Discount',
  netBill: 'Net Bill',
  advance: 'Advanced / Cash Collected',
  received: 'Net Amount Received',
  refundable: 'Refundable Amount',
  payable: 'Payable',
  signature: 'Prepared by:',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Bill lines of Mr. Waseem (E-2026/000001). group = the line it joins on the Summary Bill */
const WASEEM_ITEMS = [
  { name: 'ICU-01', qty: 1, rate: 1000 },
  { name: 'L-01', qty: 28, rate: 1000 },
  { name: 'MRI Brain Plain and M.R.A', group: 'MRI', qty: 1, rate: 1000 },
  { name: 'MRI Brain Plain Contrast', group: 'MRI', qty: 1, rate: 1000 },
  { name: 'MRI Cervical Spine Plain & Myelography', group: 'MRI', qty: 1, rate: 1000 },
  { name: 'Ankle X-Ray', group: 'X-RAY', qty: 1, rate: 50 },
  { name: 'Bone X-Ray', group: 'X-RAY', qty: 1, rate: 1000 },
  { name: 'Bone X-Ray', group: 'X-RAY', qty: 1, rate: 1000 },
  { name: 'Dental X-Ray', group: 'X-RAY', qty: 2, rate: 1000 },
]

/* Fields that are the same for every sample patient */
const COMMON = {
  panel: 'HOSPITAL PATIENT', relation: 'S/O', gender: 'Male', phone: '', address: '', visits: [], payments: [], summary: null,
  dischargeType: 'Normal Discharge', condition: 'Stable', approvedBy: 'ASIF ALI BURNEY (PROF)', preparedBy: 'UZAIR KHAN',
}

/* Discharged patients. admission / discharge = "yyyy-mm-dd hh:mm" (24 hour) */
const PATIENTS = [
  {
    ...COMMON, id: 'd1', type: 'er', mrNo: '2026/000083', ipdNo: 'E-2026/000001', billNo: 'IPDB-2026/001157', admission: '2026-09-29 22:02', discharge: '2026-10-28 11:42',
    patient: 'MR. WASEEM', printName: 'WASEEM (hgfhgf - jyhgfhgfh)', relative: 'DILDAR', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'L-01',
    age: '22 Years', consultant: 'SUHAIL SOOMRO', items: WASEEM_ITEMS,
  },
  {
    ...COMMON, id: 'd2', type: 'ipd', mrNo: '2026/000090', ipdNo: 'I-2026/000004', billNo: 'IPDB-2026/000758', admission: '2026-10-03 11:26', discharge: '2026-10-20 19:50',
    patient: 'MR. RAFEY', printName: 'RAFEY', relative: 'ABC', ward: 'Gynea and Obstetrics', floor: '1ST FLOOR', subWard: 'HDU', bed: 'BED-01',
    age: '22 Years', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', items: [{ name: 'BED-01', qty: 17, rate: 1000 }],
  },
  {
    ...COMMON, id: 'd3', type: 'welfare', mrNo: '2026/000089', ipdNo: 'W-2026/000002', billNo: 'IPDB-2026/001277', admission: '2026-10-01 14:08', discharge: '2026-10-01 14:16',
    patient: 'MR. WASEEM', printName: 'WASEEM', relative: 'DILDAR', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'ICU-01',
    age: '22 Years', consultant: 'SUHAIL SOOMRO', items: [{ name: 'ICU-01', qty: 1, rate: 1000 }],
  },
  {
    ...COMMON, id: 'd4', type: 'ipd', mrNo: '2026/000084', ipdNo: 'I-2026/000003', billNo: 'IPDB-2026/000874', admission: '2026-09-30 15:38', discharge: '2026-09-30 15:39',
    patient: 'MR. ABC', printName: 'ABC', relative: 'DEF', ward: 'Gynea and Obstetrics', floor: '1ST FLOOR', subWard: 'HDU', bed: 'BED-03',
    age: '30 Years', consultant: 'ADNAN BAWANI', items: [{ name: 'BED-03', qty: 1, rate: 1000 }],
  },
  {
    ...COMMON, id: 'd5', type: 'ipd', mrNo: '2026/000083', ipdNo: 'I-2026/000002', billNo: 'IPDB-2026/000690', admission: '2026-09-29 22:04', discharge: '2026-09-30 14:21',
    patient: 'MR. WASEEM', printName: 'WASEEM', relative: 'DILDAR', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', bed: 'ICU-01',
    age: '22 Years', consultant: 'SUHAIL SOOMRO', items: [{ name: 'ICU-01', qty: 1, rate: 1000 }],
  },
]

const ICONS = {
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21a7 7 0 0 1 14 0', 'M16 3.5a4 4 0 0 1 0 7', 'M18 14a6 6 0 0 1 4 7'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M4 20l4-4h5a2 2 0 0 0 0-4h-3', 'M15 14l4-2'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 5 2 8 .5 3 1 5.5 2.5 5.5S9.5 17 12 17s2.5 4 4.5 4 2-2.5 2.5-5.5c.5-3 2-5 2-8C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  print: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
}

export { PAGE, COUNTERS, ECG, FILTERS, TYPES, TABLE, REPORT, SUMMARY, BILL, MONTHS, PATIENTS, ICONS }
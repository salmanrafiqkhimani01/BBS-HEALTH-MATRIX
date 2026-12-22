/* Patient Pending I.P.D Billing (Wards > I.P.D Services > Pending Discharges) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D SERVICES',
  title: 'Patient Pending I.P.D Billing',
}

/* Header counters: pending patients (by admission date) */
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
  title: 'Pending Patients',
  columns: ['MR No', 'IPD No', 'Admission', 'Discharge', 'Patient', 'Relation', 'Ward', 'Floor', 'Sub-Ward', 'Panel', 'Bed', 'A.Form', 'Wrist Band', 'P.Bill'],
  empty: 'No pending patient record found.',
  formPrint: 'Form Print',
  wristBand: 'Wrist Band',
  discharge: 'Discharge',
}

/* Message popup after pressing Discharge */
const DIALOG = {
  ok: 'OK',
  error: { title: 'Discharge Error', text: 'Unable to discharge the patient.' },
  success: { ok: true, title: 'Patient Discharged', text: 'The patient has been discharged successfully.' },
  printError: { title: 'Print Error', text: 'Unable to create the wrist band.' },
}

/* Admission card PDF (Form Print) */
const CARD = {
  file: 'Admission_form',
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  heading: 'ADMISSION CARD',
  ipd: 'IPD #:',
  date: 'Date:',
  mr: 'MR NO #:',
  patientInfo: 'PATIENT INFORMATION',
  name: 'Patient Name',
  relation: 'Relation',
  gender: 'Gender',
  age: 'Age',
  mobile: 'Mobile',
  address: 'Address',
  cnic: 'CNIC',
  status: 'Status',
  admitted: 'Admitted',
  consultant: 'Consultant Name',
  wardBed: 'Ward / Bed',
  panel: 'Panel / Corporate',
  acknowledgement: 'ACKNOWLEDGEMENT',
  points: [
    '1. AUTHORIZATION FOR MEDICAL AND SURGICAL TREATMENT: I hereby authorize the physician or physician in-charge of the patient to diagnose and administer treatment as deemed necessary.',
    '2. I understand that hospital rules and regulations shall be followed during admission and treatment.',
    '3. I accept responsibility for payment of hospital charges, medicines, investigations, procedures and other services rendered during admission.',
  ],
  attendant: 'AUTHORIZED / ATTENDANT INFORMATION',
  authPerson: 'Authorization Person',
  telephone: 'Telephone',
  checks: ['Wrist Band', 'CNIC Verified', 'Patient Kit', 'Admission Form'],
  officer: 'Admission Officer',
  printedOn: 'Printed On:',
  printedBy: 'Printed By:',
  user: 'UZAIR KHAN',
}

/* Wrist band PDF */
const BAND = {
  file: 'WRIST_BAND',
  patient: 'PATIENT',
  mr: 'MR',
  sex: 'SEX',
  dob: 'DOB',
  age: 'AGE',
  ipd: 'IPD',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* IPD rows discharged from this page are kept in the browser */
const STORE = 'hims_pending_discharged'

/* Kin / attendant details used on the admission card */
const KIN_ABC = { name: 'abc', cnic: '11111-1111111-1', address: 'abc', phone: '03332684473', relation: 'abc' }
const KIN_KHAN = { name: 'KHAN', cnic: '42201-1234567-1', address: 'Gulshan-e-Iqbal, Karachi', phone: '03001234567', relation: 'Father' }
const KIN_ARIF = { name: 'ARIF KHAN', cnic: '42101-7654321-3', address: 'North Nazimabad, Karachi', phone: '03217654321', relation: 'Father' }

/* Pending patients. admission / discharge = "yyyy-mm-dd hh:mm" (24 hour).
   billCleared = final bill paid; only then can the patient be discharged. */
const PATIENTS = [
  {
    id: 'p1', type: 'welfare', mrNo: '2026/000090', ipdNo: 'W-2026/000003', billNo: '', admission: '2026-10-01 15:07', discharge: '',
    patient: 'MR. RAFEY', relation: 'S/O', relative: 'ABC', ward: 'ONCOLOGY', floor: '1ST FLOOR', subWard: 'Private AC Room', panel: 'HOSPITAL PATIENT', bed: '', bedNo: '26',
    gender: 'Male', age: '22 Years', dob: '2026-09-30', mobile: '', address: 'rtrtrttt', cnic: '', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', branch: 'BBS-WORK', kin: KIN_ABC, billCleared: false,
  },
  {
    id: 'p2', type: 'welfare', mrNo: '2026/000090', ipdNo: 'W-2026/000003', billNo: '', admission: '2026-10-01 15:07', discharge: '',
    patient: 'MR. RAFEY', relation: 'S/O', relative: 'ABC', ward: 'ONCOLOGY', floor: 'GROUND FLOOR', subWard: 'ICU', panel: 'HOSPITAL PATIENT', bed: 'ICU-01', bedNo: 'ICU-01',
    gender: 'Male', age: '22 Years', dob: '2026-09-30', mobile: '', address: 'rtrtrttt', cnic: '', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', branch: 'BBS-WORK', kin: KIN_ABC, billCleared: false,
  },
  {
    id: 'p3', type: 'ipd', mrNo: '2026/000106', ipdNo: 'I-2026/000008', billNo: '', admission: '2026-10-19 13:17', discharge: '',
    patient: 'MR. HUSAIN', relation: 'S/O', relative: 'KHAN', ward: 'Gynea and Obstetrics', floor: '1ST FLOOR', subWard: 'HDU', panel: 'HOSPITAL PATIENT', bed: 'BED-04', bedNo: 'BED-04',
    gender: 'Male', age: '35 Years', dob: '1991-03-12', mobile: '03001234567', address: 'Gulshan-e-Iqbal, Karachi', cnic: '42201-1234567-1', consultant: 'ADNAN BAWANI', branch: 'BBS-WORK', kin: KIN_KHAN, billCleared: false,
  },
  {
    id: 'p4', type: 'ipd', mrNo: '2026/000106', ipdNo: 'I-2026/000008', billNo: '', admission: '2026-10-19 13:17', discharge: '',
    patient: 'MR. HUSAIN', relation: 'S/O', relative: 'KHAN', ward: 'Gynea and Obstetrics', floor: 'tt', subWard: 'tt', panel: 'HOSPITAL PATIENT', bed: '', bedNo: 'T-01',
    gender: 'Male', age: '35 Years', dob: '1991-03-12', mobile: '03001234567', address: 'Gulshan-e-Iqbal, Karachi', cnic: '42201-1234567-1', consultant: 'ADNAN BAWANI', branch: 'BBS-WORK', kin: KIN_KHAN, billCleared: false,
  },
  {
    id: 'p5', type: 'ipd', mrNo: '2026/000110', ipdNo: 'I-2026/000007', billNo: '', admission: '2026-10-19 12:31', discharge: '',
    patient: 'MR. UZAIR KHAN', relation: 'S/O', relative: 'ARIF KHAN', ward: 'Gynea and Obstetrics', floor: '1ST FLOOR', subWard: 'HDU', panel: 'PIA', bed: 'BED-05', bedNo: 'BED-05',
    gender: 'Male', age: '28 Years', dob: '1998-07-04', mobile: '03217654321', address: 'North Nazimabad, Karachi', cnic: '42101-7654321-3', consultant: 'SHAMS SOLANGI', branch: 'BBS-WORK', kin: KIN_ARIF, billCleared: false,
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
  tag: ['M3 9h18v6H3z', 'M7 9v6', 'M17 12h.01'],
  exit: ['M14 4h5v16h-5', 'M10 8l-4 4 4 4', 'M6 12h10'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, ECG, FILTERS, TYPES, TABLE, DIALOG, CARD, BAND, MONTHS, STORE, PATIENTS, ICONS }
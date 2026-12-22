const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D/I.P.D/E.R (CASH RECEVING)',
  title: 'Cash Received Form',
  tillLabel: 'TILL BALANCE (CASH)',
  currency: 'PKR',
}

const FORM_TEXT = {
  title: 'Cash Received Form',
  receivingType: 'Receiving Type',
  billType: 'Bill Type',
  lookupType: 'Lookup Type',
  billNo: 'Bill No',
  mrNo: 'M.R.No',
  name: 'Name',
  status: 'Status',
  refNo: 'Ref / Slip No',
  refHint: 'Card / Transaction ID',
  remarks: 'Remarks',
  searchBtn: 'Search',
}

/* IPD / OPD switch */
const RECEIVING_TYPES = [
  { key: 'ipd', label: 'IPD', icon: 'bed' },
  { key: 'opd', label: 'OPD', icon: 'user' },
]

/* Bill Type list for each receiving type */
const BILL_TYPES = {
  ipd: ['None', 'Advanced', 'Late/Outstanding Bill', 'Final Bill/Payment'],
  opd: ['O.P.D Registration'],
}

/* Lookup buttons: label = button text, field = label of the number box (and popup title) */
const LOOKUP_TYPES = {
  ipd: [
    { key: 'ipdLook', label: 'IPD LOOK', field: 'I.P.D No', icon: 'bed' },
    { key: 'ipdEr', label: 'IPD ER', field: 'I.P.D E.R No', icon: 'ambulance' },
    { key: 'ipdWelfare', label: 'IPD WELFARE', field: 'I.P.D Welfare No', icon: 'hand' },
  ],
  opd: [
    { key: 'opdLook', label: 'OPD LOOK', field: 'O.P.D No', icon: 'stethoscope' },
    { key: 'opdEr', label: 'OPD ER', field: 'O.P.D E.R No', icon: 'ambulance' },
    { key: 'opdWelfare', label: 'OPD WELFARE', field: 'O.P.D Welfare No', icon: 'hand' },
    { key: 'opdDental', label: 'OPD DENTAL', field: 'O.P.D Dental No', icon: 'tooth' },
  ],
}

const STATUSES = ['Cash', 'Refund/Return', 'Discount', 'Online', 'JazzCash', 'EasyPaisa', 'Debit Card', 'Credit Card']

/* Status that gives money back (shown as minus in the till) */
const REFUND_STATUS = 'Refund/Return'
/* Status that adds to the cash till */
const CASH_STATUS = 'Cash'

/* Amount boxes */
const AMOUNTS = {
  total: 'Total Amount',
  discount: 'Discount',
  drShare: 'Dr. Share',
  privateShare: 'Private. Share',
  received: 'Received Amount',
  rece: 'Rece Amount',
  refund: 'Refund Amount',
}

const BUTTONS = {
  save: 'Save',
  clear: 'Clear',
  print: 'Print',
}

/* ---------- Services Details ---------- */
const SERVICES = {
  title: 'Services Details',
  columns: [
    { key: 'name', label: 'Service Name' },
    { key: 'qty', label: 'Qty', num: true },
    { key: 'disc', label: 'Disc', num: true },
    { key: 'amount', label: 'Amount', num: true },
  ],
  empty: 'No service / receipt added.',
}

/* ---------- Payment History ---------- */
const HISTORY = {
  title: 'Payment History',
  columns: [
    { key: 'mrNo', label: 'M.R#' },
    { key: 'stat', label: 'Stat' },
    { key: 'pNo', label: 'P.No' },
    { key: 'crNo', label: 'C.R#' },
    { key: 'date', label: 'Date' },
    { key: 'type', label: 'Type' },
    { key: 'disc', label: 'Disc', num: true },
    { key: 'amount', label: 'Amount', num: true },
    { key: 'user', label: 'User' },
    { key: 'print', label: 'Print' },
  ],
  empty: 'No payment history found.',
}

/* Logged-in user written on new receipts */
const CURRENT_USER = 'HIMS'

/* ---------- Search popups ---------- */
const POPUP = {
  searchPrefix: 'Search',
  from: 'From Date:',
  to: 'To Date:',
  search: 'Search',
  emptyPrefix: 'No',
  emptySuffix: 'records found.',
  select: 'Select',
  close: 'Close',
  footer: 'BBS HealthMatrix',
}

/* Patient popup columns ("no" column takes its label from the lookup field) */
const PATIENT_COLUMNS = [
  { key: 'action', label: 'Action' },
  { key: 'no', label: '' },
  { key: 'mrNo', label: 'M.R.No' },
  { key: 'name', label: 'Patient Name' },
  { key: 'relationName', label: 'Relative Name' },
  { key: 'age', label: 'Age' },
  { key: 'cnic', label: 'CNIC' },
  { key: 'phone', label: 'Phone' },
]

const BILL_COLUMNS = [
  { key: 'action', label: 'Action' },
  { key: 'billNo', label: 'Bill No' },
  { key: 'no', label: 'I.P.D No' },
  { key: 'mrNo', label: 'M.R.No' },
  { key: 'name', label: 'Patient Name' },
  { key: 'date', label: 'Bill Date' },
  { key: 'billTotal', label: 'Amount' },
]

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  noPatient: 'Please select patient first.',
  noAmount: 'Received Amount is required.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this cash receiving?',
  nameLabel: 'PATIENT NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
  savedToast: 'Cash received successfully',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample patients (date = days from today, so the popups always have records) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* lookup = LOOKUP_TYPES key, services = unpaid services, history = old receipts */
const PATIENTS = [
  {
    id: 1,
    lookup: 'ipdLook',
    no: 'I-26-10-0412',
    billNo: 'B-26-0098',
    mrNo: '2026/000095',
    name: 'Mr. ZARAK KHAN',
    relationName: 'GUL KHAN',
    age: '26 Years',
    cnic: '53404-5446448-4',
    phone: '03413409279',
    date: daysAgo(0),
    services: [
      { name: 'Room Charges (General Ward)', qty: 3, disc: 0, amount: 4500, drShare: 0, privateShare: 0 },
      { name: 'Consultant Visit', qty: 2, disc: 200, amount: 3000, drShare: 1500, privateShare: 0 },
      { name: 'CBC', qty: 1, disc: 0, amount: 800, drShare: 0, privateShare: 200 },
    ],
    history: [
      { mrNo: '2026/000095', stat: 'Cash', pNo: 'I-26-10-0412', crNo: 'CR-000118', date: daysAgo(2), type: 'Advanced', disc: 0, amount: 5000, user: 'HIMS' },
    ],
  },
  {
    id: 2,
    lookup: 'ipdEr',
    no: 'IE-26-10-0057',
    billNo: 'B-26-0101',
    mrNo: '2026/000101',
    name: 'Mrs. AYESHA BIBI',
    relationName: 'IMRAN KHAN',
    age: '32 Years',
    cnic: '42201-7654321-2',
    phone: '03117654321',
    date: daysAgo(0),
    services: [
      { name: 'E.R Charges', qty: 1, disc: 0, amount: 1500, drShare: 500, privateShare: 0 },
      { name: 'Injection Charges', qty: 2, disc: 0, amount: 400, drShare: 0, privateShare: 0 },
    ],
    history: [],
  },
  {
    id: 3,
    lookup: 'ipdWelfare',
    no: 'IW-26-10-0011',
    billNo: 'B-26-0102',
    mrNo: '2026/000079',
    name: 'Miss SANA TARIQ',
    relationName: 'TARIQ MEHMOOD',
    age: '24 Years',
    cnic: '45504-1122334-6',
    phone: '03331122334',
    date: daysAgo(0),
    services: [{ name: 'Welfare Bed Charges', qty: 2, disc: 1000, amount: 2000, drShare: 0, privateShare: 0 }],
    history: [],
  },
  {
    id: 4,
    lookup: 'opdLook',
    no: 'O-26-10-3712',
    billNo: '',
    mrNo: '2026/000095',
    name: 'Mr. ZARAK KHAN',
    relationName: 'GUL KHAN',
    age: '26 Years',
    cnic: '53404-5446448-4',
    phone: '03413409279',
    date: daysAgo(0),
    services: [{ name: 'Consultation/FollowUp', qty: 1, disc: 0, amount: 1000, drShare: 700, privateShare: 0 }],
    history: [],
  },
  {
    id: 5,
    lookup: 'opdEr',
    no: 'OE-26-10-0230',
    billNo: '',
    mrNo: '2026/000102',
    name: 'Master HAMZA RAZA',
    relationName: 'RAZA HUSSAIN',
    age: '8 Years',
    cnic: '',
    phone: '03215550001',
    date: daysAgo(0),
    services: [
      { name: 'E.R Consultation', qty: 1, disc: 0, amount: 800, drShare: 400, privateShare: 0 },
      { name: 'Dressing', qty: 1, disc: 0, amount: 300, drShare: 0, privateShare: 0 },
    ],
    history: [],
  },
  {
    id: 6,
    lookup: 'opdDental',
    no: 'OD-26-10-0019',
    billNo: '',
    mrNo: '2026/000088',
    name: 'Mr. ABDUL REHMAN',
    relationName: 'ABDUL KARIM',
    age: '67 Years',
    cnic: '45502-3456789-7',
    phone: '03453456789',
    date: daysAgo(0),
    services: [{ name: 'Tooth Extraction', qty: 1, disc: 0, amount: 2500, drShare: 1200, privateShare: 300 }],
    history: [],
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  cash: ['M3 6h18v12H3z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 9v.01', 'M18 15v.01'],
  percent: ['M19 5L5 19', 'M7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  history: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5', 'M12 8v4l3 2'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a2 2 0 1 0 0-.01'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h4l5-2a2 2 0 0 1 2 3l-5 3H7'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a5 5 0 0 0 10 0v-2', 'M20 12a2 2 0 1 0 0 .01'],
  tooth: ['M7 3c-2 0-3 2-3 4 0 3 1 5 2 8l1 6h2l1-5h4l1 5h2l1-6c1-3 2-5 2-8 0-2-1-4-3-4-2 0-3 1-5 1S9 3 7 3z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  eraser: ['M16 3l5 5-11 11H5l-2-2z', 'M9 9l6 6', 'M10 21h11'],
  print: ['M7 8V3h10v5', 'M5 8h14v8H5z', 'M7 14h10v7H7z'],
  check: ['M5 12l5 5L20 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
}

export {
  PAGE,
  FORM_TEXT,
  RECEIVING_TYPES,
  BILL_TYPES,
  LOOKUP_TYPES,
  STATUSES,
  REFUND_STATUS,
  CASH_STATUS,
  AMOUNTS,
  BUTTONS,
  SERVICES,
  HISTORY,
  CURRENT_USER,
  POPUP,
  PATIENT_COLUMNS,
  BILL_COLUMNS,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  ICONS,
}
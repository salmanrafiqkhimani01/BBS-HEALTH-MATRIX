/* IPD Final Billing popup (opens from the bed panel "Final Billing" button) + printed bills */
const FINAL = {
  title: 'IPD FINAL BILLING',
  subtitle: 'Patient discharge billing and payment settlement',
  mrNo: 'MR No',
  ageGender: 'Age / Gender',
  phone: 'Phone',
  ipdNo: 'IPD No',
  admitted: 'Admission Date',
  discharged: 'Discharge Date',
  wardBed: 'Ward / Bed',
  consultant: 'Consultant',
  panel: 'Company / Panel',
  billStatus: 'Bill Status',
  draft: 'Draft',
  defaultPanel: 'HOSPITAL PATIENT',
  none: '---',
  detailsCard: 'BILL DETAILS',
  columns: ['Date', 'Service Name', 'Qty', 'Rate', 'Gross', 'Disc', 'Net'],
  req: 'Req:',
  empty: 'No charges found.',
  remarks: 'Remarks / Note',
  remarksPh: 'Enter remarks here...',
  summaryCard: 'BILL SUMMARY',
  paymentCard: 'PAYMENT SECTION',
  mode: 'Payment Mode',
  amount: 'Received Amount',
  reference: 'Reference / Transaction No',
  referencePh: 'Enter reference no',
  payDate: 'Payment Date',
  savePayment: 'Save Payment',
  paymentSaved: 'Payment saved successfully',
  amountRequired: 'Please enter the received amount',
  printSummary: 'Print Summary Bill',
  printDetail: 'Print Detail Bill',
  close: 'Close',
  brand: 'BBS HealthMatrix',
}

/* Left menu: clicking a step scrolls to that part of the bill */
const STEPS = [
  { key: 'patient', title: 'Patient Info', sub: 'Basic patient and admission details' },
  { key: 'cards', title: 'Summary Cards', sub: 'All types of charge summaries' },
  { key: 'details', title: 'Bill Details', sub: 'Services and bed charges in detail' },
  { key: 'summary', title: 'Bill Summary', sub: 'Financial summary of the bill' },
  { key: 'payment', title: 'Payment Section', sub: 'Receive payment and manage advance' },
  { key: 'actions', title: 'Action Buttons', sub: 'Print, payment, and release actions' },
]

/* Charge summary cards. key = charge category ('total' = all). tone = card colour. */
const CARDS = [
  { key: 'bed', label: 'Bed Charges', icon: 'bed', tone: 'teal' },
  { key: 'lab', label: 'Lab Charges', icon: 'flask', tone: 'blue' },
  { key: 'radiology', label: 'Radiology', icon: 'film', tone: 'purple' },
  { key: 'ultrasound', label: 'Ultrasound', icon: 'scan', tone: 'cyan' },
  { key: 'medicine', label: 'Medicine', icon: 'pill', tone: 'red' },
  { key: 'blood', label: 'Blood Bank', icon: 'drop', tone: 'red' },
  { key: 'ot', label: 'OT / Procedure', icon: 'scissors', tone: 'blue' },
  { key: 'services', label: 'General Services', icon: 'doctor', tone: 'gray' },
  { key: 'total', label: 'Total Charges', icon: 'bag', tone: 'green' },
]

/* Bill summary rows. tone: green / blue / red text. line = divider above. */
const SUMMARY_ROWS = [
  { key: 'gross', label: 'Gross Amount' },
  { key: 'discount', label: 'Total Discount', tone: 'green' },
  { key: 'net', label: 'Net Amount' },
  { key: 'advance', label: 'Advance Amount', tone: 'blue' },
  { key: 'paid', label: 'Paid Amount', tone: 'blue', line: true },
  { key: 'balance', label: 'Balance Amount', tone: 'red' },
  { key: 'refund', label: 'Refund Amount' },
]

const PAY_MODES = ['Cash', 'Card', 'Online', 'Bank', 'Panel / Credit']

/* Payments saved from this popup (all patients) are kept in the browser under this key */
const STORE = 'hims_ward_payments'

/* Slip numbers of new payments start after this number */
const SLIP_START = 1010000000041

/*
  Sample bills by IPD No (the old site's data).
  lines: category = card key, group = name used in the summary print (same group = one line)
  slips: payments already received (negative = refund)
*/
const SAMPLE = {
  'I-2026/000006': {
    age: '22',
    gender: 'Male',
    phone: '03214897897',
    admitted: '2026-10-24T12:31',
    panel: 'HOSPITAL PATIENT',
    relation: '',
    billNo: 'IPDB-2026/000878',
    billDate: '2026-10-24T12:31',
    discharged: '',
    discharge: { type: '', condition: '' },
    advance: 0,
    paid: 0,
    refund: 0,
    slips: [],
    lines: [
      { date: '2026-09-03', category: 'bed', name: 'BED-01', group: 'BED-01', req: '', qty: 1, rate: 1000, discount: 0 },
      { date: '2026-10-14', category: 'bed', name: 'BED-02', group: 'BED-02', req: '', qty: 9, rate: 1000, discount: 0 },
      { date: '2026-10-21', category: 'bed', name: 'BED-01', group: 'BED-01', req: '', qty: 6, rate: 1000, discount: 0 },
      { date: '2026-10-24', category: 'bed', name: 'BED-02', group: 'BED-02', req: '', qty: 1, rate: 1000, discount: 0 },
    ],
  },
  'I-2026/000005': {
    age: '22',
    gender: 'Male',
    phone: '03215648978',
    admitted: '2026-10-03T13:48',
    panel: 'HOSPITAL PATIENT',
    relation: 'dfdsfds - fdsaf',
    billNo: 'IPDB-2026/000877',
    billDate: '2026-08-31T19:32',
    discharged: '2026-09-03T11:20',
    discharge: { type: 'Normal Discharge', condition: 'Stable' },
    advance: 20000,
    paid: 15050,
    refund: 4950,
    slips: [
      { slipNo: '1010000000039', at: '2026-10-12T17:01:09', user: 'UZAIR KHAN', discount: 0, amount: 20000 },
      { slipNo: '1010000000040', at: '2026-10-12T17:02:54', user: 'UZAIR KHAN', discount: 0, amount: 0 },
      { slipNo: '1010000000041', at: '2026-10-12T17:47:58', user: 'UZAIR KHAN', discount: 0, amount: -4950 },
    ],
    lines: [
      { date: '2026-09-03', category: 'bed', name: 'L-01', group: 'L-01', req: '', qty: 1, rate: 1000, discount: 0 },
      { date: '2026-10-03', category: 'bed', name: 'BED-02', group: 'BED-02', req: '', qty: 23, rate: 1000, discount: 0 },
      { date: '2026-10-03', category: 'radiology', name: 'Ankle X-Ray', group: 'X-RAY', req: 'REQ-0012-1-01', qty: 1, rate: 50, discount: 0 },
      { date: '2026-10-03', category: 'radiology', name: 'Barium X-Ray', group: 'X-RAY', req: 'REQ-0012-1-01', qty: 1, rate: 1000, discount: 0 },
      { date: '2026-10-03', category: 'radiology', name: 'Bone X-Ray', group: 'X-RAY', req: 'REQ-0012-1-01', qty: 1, rate: 1000, discount: 0 },
      { date: '2026-10-03', category: 'radiology', name: 'Dental X-Ray', group: 'X-RAY', req: 'REQ-0012-1-01', qty: 1, rate: 1000, discount: 0 },
      { date: '2026-10-03', category: 'radiology', name: 'Extremity X-Ray', group: 'X-RAY', req: 'REQ-0012-1-01', qty: 1, rate: 1000, discount: 0 },
    ],
  },
}

/* ---------- Printed bill (PDF) ---------- */
const PRINT = {
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  title: 'DISCHARGE BILL',
  file: 'IPD_DISCHARGE_BILL',
  printed: 'Printed:',
  patientInfo: 'PATIENT INFORMATION',
  admissionInfo: 'ADMISSION / BILL INFORMATION',
  patient: 'Patient',
  mrNo: 'MR No',
  ageSex: 'Age / Sex',
  phone: 'Phone',
  wardBed: 'Ward / Bed',
  consultant: 'Consultant',
  billNo: 'Bill No',
  billDate: 'Bill Date',
  ipdNo: 'IPD No',
  ipd: 'IPD',
  mr: 'MR',
  admitted: 'Admitted',
  discharged: 'Discharged',
  stay: 'Stay',
  days: 'day(s)',
  panel: 'Panel',
  billDetails: 'BILL DETAILS',
  billColumns: ['Particulars', 'Qty', 'Rate', 'Discount', 'Amount'],
  visits: 'CONSULTANT VISITS',
  visitColumns: ['Consultant', 'Visit Date', 'Visits'],
  grandVisits: 'GRAND TOTAL VISITS',
  payments: 'PAYMENT DETAILS / COLLECTION STATUS',
  paymentColumns: ['Slip No', 'Date', 'Time', 'Status', 'User Name', 'Discount', 'Amount'],
  paymentStatus: 'Final Bill/Payment',
  noPayments: 'No payment received yet.',
  dischargeStatus: 'DISCHARGE STATUS',
  type: 'Type',
  condition: 'Condition',
  approvedBy: 'Approved by',
  preparedBy: 'Prepared by',
  status: 'Status',
  preparedName: 'HIMS',
  note: 'Payments are positive; refunds are negative.',
  billSummary: 'BILL SUMMARY',
  servicesAmount: 'Services Amount',
  discount: 'Discount',
  netBill: 'Net Bill',
  advance: 'Advanced / Cash Collected',
  received: 'Net Amount Received',
  refundable: 'Refundable Amount',
  payable: 'Payable',
  page: 'Page',
  of: 'of',
  signature: 'Prepared by: ____________________',
  remarks: 'Remarks',
}

const ICONS = {
  bill: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M12 10v7', 'M14 11.5c0-.8-.9-1.5-2-1.5s-2 .7-2 1.5.9 1.3 2 1.5 2 .7 2 1.5-.9 1.5-2 1.5-2-.7-2-1.5'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-2a3 3 0 0 0-3-3h-7v5', 'M7 9a2 2 0 1 0 0 .01'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', 'M7 15h10'],
  film: ['M5 4h14v16H5z', 'M5 8h14', 'M5 16h14', 'M9 11h6', 'M9 13h6'],
  scan: ['M4 8V5a1 1 0 0 1 1-1h3', 'M16 4h3a1 1 0 0 1 1 1v3', 'M20 16v3a1 1 0 0 1-1 1h-3', 'M8 20H5a1 1 0 0 1-1-1v-3', 'M12 9v6', 'M9 12h6'],
  pill: ['M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z', 'M8.5 8.5l7 7'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  scissors: ['M6 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M20 4L8.5 15.5', 'M14.5 14.5L20 20', 'M8.5 8.5L12 12'],
  doctor: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M5 21a7 7 0 0 1 14 0', 'M12 15v4', 'M10 17h4'],
  bag: ['M9 4h6l-1.5 3h-3z', 'M10.5 7C6 9 4 13 4 16a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4c0-3-2-7-6.5-9'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  calc: ['M6 3h12v18H6z', 'M9 7h6', 'M9 12h.01', 'M12 12h.01', 'M15 12h.01', 'M9 16h.01', 'M12 16h.01', 'M15 16h.01'],
  money: ['M3 7h18v10H3z', 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M6 10v4', 'M18 10v4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  printer: ['M7 8V3h10v5', 'M5 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-2', 'M7 14h10v7H7z'],
}

export { FINAL, STEPS, CARDS, SUMMARY_ROWS, PAY_MODES, STORE, SLIP_START, SAMPLE, PRINT, ICONS }
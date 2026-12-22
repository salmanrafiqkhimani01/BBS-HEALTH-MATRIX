const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · O.P.D REGISTRATION',
  title: 'O.P.D Registration',
}

/* Header pills: '--' until the first save on this page */
const LAST = [
  { key: 'token', label: 'LAST TOKEN', icon: 'ticket' },
  { key: 'opd', label: 'LAST OPD', icon: 'user' },
]

const FORM_TEXT = {
  title: 'O.P.D Registration',
  save: 'Save',
  clear: 'Clear',
  search: 'Search...',
  noMatch: 'No results found',
  searchMr: 'Search M.R.No',
  searchEmp: 'Search Employee',
  discount: '(Click for Discount)',
  clearDepartment: 'Clear department',
  empty: '--',
}

/* OPD / ER / WELFARE / DENTAL switch */
const VISIT_TYPES = [
  { key: 'opd', label: 'OPD', icon: 'user' },
  { key: 'er', label: 'ER', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Master', 'Dr.', 'Prof.']
const RELATIONS = ['S/O', 'D/O', 'W/O', 'F/O']
const AGE_UNITS = ['YEARS', 'MONTHS', 'DAYS']
const GENDERS = ['Male', 'Female', 'Transgender']
const STATUSES = ['Cash', 'Panel', 'Discount', 'Online', 'JazzCash', 'EasyPaisa', 'Debit Card', 'Credit Card']
const PANELS = ['HOSPITAL PATIENT', 'PIA', 'PQT']

/* Panel list when Status = Panel */
const STATUS_PANELS = ['ER Patient', 'PIA', 'PQT']

/* Which Status values open the extra fields (field "when" below) */
const STATUS_GROUPS = {
  panel: ['Panel'],
  online: ['Online', 'JazzCash', 'EasyPaisa', 'Debit Card', 'Credit Card'],
}
const CONSULTANTS = ['Not Defined', 'SELF', 'OPD Consultation', 'ASIF ALI BURNEY (PROF)', 'FIDA HUSSAIN SHAIKH (PROF)', 'SHAMS SOLANGI']

/* Same as the old site list (duplicates kept) */
const OPD_DEPARTMENTS = ['Gen Surgery', 'Gen Surgery', 'Gen Surgery', 'Physiotherapy', 'Gen Surgery', 'Neurosurgery']

/* From Area Setup */
const ADDRESSES = ['ABUL ASFAHANI ROAD', 'ADAMJEE NAGAR', 'ADEEL COMPLEX', 'AIR FORCE COLONY', 'AIRPORT', 'AKHTAR COLONY', 'AL HILAL SOCIETY']

/* From Services Management (Control Name) */
const DEPARTMENTS = [
  'BMSI',
  'EMERGENCY',
  'CONSULTATION',
  'X-RAY',
  'ULTRASOUND',
  'MRI',
  'CT-SCAN',
  'MEMOGRAPHY',
  'PSYCHATRIC',
  'ECHOCARDIOGRAPHY',
  'NEPHROLOGY',
  'PHYSIOTHERAPY',
  'PHYSIO-PEADS',
  'PHYSIO-WORKSHOP',
  'LABORATORY',
  'BLOOD BANK',
  'GYNECOLOGY PACKAGES',
  'I.P.D CONSULTANT',
  'IPD SERVICES',
  'PANEL MEDICINE AND INSTRUMENTS',
  'WELFARE',
  'CONSULTANT VISITS',
  'Dialysis',
]

/* Services with rate and doctor share (rate 0 = shows "Invalid Service Rate") */
const SERVICES = [
  { department: 'BMSI', name: 'FNAC', rate: 1000, drShare: 0 },
  { department: 'BMSI', name: 'Histology', rate: 2000, drShare: 0 },
  { department: 'BMSI', name: 'O.P.D', rate: 1000, drShare: 0 },
  { department: 'EMERGENCY', name: 'E.R REGISTRATION', rate: 0, drShare: 0 },
  { department: 'CONSULTATION', name: 'Consultation/FollowUp', rate: 500, drShare: 0 },
  { department: 'X-RAY', name: 'Ankle X-Ray', rate: 50, drShare: 0 },
  { department: 'X-RAY', name: 'Barium X-Ray', rate: 1000, drShare: 0 },
  { department: 'X-RAY', name: 'Bone X-Ray', rate: 1000, drShare: 0 },
  { department: 'X-RAY', name: 'Dental X-Ray', rate: 1000, drShare: 0 },
  { department: 'X-RAY', name: 'Elbow X-Ray', rate: 1000, drShare: 0 },
  { department: 'ULTRASOUND', name: 'Ultrasound Abdomen', rate: 1000, drShare: 0 },
  { department: 'ULTRASOUND', name: 'Ultrasound Abdomen & Pelvis', rate: 1000, drShare: 0 },
  { department: 'ULTRASOUND', name: 'Ultrasound Anomaly', rate: 1000, drShare: 0 },
  { department: 'ULTRASOUND', name: 'Ultrasound Axilla', rate: 1000, drShare: 0 },
  { department: 'ULTRASOUND', name: 'Ultrasound Back Swelling', rate: 1000, drShare: 0 },
  { department: 'MRI', name: 'MRI Brain Plain', rate: 0, drShare: 0 },
  { department: 'MRI', name: 'MRI Brain Plain and Contrast', rate: 1000, drShare: 0 },
  { department: 'MRI', name: 'MRI Brain Plain Contrast MRA', rate: 1000, drShare: 0 },
  { department: 'MRI', name: 'MRI Brain Plain Contrast MRV', rate: 1000, drShare: 0 },
  { department: 'MRI', name: 'MRI Cervical Spine Plain', rate: 1000, drShare: 0 },
  { department: 'LABORATORY', name: 'CBC Profile', rate: 600, drShare: 0 },
  { department: 'LABORATORY', name: 'Lipid Profile', rate: 1500, drShare: 0 },
  { department: 'PHYSIOTHERAPY', name: 'Physiotherapy Session', rate: 800, drShare: 0 },
]

/* Which Department opens extra fields (field "dept" / "requiredDept" below) */
const DEPT_GROUPS = {
  consultation: ['CONSULTATION'],
  appointment: ['X-RAY', 'ULTRASOUND', 'MRI', 'CT-SCAN'],
  appointmentRequired: ['MRI', 'CT-SCAN'],
}

const CONSULT_VISIT_TYPES = ['Consultation', 'Follow-up', 'Report Review', 'External Referral']

/*
  The form, row by row. span = how many of the 6 grid columns the field takes.
  types: lookup (search button + popup), visit (OPD/ER/WELFARE/DENTAL), select (normal dropdown),
         combo (dropdown with search), service (depends on Department, has the discount tick box),
         switch (on/off), textarea, divider (line), text / number / tel / date / time
  when: 'panel' / 'online' = only shown for those Status values (see STATUS_GROUPS)
  dept: only shown for those Department values (see DEPT_GROUPS)
  requiredDept: required only for those Department values
  clearable: dropdown shows a small x to clear it
*/
const ROWS = [
  [
    { name: 'mrNo', label: 'Medical Record No', type: 'lookup', modal: 'mr', span: 2, required: true, auto: true },
    { name: 'empNo', label: 'Emp No', type: 'lookup', modal: 'emp', span: 2 },
    { name: 'visitType', type: 'visit', span: 2 },
  ],
  'divider',
  [
    { name: 'prefix', label: 'Prefix', type: 'select', options: PREFIXES, span: 1 },
    { name: 'patientName', label: 'Patient Name', type: 'text', span: 2, required: true },
    { name: 'relation', label: 'Relation', type: 'select', options: RELATIONS, span: 1 },
    { name: 'relationName', label: 'Relation Name', type: 'text', span: 2 },
  ],
  [
    { name: 'age', label: 'Age', type: 'number', span: 1 },
    { name: 'dob', label: 'D.O.B', type: 'date', span: 1 },
    { name: 'ageUnit', label: 'Unit', type: 'select', options: AGE_UNITS, span: 1 },
    { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, span: 1 },
    { name: 'cnic', label: 'CNIC', type: 'text', span: 2 },
  ],
  [
    { name: 'phone', label: 'Phone', type: 'tel', span: 2 },
    { name: 'address', label: 'Address', type: 'combo', options: ADDRESSES, placeholder: 'Select Address', span: 2 },
    { name: 'status', label: 'Status', type: 'select', options: STATUSES, span: 2 },
  ],
  [
    { name: 'panel', label: 'Panel', type: 'select', options: PANELS, panelOptions: STATUS_PANELS, span: 2 },
    { name: 'onlineSlipNo', label: 'Online Slip No', type: 'text', span: 2, required: true, when: 'online' },
    { name: 'consultant', label: 'Consultant', type: 'combo', options: CONSULTANTS, span: 2 },
    { name: 'apptDate', label: 'Appointment Date', type: 'date', span: 1, dept: 'appointment', requiredDept: 'appointmentRequired' },
    { name: 'apptTime', label: 'Appointment Time', type: 'time', span: 1, dept: 'appointment', requiredDept: 'appointmentRequired' },
  ],
  [
    { name: 'panelDisc', label: 'Panel Disc', type: 'number', span: 2, when: 'panel' },
    { name: 'empName', label: 'Emp Name', type: 'text', span: 2, when: 'panel' },
    { name: 'letterNo', label: 'Letter No', type: 'text', span: 2, when: 'panel' },
    { name: 'empPinNo', label: 'Emp Pin No', type: 'text', span: 2, when: 'panel' },
  ],
  [{ name: 'opdDepartment', label: 'O.P.D Department', type: 'combo', options: OPD_DEPARTMENTS, span: 2 }],
  'divider',
  [
    { name: 'department', label: 'Department', type: 'combo', options: DEPARTMENTS, placeholder: 'Select Department', span: 2, clearable: true },
    { name: 'consultVisitType', label: 'Visit Type', type: 'select', options: CONSULT_VISIT_TYPES, span: 2, dept: 'consultation' },
    { name: 'service', label: 'Select Service', type: 'service', placeholder: 'Select / Search Service...', span: 2 },
  ],
  [
    { name: 'vitalsReport', label: 'Vitals Report', type: 'switch', span: 2, dept: 'consultation' },
    { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2, dept: 'appointment' },
  ],
]

const EMPTY_FORM = {
  mrNo: '',
  empNo: '',
  visitType: 'opd',
  prefix: 'Mr.',
  patientName: '',
  relation: 'S/O',
  relationName: '',
  age: '',
  dob: '',
  ageUnit: 'YEARS',
  gender: 'Male',
  cnic: '',
  phone: '',
  address: '',
  status: 'Cash',
  panel: 'HOSPITAL PATIENT',
  onlineSlipNo: '',
  panelDisc: '',
  empName: '',
  letterNo: '',
  empPinNo: '',
  consultant: 'Not Defined',
  opdDepartment: 'Gen Surgery',
  apptDate: '',
  apptTime: '',
  department: '',
  consultVisitType: 'Consultation',
  vitalsReport: false,
  remarks: '',
  discountOn: false,
}

/* ---------- Services table + bill ---------- */
const SERVICE_TABLE = {
  columns: ['Service Name', 'Rate', 'Stat', 'Quantity', 'Discount', 'Dr Share', 'Total', 'Action'],
  empty: 'No service added',
  remove: 'Remove',
  routine: 'Routine',
  stat: 'Stat',
}

const BILL_TEXT = {
  subTotal: 'SUB-TOTAL:',
  totalDiscount: 'TOTAL DISCOUNT:',
  payable: 'TOTAL PAYABLE',
  cashReceived: 'CASH RECEIVED',
  balance: 'Balance:',
}

/* ---------- Service Discount popup ---------- */
/* limit = highest discount % this person can approve */
const AUTHORS = [
  { name: 'Medical Superintendent', limit: 50 },
  { name: 'Admin Officer', limit: 25 },
  { name: 'Accounts Manager', limit: 10 },
]

const DISCOUNT_TEXT = {
  title: 'Service Discount',
  selected: 'SELECTED SERVICE',
  rate: 'Service Rate',
  author: 'Authorized By',
  authorPlaceholder: 'Select Author',
  authorHint: 'Select an author with a valid percentage limit.',
  type: 'Discount Type',
  percentage: 'Percentage',
  amount: 'Amount',
  value: 'Discount Value',
  valueHint: 'Select an author before entering a discount.',
  limitRequired: 'Author percentage limit is required.',
  overLimit: 'Discount is more than the author limit of',
  needAuthor: 'Please select the author who approved this discount.',
  discountAmount: 'Discount Amount:',
  netBefore: 'Net Before Round:',
  roundOff: 'Round Off:',
  finalNet: 'Final Net Total:',
  add: 'Add Service',
  cancel: 'Cancel',
}

const DISCOUNT_TYPES = [
  { key: 'percent', label: 'Percentage', icon: 'percent' },
  { key: 'amount', label: 'Amount', icon: 'cash' },
]

/* ---------- Popups ---------- */
const MR_MODAL = {
  title: 'Search M.R.No',
  fromDate: 'From Date:',
  toDate: 'To Date:',
  search: 'Search',
  placeholder: '',
  columns: ['Action', 'M.R.No', 'Old M.R.No', 'Patient Name', 'Relative Name', 'Gender', 'CNIC', 'Phone', 'Age'],
  empty: 'No records found',
  select: 'Select patient',
  footer: 'BBS HealthMatrix',
}

const EMP_MODAL = {
  title: 'Search Employee',
  fromDate: 'Created From Date:',
  toDate: 'Created To Date:',
  search: 'Search:',
  placeholder: 'Code, name, CNIC or mobile',
  columns: ['Action', 'Employee Code', 'Employee Name', 'Father Name', 'CNIC', 'Mobile', 'Status', 'Created Date/Time'],
  empty: 'No employees found. Widen or clear the Created Date filters to search older records.',
  select: 'Select employee',
  footer: 'BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  invalidRateTitle: 'Invalid Service Rate',
  invalidRate: 'This service has 0 rate. Please update service rate first.',
  isRequired: 'is required.',
  noService: 'Please select at least one service.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this O.P.D registration?',
  nameLabel: 'PATIENT NAME',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Sample data (date = days before today, so they show in the popups) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const PATIENTS = [
  { id: 1, mrNo: 'MR-000001', oldMrNo: 'OLD-1021', prefix: 'Mr.', patientName: 'Muhammad Ali', relation: 'S/O', relationName: 'Ahmed Ali', gender: 'Male', cnic: '42101-1234567-1', phone: '03001234567', age: '45', ageUnit: 'YEARS', dob: '1981-03-12', date: daysAgo(0) },
  { id: 2, mrNo: 'MR-000002', oldMrNo: '', prefix: 'Mrs.', patientName: 'Ayesha Bibi', relation: 'W/O', relationName: 'Imran Khan', gender: 'Female', cnic: '42201-7654321-2', phone: '03117654321', age: '32', ageUnit: 'YEARS', dob: '1994-07-21', date: daysAgo(0) },
  { id: 3, mrNo: 'MR-000003', oldMrNo: '', prefix: 'Master', patientName: 'Hamza Raza', relation: 'S/O', relationName: 'Raza Hussain', gender: 'Male', cnic: '', phone: '03215550001', age: '8', ageUnit: 'YEARS', dob: '2018-01-05', date: daysAgo(1) },
]

const EMPLOYEES = [
  { id: 1, code: 'EMP-0012', name: 'Sadia Qureshi', father: 'Abdul Qureshi', cnic: '45504-3344556-2', mobile: '03113344556', status: 'Active', date: daysAgo(0), time: '09:20' },
  { id: 2, code: 'EMP-0011', name: 'Kashif Mehmood', father: 'Mehmood Ahmed', cnic: '45502-9900112-5', mobile: '03009900112', status: 'Active', date: daysAgo(0), time: '10:05' },
  { id: 3, code: 'EMP-0007', name: 'Hina Kamran', father: 'Kamran Ali', cnic: '43203-5566778-4', mobile: '03455566778', status: 'Inactive', date: daysAgo(30), time: '14:45' },
]

/* Next numbers given on save */
const START_NUMBERS = { token: 41, opd: 3304 }

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  ticket: ['M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z', 'M14 7v10'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M3 20l4-4h4l5-2a2 2 0 0 1 2 3l-5 3H7'],
  tooth: ['M7 3c-2 0-3 2-3 4 0 3 1 5 2 8l1 6h2l1-5h4l1 5h2l1-6c1-3 2-5 2-8 0-2-1-4-3-4-2 0-3 1-5 1S9 3 7 3z'],
  clipboard: ['M8 4h8v3H8z', 'M6 5H5v16h14V5h-1', 'M9 12h6', 'M9 16h6'],
  list: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  wallet: ['M3 6h16v14H3z', 'M3 10h18v6H3', 'M16 13h.01'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  trash: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
  percent: ['M19 5L5 19', 'M7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  cash: ['M3 7h18v10H3z', 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
  question: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14', 'M12 17.5v.01'],
}

export {
  PAGE,
  LAST,
  FORM_TEXT,
  VISIT_TYPES,
  SERVICES,
  DEPT_GROUPS,
  AUTHORS,
  DISCOUNT_TEXT,
  DISCOUNT_TYPES,
  PANELS,
  STATUS_PANELS,
  STATUS_GROUPS,
  ROWS,
  EMPTY_FORM,
  SERVICE_TABLE,
  BILL_TEXT,
  MR_MODAL,
  EMP_MODAL,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  EMPLOYEES,
  START_NUMBERS,
  ICONS,
}
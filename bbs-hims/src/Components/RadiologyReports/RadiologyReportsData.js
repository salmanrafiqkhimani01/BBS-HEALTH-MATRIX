const PAGE = {
    eyebrow: 'E.H.I.M.S · RADIOLOGY · RADIOLOGY REPORTING',
  title: 'Radiology Reporting',
}

/* Reports done (all records) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTERS = {
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  searchHint: 'Name, M.R. No, patient no, service or doctor',
}

const TABLE = {
  columns: [
    { key: 'mrNo', label: 'M.R. No', mono: true },
    { key: 'patientNo', label: 'IPD/OPD No', mono: true },
    { key: 'name', label: 'Patient Name', strong: true },
    { key: 'age', label: 'Age' },
    { key: 'relative', label: 'Relative' },
    { key: 'service', label: 'Service' },
    { key: 'doctor', label: 'Reporting Doctor' },
    { key: 'dateTime', label: 'Date & Time', mono: true },
    { key: 'image', label: 'Image' },
    { key: 'preview', label: 'Preview' },
  ],
  empty: 'No records found for the selected criteria.',
  noImage: 'No Image',
  notAssigned: 'Not Assigned',
  pdf: 'PDF',
  viewImage: 'Open image in a new tab',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* Loader shown before the report opens */
const LOADER = {
  text: 'Processing Radiology Prints...',
  delay: 900,
}

/* ---------- Report PDF (Preview opens it in a new tab) ---------- */
const REPORT = {
  tabTitle: 'RADIOLOGY_REPORT',
  logo: ['BBS HEALTH', 'MATRIX'],
  hospital: 'BBS-WORK',
  city: 'Karachi Pakistan',
  department: 'DEPARTMENT OF RADIOLOGY',
  title: 'RADIOLOGY REPORT',
  detailsTitle: 'PATIENT & STUDY DETAILS',
  left: [
    { key: 'name', label: 'Name', bold: true },
    { key: 'relative', label: 'Relative' },
    { key: 'ageDob', label: 'Age / D.O.B' },
    { key: 'gender', label: 'Gender' },
    { key: 'phone', label: 'Phone' },
    { key: 'cnic', label: 'CNIC' },
  ],
  right: [
    { key: 'mrNo', label: 'M.R No', bold: true },
    { key: 'patientNo', label: '', bold: true },
    { key: 'reportDate', label: 'Report Date' },
    { key: 'received', label: 'Received' },
    { key: 'service', label: 'Study / Service' },
  ],
  opdLabel: 'O.P.D No',
  ipdLabel: 'I.P.D No',
  sections: [
    { key: 'clinical', title: 'CLINICAL HISTORY' },
    { key: 'findings', title: 'FINDINGS' },
    { key: 'impression', title: 'IMPRESSION' },
  ],
  validationTitle: 'REPORT VALIDATION',
  validationText: 'This report has been reviewed and validated by the reporting radiologist.',
  doctorRole: 'Radiologist',
  footer: 'Generated through BBS Health Matrix | Confidential Medical Record',
  popupBlocked: 'Please allow pop-ups to open the report',
}

/* PDF look (A4 portrait, sizes in points). Colours follow the theme: navy, coral, cream */
const PDF = {
  format: 'a4',
  orientation: 'portrait',
  margin: 40,
  font: 'helvetica',
  colors: {
    navy: [22, 32, 46],
    coral: [194, 65, 12],
    cream: [245, 241, 234],
    line: [217, 210, 197],
    tint: [253, 236, 227],
    stripe: [251, 248, 243],
    muted: [107, 100, 88],
  },
  sizes: { logo: 6.5, hospital: 15, small: 8, dept: 9, bar: 11, sub: 7.5, label: 7.5, value: 8.5, text: 9.5, foot: 7 },
}

/* ---------- Sample X-ray pictures (stand-in images until real uploads come from the server) ---------- */
const xray = (shape) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="300" height="400" fill="#0b0f14"/><g fill="none" stroke="#dfe6ee" stroke-width="18" stroke-linecap="round" opacity="0.85">${shape}</g></svg>`,
  )}`

const IMAGES = {
  ankle: xray('<path d="M130 20v220"/><path d="M175 20v230"/><path d="M110 270c40-20 90-20 120 10l40 70"/><path d="M110 300l-30 60"/>'),
  bone: xray('<path d="M150 40v320"/><circle cx="150" cy="40" r="22"/><circle cx="150" cy="360" r="22"/>'),
}

/* ---------- Sample reports (date = yyyy-mm-dd, time = HH:MM, doctor '' = not assigned, image '' = none) ---------- */
const RECORDS = [
  { id: 1, mrNo: '2026/000095', patientNo: 'O-26-10-0424', title: 'Mr.', name: 'ZARAK KHAN', age: '26', dob: '1999-04-12', gender: 'Male', relation: 'S/O', relative: 'GHULAM MUSTAFA', phone: '03001234567', cnic: '42101-1234567-1', service: 'Ankle X-Ray', doctor: 'BMSI Doctor', date: '2026-10-07', time: '14:25', image: IMAGES.ankle, clinical: 'Twisting injury of the right ankle. Pain and swelling.', findings: 'No fracture or dislocation seen. Ankle joint space is maintained. Mild soft tissue swelling over the lateral malleolus.', impression: 'Soft tissue injury. No bony injury.' },
  { id: 2, mrNo: '2026/000030', patientNo: 'O-26-09-2377', title: 'Mr.', name: 'UZAIR KHAN', age: '22', dob: '2004-02-01', gender: 'Male', relation: 'S/O', relative: 'ARIF KHAN', phone: '03215648978', cnic: '89789-4561321-8', service: 'Ultrasound Abdomen', doctor: 'Xray Doctor', date: '2026-09-14', time: '16:14', image: '', clinical: 'Upper abdominal pain.', findings: 'Liver is normal in size and echotexture. Gall bladder, pancreas, spleen and both kidneys are normal. No free fluid.', impression: 'Normal abdominal ultrasound.' },
  { id: 3, mrNo: '2026/000027', patientNo: 'O-26-09-2376', title: 'Mr.', name: 'ABDUL SAMAD', age: '28', dob: '1998-09-10', gender: 'Male', relation: 'S/O', relative: 'RIYAZ', phone: '03195156156', cnic: '78956-1054564-6', service: 'Ultrasound Axilla', doctor: '', date: '2026-09-14', time: '16:12', image: '', clinical: 'Swelling in the left axilla.', findings: 'A few small lymph nodes with preserved fatty hilum are seen in the left axilla.', impression: 'Reactive axillary lymph nodes.' },
  { id: 4, mrNo: '2026/000027', patientNo: 'O-26-09-1936', title: 'Mr.', name: 'ABDUL SAMAD', age: '28', dob: '1998-09-10', gender: 'Male', relation: 'S/O', relative: 'RIYAZ', phone: '03195156156', cnic: '78956-1054564-6', service: 'Bone X-Ray', doctor: 'Xray Doctor', date: '2026-09-12', time: '10:56', image: IMAGES.bone, clinical: 'Pain in the right forearm after a fall.', findings: 'Bone density is normal. No fracture line seen. Joint spaces are maintained.', impression: 'No acute bony abnormality.' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  pdf: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h1.5a1.5 1.5 0 0 1 0 3H9v-3z', 'M9 16v2'],
  image: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 3-3 4 4', 'M15 9h.01'],
}

export { PAGE, COUNTERS, FILTERS, TABLE, MONTHS, LOADER, REPORT, PDF, RECORDS, ICONS }
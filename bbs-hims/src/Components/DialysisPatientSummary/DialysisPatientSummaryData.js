/* Dialysis Patient Summary (Wards > Clinical & EMR > Dialysis Patient Summary) */
const PAGE = {
  eyebrow: 'WARDS · DIALYSIS EMR',
  title: 'Dialysis Patient Summary',
  subtitle: 'Registration, session history, PRE/INTRA/POST vitals, doctor progress, nursing notes, medicines and consumables.',
}

/* Header counters: dialysis sessions (by date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const SEARCH = {
  placeholder: 'MR No / Patient / Dialysis Registration...',
  lookup: 'Patient Lookup',
  open: 'Open EMR',
  print: 'Print',
  notFound: 'No active dialysis patient found for this MR No.',
  selectFirst: 'Please select a dialysis patient first.',
  loaded: 'Dialysis EMR loaded',
}

/* Patient strip above the stat cards */
const BANNER = {
  emptyTitle: 'Select a dialysis patient',
  emptySub: 'Use Patient Lookup or enter exact MR No.',
  consultant: 'Consultant',
}

const STATS = [
  { key: 'sessions', label: 'SESSIONS', icon: 'calendarCheck' },
  { key: 'vitals', label: 'VITAL READINGS', icon: 'heartPulse' },
  { key: 'doctorNotes', label: 'DOCTOR NOTES', icon: 'user' },
  { key: 'nursingNotes', label: 'NURSING NOTES', icon: 'nurse' },
]

/* Section cards */
const SECTIONS = {
  profile: { title: 'Registration Profile', icon: 'idCard', empty: 'Select a dialysis patient.' },
  sessions: { title: 'Dialysis Sessions', icon: 'calendar', empty: 'No dialysis sessions recorded.' },
  vitals: { title: 'Pre / Intra / Post Vitals', icon: 'heartPulse', empty: 'No dialysis vital readings recorded.' },
  doctorNotes: { title: 'Doctor Progress Notes', icon: 'user', empty: 'No doctor progress notes recorded.' },
  nursingNotes: { title: 'Nursing Notes', icon: 'nurse', empty: 'No nursing notes recorded.' },
  medicines: { title: 'Medicine Used', icon: 'pill', empty: 'No medicines recorded.' },
  consumables: { title: 'Consumables / Items', icon: 'box', empty: 'No consumables recorded.' },
  otherNotes: { title: 'Other Clinical Notes', icon: 'notes', empty: 'No other clinical notes recorded.' },
}

/* Registration profile boxes (key = field in the patient record) */
const PROFILE_FIELDS = [
  { key: 'mr', label: 'MR No' },
  { key: 'reg', label: 'Dialysis Registration' },
  { key: 'regDate', label: 'Registration Date', date: true },
  { key: 'source', label: 'Patient Source' },
  { key: 'modality', label: 'Modality' },
  { key: 'service', label: 'Dialysis Service' },
  { key: 'nephrologist', label: 'Nephrologist' },
  { key: 'access', label: 'Vascular / PD Access' },
  { key: 'dryWeight', label: 'Dry Weight KG' },
  { key: 'phone', label: 'Phone' },
  { key: 'bloodGroup', label: 'Blood Group' },
  { key: 'cnic', label: 'CNIC' },
  { key: 'hbv', label: 'HBV' },
  { key: 'hcv', label: 'HCV' },
  { key: 'hiv', label: 'HIV' },
  { key: 'lastDialysis', label: 'Last Dialysis' },
  { key: 'lastConsultation', label: 'Last Consultation' },
  { key: 'status', label: 'Status' },
]
const REMARKS_LABEL = 'Registration Remarks'

/* Table columns (key = field in the row) */
const SESSION_COLS = [
  { key: 'date', label: 'Date', date: true },
  { key: 'time', label: 'Time' },
  { key: 'shift', label: 'Shift' },
  { key: 'type', label: 'Type' },
  { key: 'doctor', label: 'Doctor' },
  { key: 'nurse', label: 'Nurse' },
  { key: 'bed', label: 'Bed/Machine' },
]

const VITAL_COLS = [
  { key: 'at', label: 'Date / Time', dateTime: true },
  { key: 'stage', label: 'Stage', pill: true },
  { key: 'bp', label: 'BP' },
  { key: 'pulse', label: 'Pulse' },
  { key: 'temp', label: 'Temp' },
  { key: 'resp', label: 'Resp' },
  { key: 'spo2', label: 'SpO₂' },
  { key: 'weight', label: 'Weight' },
  { key: 'pain', label: 'Pain' },
  { key: 'bloodFlow', label: 'Blood Flow' },
  { key: 'venous', label: 'Venous P.' },
  { key: 'ufRate', label: 'UF Rate' },
  { key: 'by', label: 'Entered By' },
]

const MEDICINE_COLS = [
  { key: 'at', label: 'Date / Time', dateTime: true },
  { key: 'name', label: 'Medicine' },
  { key: 'dose', label: 'Dose' },
  { key: 'route', label: 'Route' },
  { key: 'qty', label: 'Qty' },
  { key: 'by', label: 'Given By' },
]

const CONSUMABLE_COLS = [
  { key: 'at', label: 'Date / Time', dateTime: true },
  { key: 'name', label: 'Item' },
  { key: 'qty', label: 'Qty' },
  { key: 'unit', label: 'Unit' },
  { key: 'by', label: 'Issued By' },
]

/* Patient lookup popup */
const LOOKUP = {
  title: 'Dialysis Patient / EMR Lookup',
  subtitle: 'Active registered dialysis patients from live Dialysis Registration data.',
  placeholder: 'MR No / Patient / Dialysis Registration',
  count: '{n} Patients',
  columns: ['Open', 'MR No', 'Patient', 'Gender/Age', 'Phone', 'Modality', 'Access', 'Dialysis Reg'],
  empty: 'No dialysis patient found.',
  info: 'Select a patient to load the complete Dialysis EMR.',
  close: 'Close',
}

/* Printed summary (PDF) */
const REPORT = {
  company: 'BBS HEALTH MATRIX',
  title: 'Dialysis Patient Summary / EMR',
  printed: 'Printed:',
  page: 'Page {p} of {n}',
  footer: '© 2026 Design and Developed by BBS HealthMatrix',
  dash: '-',
}

/* "Sept" as on the old site */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']

const PD = 'Peritoneal Dialysis'
const HD = 'Hemodialysis'
const KK = 'KISHOR KUMAR (NEPHRO)'

/* Mr. ISMAIL's 13 sessions (dates yyyy-mm-dd) */
const ISMAIL_SESSIONS = ['2026-09-21', '2026-09-18', '2026-09-16', '2026-09-14', '2026-09-11', '2026-09-09', '2026-09-07', '2026-09-04', '2026-09-02', '2026-08-31', '2026-08-28', '2026-08-26'].map((date) => ({
  date,
  time: '23:00',
  shift: 'NIGHT',
  type: PD,
  doctor: KK,
  nurse: '-',
  bed: '- / -',
}))
ISMAIL_SESSIONS.push({ date: '2026-08-24', time: '23:00', shift: 'NIGHT', type: PD, doctor: KK, nurse: 'UTMANZAI', bed: 'L-01 / 23232' })

/* Empty clinical record for patients with no entries yet */
const NO_RECORDS = { sessions: [], vitals: [], doctorNotes: [], nursingNotes: [], medicines: [], consumables: [], otherNotes: [] }

/* Active registered dialysis patients */
const PATIENTS = [
  {
    mr: '2026/000006', name: 'Mr. ISMAIL', gender: 'Male', age: '20 YEARS', phone: '03217948561',
    modality: 'PERITONEAL', access: 'PD Catheter - Tenckhoff', reg: 'DR-2026-000006', regDate: '2026-08-22',
    source: 'IPD', service: PD, nephrologist: KK, dryWeight: '60', bloodGroup: '-', cnic: '12141-5648923-1',
    hbv: 'NEGATIVE · 20 Aug 2026', hcv: 'NEGATIVE · 20 Aug 2026', hiv: 'NEGATIVE · 20 Aug 2026',
    lastDialysis: '-', lastConsultation: '-', status: 'ACTIVE',
    remarks: 'Patient registered for peritoneal dialysis program.',
    sessions: ISMAIL_SESSIONS,
    vitals: [
      { at: '2026-08-22 12:47', stage: 'POST', bp: '145/45', pulse: '14', temp: '38', resp: '0', spo2: '1', weight: '75', pain: '0', bloodFlow: '5', venous: '1', ufRate: '3', by: 'UTMANZAI' },
      { at: '2026-08-22 12:47', stage: 'INTRA', bp: '145/45', pulse: '14', temp: '38', resp: '0', spo2: '1', weight: '75', pain: '0', bloodFlow: '5', venous: '1', ufRate: '3', by: 'UTMANZAI' },
      { at: '2026-08-22 12:46', stage: 'PRE', bp: '128/75', pulse: '15', temp: '37', resp: '0', spo2: '4', weight: '60', pain: '0', bloodFlow: '-', venous: '-', ufRate: '-', by: 'UTMANZAI' },
    ],
    doctorNotes: [{ type: 'DOCTOR', at: '2026-08-22 12:33', text: 'OK DISCHARGE FOR NOW COME IN NEXT VISIT.', by: 'KISHOR KUMAR (NEPHRO)', role: 'DOCTOR' }],
    nursingNotes: [
      { type: 'NURSING', at: '2026-08-22 12:47', text: 'PATIENT GOOD', by: 'UTMANZAI', role: 'NURSE' },
      { type: 'NURSING', at: '2026-08-22 12:31', text: 'PATINE NORMAL FOR NOW', by: 'UTMANZAI', role: 'NURSE' },
    ],
    medicines: [],
    consumables: [],
    otherNotes: [],
  },
  {
    mr: '2026/000004', name: 'Mr. MEHTA', gender: 'Male', age: '80 YEARS', phone: '03212484123',
    modality: 'HEMODIALYSIS', access: 'AV Fistula - Left Arm', reg: 'DR-2026-000003', regDate: '2026-08-12',
    source: 'OPD', service: HD, nephrologist: KK, dryWeight: '58', bloodGroup: '-', cnic: '-',
    hbv: '-', hcv: '-', hiv: '-', lastDialysis: '-', lastConsultation: '-', status: 'ACTIVE', remarks: '-',
    ...NO_RECORDS,
  },
  {
    mr: '2026/000007', name: 'Mr. SAIFULLAH', gender: 'Male', age: '25 YEARS', phone: '03971133775',
    modality: 'PERITONEAL', access: 'AV Fistula - Right Arm', reg: 'DR-2026-000004', regDate: '2026-08-15',
    source: 'OPD', service: PD, nephrologist: KK, dryWeight: '65', bloodGroup: '-', cnic: '-',
    hbv: '-', hcv: '-', hiv: '-', lastDialysis: '-', lastConsultation: '-', status: 'ACTIVE', remarks: '-',
    ...NO_RECORDS,
  },
  {
    mr: '2026/000002', name: 'Mr. SATTAR', gender: 'Male', age: '45 YEARS', phone: '03333333333',
    modality: 'HEMODIALYSIS', access: 'AV Fistula - Left Arm', reg: 'DR-2026-000002', regDate: '2026-08-05',
    source: 'OPD', service: HD, nephrologist: KK, dryWeight: '70', bloodGroup: '-', cnic: '-',
    hbv: '-', hcv: '-', hiv: '-', lastDialysis: '-', lastConsultation: '-', status: 'ACTIVE', remarks: '-',
    ...NO_RECORDS,
  },
  {
    mr: '2026/000003', name: 'Mr. SHAREEF', gender: 'Male', age: '50 YEARS', phone: '03215689150',
    modality: 'HEMODIALYSIS', access: 'AV Fistula - Left Arm', reg: 'DR-2026-000005', regDate: '2026-08-18',
    source: 'IPD', service: HD, nephrologist: KK, dryWeight: '68', bloodGroup: '-', cnic: '-',
    hbv: '-', hcv: '-', hiv: '-', lastDialysis: '-', lastConsultation: '-', status: 'ACTIVE', remarks: '-',
    ...NO_RECORDS,
  },
  {
    mr: '2026/000001', name: 'Mr. UXAIR KHAN', gender: 'Male', age: '22 YEARS', phone: '03215648978',
    modality: 'PERITONEAL', access: 'AV Graft', reg: 'DR-2026-000001', regDate: '2026-08-01',
    source: 'OPD', service: PD, nephrologist: KK, dryWeight: '62', bloodGroup: '-', cnic: '-',
    hbv: '-', hcv: '-', hiv: '-', lastDialysis: '-', lastConsultation: '-', status: 'ACTIVE', remarks: '-',
    ...NO_RECORDS,
  },
]

const ICONS = {
  folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  nurse: ['M12 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M8 4h8l-1 3H9z', 'M4 22a8 8 0 0 1 16 0'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  calendarCheck: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M9 15l2 2 4-4'],
  heartPulse: ['M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11 8.8 11s8.8-5.6 8.8-11z', 'M3.5 12h4l2-3 3 6 2-3h6'],
  idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5 16a3 3 0 0 1 6 0', 'M14 10h4', 'M14 14h4'],
  pill: ['M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z', 'M7 10l7 7'],
  box: ['M3 7l9-4 9 4v10l-9 4-9-4z', 'M3 7l9 4 9-4', 'M12 11v10'],
  notes: ['M5 3h10l4 4v14H5z', 'M9 11h6', 'M9 15h6', 'M9 7h2'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, SEARCH, BANNER, STATS, SECTIONS, PROFILE_FIELDS, REMARKS_LABEL, SESSION_COLS, VITAL_COLS, MEDICINE_COLS, CONSUMABLE_COLS, LOOKUP, REPORT, MONTHS, PATIENTS, ICONS }
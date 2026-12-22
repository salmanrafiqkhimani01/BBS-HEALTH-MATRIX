/* Thalassemia Management Dashboard (Wards > Thalassemia Management > Thalassemia Dashboard) */
const PAGE = {
  eyebrow: 'WARDS · THALASSEMIA MANAGEMENT',
  title: 'Thalassemia Management Dashboard',
}

/* Header counters: thalassemia visits (by visit date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Page texts and the step values used in the queue */
const DASH = {
  subtitle: 'Live reception, nursing, consultant, blood and transfusion workflow.',
  date: 'Date',
  emergency: 'Emergency',
  pending: 'Pending',
  done: 'Done',
  running: 'Running',
  completed: 'Completed',
}

/* Stat cards (tone = colour of the card) */
const STATS = [
  { key: 'registered', label: 'Total Registered Patients', icon: 'users' },
  { key: 'visits', label: "Today's Visits", icon: 'calendar' },
  { key: 'emergency', label: 'Emergency', icon: 'alert', tone: 'red' },
  { key: 'nursing', label: 'Waiting Nursing', icon: 'nurse', tone: 'amber' },
  { key: 'consultant', label: 'Waiting Consultant', icon: 'stethoscope', tone: 'amber' },
  { key: 'blood', label: 'Waiting Blood', icon: 'drop', tone: 'coral' },
  { key: 'transfusing', label: 'Transfusing Now', icon: 'pulse', tone: 'coral' },
  { key: 'completed', label: 'Completed', icon: 'checkCircle', tone: 'green' },
]

const QUEUE = {
  title: "Today's Live Queue",
  refresh: 'Refresh',
  refreshed: 'Queue refreshed',
  columns: ['Priority', 'Token', 'MR No', 'THAL No', 'Visit Type', 'Blood Group', 'Nursing', 'Doctor', 'Blood', 'Transfusion', 'Status'],
  empty: 'No visits in the queue for this date.',
}

/* Colour of each queue value */
const TONES = {
  Emergency: 'red',
  Normal: 'navy',
  Pending: 'amber',
  Done: 'green',
  Running: 'coral',
  'Not Started': 'navy',
  Completed: 'green',
  'In Progress': 'amber',
}

/* Registered thalassemia patients */
const PATIENTS = [
  { mrNo: '2026/000140', thalNo: 'THAL-0001', name: 'Ayesha Noor' },
  { mrNo: '2026/000141', thalNo: 'THAL-0002', name: 'Muhammad Ahmed' },
  { mrNo: '2026/000142', thalNo: 'THAL-0003', name: 'Fatima Ali' },
  { mrNo: '2026/000143', thalNo: 'THAL-0004', name: 'Hamza Khan' },
]

/* Visits (date = yyyy-mm-dd). Each step: Pending, Done (or Running for the transfusion) */
const VISITS = [
  { date: '2026-10-28', token: 1, priority: 'Emergency', mrNo: '2026/000141', thalNo: 'THAL-0002', visitType: 'Transfusion', bloodGroup: 'B+', nursing: 'Done', doctor: 'Done', blood: 'Done', transfusion: 'Running', status: 'In Progress' },
  { date: '2026-10-28', token: 2, priority: 'Normal', mrNo: '2026/000140', thalNo: 'THAL-0001', visitType: 'Transfusion', bloodGroup: 'O+', nursing: 'Done', doctor: 'Done', blood: 'Pending', transfusion: 'Not Started', status: 'In Progress' },
  { date: '2026-10-28', token: 3, priority: 'Normal', mrNo: '2026/000142', thalNo: 'THAL-0003', visitType: 'Follow-up', bloodGroup: 'A+', nursing: 'Done', doctor: 'Pending', blood: 'Pending', transfusion: 'Not Started', status: 'In Progress' },
  { date: '2026-10-28', token: 4, priority: 'Normal', mrNo: '2026/000143', thalNo: 'THAL-0004', visitType: 'Transfusion', bloodGroup: 'AB+', nursing: 'Pending', doctor: 'Pending', blood: 'Pending', transfusion: 'Not Started', status: 'In Progress' },
]

const ICONS = {
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21a7 7 0 0 1 14 0', 'M16 3.5a4 4 0 0 1 0 7', 'M18 14a6 6 0 0 1 4 7'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  alert: ['M12 3l10 18H2z', 'M12 10v4', 'M12 17h.01'],
  nurse: ['M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 21a6 6 0 0 1 12 0', 'M9 4h6l-1 2h-4z'],
  stethoscope: ['M6 3v6a4 4 0 0 0 8 0V3', 'M10 13v3a4 4 0 0 0 8 0v-2', 'M18 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  pulse: ['M3 12h4l2-5 4 10 2-5h6'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
}

export { PAGE, COUNTERS, ECG, DASH, STATS, QUEUE, TONES, PATIENTS, VISITS, ICONS }
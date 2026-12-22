/* Dialysis Dashboard (Dashboard > Dialysis Dashboard) */
const PAGE = {
  eyebrow: 'DASHBOARD · DIALYSIS',
  title: 'Dialysis Operations Dashboard',
  subtitle: 'Real-time session, resource, staff and clinical monitoring overview.',
  live: 'Live',
  refresh: 'Refresh',
  export: 'Export',
  newSession: 'New Session',
}

/* Header counters: dialysis sessions today / this month / this year */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const FILTER_TEXT = {
  date: 'Date',
  shift: 'Shift',
  allShifts: 'All Shifts',
  search: 'Patient Search',
  searchHint: 'MR No, patient name, dialysis reg no...',
  load: 'Load Dashboard',
}

const SHIFTS = [
  { value: 'Morning', label: 'Morning', time: '06:00 AM - 02:00 PM', color: '#16A34A' },
  { value: 'Evening', label: 'Evening', time: '02:00 PM - 10:00 PM', color: '#F59E0B' },
  { value: 'Night', label: 'Night', time: '10:00 PM - 06:00 AM', color: '#1B2433' },
]

const STATUSES = [
  { value: 'Scheduled', label: 'Scheduled', color: '#6B6358' },
  { value: 'Received', label: 'Received / Pre Dialysis', color: '#1B2433' },
  { value: 'In Progress', label: 'In Progress', color: '#F59E0B' },
  { value: 'Completed', label: 'Completed', color: '#16A34A' },
  { value: 'Cancelled', label: 'Cancelled', color: '#DC2626' },
]

/* KPI cards (the notes with numbers are built in the page) */
const KPIS = [
  { key: 'registered', label: 'Registered Patients', icon: 'users', color: '#16A34A', note: 'Active dialysis registrations' },
  { key: 'sessions', label: "Today's Sessions", icon: 'calendar', color: '#1B2433' },
  { key: 'progress', label: 'In Progress', icon: 'play', color: '#F59E0B', note: 'Currently active treatments' },
  { key: 'completed', label: 'Completed', icon: 'check', color: '#16A34A' },
  { key: 'pending', label: 'Pending Allocation', icon: 'hourglass', color: '#9A3412', note: 'Bed / machine pending' },
  { key: 'machines', label: 'Machines Active', icon: 'machine', color: '#1B2433' },
  { key: 'beds', label: 'Beds Occupied', icon: 'bed', color: '#C2410C' },
  { key: 'staff', label: 'Assigned Staff', icon: 'user', color: '#65A30D' },
]

const CARDS = {
  total: 'Total',
  trend: { title: 'Weekly Sessions Trend', badge: '7 Days' },
  shifts: { title: 'Shift-wise Breakdown' },
  status: { title: 'Session Status Summary' },
  utilization: {
    title: 'Bed & Machine Utilization',
    link: 'Open allocation',
    beds: 'Bed Utilization',
    machines: 'Machine Utilization',
    occupied: 'Occupied',
    available: 'Available',
    maintenance: 'Maintenance',
  },
  queue: { title: "Today's Patient Queue", link: 'View full day', empty: 'No dialysis sessions found for the selected filters.' },
  alerts: {
    title: 'Alerts / Pending Actions',
    empty: 'No pending actions.',
    items: {
      service: { icon: 'tool', title: 'Machine Service Due', text: 'Active dialysis machines are due or overdue for service within seven days.' },
      allocation: { icon: 'hourglass', title: 'Bed / Machine Pending', text: 'Sessions of this day without a bed or machine.' },
      doctor: { icon: 'user', title: 'Nephrologist Not Assigned', text: 'Sessions of this day without a nephrologist.' },
      nurse: { icon: 'user', title: 'Nurse Not Assigned', text: 'Sessions of this day without a duty nurse.' },
    },
  },
  coverage: {
    title: 'Doctor & Nursing Coverage',
    covered: 'covered',
    pending: 'pending',
    doctorsAssigned: 'doctors assigned',
    nursesAssigned: 'nurses assigned',
    items: {
      nursing: { title: 'Nursing', color: '#C2410C' },
      doctors: { title: 'Nephrologists', color: '#1B2433' },
    },
  },
  activity: { title: 'Recent Clinical Activity', empty: 'No clinical activity recorded for the selected sessions.' },
  vitals: { title: 'Latest Vitals Snapshot', link: 'Monitoring', empty: 'No vitals recorded for the selected sessions.' },
  screening: { title: 'Screening Summary', badge: 'Active Patients', active: 'Active registrations' },
  upcoming: { title: 'Upcoming Sessions', link: 'Calendar', done: 'done', cancelled: 'cancelled' },
  quick: { title: 'Quick Actions', badge: 'Dialysis Workflow' },
}

const QUEUE_COLUMNS = [
  { key: 'no', label: '#' },
  { key: 'patient', label: 'Patient' },
  { key: 'mrNo', label: 'MR No' },
  { key: 'regNo', label: 'Dialysis Reg' },
  { key: 'shift', label: 'Shift' },
  { key: 'bed', label: 'Bed' },
  { key: 'machine', label: 'Machine' },
  { key: 'doctor', label: 'Doctor' },
  { key: 'nurse', label: 'Nurse' },
  { key: 'status', label: 'Status' },
  { key: 'start', label: 'Start' },
]

const VITALS_COLUMNS = [
  { key: 'patient', label: 'Patient' },
  { key: 'stage', label: 'Stage' },
  { key: 'bp', label: 'BP' },
  { key: 'pulse', label: 'Pulse' },
  { key: 'temp', label: 'Temp °C' },
  { key: 'spo2', label: 'SpO₂' },
  { key: 'time', label: 'Time' },
]

/* key = registration field checked (negative = all three negative) */
const SCREENING = {
  items: [
    { key: 'hbv', label: 'HBsAg Positive', color: '#DC2626' },
    { key: 'hcv', label: 'HCV Positive', color: '#F59E0B' },
    { key: 'hiv', label: 'HIV Positive', color: '#9A3412' },
    { key: 'negative', label: 'All Negative', color: '#16A34A' },
  ],
}

/* Quick actions: the dialysis pages that are already made (same paths as the Wards menu) */
const QUICK_ACTIONS = [
  { title: 'Dialysis Registration', text: 'Register dialysis patient', icon: 'clipboard', color: '#16A34A', path: '/wards/dialysis-registration' },
  { title: 'Scheduling Board', text: 'Create recurring schedule', icon: 'calendar', color: '#1B2433', path: '/wards/dialysis-scheduling-board' },
  { title: 'Day By Day', text: 'Daily session plan', icon: 'calendar', color: '#9A3412', path: '/wards/day-by-day-dialysis-schedule' },
  { title: 'Bed & Machine', text: 'Resource allocation', icon: 'bed', color: '#65A30D', path: '/wards/dialysis-bed-machine' },
  { title: 'Doctor Assignment', text: 'Nephrologist coverage', icon: 'user', color: '#1B2433', path: '/wards/dialysis-doctor-assignment' },
  { title: 'Nursing Assignment', text: 'Duty nurse coverage', icon: 'user', color: '#C2410C', path: '/wards/dialysis-nursing-assignment' },
  { title: 'Reception / Pre-Dialysis', text: 'Receive & PRE assessment', icon: 'clipboard', color: '#F59E0B', path: '/wards/dialysis-reception' },
  { title: 'On Dialysis Monitoring', text: 'PRE / INTRA / POST', icon: 'pulse', color: '#DC2626', path: '/wards/dialysis-treatment' },
  { title: 'Patient Summary / EMR', text: 'Complete dialysis history', icon: 'folder', color: '#16A34A', path: '/wards/dialysis-patient-summary' },
  { title: 'Schedule Report', text: 'RDLC PDF / Excel', icon: 'file', color: '#65A30D', path: '/wards/dialysis-schedule-report' },
]

/* Links in the header and in the card titles */
const LINKS = {
  newSession: '/wards/dialysis-reception',
  allocation: '/wards/dialysis-bed-machine',
  fullDay: '/wards/day-by-day-dialysis-schedule',
  monitoring: '/wards/dialysis-treatment',
  calendar: '/wards/dialysis-scheduling-board',
}

/* Export file name (the date is added: Dialysis_Queue_2026-11-23.xls) */
const EXCEL = { fileName: 'Dialysis_Queue', title: "Today's Patient Queue" }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/* ---------- Sample data (will come from the backend later) ---------- */
/* hbv / hcv / hiv: Positive / Negative / Not Tested */
const REGISTRATIONS = [
  { regNo: 'DR-2026-000006', mrNo: '2026/000006', name: 'Mr. ISMAIL', status: 'Active', hbv: 'Not Tested', hcv: 'Not Tested', hiv: 'Not Tested' },
  { regNo: 'DR-2026-000005', mrNo: '2026/000003', name: 'Mr. SHAREEF', status: 'Active', hbv: 'Negative', hcv: 'Negative', hiv: 'Negative' },
  { regNo: 'DR-2026-000001', mrNo: '2026/000001', name: 'Mr. UXAIR KHAN', status: 'Active', hbv: 'Not Tested', hcv: 'Not Tested', hiv: 'Not Tested' },
  { regNo: 'DR-2026-000004', mrNo: '2026/000007', name: 'Mr. SAIFULLAH', status: 'Active', hbv: 'Negative', hcv: 'Negative', hiv: 'Negative' },
  { regNo: 'DR-2026-000003', mrNo: '2026/000004', name: 'Mr. MEHTA', status: 'Active', hbv: 'Not Tested', hcv: 'Not Tested', hiv: 'Not Tested' },
  { regNo: 'DR-2026-000002', mrNo: '2026/000002', name: 'Mr. SATTAR', status: 'Active', hbv: 'Not Tested', hcv: 'Not Tested', hiv: 'Not Tested' },
]

/* One row = one dialysis session. bed / machine / doctor / nurse '' = not assigned yet */
const SESSIONS = [
  { id: 1, date: '2026-11-17', shift: 'Morning', status: 'Completed', patient: 'Mr. SHAREEF', mrNo: '2026/000003', regNo: 'DR-2026-000005', bed: 'D-BED-01', machine: 'HD-01', doctor: 'KISHOR KUMAR (NEPHRO)', nurse: 'NURSE SADIA', start: '08:00 AM', activity: [], vitals: [] },
  { id: 2, date: '2026-11-19', shift: 'Evening', status: 'Completed', patient: 'Mr. MEHTA', mrNo: '2026/000004', regNo: 'DR-2026-000003', bed: 'D-BED-02', machine: 'HD-02', doctor: 'KISHOR KUMAR (NEPHRO)', nurse: 'NURSE SADIA', start: '03:00 PM', activity: [], vitals: [] },
  { id: 3, date: '2026-11-21', shift: 'Morning', status: 'Completed', patient: 'Mr. SATTAR', mrNo: '2026/000002', regNo: 'DR-2026-000002', bed: 'D-BED-03', machine: 'HD-01', doctor: 'KISHOR KUMAR (NEPHRO)', nurse: 'NURSE AMNA', start: '09:00 AM', activity: [], vitals: [] },
  {
    id: 4, date: '2026-11-23', shift: 'Morning', status: 'In Progress', patient: 'Mr. SHAREEF', mrNo: '2026/000003', regNo: 'DR-2026-000005', bed: 'D-BED-01', machine: 'HD-01', doctor: 'KISHOR KUMAR (NEPHRO)', nurse: 'NURSE SADIA', start: '08:30 AM',
    activity: [{ time: '08:35 AM', text: 'Dialysis started on HD-01' }, { time: '08:15 AM', text: 'Pre-dialysis assessment done' }],
    vitals: [{ stage: 'INTRA', bp: '130/80', pulse: 82, temp: '36.9', spo2: '98%', time: '09:30 AM' }, { stage: 'PRE', bp: '140/90', pulse: 88, temp: '37.0', spo2: '97%', time: '08:15 AM' }],
  },
  {
    id: 5, date: '2026-11-23', shift: 'Morning', status: 'Received', patient: 'Mr. SAIFULLAH', mrNo: '2026/000007', regNo: 'DR-2026-000004', bed: '', machine: '', doctor: 'KISHOR KUMAR (NEPHRO)', nurse: '', start: '10:00 AM',
    activity: [{ time: '09:50 AM', text: 'Patient received at reception' }],
    vitals: [{ stage: 'PRE', bp: '120/80', pulse: 76, temp: '36.8', spo2: '99%', time: '09:55 AM' }],
  },
  { id: 6, date: '2026-11-23', shift: 'Evening', status: 'Scheduled', patient: 'Mr. MEHTA', mrNo: '2026/000004', regNo: 'DR-2026-000003', bed: 'D-BED-02', machine: 'HD-02', doctor: 'KISHOR KUMAR (NEPHRO)', nurse: 'NURSE AMNA', start: '03:00 PM', activity: [], vitals: [] },
  { id: 7, date: '2026-11-24', shift: 'Morning', status: 'Scheduled', patient: 'Mr. SATTAR', mrNo: '2026/000002', regNo: 'DR-2026-000002', bed: '', machine: '', doctor: '', nurse: '', start: '08:00 AM', activity: [], vitals: [] },
  { id: 8, date: '2026-11-24', shift: 'Evening', status: 'Cancelled', patient: 'Mr. ISMAIL', mrNo: '2026/000006', regNo: 'DR-2026-000006', bed: '', machine: '', doctor: '', nurse: '', start: '04:00 PM', activity: [], vitals: [] },
  { id: 9, date: '2026-11-26', shift: 'Morning', status: 'Scheduled', patient: 'Mr. SHAREEF', mrNo: '2026/000003', regNo: 'DR-2026-000005', bed: '', machine: '', doctor: '', nurse: '', start: '08:00 AM', activity: [], vitals: [] },
  { id: 10, date: '2026-11-28', shift: 'Night', status: 'Scheduled', patient: 'Mr. MEHTA', mrNo: '2026/000004', regNo: 'DR-2026-000003', bed: '', machine: '', doctor: '', nurse: '', start: '11:00 PM', activity: [], vitals: [] },
]

const BEDS = ['D-BED-01', 'D-BED-02', 'D-BED-03', 'D-BED-04', 'D-BED-05', 'D-BED-06', 'D-BED-07', 'D-BED-08', 'D-BED-09', 'D-BED-10', 'D-BED-11']

/* status: Active / Maintenance; serviceDue = service due within 7 days */
const MACHINES = [
  { code: 'HD-01', status: 'Active', serviceDue: true },
  { code: 'HD-02', status: 'Active', serviceDue: true },
  { code: 'HD-03', status: 'Active', serviceDue: false },
  { code: 'PD-01', status: 'Active', serviceDue: false },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', 'M7 12h3l1-2 2 4 1-2h3'],
  refresh: ['M20 11a8 8 0 0 0-14.9-3', 'M4 4v4h4', 'M4 13a8 8 0 0 0 14.9 3', 'M20 20v-4h-4'],
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
  plus: ['M12 5v14', 'M5 12h14'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  chart: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21a7 7 0 0 1 14 0', 'M16 3.5a4 4 0 0 1 0 7', 'M18 14a6 6 0 0 1 4 7'],
  user: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  play: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M10 8l6 4-6 4z'],
  check: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  hourglass: ['M6 3h12', 'M6 21h12', 'M7 3c0 5 10 5 10 9s-10 4-10 9', 'M17 3c0 5-10 5-10 9s10 4 10 9'],
  machine: ['M4 5h12v10H4z', 'M16 8h4v7h-4', 'M7 19h6', 'M10 15v4', 'M7 9h6'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
  tool: ['M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z'],
  clipboard: ['M8 4h8v3H8z', 'M6 6H5v15h14V6h-1', 'M9 12h6', 'M9 16h4'],
  pulse: ['M3 12h4l2-5 4 10 2-5h6'],
  folder: ['M3 6h6l2 2h10v11H3z'],
  file: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 13h6', 'M9 17h6'],
}

export { PAGE, COUNTERS, FILTER_TEXT, SHIFTS, STATUSES, KPIS, CARDS, QUEUE_COLUMNS, VITALS_COLUMNS, SCREENING, QUICK_ACTIONS, LINKS, EXCEL, MONTHS, DAYS, REGISTRATIONS, SESSIONS, BEDS, MACHINES, ICONS }
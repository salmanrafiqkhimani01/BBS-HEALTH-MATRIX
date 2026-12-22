/* Sample Tracking (L.M.S > Sample Tracking > Sample Tracking) */
const PAGE = {
  eyebrow: 'L.M.S · SAMPLE TRACKING',
  title: 'Sample Tracking',
  subtitle: 'Track every lab sample from booking to report, by Lab No, MR No, OPD / IPD No, department, stage or priority.',
}

/* Header counters: samples booked (by booking date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const SEARCH = {
  title: 'Search Sample',
  lab: 'Lab No',
  labHint: 'Enter / Scan Lab No',
  mr: 'MR No',
  mrHint: 'MR No',
  opd: 'OPD / IPD No',
  opdHint: 'OPD / IPD No',
  dept: 'Department',
  allDepts: 'All Departments',
  from: 'From Date',
  to: 'To Date',
  status: 'Sample Status',
  allStatus: 'All Status',
  priority: 'Priority',
  allPriority: 'All Priority',
  search: 'Search',
  clear: 'Clear',
  print: 'Print',
}

/* Department list (same as the old site) */
const DEPARTMENTS = [
  'ABGS ARTERIAL BLOOD GASES', 'BLOOD BANK', 'BODY FLUID', 'CLINICAL PATHOLOGY', 'CLINICAL PATHOLOGY 1', 'CLINICAL PATHOLOGY 2',
  'COAGULATOIN', 'CUT OFF VALUE', 'FLUID CHEMISTRY', 'GENERAL HEMATOLOGY', 'HISTOPATHOLOGY', 'MICROBIOLOGY', 'MOLECULAR PATHOLOGY',
  'RADIOLOGY', 'ROUTINE CHEMISTRY', 'SEROLOGY & IMMUNOLOGY ICT', 'SEROLOGY & IMMUNOLOGY II', 'SERVICES', 'SPECIAL CHEMISTRY I',
]

/* Sample stages in order. "group" = which summary box the stage counts in */
const STAGES = [
  { key: 'Booked', group: 'pending' },
  { key: 'Phlebotomy Done', group: 'pending' },
  { key: 'Sample Area', group: 'pending' },
  { key: 'Sample Sent', group: 'process' },
  { key: 'Department Received', group: 'received' },
  { key: 'Rider Hand Over', group: 'process' },
  { key: 'QC', group: 'process' },
  { key: 'Verification Tech', group: 'process' },
  { key: 'Verification Path', group: 'process' },
  { key: 'Report Ready', group: 'ready' },
]

const PRIORITIES = ['STAT', 'Urgent', 'Routine']

/* Summary boxes and the status overview chart (tone = colour) */
const SUMMARY = {
  title: 'Tracking Summary',
  boxes: [
    { key: 'total', label: 'Total Samples' },
    { key: 'pending', label: 'Pending', tone: 'amber' },
            { key: 'process', label: 'In Process', tone: 'violet' },
    { key: 'received', label: 'Received', tone: 'teal' },
    { key: 'ready', label: 'Report Ready', tone: 'green' },
    { key: 'rejected', label: 'Rejected', tone: 'red' },
  ],
  chartTitle: 'Sample Status Overview',
  chartSub: 'Current sample distribution according to selected filters',
  chartEmpty: 'No data',
}

/* Chart colours (same order as the legend) */
    const TONES = { amber: '#F59E0B', violet: '#7C3AED', teal: '#0F766E', green: '#16A34A', red: '#DC2626' }

const LIST = {
  title: 'Sample Tracking List',
  columns: ['S.No', 'Lab No', 'MR No', 'Patient Name', 'OPD / IPD No', 'Test Name', 'Department', 'Priority', 'Current Stage', 'Status', 'Last Action Date', 'Action'],
  empty: 'No sample tracking record found.',
        records: '{n} Records',
  showing: 'Showing {from} to {to} of {n} entries',
  prev: 'Previous',
  next: 'Next',
  view: 'View',
  statuses: { pending: 'Pending', process: 'In Process', received: 'Received', ready: 'Report Ready', rejected: 'Rejected' },
  pageSize: 10,
}

/* Sample timeline popup */
const DETAIL = {
  title: 'Sample Timeline',
  sample: 'Sample ID',
  patient: 'Patient',
  test: 'Test',
  dept: 'Department',
  done: 'Done',
  current: 'Current',
  waiting: 'Waiting',
  rejectedAt: 'Rejected',
  reason: 'Reason',
  close: 'Close',
}

const MSG = {
  found: '{n} record(s) found',
  cleared: 'Filters cleared',
}

/* Saved data of the other Sample Tracking pages (read only here) */
const STORES = {
  sending: 'hims_lims_sample_sending',
  rider: 'hims_lims_rider_handover',
  receiving: 'hims_lims_dept_receiving',
  outside: 'hims_lims_outside_sending',
}

/* Lab samples. "bookedAgo" = days ago, "stage" = index in STAGES, "rejected" = rejection reason.
   Sample ID = Lab No without dashes + tube number (same as the other pages) */
const ACCESSIONS = [
  {
    lab: '26-08-101-0010', mr: '2026/000021', opd: 'O-26-08-1559', name: 'Mr. ZARAK', bookedAgo: 0, time: '09:10',
    tests: [
      { test: 'Lipid Profile', dept: 'ROUTINE CHEMISTRY', priority: 'STAT', stage: 3 },
      { test: 'INS', dept: 'SPECIAL CHEMISTRY I', priority: 'Routine', stage: 3 },
    ],
  },
  {
    lab: '26-08-101-0012', mr: '2026/000019', opd: 'O-26-08-1557', name: 'Mr. test', bookedAgo: 0, time: '10:05',
    tests: [
      { test: 'CRP (C-Reactive Protein)', dept: 'ROUTINE CHEMISTRY', priority: 'STAT', stage: 4 },
      { test: 'CBC Profile', dept: 'GENERAL HEMATOLOGY', priority: 'Routine', stage: 9 },
    ],
  },
  {
    lab: '26-08-101-0018', mr: '2026/000018', opd: 'O-26-08-1556', name: 'Mr. NASIR', bookedAgo: 1, time: '15:20',
    tests: [
      { test: 'Creatinine', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', stage: 7 },
      { test: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', stage: 6 },
    ],
  },
  {
    lab: '26-08-101-0035', mr: '2026/000005', opd: 'I-26-08-0112', name: 'Mr. WARD CHECK', bookedAgo: 1, time: '11:00',
    tests: [
      { test: 'Amylase Serum', dept: 'ROUTINE CHEMISTRY', priority: 'Urgent', stage: 2, rejected: 'Hemolyzed Sample' },
      { test: 'ANA PROFILE', dept: 'SEROLOGY & IMMUNOLOGY ICT', priority: 'Routine', stage: 5 },
    ],
  },
  {
    lab: '26-08-101-0042', mr: '2026/000010', opd: 'O-26-08-5410', name: 'Mr. ABC', bookedAgo: 2, time: '08:40',
    tests: [
      { test: 'CEA', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', stage: 8 },
      { test: 'Alpha Fetoprotein', dept: 'SPECIAL CHEMISTRY I', priority: 'Urgent', stage: 9 },
    ],
  },
  {
    lab: '26-09-101-0004', mr: '2026/000040', opd: 'O-26-09-2451', name: 'Mr. awadh', bookedAgo: 0, time: '11:45',
    tests: [{ test: 'Blood Urea Nitrogen (BUN)', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', stage: 2 }],
  },
  {
    lab: '26-11-101-0001', mr: '2026/000119', opd: 'O-26-10-0008', name: 'Mr. WASIM', bookedAgo: 0, time: '12:15',
    tests: [
      { test: 'CBC Profile', dept: 'GENERAL HEMATOLOGY', priority: 'Routine', stage: 1 },
      { test: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', stage: 1 },
      { test: 'ANA PROFILE', dept: 'SEROLOGY & IMMUNOLOGY ICT', priority: 'Routine', stage: 0 },
    ],
  },
  {
    lab: '26-10-101-0003', mr: '2026/000052', opd: 'I-26-10-0041', name: 'Mr. IMRAN', bookedAgo: 3, time: '14:30',
    tests: [
      { test: 'CA19-9', dept: 'ROUTINE CHEMISTRY', priority: 'Routine', stage: 9 },
      { test: 'Urine Culture & Sensitivity', dept: 'MICROBIOLOGY', priority: 'Urgent', stage: 7 },
    ],
  },
]

const ICONS = {
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  printer: ['M6 9V3h12v6', 'M6 18H4v-7h16v7h-2', 'M6 14h12v7H6z'],
  pie: ['M12 3v9h9', 'M21 12a9 9 0 1 1-9-9'],
  eye: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  left: ['M15 6l-6 6 6 6'],
  right: ['M9 6l6 6-6 6'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, SEARCH, DEPARTMENTS, STAGES, PRIORITIES, SUMMARY, TONES, LIST, DETAIL, MSG, STORES, ACCESSIONS, ICONS }
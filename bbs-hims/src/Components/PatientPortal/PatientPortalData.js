const PAGE = {
  eyebrow: 'E.H.I.M.S · EMERGENCY · PATIENT PORTAL',
  title: 'Patient Portal Record',
}

const COUNTERS = [
  { key: 'total', label: 'RECORDS' },
  { key: 'showing', label: 'SHOWING' },
]

const FORM_TEXT = {
  title: 'Search Patient Portal',
  search: 'Search',
  print: 'Print',
  clear: 'Clear',
}

/* Top buttons: each one changes the right card title (and Test Track adds the Test dropdown) */
const MODES = [
  { key: 'complete', label: 'Complete', title: 'Patient Details' },
  { key: 'investogram', label: 'Investogram', title: 'Investogram Details' },
  { key: 'testTrack', label: 'Test Track', title: 'Test Tracking Details' },
]

/* Bottom buttons: department filter */
const DEPARTMENTS = ['All', 'Home', 'Chemistry', 'Micro', 'Histo']

const TESTS = ['CBC', 'LFT', 'RFT', 'Lipid Profile', 'Urine D/R', 'Electrolytes']

/* testOnly = only shown when Test Track is selected */
const FIELDS = [
  { name: 'from', label: 'From Date', type: 'date' },
  { name: 'to', label: 'To Date', type: 'date' },
  { name: 'mrNo', label: 'M.R. No.', type: 'text' },
  { name: 'admNo', label: 'ADM. No', type: 'text' },
  { name: 'name', label: 'Name.', type: 'text' },
  { name: 'test', label: 'Test.', type: 'select', placeholder: 'Select Test', options: TESTS, testOnly: true },
]

const EMPTY_FILTERS = { from: '', to: '', mrNo: '', admNo: '', name: '', test: '' }

const TABLE_TEXT = {
  hint: 'RECORDS',
  columns: ['M.R. NO', 'I.P.D. NO', 'PAT NAME', 'REL NAME', 'DATE'],
  empty: 'No records found.',
}

/* Sample records (same as the old site list) */
const DEPTS = ['Home', 'Chemistry', 'Micro', 'Histo']
const RECORDS = Array.from({ length: 10 }, (_, i) => {
  const n = i + 1
  return {
    id: n,
    mrNo: `MR-26-${n}`,
    ipdNo: `IPD-26-${n}`,
    name: `User-${n}`,
    relative: `Relative-${n}`,
    date: `2026-05-${String(n).padStart(2, '0')}`,
    department: DEPTS[i % DEPTS.length],
    test: TESTS[i % TESTS.length],
  }
})

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  table: ['M3 5h18v14H3z', 'M3 10h18', 'M9 10v9', 'M15 10v9'],
  print: ['M7 9V3h10v6', 'M7 18H4v-7h16v7h-3', 'M7 14h10v7H7z'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  MODES,
  DEPARTMENTS,
  FIELDS,
  EMPTY_FILTERS,
  TABLE_TEXT,
  RECORDS,
  ICONS,
}
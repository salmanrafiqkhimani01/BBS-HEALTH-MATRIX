/* Upper GI Endoscopy Report (L.M.S > Endoscopy Report) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · REPORTS',
  title: 'Upper GI Endoscopy Report',
  crumbs: ['Home', 'Reports', 'Upper GI Endoscopy Report'],
}

/* Header counters: endoscopy reports (by procedure date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Dark filter panel (left) ----------
   types / statuses show as small button groups instead of dropdowns */
const FILTERS = {
  title: 'Report Filters',
  from: 'From Date',
  to: 'To Date',
  type: 'Patient Type',
  types: ['All', 'OPD', 'IPD', 'ER'],
  status: 'Report Status',
  statuses: ['All', 'Draft', 'Reviewed', 'Final'],
  search: 'Search',
  hint: 'MR No / OPD No / IPD No / Indication / Diagnosis',
  searchBtn: 'Search reports',
  load: 'Load Reports',
  clear: 'Clear',
}

/* ---------- Summary under the filters (counts of the loaded reports) ---------- */
const SUMMARY = {
  title: 'This Search',
  found: 'reports found',
  /* Colour of each status in the bar and tiles */
  statusTone: { Draft: 'amber', Reviewed: 'violet', Final: 'green' },
  /* Colour of each patient type tile */
  typeTone: { OPD: 'violet', IPD: 'coral', ER: 'pink' },
}

/* ---------- Saved reports list (right) ---------- */
const TABLE = {
  title: 'Saved Endoscopy Reports',
  total: 'Total:',
  hint: 'Newest first',
  /* Labels shown inside each report row (same as the old table columns) */
  labels: {
    date: 'Date',
    mr: 'MR No',
    visit: 'Visit No',
    patientType: 'Patient Type',
    procedure: 'Procedure',
    indication: 'Indication',
    diagnosis: 'Diagnosis',
    status: 'Status',
  },
  preview: 'Preview',
  empty: 'No Endoscopy reports found for selected filters.',
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/* ---------- Report preview popup ---------- */
const PREVIEW = {
  title: 'Upper GI Endoscopy Report',
  eyebrow: 'BBS HEALTH MATRIX · GASTROENTEROLOGY',
  fields: [
    { key: 'name', label: 'PATIENT NAME' },
    { key: 'mr', label: 'MR NO' },
    { key: 'visit', label: 'VISIT NO' },
    { key: 'patientType', label: 'PATIENT TYPE' },
    { key: 'date', label: 'PROCEDURE DATE', type: 'date' },
    { key: 'procedure', label: 'PROCEDURE' },
    { key: 'indication', label: 'INDICATION' },
    { key: 'status', label: 'REPORT STATUS' },
    { key: 'impression', label: 'IMPRESSION / CONCLUSION', wide: true },
    { key: 'diagnosis', label: 'ENDOSCOPIC DIAGNOSIS', wide: true },
    { key: 'plan', label: 'RECOMMENDATIONS / PLAN', wide: true },
  ],
  signs: ['Endoscopist', 'Assistant Doctor', 'Endoscopy Nurse'],
  print: 'Print Report',
  close: 'Close',
}

/* Reports saved by the Upper GI Endoscopy page */
const STORE = 'hims_lims_upper_gi_endoscopy'

/* Starting data (same as the old site) */
const SEED = [
  { id: 'S-1', date: '2026-10-06', mr: '2026/000095', visit: 'O-26-10-0424', patientType: 'OPD', name: '-', procedure: 'Therapeutic Upper GI Endoscopy', indication: 'Dyspepsia', diagnosis: 'dssaddsa', status: 'Draft' },
  { id: 'S-2', date: '2026-10-05', mr: '2026/000095', visit: 'O-26-10-0424', patientType: 'OPD', name: '-', procedure: 'Diagnostic Upper GI Endoscopy', indication: 'Anemia Evaluation', diagnosis: 'dfdfdf', status: 'Draft' },
  { id: 'S-3', date: '2026-07-08', mr: '2026/001500', visit: 'O-26-07-1723', patientType: 'OPD', name: '-', procedure: 'Diagnostic Upper GI Endoscopy', indication: 'Dyspepsia', diagnosis: 'sfdbfdsbfdsbfdsbfds', status: 'Final' },
  { id: 'S-4', date: '2026-07-08', mr: '2026/001500', visit: 'O-26-07-1723', patientType: 'OPD', name: '-', procedure: 'Diagnostic Upper GI Endoscopy', indication: 'Dyspepsia', diagnosis: 'Antral Gastritis', status: 'Final' },
]

const ICONS = {
  filter: ['M3 5h18l-7 8v6l-4 2v-8z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  undo: ['M9 14l-5-5 5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h6'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  chart: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  draft: ['M4 20h4L19 9l-4-4L4 16z'],
  check: ['M5 12l5 5 9-10'],
  reviewed: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
}

/* Icon shown inside each status badge */
const STATUS_ICON = { Draft: 'draft', Reviewed: 'reviewed', Final: 'check' }

export { PAGE, COUNTERS, ECG, FILTERS, SUMMARY, TABLE, MONTHS, PREVIEW, STORE, SEED, ICONS, STATUS_ICON }
/* Machine Result Inbox (L.M.S > QC > Machine Result Inbox) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · LIMS · MACHINE DATA',
  title: 'Machine Result Inbox',
  subtitle: 'Raw analyzer results land here first. Mapping and QC status are checked before processing.',
  refresh: 'Refresh Inbox',
}

/* Header counters: results received from the machines (by received date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Stat cards (tone = colour) */
const STATS = [
  { key: 'received', label: 'Received', icon: 'download', tone: 'teal' },
        { key: 'mapped', label: 'Mapped', icon: 'link', tone: 'violet' },
  { key: 'hold', label: 'Hold / QC Hold', icon: 'pause', tone: 'amber' },
  { key: 'error', label: 'Unmapped / Error', icon: 'alert', tone: 'red' },
]

const FILTER = {
        title: 'Filter Inbox',
      online: 'Analyzers Online',
  search: 'Search',
  searchHint: 'Lab No / Sample / Machine Code',
  analyzer: 'Analyzer',
  allAnalyzers: 'All Analyzers',
  from: 'From Date',
  to: 'To Date',
  status: 'Process Status',
  allStatus: 'ALL',
  button: 'Search',
}

/* Analyzers (same as Analyzer Interface Setup) */
const ANALYZERS = [
  { code: 'C14', name: 'C14' },
  { code: 'HIT1', name: 'HIT1' },
  { code: 'HIT2', name: 'HIT2' },
  { code: 'AN-00001', name: 'Mindray BS-240' },
  { code: 'SYSMEX-XN1000', name: 'Sysmex XN-1000' },
]

const PROCESS_STATUSES = ['RECEIVED', 'PROCESSED', 'HOLD', 'QC_HOLD', 'REJECT', 'ERROR']

const LIST = {
  title: 'Raw Analyzer Results',
        live: 'Live Feed',
  count: '{n} Results',
  columns: ['Received', 'Analyzer', 'Lab / Sample', 'Patient', 'Machine Test', 'Parameter Code', 'Result', 'Unit', 'Mapping', 'QC', 'Process', 'Error', 'Action'],
  empty: 'No machine results found.',
  mapped: 'MAPPED',
  unmapped: 'UNMAPPED',
  noMapError: 'No mapping for code {code}',
  qcError: 'QC failed on {analyzer}',
  actions: { review: 'Review', process: 'Process', hold: 'Hold', reject: 'Reject' },
}

const ALERT = { ok: 'OK' }

/* Popup messages (title + text) */
const MSG = {
  noMapping: { title: 'Mapping Required', text: 'Machine code {code} is not mapped on {analyzer}. Map it on Analyzer Test Mapping first.' },
  qcHold: { title: 'QC Hold', text: 'QC has failed for this result. Run the control again before processing.' },
  processed: '{lab} · {test} processed',
  held: '{lab} · {test} put on hold',
  rejected: '{lab} · {test} rejected',
  found: '{n} machine result(s) found',
  refreshed: 'Inbox refreshed',
}

/* Process status of each result (changed here) is kept in the browser */
const STORE = 'hims_lims_machine_inbox'

/* Machine test codes mapped on the Analyzer Test Mapping page (read only here) */
const MAPPING_STORE = 'hims_lims_analyzer_mappings'

/* Route of the Machine Result Review page (Review button) */
const REVIEW_PAGE = '/lms/machine-result-review'

/* Codes already mapped when Analyzer Test Mapping has nothing saved */
const DEFAULT_MAPPED = ['C14:GLU', 'C14:CREA', 'C14:UREA', 'C14:CA', 'AN-00001:AMY', 'AN-00001:CRP', 'HIT1:AFP', 'HIT1:CEA', 'SYSMEX-XN1000:HGB', 'SYSMEX-XN1000:WBC', 'SYSMEX-XN1000:PLT']

/* Raw results sent by the analyzers. "daysAgo" = received date (0 = today), qc = PASS / FAIL / PENDING */
const RESULTS = [
  { id: 1, daysAgo: 0, time: '09:42', analyzer: 'SYSMEX-XN1000', lab: '26-08-101-0012', sid: '2608101001202', patient: 'Mr. test', test: 'Hemoglobin', code: 'HGB', result: '13.4', unit: 'g/dL', qc: 'PASS' },
  { id: 2, daysAgo: 0, time: '09:42', analyzer: 'SYSMEX-XN1000', lab: '26-08-101-0012', sid: '2608101001202', patient: 'Mr. test', test: 'WBC Count', code: 'WBC', result: '7.8', unit: '10^3/uL', qc: 'PASS' },
  { id: 3, daysAgo: 0, time: '09:43', analyzer: 'SYSMEX-XN1000', lab: '26-08-101-0012', sid: '2608101001202', patient: 'Mr. test', test: 'Platelet Count', code: 'PLT', result: '245', unit: '10^3/uL', qc: 'PASS' },
  { id: 4, daysAgo: 0, time: '10:15', analyzer: 'C14', lab: '26-08-101-0018', sid: '2608101001801', patient: 'Mr. NASIR', test: 'Creatinine', code: 'CREA', result: '1.1', unit: 'mg/dL', qc: 'PASS' },
  { id: 5, daysAgo: 0, time: '10:16', analyzer: 'C14', lab: '26-08-101-0018', sid: '2608101001802', patient: 'Mr. NASIR', test: 'Calcium Serum', code: 'CA', result: '9.2', unit: 'mg/dL', qc: 'FAIL' },
  { id: 6, daysAgo: 0, time: '10:40', analyzer: 'AN-00001', lab: '26-08-101-0012', sid: '2608101001201', patient: 'Mr. test', test: 'CRP (C-Reactive Protein)', code: 'CRP', result: '18.6', unit: 'mg/L', qc: 'PASS' },
  { id: 7, daysAgo: 0, time: '11:05', analyzer: 'C14', lab: '26-09-101-0004', sid: '2609101000401', patient: 'Mr. awadh', test: 'Blood Urea Nitrogen (BUN)', code: 'BUN2', result: '14', unit: 'mg/dL', qc: 'PASS' },
  { id: 8, daysAgo: 0, time: '11:30', analyzer: 'HIT1', lab: '26-08-101-0042', sid: '2608101004202', patient: 'Mr. ABC', test: 'Alpha Fetoprotein', code: 'AFP', result: '6.3', unit: 'ng/mL', qc: 'PENDING' },
  { id: 9, daysAgo: 1, time: '15:20', analyzer: 'HIT1', lab: '26-08-101-0042', sid: '2608101004201', patient: 'Mr. ABC', test: 'CEA', code: 'CEA', result: '2.1', unit: 'ng/mL', qc: 'PASS', status: 'PROCESSED' },
  { id: 10, daysAgo: 1, time: '16:05', analyzer: 'AN-00001', lab: '26-08-101-0035', sid: '2608101003501', patient: 'Mr. WARD CHECK', test: 'Amylase Serum', code: 'AMY', result: '----', unit: 'U/l', qc: 'PASS', status: 'REJECT' },
  { id: 11, daysAgo: 2, time: '12:10', analyzer: 'HIT2', lab: '26-08-101-0010', sid: '2608101001001', patient: 'Mr. ZARAK', test: 'Cholesterol', code: 'CHOL', result: '212', unit: 'mg/dL', qc: 'PASS' },
]

const ICONS = {
  inbox: ['M3 13h5l1.5 3h5L16 13h5', 'M5 5h14l2 8v6H3v-6z'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M4 20h16'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  pause: ['M9 5v14', 'M15 5v14'],
  database: ['M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z', 'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6', 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  play: ['M7 4l13 8-13 8z'],
  eye: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  ban: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M5.6 5.6l12.8 12.8'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, STATS, FILTER, ANALYZERS, PROCESS_STATUSES, LIST, ALERT, MSG, STORE, MAPPING_STORE, REVIEW_PAGE, DEFAULT_MAPPED, RESULTS, ICONS }
/* Rider Handover (Outsource) (L.M.S > Sample Tracking > Rider Handover) */
const PAGE = {
  eyebrow: 'L.M.S · SAMPLE TRACKING',
  title: 'Rider Handover (Outsource)',
  subtitle: 'Tracking samples for external processing.',
  load: 'Load Samples',
}

/* Header counters: samples handed over (by handover date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const GRID = {
  title: 'Pending Outsource Batch Grid',
  selected: '{n} Selected',
  columns: ['Lab No', 'OPD No', 'MR No', 'Patient Details', 'Test Name'],
        heads: ['Lab No · OPD No · MR No', 'Patient Details', 'Test Name'],
  empty: 'No samples loaded. Use Load Samples to add samples to this batch.',
  remove: 'Remove from batch',
}

const DISPATCH = {
  title: 'Logistics Dispatch',
  rider: 'Choose Rider',
  riderPick: 'Choose Rider...',
        noRider: 'No rider yet',
      noRiderText: 'Pick a rider below',
      noContact: 'No contact saved',
  contact: 'Rider Active Contact',
  contactHint: 'Rider Contact No',
  temp: 'Outbound Temp (°C)',
  tempHint: 'Recommended Serum range: 2–8°C',
  tempWarn: 'Temperature is outside the recommended 2–8°C range.',
  seal: 'Transit Cold Box / Seal ID',
  sealHint: 'e.g. SEAL-99812',
  eta: 'Expected Arrival At Destination (ETA)',
  send: 'Handover Batch',
}

/* Recommended serum transport range (°C) */
const TEMP_RANGE = { min: 2, max: 8 }

/* Default values of the dispatch form */
const DEFAULTS = { rider: '', contact: '', temp: '4.0', seal: '', eta: '' }

/* Select Samples popup */
const PICKER = {
  title: 'Select Samples',
  from: 'From Date',
  to: 'To Date',
  query: 'Search Lab No / OPD No / MR No / Patient',
  columns: ['Action', 'Lab No', 'OPD No', 'MR No', 'Patient', 'Age', 'Gender', 'Date'],
  select: 'Select',
  added: 'Added',
  empty: 'No Data Found',
  footer: 'BBS HealthMatrix',
  close: 'Close',
}

const ALERT = { ok: 'OK' }

/* Popup messages (title + text) */
const MSG = {
  noSamples: { title: 'No Samples', text: 'Please load and select at least one sample for this batch.' },
  noRider: { title: 'Rider Required', text: 'Please choose a rider before handover.' },
  noContact: { title: 'Contact Required', text: 'Please enter the rider active contact number.' },
  noTemp: { title: 'Temperature Required', text: 'Please enter the outbound temperature.' },
  added: '{n} sample(s) added to the batch',
  batchLoaded: 'Batch {batch} loaded · {n} sample(s)',
  removed: 'Sample removed from the batch',
  done: '{n} sample(s) handed over to {rider} · {no}',
}

/* Handed-over samples are kept in the browser */
const STORE = 'hims_lims_rider_handover'

/* Riders saved on the Rider Setup page (read only here) */
const RIDER_STORE = 'hims_lms_riders'

/* Samples sent with the "Rider Handover" route on the Sample Sending page (read only here) */
const SENDING_STORE = 'hims_lims_sample_sending'

/* Handover No format: RH-051126-001 */
const HANDOVER_PREFIX = 'RH'

/* Riders shown when Rider Setup has none saved (names from the old site) */
const RIDERS = [
  { name: 'BALGAI', phone: '0300-1234567' },
  { name: 'MUHAMMAD HARIS', phone: '0301-2345678' },
  { name: 'BAMSI BEY', phone: '0302-3456789' },
  { name: 'dhjfajskd', phone: '0303-4567890' },
  { name: 'SAJJID KHAN', phone: '0304-5678901' },
  { name: 'dffew', phone: '0305-6789012' },
  { name: 'BHIDE', phone: '0306-7890123' },
  { name: 'SUNDARLAL', phone: '0307-8901234' },
]

/* Samples waiting for a rider (one row = one Lab No).
   Sample ID = Lab No without dashes + tube number (26-08-101-0010 → 2608101001001) */
const ACCESSIONS = [
  {
    lab: '26-08-101-0010', mr: '2026/000021', opd: 'O-26-08-1559', name: 'Mr. ZARAK', relative: 'BALOCH', gender: 'Male', age: '25', date: '2026-08-10',
    tests: ['Lipid Profile', 'INS'],
  },
  {
    lab: '26-08-101-0012', mr: '2026/000019', opd: 'O-26-08-1557', name: 'Mr. test', relative: '.', gender: 'Male', age: '22', date: '2026-08-10',
    tests: ['CRP (C-Reactive Protein)', 'CBC Profile'],
  },
  {
    lab: '26-08-101-0018', mr: '2026/000018', opd: 'O-26-08-1556', name: 'Mr. NASIR', relative: 'NISAR', gender: 'Male', age: '26', date: '2026-08-11',
    tests: ['Creatinine', 'Calcium Serum'],
  },
  {
    lab: '26-08-101-0035', mr: '2026/000005', opd: 'O-26-08-2996', name: 'Mr. WARD CHECK', relative: 'CHECK 1', gender: 'Male', age: '22', date: '2026-08-18',
    tests: ['Amylase Serum', 'ANA PROFILE'],
  },
  {
    lab: '26-08-101-0042', mr: '2026/000010', opd: 'O-26-08-5410', name: 'Mr. ABC', relative: 'XYZ', gender: 'Male', age: '20', date: '2026-08-31',
    tests: ['CEA', 'Alpha Fetoprotein'],
  },
  {
    lab: '26-09-101-0004', mr: '2026/000040', opd: 'O-26-09-2451', name: 'Mr. awadh', relative: 'AIMPG', gender: 'Male', age: '', date: '2026-09-15',
        tests: ['Blood Urea Nitrogen (BUN)'],
  },
  /* Test samples for October / November 2026 */
  {
    lab: '26-10-101-0007', mr: '2026/000052', opd: 'O-26-10-0311', name: 'Mrs. AYESHA', relative: 'KHAN', gender: 'Female', age: '34', date: '2026-10-21',
    tests: ['Thyroid Profile', 'Vitamin D'],
  },
  {
    lab: '26-10-101-0015', mr: '2026/000057', opd: 'O-26-10-0402', name: 'Mr. BILAL', relative: 'AHMED', gender: 'Male', age: '41', date: '2026-10-28',
    tests: ['HbA1c', 'Lipid Profile', 'Liver Function Test'],
  },
  {
    lab: '26-11-101-0002', mr: '2026/000061', opd: 'O-26-11-0015', name: 'Ms. SANA', relative: 'RAZA', gender: 'Female', age: '27', date: '2026-11-03',
    tests: ['CBC Profile', 'Ferritin'],
  },
  {
    lab: '26-11-101-0009', mr: '2026/000064', opd: 'O-26-11-0088', name: 'Mr. HAMZA', relative: 'ALI', gender: 'Male', age: '19', date: '2026-11-07',
    tests: ['Hepatitis B Surface Antigen', 'HCV Antibody'],
  },
  {
    lab: '26-11-101-0013', mr: '2026/000066', opd: 'O-26-11-0120', name: 'Mrs. FATIMA', relative: 'NOOR', gender: 'Female', age: '52', date: '2026-11-10',
    tests: ['Renal Function Test', 'Uric Acid'],
  },
  {
    lab: '26-11-101-0014', mr: '2026/000067', opd: 'O-26-11-0124', name: 'Mr. USMAN', relative: 'TARIQ', gender: 'Male', age: '', date: '2026-11-10',
    tests: ['Troponin I'],
  },
]

const ICONS = {
  bike: ['M5.5 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M18.5 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M5.5 14.5L9 8h5l4.5 6.5', 'M12 14.5L9 8', 'M14 5h3'],
  plus: ['M12 5v14', 'M5 12h14'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  truck: ['M3 6h11v10H3z', 'M14 10h4l3 3v3h-7', 'M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  send: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, GRID, DISPATCH, TEMP_RANGE, DEFAULTS, PICKER, ALERT, MSG, STORE, RIDER_STORE, SENDING_STORE, HANDOVER_PREFIX, RIDERS, ACCESSIONS, ICONS }
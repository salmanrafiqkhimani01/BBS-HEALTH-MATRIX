/* Alerts & Notifications (Wards > Ward Services > Alerts Notifications) */
const PAGE = {
  eyebrow: 'WARDS · WARD SERVICES',
  title: 'Alerts & Notifications',
}

/* Header counters: broadcast notifications (by date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'ALERTS & NOTIFICATIONS',
  live: 'LIVE NODE: ACTIVE',
  clear: 'CLEAR LOGS',
  broadcast: 'BROADCAST NOTIFICATION (F10)',
  sent: '{type} notification broadcast successfully!',
  cleared: 'Logs cleared',
  required: 'Please enter',
}

/* Tabs. span = width out of 12 columns; options = dropdown; area = big text box;
   alert = red box; numeric = numbers only; tone = colour of the section heading */
const TABS = [
  {
    key: 'lab',
    label: 'Critical Lab Results',
    icon: 'flask',
    section: 'HIGH PRIORITY LAB NOTIFICATION',
    fields: [
      { key: 'mrNo', label: 'PATIENT MR NUMBER', span: 4, ph: 'Search MR#...' },
      { key: 'test', label: 'TEST NAME(ABNORMAL)', span: 4, ph: 'e.g. Potassium, Troponin I' },
      { key: 'criticalValue', label: 'CRITICAL VALUE LOG', span: 4 },
      { key: 'physicianStatus', label: 'PHYSICIAN NOTIFICATION STATUS', span: 12, options: ['Awaiting Doctor Acknowledgment', 'Doctor Notified via Pager/SMS', 'Action Taken / Verified'] },
    ],
  },
  {
    key: 'medicine',
    label: 'Medicine Overdue',
    icon: 'history',
    section: 'MISSED DOSAGE TRACKING',
    fields: [
      { key: 'medTime', label: 'SCHEDULED MEDICATION TIME', span: 6, type: 'datetime-local' },
      { key: 'overdue', label: 'OVERDUE DURATION(MINUTES)', span: 6, ph: 'e.g. 45', numeric: true },
      { key: 'delayReason', label: 'REASON FOR DELAY', span: 12, area: true, ph: 'Patient unavailable, Stock issue, etc.' },
    ],
  },
  {
    key: 'deterioration',
    label: 'Patient Deterioration',
    icon: 'heart',
    tone: 'danger',
    section: 'CLINICAL DETERIORATION(EARLY WARNING)',
    fields: [
      { key: 'newsScore', label: 'CURRENT NEWS SCORE', span: 4, ph: '7', alert: true, numeric: true },
      { key: 'respRate', label: 'RESPIRATORY RATE CHANGE', span: 4 },
      { key: 'spo2', label: 'OXYGEN SATURATION(SPO2)', span: 4 },
      { key: 'rrtStatus', label: 'RAPID RESPONSE TEAM(RRT) STATUS', span: 12, options: ['RRT Notified', 'RRT En Route', 'Stabilized on Ward'] },
    ],
  },
  {
    key: 'beds',
    label: 'Bed Availability',
    icon: 'bed',
    section: 'WARD CAPACITY MONITOR',
    fields: [
      { key: 'wardName', label: 'WARD NAME / UNIT', span: 6, options: ['General Ward - Male', 'Pediatric ICU', 'Emergency Observation'] },
      { key: 'vacantBeds', label: 'VACANT BEDS', span: 3, ph: '4', numeric: true },
      { key: 'pendingBeds', label: 'BEDS PENDING DISCHARGE', span: 3, ph: '2', numeric: true },
    ],
  },
  {
    key: 'infection',
    label: 'Infection Alert',
    icon: 'biohazard',
    tone: 'warning',
    section: 'INFECTION CONTROL & ISOLATION',
    fields: [
      { key: 'pathogen', label: 'PATHOGEN DETECTED', span: 6, ph: 'e.g. MRSA, COVID-19' },
      { key: 'isolation', label: 'ISOLATION PROTOCOL', span: 6, options: ['Contact Precautions', 'Droplet Precautions', 'Airborne Isolation (Negative Pressure)'] },
      { key: 'ppe', label: 'REQUIRED PPE FOR STAFF', span: 12, ph: 'N95 Mask, Gown, Gloves, Face Shield' },
    ],
  },
]

/* Broadcast notifications are kept in the browser */
const STORE = 'hims_ward_alerts'

const ICONS = {
  bell: ['M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7', 'M10 20a2 2 0 0 0 4 0'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', 'M7 15h10'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4', 'M12 8v5l3 2'],
  heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', 'M8 11h2l1-2 2 4 1-2h2'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  biohazard: ['M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M12 3a4 4 0 0 0-2 7.5', 'M12 3a4 4 0 0 1 2 7.5', 'M5 18a4 4 0 0 0 6-3', 'M19 18a4 4 0 0 1-6-3', 'M5 18a4 4 0 0 1 1-6', 'M19 18a4 4 0 0 0-1-6'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  send: ['M21 3L3 10l7 3 3 7z', 'M21 3l-11 10'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, TABS, STORE, ICONS }
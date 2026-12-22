/* Infection Control & Biosecurity (Wards > Ward Services > Infection Control) */
const PAGE = {
  eyebrow: 'WARDS · WARD SERVICES',
  title: 'Infection Control & Biosecurity',
}

/* Header counters: saved surveillance logs (by date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'INFECTION CONTROL & BIOSECURITY',
  live: 'SURVEILLANCE LIVE',
  cancel: 'CANCEL',
  save: 'SAVE SURVEILLANCE LOG (F10)',
  saved: 'Surveillance log saved successfully!',
  cleared: 'Form cleared',
}

/* Tabs. span = width out of 12 columns; options = dropdown; area = big text box;
   notice = coloured message above the fields; alerts = shows the active alerts table */
const TABS = [
  {
    key: 'isolation',
    label: 'Isolation Patients',
    icon: 'user',
    section: 'PATIENT ISOLATION MANAGEMENT',
    fields: [
      { key: 'protocol', label: 'ENFORCE ISOLATION PROTOCOL', span: 6, options: ['No Isolation Needed', 'Active Isolation Enforced', 'Strict Quarantine'] },
      { key: 'room', label: 'DESIGNATED ROOM / COHORT NO', span: 6, ph: 'e.g. Negative Pressure Room 401A' },
      { key: 'indication', label: 'CLINICAL INDICATION FOR ISOLATION', span: 12, area: true, ph: 'Detail symptoms, exposure history, or screening requirements...' },
    ],
  },
  {
    key: 'flags',
    label: 'Infection Flags',
    icon: 'flag',
    section: 'SURVEILLANCE & PATHOGEN FLAGS',
    fields: [
      { key: 'precaution', label: 'TRANSMISSION PRECAUTION CATEGORY', span: 6, options: ['Standard Universal Precautions', 'Contact Precautions', 'Droplet Precautions', 'Airborne Isolation'] },
      { key: 'pathogen', label: 'HIGH-RISK PATHOGEN VERIFICATION', span: 6, options: ['No Pathogen Flaggings', 'MRSA Verified', 'VRE Verified', 'CRE / MDRO Resistant', 'C-Diff Active'] },
    ],
  },
  {
    key: 'ppe',
    label: 'PPE Alerts',
    icon: 'mask',
    section: 'PPE MANDATES & HYGIENE',
    notice: { tone: 'warning', icon: 'warning', text: 'PPE gear flags will be displayed dynamically on electronic ward boards.' },
    fields: [
      { key: 'wearLevel', label: 'MANDATORY PROTECTIVE WEAR LEVEL', span: 6, options: ['Standard Gloves & Fluid Mask', 'Gown + Gloves Mandated', 'N95 Respirator Mandated', 'Full Max Barrier (Full PPE)'] },
      { key: 'hygiene', label: 'HAND HYGIENE PROTOCOL', span: 6, options: ['Alcohol Rub or Soap & Water', 'Soap and Water ONLY (Mandatory for C-Diff)'] },
    ],
  },
  {
    key: 'respiratory',
    label: 'COVID / TB Alerts',
    icon: 'lungs',
    section: 'CRITICAL RESPIRATORY ALERTS',
    notice: { tone: 'danger', icon: 'biohazard', text: 'CRITICAL EPIDEMIOLOGICAL PROFILE: Triggers automated engineering & ward notifications.' },
    fields: [
      { key: 'screening', label: 'SCREENING DETERMINATION', span: 6, options: ['Screened Clear / Negative', 'Suspected (Pending PCR/Sputum)', 'Confirmed Lab Positive'] },
      { key: 'negativeRoom', label: 'NEGATIVE PRESSURE ROOM VERIFICATION', span: 6, options: ['Monitored / Airflow Verified', 'Not Applicable / Regular Bed'] },
    ],
  },
  { key: 'alerts', label: 'Active Alerts List', icon: 'list', section: 'ACTIVE SURVEILLANCE LOG', alerts: true },
]

/* Active Alerts List tab */
const ALERTS = {
  columns: ['Patient', 'Bed No', 'Flag Type', 'Isolation', 'PPE Level'],
  empty: 'No active infection alerts.',
}

/* Active infection alerts */
const ALERT_LIST = [{ patient: 'Ali Ahmed', bed: 'ICU-04', flag: 'MRSA', isolation: 'ENFORCED', ppe: 'Gown + Gloves' }]

/* Saved surveillance logs are kept in the browser */
const STORE = 'hims_infection_logs'

const ICONS = {
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  flag: ['M5 21V4', 'M5 4h11l-2 4 2 4H5'],
  mask: ['M4 9c3-1 5-2 8-2s5 1 8 2v4c0 3-4 5-8 5s-8-2-8-5z', 'M8 11h8', 'M8 14h8'],
  lungs: ['M12 4v8', 'M12 12c-1 0-2-1-3-2-2-1-5 0-5 5 0 3 1 5 3 5s4-1 5-3', 'M12 12c1 0 2-1 3-2 2-1 5 0 5 5 0 3-1 5-3 5s-4-1-5-3'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  warning: ['M12 3l10 18H2z', 'M12 10v4', 'M12 17h.01'],
  biohazard: ['M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M12 3a4 4 0 0 0-2 7.5', 'M12 3a4 4 0 0 1 2 7.5', 'M5 18a4 4 0 0 0 6-3', 'M19 18a4 4 0 0 1-6-3', 'M5 18a4 4 0 0 1 1-6', 'M19 18a4 4 0 0 0-1-6'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, TABS, ALERTS, STORE, ALERT_LIST, ICONS }
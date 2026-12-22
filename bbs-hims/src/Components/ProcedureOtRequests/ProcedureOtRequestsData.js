/* Procedure & OT Requests (Wards > O.T Services > Procedure O.T Requests) */
const PAGE = {
  eyebrow: 'WARDS · O.T SERVICES',
  title: 'Procedure & OT Requests',
}

/* Header counters: booked OT requests (by booking date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'PROCEDURE & OT REQUESTS',
  unit: 'SURGERY UNIT ACTIVE',
  surgeonPh: 'Select Surgeon',
  compliance: 'COMPLIANCE VERIFICATION',
  cancel: 'CANCEL',
  print: 'PRINT SLIP',
  confirm: 'CONFIRM & BOOK OT (F10)',
  saved: 'OT booked successfully!',
  cancelled: 'Form cleared',
  required: 'Please enter Proposed Procedure and select Primary Surgeon.',
}

/* Tabs. span = width out of 12 columns; options = dropdown; area = big text box;
   alert = red text; checks = shows the compliance checkboxes; billing = shows the OT charges */
const TABS = [
  {
    key: 'booking',
    label: 'Surgery Booking',
    icon: 'calendar',
    section: 'SURGERY RESERVATION DETAILS',
    fields: [
      { key: 'procedure', label: 'PROPOSED PROCEDURE', span: 4, ph: 'e.g. Laparoscopic Cholecystectomy' },
      { key: 'surgeon', label: 'PRIMARY SURGEON', span: 3, options: ['Select Surgeon', 'Dr.Ahmed Khan', 'Dr.Sarah Malik'] },
      { key: 'priority', label: 'PRIORITY', span: 2, options: ['Routine', 'Urgent', 'Emergency(SOS)'], alert: true },
      { key: 'indication', label: 'INDICATION FOR SURGERY', span: 3, ph: 'Clinical Reason' },
      { key: 'requirements', label: 'SPECIAL REQUIREMENTS / IMPLANTS', span: 12, area: true, ph: 'Suture types, mesh, stents etc...' },
    ],
  },
  {
    key: 'consent',
    label: 'Procedure Consent',
    icon: 'file',
    section: 'MEDICO-LEGAL CONSENT DOCUMENTATION',
    checks: true,
    fields: [
      { key: 'consentBy', label: 'CONSENT GIVEN BY', span: 4, options: ['Patient(Self)', 'Next of Kin(Guardian)'] },
      { key: 'witness', label: 'WITNESS NAME', span: 4, ph: 'Full Name' },
      { key: 'witnessContact', label: 'WITNESS CONTACT', span: 4, ph: 'Phone No.' },
    ],
  },
  {
    key: 'preop',
    label: 'Pre-Op Checklist',
    icon: 'clipboard',
    section: 'PRE-OPERATIVE NURSING CHECKLIST',
    fields: [
      { key: 'npoSince', label: 'NPO STATUS(SINCE)', span: 3, type: 'datetime-local' },
      { key: 'skinPrep', label: 'SKIN PREP DONE', span: 3, options: ['Yes', 'No'] },
      { key: 'jewelry', label: 'JEWELRY/DENTURES REMOVED', span: 3, options: ['Confirmed', 'Not Applicable'] },
      { key: 'crossMatch', label: 'BLOOD CROSS-MATCH', span: 3, ph: 'Units Reserved' },
      { key: 'premedication', label: 'PRE-MEDICATION ADMINISTERED', span: 12, ph: 'Drugs given in ward' },
    ],
  },
  {
    key: 'schedule',
    label: 'OT Schedule',
    icon: 'clock',
    section: 'OT ROOM ASSIGNMENT & TIMING',
    fields: [
      { key: 'theater', label: 'OT THEATER NAME', span: 4, options: ['Major OT - 01', 'Major OT - 02', 'Minor OT(Day Care)', 'Maternity OT'] },
      { key: 'surgeryDate', label: 'SURGERY DATE', span: 4, type: 'date' },
      { key: 'timeSlot', label: 'SCHEDULED TIME SLOT', span: 4, type: 'time' },
      { key: 'assistant', label: 'ASSISTANT SURGEON', span: 4 },
      { key: 'scrubNurse', label: 'SCRUB NURSE', span: 4 },
      { key: 'circulating', label: 'CIRCULATING STAFF', span: 4 },
    ],
  },
  {
    key: 'anesthesia',
    label: 'Anesthesia Notes',
    icon: 'syringe',
    section: 'ANESTHESIA ASSESSMENT & PLAN',
    fields: [
      { key: 'anesthesiologist', label: 'ANESTHESIOLOGIST', span: 4, ph: 'Dr. Name' },
      { key: 'proposedAnesthesia', label: 'PROPOSED ANESTHESIA', span: 4, options: ['General Anesthesia(GA)', 'Spinal Anesthesia', 'Epidural', 'Local/Sedation'] },
      { key: 'asa', label: 'ASA PHYSICAL STATUS', span: 4, options: ['ASA I - Normal Healthy', 'ASA II - Mild Systemic Disease', 'ASA III - Severe Systemic Disease', 'ASA IV - Threat to Life'] },
      { key: 'evaluation', label: 'PRE-ANESTHETIC EVALUATION', span: 6, area: true, ph: 'Airway assessment, Mallampati grade...' },
      { key: 'induction', label: 'INDUCTION DRUGS/MAINTENANCE', span: 6, area: true, ph: 'Propofol, Fentanyl, Gases...' },
    ],
  },
  { key: 'billing', label: 'OT Billing', icon: 'bill', section: 'OT CHARGES & PACKAGES', billing: true },
]

/* Procedure Consent checkboxes */
const CONSENT_CHECKS = [
  { key: 'risks', label: 'Risk/Complications Explained' },
  { key: 'alternatives', label: 'Alternative Treatments Discussed' },
  { key: 'signature', label: 'Signature Obtained On Physical Form' },
]

/* OT Billing tab. editable = the Qty can be changed */
const BILLING = {
  columns: ['Charge Description', 'Qty', 'Rate', 'Total'],
  rows: [
    { label: 'OT Room Charges (per hr)', qty: 1, rate: 8500, editable: true },
    { label: 'Surgeon Fee', qty: 1, rate: 45000 },
  ],
  anesthesiaFee: 12000,
  currency: 'Rs',
  surgery: 'Surgery Total:',
  anesthesia: 'Anesthesia:',
  grand: 'Grand Total:',
}

/* Printed slip (PDF) */
const PRINT = {
  file: 'OT_REQUEST_SLIP',
  company: 'BUSINESS BRAIN SYSTEM',
  heading: 'PROCEDURE & OT REQUEST SLIP',
  dash: '-',
  yes: 'Yes',
  no: 'No',
}

/* Booked OT requests are kept in the browser */
const STORE = 'hims_ot_requests'

const ICONS = {
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  file: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12l2 2 4-4'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  syringe: ['M18 2l4 4', 'M17 7l3-3', 'M19 9l-9 9-4 1 1-4 9-9z', 'M11 11l2 2', 'M2 22l4-4'],
  bill: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  print: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, TABS, CONSENT_CHECKS, BILLING, PRINT, STORE, ICONS }
/* OT / Procedure Entry popup (opens from the bed panel "OT / Procedure" button) */
const OT = {
  title: 'OT / Procedure Entry',
  chips: { ipd: 'IPD', mr: 'MR', bed: 'Bed', ward: 'Ward', consultant: 'Consultant' },
  statusLabel: 'OT Status',
  draft: 'Draft',
  scheduled: 'Scheduled',
  bookingCard: 'OT Booking',
  otNo: 'OT No',
  priority: 'Priority',
  procType: 'Procedure Type',
  plannedAt: 'Planned Date / Time',
  procedure: 'Procedure Lookup',
  procedurePh: 'Search procedure name...',
  surgeon: 'Primary Surgeon',
  surgeonPh: 'Search surgeon...',
  anesthetist: 'Anesthetist',
  anesthetistPh: 'Search anesthetist...',
  room: 'OT Room',
  roomPh: 'Select OT Room',
  duration: 'Expected Duration',
  fitnessCard: 'Anesthesia Fitness',
  fitness: 'Fitness Status',
  asa: 'ASA Grade',
  anesthesiaType: 'Anesthesia Type',
  selectPh: 'Select',
  anesthesiaRemarks: 'Anesthesia Remarks',
  notesCard: 'Clinical Indication & Operative Notes',
  checklistCard: 'Pre-Op Checklist',
  billingCard: 'OT Billing',
  total: 'Total OT Amount',
  cancel: 'Cancel',
  clear: 'Clear',
  save: 'Save OT / Procedure',
  saved: 'OT / Procedure saved successfully',
  cleared: 'Form cleared',
  procedureRequired: 'Please select a procedure',
  surgeonRequired: 'Please select the primary surgeon',
  roomRequired: 'Please select an OT Room',
  otNoPrefix: 'OT',
  brand: 'BBS HealthMatrix',
  close: 'Close',
  empty: '—',
}

const PRIORITIES = ['Elective', 'Urgent', 'Emergency']
const PROCEDURE_TYPES = ['Major', 'Minor', 'Diagnostic', 'Therapeutic', 'Emergency']
const ROOMS = ['OT-01', 'OT-02', 'OT-03', 'Minor OT', 'Emergency OT']
const DURATIONS = ['30 Min', '1 Hour', '2 Hours', '3 Hours', '4+ Hours']
const FITNESS = ['Pending', 'Fit', 'Not Fit', 'Conditional Fit']
const ASA = ['ASA I', 'ASA II', 'ASA III', 'ASA IV', 'ASA V']
const ANESTHESIA = ['General Anesthesia', 'Spinal Anesthesia', 'Local Anesthesia', 'Regional Block', 'Sedation']

/* Suggestion lists for the search boxes (sample data) */
const PROCEDURES = [
  'Lower Segment Caesarean Section (LSCS)',
  'Normal Vaginal Delivery (NVD)',
  'Dilatation & Curettage (D&C)',
  'Total Abdominal Hysterectomy (TAH)',
  'Laparoscopic Cholecystectomy',
  'Ovarian Cystectomy',
  'Cervical Cerclage',
  'Appendectomy',
  'Wound Debridement',
  'Incision & Drainage',
]
const SURGEONS = ['FIDA HUSSAIN SHAIKH (PROF)', 'ASIF ALI BURNEY (PROF)', 'SHAMS SOLANGI', 'ADNAN BAWANI', 'FEROZ MEMON (PROF)', 'ALI AKBER SIDDIQUI (PROF)']
const ANESTHETISTS = ['KIRAN HAFEEZ', 'SHAFAQUE JABEEN', 'KASHIF SHAIKH', 'SHAZIA KAZI', 'AMIR GHORI']

const NOTES = [
  { key: 'preDiagnosis', label: 'Pre-Operative Diagnosis' },
  { key: 'indication', label: 'Indication For Procedure' },
  { key: 'performed', label: 'Procedure Performed' },
  { key: 'findings', label: 'Operative Findings' },
  { key: 'complications', label: 'Complications' },
  { key: 'postOp', label: 'Post-Op Plan' },
]

const CHECKLIST = [
  { key: 'consent', label: 'Consent Signed' },
  { key: 'npo', label: 'NPO Confirmed' },
  { key: 'blood', label: 'Blood Arranged / Not Required' },
  { key: 'investigations', label: 'Investigations Reviewed' },
  { key: 'siteMarked', label: 'Procedure Site Marked' },
  { key: 'anesthesiaClear', label: 'Anesthesia Clearance Done' },
]

const CHARGES = [
  { key: 'otCharges', label: 'OT Charges' },
  { key: 'surgeonCharges', label: 'Surgeon Charges' },
  { key: 'anesthesiaCharges', label: 'Anesthesia Charges' },
  { key: 'consumables', label: 'Consumables' },
]

/* Saved OT records (all patients) are kept in the browser under this key */
const STORE = 'hims_ward_ot'

const ICONS = {
  scissors: ['M6 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M6 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M8 9l12 8', 'M8 15l12-8'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  lungs: ['M12 4v8', 'M12 12c-1 2-3 3-5 3-2 0-3-2-3-5 0-3 2-5 4-5 2 0 4 2 4 7', 'M12 12c1 2 3 3 5 3 2 0 3-2 3-5 0-3-2-5-4-5-2 0-4 2-4 7'],
  note: ['M5 4h11l3 3v13H5z', 'M12 9v6', 'M9 12h6'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  bill: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
  check: ['M5 12l5 5L20 7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
}

export { OT, PRIORITIES, PROCEDURE_TYPES, ROOMS, DURATIONS, FITNESS, ASA, ANESTHESIA, PROCEDURES, SURGEONS, ANESTHETISTS, NOTES, CHECKLIST, CHARGES, STORE, ICONS }
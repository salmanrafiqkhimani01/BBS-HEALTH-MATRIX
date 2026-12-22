/* Patient Discharge popup (opens from the bed panel "Discharge Patient" button) */
const DISCHARGE = {
  title: 'Patient Discharge',
  chips: { ipd: 'IPD:', mr: 'MR:', bed: 'Bed:', consultant: 'Consultant:' },
  active: 'Active Admission',
  detailsCard: 'Discharge Details',
  date: 'Discharge Date',
  type: 'Discharge Type',
  condition: 'Patient Condition',
  remarks: 'Discharge Remarks',
  remarksPh: 'Enter remarks...',
  clearanceCard: 'Clearance Checklist',
  approvalCard: 'Approval',
  approvedBy: 'Discharge Approved By',
  approvedPh: 'Select Consultant / Doctor',
  preparedBy: 'Prepared By',
  terminal: 'Terminal',
  cancel: 'Cancel',
  print: 'Print Preview',
  save: 'Save Discharge',
  saved: 'Patient discharged successfully',
  approvalRequired: 'Please select who approved the discharge.',
  brand: 'BBS HealthMatrix',
  close: 'Close',
  empty: '—',
  /* Voice typing (microphone button) */
  micStart: 'Start voice typing',
  micStop: 'Stop voice typing',
  micOn: 'Microphone is ON. Start speaking, then press the stop button to finish.',
  micNotSupported: 'Voice typing is not supported in this browser. Please use Google Chrome or Microsoft Edge.',
  micBlocked: 'Microphone permission is blocked. Please allow the microphone for this site.',
  micLang: 'en-US',
}

const TYPES = ['Normal Discharge', 'Temporary Leave / Patient Pass', 'Canceled', 'DAMA', 'LAMA', 'Referral', 'Expired', 'Transfer Out']
const CONDITIONS = ['Stable', 'Improved', 'Critical', 'Referred', 'Expired']

/* Note boxes with voice typing (wide = full width) */
const NOTES = [
  { key: 'finalDiagnosis', label: 'Final Diagnosis', ph: 'Enter final diagnosis...' },
  { key: 'treatment', label: 'Procedure / Treatment Given', ph: 'Enter treatment / procedure details...' },
  { key: 'medication', label: 'Medication On Discharge', ph: 'Enter discharge medicines...' },
  { key: 'followUp', label: 'Follow Up Advice', ph: 'Enter follow up advice...' },
  { key: 'remarks', label: 'Discharge Remarks', ph: 'Enter remarks...', wide: true },
]

/* required = message shown if this box is not ticked when saving */
const CLEARANCE = [
  { key: 'billing', title: 'Billing Clearance', sub: 'Final Bill / Payment Completed', required: 'Billing clearance is required.' },
  { key: 'pharmacy', title: 'Pharmacy Clearance', sub: 'Medicine Return / Issue Completed', required: 'Pharmacy clearance is required.' },
  { key: 'lab', title: 'Lab / Radiology Clearance', sub: 'Pending Reports Checked', required: 'Lab / Radiology clearance is required.' },
  { key: 'nursing', title: 'Nursing Clearance', sub: 'Patient Handover Completed', required: 'Nursing clearance is required.' },
  { key: 'bedRelease', title: 'Bed Release', sub: 'Bed Will Be Available After Discharge' },
]

/* "Discharge Approved By" list */
const DOCTORS = [
  'SELF',
  'OPD Consultation',
  'ASIF ALI BURNEY (PROF)',
  'FIDA HUSSAIN SHAIKH (PROF)',
  'SHAMS SOLANGI',
  'ADNAN BAWANI',
  'KIRAN HAFEEZ',
  'SHAFAQUE JABEEN',
  'FEROZ MEMON (PROF)',
  'KASHIF SHAIKH',
  'SHAZIA KAZI',
  'ALI AKBER SIDDIQUI (PROF)',
  'AMIR GHORI',
]

/* Saved discharges (all patients) are kept in the browser under this key */
const STORE = 'hims_ward_discharges'

/* Printed discharge slip (Print Preview) */
const SLIP = {
  file: 'IPD_DISCHARGE_SLIP',
  company: 'BUSINESS BRAIN SYSTEM',
  city: 'Karachi Pakistan',
  heading: 'DISCHARGE SLIP',
  printed: 'Printed:',
  patientInfo: 'PATIENT INFORMATION',
  dischargeInfo: 'DISCHARGE DETAILS',
  clinical: 'CLINICAL NOTES',
  clearance: 'CLEARANCE',
  done: 'Done',
  pending: 'Pending',
  patient: 'Patient',
  mrNo: 'MR No',
  ipdNo: 'IPD No',
  wardBed: 'Ward / Bed',
  consultant: 'Consultant',
  signature: 'Approved by: ____________________',
}

const ICONS = {
  walk: ['M13 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z', 'M9 20l3-6 3 3v4', 'M12 14l-1-5 4 2 2-1', 'M7 12l2-3', 'M17 7h4', 'M19 5l2 2-2 2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  userPlus: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12l2 2 4-4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  doctor: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M5 21a7 7 0 0 1 14 0', 'M12 15v4', 'M10 17h4'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  check: ['M5 12l5 5L20 7'],
  printer: ['M7 8V3h10v5', 'M5 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-2', 'M7 14h10v7H7z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
}

export { DISCHARGE, TYPES, CONDITIONS, NOTES, CLEARANCE, DOCTORS, STORE, SLIP, ICONS }
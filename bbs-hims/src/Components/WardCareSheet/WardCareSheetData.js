/* Patient Care Sheet popup (opens from the bed panel "Care Sheet" button) */
const CARE = {
  title: 'Patient Care Sheet',
  chips: { ipd: 'IPD', mr: 'MR', bed: 'Bed', ward: 'Ward', consultant: 'Consultant' },
  shiftCard: 'Shift Information',
  careDate: 'Care Date / Time',
  shift: 'Shift',
  nurse: 'Nurse / User',
  nursePh: 'Current user / nurse name',
  assessCard: 'Nursing Shift Assessment',
  condition: 'General Condition',
  conscious: 'Conscious Level',
  pain: 'Pain Score',
  mobility: 'Mobility',
  diet: 'Diet Status',
  remarks: 'Nursing Remarks',
  remarksPh: 'Enter nursing assessment remarks...',
  ordersCard: 'Orders & Medicine Execution',
  medStatus: 'Medicine Status',
  medTime: 'Medicine Given Time',
  orderRemarks: 'Order / Medicine Remarks',
  orderRemarksPh: 'Pending orders, medicine remarks, follow-up instructions...',
  ioCard: 'Intake / Output Summary',
  balance: 'Balance:',
  ml: 'ml',
  dischargeCard: 'Discharge Readiness',
  historyCard: 'Previous Care Sheet Entries',
  historyCols: ['Date', 'Shift', 'Condition', 'Medicine Status', 'Balance', 'Nurse', 'Remarks'],
  historyEmpty: 'No care sheet entry loaded.',
  clear: 'Clear',
  save: 'Save Care Sheet',
  saved: 'Care sheet saved successfully',
  cleared: 'Form cleared',
  nurseRequired: 'Please enter Nurse / User name',
  brand: 'BBS HealthMatrix',
  close: 'Close',
  empty: '—',
}

const SHIFTS = ['Morning', 'Evening', 'Night']
const CONDITIONS = ['Stable', 'Improving', 'Critical', 'Deteriorating']
const CONSCIOUS = ['Alert', 'Drowsy', 'Unconscious', 'Confused']
const PAIN = ['0 - No Pain', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10 - Severe Pain']
const MOBILITY = ['Independent', 'Assisted', 'Bedridden', 'Wheelchair']
const DIET = ['Normal Diet', 'NPO', 'Liquid Diet', 'Soft Diet', 'Diabetic Diet']
const MED_STATUS = ['Given', 'Hold', 'Missed', 'Refused', 'Not Applicable']

const ORDER_CHECKS = [
  { key: 'medGiven', label: 'Medicine Given As Ordered' },
  { key: 'labSent', label: 'Lab Sample Sent / Pending Checked' },
  { key: 'radiology', label: 'Radiology Pending Checked' },
  { key: 'round', label: 'Consultant Round Done' },
  { key: 'otPrep', label: 'Procedure / OT Preparation Required' },
]

/* side: in = added to the balance, out = taken away */
const IO_FIELDS = [
  { key: 'oral', label: 'Oral Intake Ml', side: 'in' },
  { key: 'iv', label: 'IV Fluid Ml', side: 'in' },
  { key: 'urine', label: 'Urine Output Ml', side: 'out' },
  { key: 'other', label: 'Other Output', side: 'out' },
]

const DISCHARGE_CHECKS = [
  { key: 'doctorOrder', label: 'Doctor Discharge Order Received' },
  { key: 'billCleared', label: 'Final Bill Cleared / Pending Checked' },
  { key: 'medReturned', label: 'Medicine Returned / Issued' },
  { key: 'summaryReady', label: 'Discharge Summary Prepared' },
  { key: 'bedRelease', label: 'Bed Can Be Released After Cleaning' },
]

/* Saved care sheets (all patients) are kept in the browser under this key */
const STORE = 'hims_ward_care_sheets'

const ICONS = {
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12l2 2 4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  nurse: ['M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 21a6 6 0 0 1 12 0', 'M9 4h6l-1 2h-4z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  exit: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M12 11v6'],
  history: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4', 'M12 8v5l3 2'],
  check: ['M5 12l5 5L20 7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
}

export { CARE, SHIFTS, CONDITIONS, CONSCIOUS, PAIN, MOBILITY, DIET, MED_STATUS, ORDER_CHECKS, IO_FIELDS, DISCHARGE_CHECKS, STORE, ICONS }
/* Patient Transfer Center popup (opens from the bed panel "Room Transfer" button) */
const TRANSFER = {
  title: 'Patient Transfer Center',
  subtitle: 'Ward / Room / Bed Reallocation',
  ipd: 'IPD:',
  mr: 'MR:',
  activePill: 'Active IPD Admission',
  currentCard: 'Current Allocation',
  currentRows: { ward: 'Current Ward', subWard: 'Current Sub Ward', bed: 'Current Bed', consultant: 'Consultation' },
  settingsCard: 'Transfer Settings',
  type: 'Transfer Type',
  priority: 'Priority',
  targetCard: 'Target Location',
  ward: 'Transfer Ward',
  room: 'Room / Sub Ward',
  bed: 'Available Bed',
  selectWard: 'Select Ward',
  selectRoom: 'Select Room',
  selectBed: 'Select Bed',
  reasonCard: 'Transfer Reason',
  reasonPh: 'Enter detailed transfer handover notes...',
  confirm: 'Confirm Transfer',
  missingTitle: 'Missing Fields',
  missingText: 'Please select ward, room/sub-ward, and available bed.',
  ok: 'OK',
  done: 'Patient transferred to',
  brand: 'BBS HealthMatrix',
  close: 'Close',
  empty: '—',
}

const TRANSFER_TYPES = ['Room / Bed Transfer', 'Ward Transfer']
const PRIORITIES = ['Routine', 'Urgent', 'Critical']

/* Every confirmed transfer is kept in the browser under this key */
const STORE = 'hims_ward_transfers'

const ICONS = {
  swap: ['M7 7h13', 'M16 3l4 4-4 4', 'M17 17H4', 'M8 13l-4 4 4 4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  pin: ['M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z', 'M12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  sliders: ['M4 6h10', 'M18 6h2', 'M16 4v4', 'M4 12h4', 'M12 12h8', 'M10 10v4', 'M4 18h10', 'M18 18h2', 'M16 16v4'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-2a3 3 0 0 0-3-3h-7v5', 'M7 9a2 2 0 1 0 0 .01'],
  note: ['M8 4h8v3H8z', 'M6 5H5v16h14V5h-1', 'M9 12h6', 'M9 16h6'],
  check: ['M5 12l5 5L20 7'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 8v5', 'M12 16h.01'],
}

export { TRANSFER, TRANSFER_TYPES, PRIORITIES, STORE, ICONS }
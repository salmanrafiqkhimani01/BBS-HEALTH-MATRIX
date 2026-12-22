/* Requisition Cancellation Center popup (opens from the bed panel "Cancel Requisitions" button) */
const CANCEL = {
  title: 'Requisition Cancellation Center',
  subtitle: 'Cancel active Lab, Radiology, Medicine, Blood Bank and General Service requests',
  chips: { ipd: 'IPD', mr: 'MR', bed: 'Bed', ward: 'Ward', consultant: 'Consultant' },
  filtersCard: 'Request Filters',
  reqNo: 'Request No / IPD No',
  search: 'Search',
  searchPh: 'Search service / test / item',
  category: 'Category',
  status: 'Status',
  load: 'Load Requests',
  loaded: 'Requests loaded',
  listCard: 'Requisition Requests',
  columns: ['Cancel', 'Request Date', 'Request No', 'Category', 'Code', 'Service / Test / Item', 'Qty', 'Rate', 'Amount', 'Status', 'Reason'],
  empty: 'No requisitions found.',
  active: 'Active',
  cancelled: 'Cancelled',
  protectedTip: 'Placed before today (already processed), so it can not be cancelled here',
  detailsCard: 'Cancellation Details',
  reason: 'Common Cancellation Reason',
  reasonPh: 'Enter reason for selected cancellation requests',
  close: 'Close',
  save: 'Save Cancellation',
  selectOne: 'Please select at least one requisition to cancel.',
  reasonRequired: 'Please enter the cancellation reason.',
  saved: 'Selected requisitions cancelled successfully',
  reqPrefix: 'REQ',
  brand: 'BBS HealthMatrix',
  empty2: '—',
  /* Voice typing (microphone button) */
  micStart: 'Start voice typing',
  micStop: 'Stop voice typing',
  micOn: 'Microphone is ON. Start speaking, then press the stop button to finish.',
  micNotSupported: 'Voice typing is not supported in this browser. Please use Google Chrome or Microsoft Edge.',
  micBlocked: 'Microphone permission is blocked. Please allow the microphone for this site.',
  micLang: 'en-US',
}

const CATEGORIES = ['All', 'Laboratory', 'Radiology', 'General Services', 'Medicine', 'Blood Bank']
const STATUSES = ['Active', 'Cancelled', 'All']

/* Requisition type (from the Requisition Center) -> category name shown here */
const KIND_LABEL = {
  medicine: 'Medicine',
  lab: 'Laboratory',
  radiology: 'Radiology',
  blood: 'Blood Bank',
  services: 'General Services',
}

/* Stat cards: key = value worked out in the popup, money = show with 2 decimals */
const STATS = [
  { key: 'active', label: 'Active Requests', icon: 'list' },
  { key: 'selected', label: 'Selected', icon: 'check' },
  { key: 'locked', label: 'Protected', icon: 'lock' },
  { key: 'amount', label: 'Total Amount', icon: 'money', money: true },
]

const ICONS = {
  ban: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M6 6l12 12'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  check: ['M5 12l5 5L20 7'],
  lock: ['M6 11h12v9H6z', 'M8 11V8a4 4 0 0 1 8 0v3'],
  money: ['M3 7h18v10H3z', 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M6 10v4', 'M18 10v4'],
  filter: ['M4 5h16l-6 8v6l-4-2v-4z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  chat: ['M4 5h16v11H9l-5 4z'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  circleCheck: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { CANCEL, CATEGORIES, STATUSES, KIND_LABEL, STATS, ICONS }
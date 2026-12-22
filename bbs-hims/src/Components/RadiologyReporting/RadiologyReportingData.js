const PAGE = {
  eyebrow: 'E.H.I.M.S · RADIOLOGY · RADIOLOGY PENDING · REPORT ENTRY',
  title: 'Radiology Report Entry',
}

/* Where to go when this page is opened without a patient */
const PENDING_PATH = '/ehims/radiology-pending'

/* Reports saved (counted from REPORTS) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Shown when the page is opened from the sidebar (no patient picked in Radiology Pending) */
const EMPTY_PATIENT = { title: '', name: 'No patient selected', relation: '', relative: '', mrNo: '-', patientNo: '-', age: '-', phone: '-', cnic: '-', service: '' }

const FORM_TITLE = 'Report Registration'

const FIELDS = {
  examination: 'Examination',
  clinical: 'Clinical Data',
}

/* Rich text boxes. tools = toolbar items shown (like the old site) */
const EDITORS = [
  { key: 'findings', title: 'FINDINGS', note: '(Edit as needed)', tools: ['font', 'size', 'bold', 'italic', 'underline', 'ol', 'ul', 'align', 'undo', 'redo'] },
  { key: 'impression', title: 'IMPRESSION/CONCLUSION', note: '', tools: ['size', 'bold', 'italic', 'underline', 'undo', 'redo'] },
]

/* value = font name / execCommand font size (1-7) */
const FONTS = [
  { label: 'Sans Serif', value: 'Arial' },
  { label: 'Serif', value: 'Georgia' },
  { label: 'Monospace', value: 'Courier New' },
]

const SIZES = [
  { label: 'Small', value: '2' },
  { label: 'Normal', value: '3' },
  { label: 'Large', value: '5' },
  { label: 'Huge', value: '7' },
]

/* Align button goes through these in turn */
const ALIGNS = ['justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull']

const TOOL_TITLES = {
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  ol: 'Numbered list',
  ul: 'Bullet list',
  align: 'Align',
  undo: 'Undo',
  redo: 'Redo',
  mic: 'Speak to type',
  stop: 'Stop listening',
}

/* Doctor dropdown. signature = image url ('' = placeholder picture) */
const DOCTOR = {
  label: 'Select Doctor',
  placeholder: '-- Select Doctor --',
  signatureLabel: 'Doctor Signature',
  noSignature: 'No signature available',
  options: [
    { name: 'BMSI Doctor', signature: '' },
    { name: 'Xray Doctor', signature: '' },
    { name: 'DR. RUKHSANA', signature: '' },
  ],
}

const UPLOAD = {
  title: 'Upload Image 1',
  hint: 'Click or drag & drop',
  remove: 'Remove image',
}

const FINAL_LABEL = 'Final Done'

const BUTTONS = {
  save: 'Save',
  reset: 'Reset',
}

/* Templates for the examination (right side box). Picking one fills Findings and Impression */
const TEMPLATE_TABLE = {
  columns: ['Temp Select', 'Temp Code', 'Temp Name'],
  empty: 'No templates found',
  select: 'Select',
}

const TEMPLATES = [
  { code: 'TMP-001', name: 'Chest X-Ray Normal', service: 'Chest X-Ray', findings: 'Both lung fields are clear. Heart size is normal. Costophrenic angles are clear.', impression: 'Normal chest X-ray.' },
]

const DIALOG_TEXT = {
  successTitle: 'Success',
  successMsg: 'Report Saved Successfully!',
  finalMsg: 'Report saved and marked as final.',
  requiredTitle: 'Required',
  noDoctor: 'Please select a doctor.',
  noFindings: 'Please enter the findings.',
  ok: 'OK',
}

const TOAST = {
  micOn: 'Microphone is ON – Listening...',
  micOff: 'Microphone is OFF',
  noMic: 'Speech typing is not supported in this browser',
  template: 'Template applied',
  reset: 'Form reset',
}

/* ---------- Sample saved reports (date = days from today) ---------- */
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const REPORTS = [
  { id: 1, date: daysAgo(0) },
  { id: 2, date: daysAgo(3) },
  { id: 3, date: daysAgo(40) },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  card: ['M3 5h18v14H3z', 'M7 10h4', 'M7 14h6', 'M15 10h2'],
  report: ['M6 3h9l4 4v14H6z', 'M9 12h7', 'M9 16h7', 'M9 8h3'],
  template: ['M4 4h16v16H4z', 'M4 9h16', 'M9 9v11'],
  ol: ['M10 6h11', 'M10 12h11', 'M10 18h11', 'M4 6h1v4', 'M4 10h2', 'M4 15h2l-2 3h2'],
  ul: ['M9 6h12', 'M9 12h12', 'M9 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  align: ['M4 6h16', 'M4 10h10', 'M4 14h16', 'M4 18h10'],
  undo: ['M9 14L4 9l5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  redo: ['M15 14l5-5-5-5', 'M20 9H9a5 5 0 0 0 0 10h3'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  stop: ['M7 7h10v10H7z'],
  userPlus: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  upload: ['M7 18a5 5 0 0 1-.6-10A6 6 0 0 1 18 9a4 4 0 0 1-1 8', 'M12 12v8', 'M9 15l3-3 3 3'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12l5 5L20 7'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
}

export { PAGE, COUNTERS, PENDING_PATH, EMPTY_PATIENT, FORM_TITLE, FIELDS, EDITORS, FONTS, SIZES, ALIGNS, TOOL_TITLES, DOCTOR, UPLOAD, FINAL_LABEL, BUTTONS, TEMPLATE_TABLE, TEMPLATES, DIALOG_TEXT, TOAST, REPORTS, ICONS }
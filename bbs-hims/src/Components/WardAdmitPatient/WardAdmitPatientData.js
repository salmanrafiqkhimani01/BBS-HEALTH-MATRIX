/* Admit Patient popup (opens from the "Admit Patient" button of a free bed) */
const ADMIT = {
  title: 'Admit Patient',
  ipdNo: 'I.P.D No',
  searchIpd: 'Search I.P.D.No',
  mrNo: 'M.R.No',
  wardFloor: 'Ward / Floor',
  bedId: 'Bed ID',
  badge: 'New Admission',
  demoCard: 'Patient Demographics',
  settingsCard: 'Admission Settings',
  checklistCard: 'Admission Checklist',
  doctor: 'Select Doctor',
  doctorPh: 'Select Doctor',
  panel: 'Panel / Corporate',
  panelPh: 'Select Panel',
  clearPanel: 'Clear',
  notes: 'Clinical Notes / Reason',
  notesPh: 'Enter clinical notes here...',
  noMatch: 'No results found',
  cancel: 'Cancel',
  commit: 'Commit Admission',
  required: 'Please complete required fields: IPD, Bed, Doctor and Panel',
  brand: 'BBS HealthMatrix',
  close: 'Close',
  /* User face photo */
  photo: 'User Face Photo',
  photoPh: 'Click to capture/upload face photo',
  photoAdded: 'Photo added (click to change)',
  photoAsk: 'How would you like to add the photo?',
  openCamera: 'Open Camera',
  fromDevice: 'Choose From Device',
  opening: 'Opening Camera...',
  allowCamera: 'Please allow camera permission.',
  capture: 'Capture Photo',
  cameraError: 'Camera Unavailable',
  cameraDenied: 'Camera permission was denied. Please allow camera access in your browser settings.',
  cameraMissing: 'No camera was found on this device.',
  ok: 'OK',
  /* Voice typing (microphone button) */
  micStart: 'Start voice typing',
  micStop: 'Stop voice typing',
  micOn: 'Microphone is ON. Start speaking, then press the stop button to finish.',
  micNotSupported: 'Voice typing is not supported in this browser. Please use Google Chrome or Microsoft Edge.',
  micBlocked: 'Microphone permission is blocked. Please allow the microphone for this site.',
  micLang: 'en-US',
}

/* Patient details (filled from the I.P.D No you pick, so they are read-only).
   from = field name in the picked patient, span = width in the 6-column grid */
const DEMOGRAPHICS = [
  { key: 'name', label: 'Full Name', from: 'name', span: 3 },
  { key: 'relative', label: 'Father / Husband Name', from: 'relative', span: 3 },
  { key: 'gender', label: 'Gender', from: 'gender', span: 1 },
  { key: 'age', label: 'Age', from: 'age', span: 1 },
  { key: 'address', label: 'Address', from: 'address', span: 2 },
  { key: 'phone', label: 'Contact Number', from: 'phone', span: 2 },
  { key: 'cnic', label: 'CNIC / Identity', from: 'cnic', span: 2 },
]

/* Next of kin (typed by the user) */
const KIN = [
  { key: 'kinRelation', label: 'KIN Relation' },
  { key: 'kinName', label: 'KIN Name' },
  { key: 'kinCnic', label: 'KIN CNIC' },
  { key: 'kinAddress', label: 'KIN Address' },
  { key: 'kinPhone1', label: 'Primary Phone' },
  { key: 'kinPhone2', label: 'Secondary Phone' },
]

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

const PANELS = ['HOSPITAL PATIENT', 'PIA', 'PQT', 'ER Patient', 'EFU Fazal', 'FREE']
const DEFAULT_PANEL = 'HOSPITAL PATIENT'

/* on = ticked when the popup opens */
const CHECKLIST = [
  { key: 'wristBand', title: 'Wrist Band', sub: 'Tag Assigned', icon: 'tag', on: true },
  { key: 'cnicVerified', title: 'CNIC Verified', sub: 'Identity Proof', icon: 'idCard', on: false },
  { key: 'patientKit', title: 'Patient Kit', sub: 'Item Issued', icon: 'box', on: true },
  { key: 'admissionForm', title: 'Admission Form', sub: 'Print Slip', icon: 'printer', on: true },
]

/* Every admission is kept in the browser under this key */
const STORE = 'hims_ward_admissions'

const ICONS = {
  idCard: ['M3 5h18v14H3z', 'M7 10h4', 'M7 14h6', 'M15 10h2', 'M15 14h2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  userPlus: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  userCog: ['M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M3 21a7 7 0 0 1 11-5.7', 'M18 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M18 13v2', 'M18 19v2', 'M21 17h-1', 'M16 17h-1'],
  stethoscope: ['M5 3v6a5 5 0 0 0 10 0V3', 'M10 14v2a5 5 0 0 0 10 0v-2', 'M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  chevron: ['M6 9l6 6 6-6'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  check: ['M5 12l5 5L20 7'],
  tag: ['M3 7h18v10H3z', 'M7 7v10', 'M11 11h6', 'M11 14h4'],
  box: ['M4 7l8-4 8 4v10l-8 4-8-4z', 'M4 7l8 4 8-4', 'M12 11v10'],
  printer: ['M7 8V3h10v5', 'M5 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-2', 'M7 14h10v7H7z'],
  upload: ['M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4 4 0 0 1 0 9', 'M12 12v8', 'M9 15l3-3 3 3'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  camera: ['M4 8h3l2-3h6l2 3h3v11H4z', 'M12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z'],
}

export { ADMIT, DEMOGRAPHICS, KIN, DOCTORS, PANELS, DEFAULT_PANEL, CHECKLIST, STORE, ICONS }
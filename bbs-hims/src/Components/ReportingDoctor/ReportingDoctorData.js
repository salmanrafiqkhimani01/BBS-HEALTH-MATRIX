const PAGE = {
  eyebrow: 'REPORTING · DOCTOR MANAGEMENT',
  title: 'Report Doctor Registration',
}

const COUNTERS = [
  { key: 'roster', label: 'ON ROSTER' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Doctor Information',
  autoId: 'Auto-generated',
  selectPlaceholder: '-- Select Head Code --',
  chooseFile: 'Choose File',
  noFile: 'No file chosen',
  savedSignature: 'Saved signature',
  signatureAlt: 'Signature preview',
  save: 'Save Record',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
  /* Longest text the fields may have (same as the backend) */
  nameMax: 125,
  degreeMax: 100,
}

const LABELS = {
  doctorId: 'Doctor ID',
  headCode: 'Head Code (Service)',
  doctorName: 'Doctor Name',
  signature: 'Doctor Signature (Image)',
  foreignDegree: 'Foreign Degree',
  degree: 'Qualification / Degree',
}

/* Head chosen when the form is empty (the list itself comes from SETUP_HIMS_HSERVICE) */
const DEFAULT_HEAD = 'EMERGENCY'

/* headCode = HEAD_CODE (number as text); the page shows the head's name */
const EMPTY_FORM = {
  doctorId: '',
  headCode: '',
  doctorName: '',
  foreignDegree: '',
  degree: '',
}

const TABLE_TEXT = {
  title: 'Recent Records',
  hint: 'DOCTORS',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  active: 'Active',
  locked: 'Locked',
  noImage: 'No signature image',
  signatureAlt: 'signature',
  empty: 'No doctors added yet.',
}

const COLUMNS = ['SELECT', 'ACTION', 'NAME', 'F/DEGREE', 'DEGREE', 'SIGNATURE', 'STATUS']

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this doctor?',
  unlockMsg: 'Are you sure to unlock this doctor?',
  saveMsg: 'Are you sure to save this doctor?',
  updateMsg: 'Are you sure to update this doctor?',
  nameLabel: 'DOCTOR NAME',
  yes: 'Yes',
  no: 'No',
}

/* Signature image: allowed types and biggest size (the image is saved in the database) */
const IMAGE = {
  types: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  maxMb: 2,
}

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  doctors: '/api/report-doctors',
}

const MSG = {
  saved: 'Doctor saved successfully.',
  updated: 'Doctor updated successfully.',
  locked: 'Doctor locked.',
  unlocked: 'Doctor unlocked.',
  noHead: 'Please select head service.',
  badImage: 'The signature must be a PNG, JPG, GIF or WEBP image.',
  bigImage: 'The signature image can be at most 2 MB.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  upload: ['M12 16V4', 'M7 9l5-5 5 5', 'M4 20h16'],
  image: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 3-3 4 4', 'M15 9.5a1.5 1.5 0 1 0 0-.01'],
}

export { PAGE, COUNTERS, FORM_TEXT, LABELS, DEFAULT_HEAD, EMPTY_FORM, TABLE_TEXT, COLUMNS, CONFIRM_TEXT, IMAGE, API, MSG, ICONS }
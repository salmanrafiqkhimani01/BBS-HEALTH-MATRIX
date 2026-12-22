const PAGE = {
  eyebrow: 'SERVICES · SERVICES MANAGEMENT',
  title: "Service's Record",
}

const COUNTERS = [
  { key: 'total', label: 'SERVICES' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: "Service's Setup",
  controlPlaceholder: '--- Select Control ---',
  departmentPlaceholder: '--- Select Department ---',
  save: 'Save | Update',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

const LABELS = {
  control: 'Control Name',
  name: 'Service Name',
  tubeType: 'Tube Type',
  tubeInstruction: 'Tube Instruction',
  sampleVolume: 'Sample Volumn',
  reportDays: 'Report Days',
  labCode: 'Lab Code',
  department: 'Department',
}

/* The control (head) whose services have the lab fields; the control and department lists come from the database */
const LAB_CONTROL = 'LABORATORY'

const LAB_BLANK = {
  tubeType: '',
  tubeInstruction: '',
  sampleVolume: '',
  reportDays: '',
  labCode: '',
  department: '',
}

/* control = HEAD_CODE as text, department = DEPT_CODE ('' = not chosen) */
const EMPTY_FORM = { control: '', name: '', ...LAB_BLANK }

/* Longest text / biggest value each field may have (same as the SETUP_HIMS_SERVICE columns and the backend) */
const MAX = { name: 250, tubeType: 50, tubeInstruction: 230, sampleVolume: 50, labCode: 20, reportDays: 999 }

const TABLE_TEXT = {
  title: 'Registered Services',
  hint: 'SERVICES',
  noControlHint: 'NO CONTROL SELECTED',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  locked: 'Locked',
  selectControl: 'Please select a control.',
  empty: 'No services registered under this control yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this service?',
  unlockMsg: 'Are you sure to unlock this service?',
  saveMsg: 'Are you sure to save this service?',
  updateMsg: 'Are you sure to update this service?',
  nameLabel: 'SERVICE NAME',
  yes: 'Yes',
  no: 'No',
}

const COLUMNS = ['SELECT', 'ACTION', 'SERVICE NAME', 'STATUS']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  services: '/api/services',
}

const MSG = {
  saved: 'Service saved successfully.',
  updated: 'Service updated successfully.',
  locked: 'Service locked.',
  unlocked: 'Service unlocked.',
  noBoth: 'Control name and service name are required.',
  noControl: 'Control name is required.',
  noName: 'Service name is required.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  LAB_CONTROL,
  LAB_BLANK,
  EMPTY_FORM,
  MAX,
  TABLE_TEXT,
  CONFIRM_TEXT,
  COLUMNS,
  API,
  MSG,
  ICONS,
}
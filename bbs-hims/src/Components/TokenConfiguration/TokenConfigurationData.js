const PAGE = {
  eyebrow: 'E.H.I.M.S · PATIENT TOKEN SYSTEM · TOKEN CONFIGURATION',
  title: 'Token Configuration',
  subtitle: 'Department prefixes, multiple rooms/counters and public display routing',
}

const COUNTERS = [
  { key: 'rules', label: 'RULES' },
  { key: 'rooms', label: 'ROOMS' },
  { key: 'displays', label: 'DISPLAYS' },
]

const NOTE = {
  title: 'Department owns the token sequence; room owns the service call.',
  text: 'Example: Physiotherapy = P-001, P-002. If Physiotherapy has Room 01, 02, 03 and 04, all rooms safely call different patients from the same Physiotherapy queue.',
}

const TABS = [
  { key: 'prefix', label: 'Department Token Prefix', icon: 'ticket' },
  { key: 'rooms', label: 'Rooms / Counters', icon: 'door' },
  { key: 'displays', label: 'Public Displays', icon: 'monitor' },
]

const DEPARTMENTS = ['Dermatology', 'E.N.T', 'Employees Clinic', 'Gen Surgery', 'General Medicine', 'Neurosurgery', 'Othopaedic', 'Physiotherapy', 'Special Clinics']

const DOCTORS = ['ASIF ALI BURNEY (PROF)', 'FIDA HUSSAIN SHAIKH (PROF)', 'SHAMS SOLANGI', 'ADNAN BAWANI', 'KIRAN HAFEEZ', 'SHAFAQUE JABEEN', 'FEROZ MEMON (PROF)', 'KASHIF SHAIKH', 'SHAZIA KAZI', 'ALI AKBER SIDDIQUI (PROF)', 'AMIR GHORI', 'SHAISTA ZEB', 'SHABANA LAKHO', 'EHSAN RAHIM']

/* key = saved value, short = text in the Voice column (BOTH • On) */
const VOICE_LANGUAGES = [
  { key: 'both', label: 'English + Urdu', short: 'BOTH' },
  { key: 'en', label: 'English', short: 'EN' },
  { key: 'ur', label: 'Urdu', short: 'UR' },
]

/* ---------- Tab 1: Department token prefix ---------- */
const SCOPES = [
  { key: 'opd', label: 'Department / OPD', short: 'OPD' },
  { key: 'doctor', label: 'Doctor Specific', short: 'DOCTOR' },
  { key: 'global', label: 'Global Fallback', short: 'GLOBAL' },
]

const RULE_FORM = {
  title: 'Department Queue Configuration',
  subtitle: 'Create one OPD rule per department. A GLOBAL rule remains the fallback.',
  newBtn: 'New Rule',
  name: 'Configuration Name*',
  namePlaceholder: 'Physiotherapy Token Queue',
  scope: 'Queue Scope*',
  department: 'Department*',
  departmentPlaceholder: 'Select Department',
  doctor: 'Doctor',
  allDoctors: 'All / Common Queue',
  prefix: 'Token Prefix*',
  startNo: 'Start No*',
  digits: 'Digits*',
  voiceLanguage: 'Voice Language',
  voiceEnabled: 'Voice Enabled',
  active: 'Active',
  save: 'Save Token Rule',
  update: 'Update Token Rule',
}

const RULE_TABLE = {
  title: 'Configured Department Prefixes',
  count: 'rules',
  columns: ['Department / Scope', 'Prefix', 'Example Token', 'Doctor', 'Voice', 'Active', 'Action'],
  commonQueue: 'Common Queue',
  globalName: 'Default OPD Queue',
}

/* ---------- Tab 2: Rooms / counters ---------- */
const ROUTING_COMMON = 'Common Department Queue'
const ROUTINGS = [ROUTING_COMMON, 'SELF', 'OPD Consultation', ...DOCTORS]

const ROOM_FORM = {
  title: 'Rooms / Counters',
  subtitle: 'Add as many rooms as required. Multiple rooms may map to the same department.',
  newBtn: 'New Room',
  code: 'Room / Counter Code*',
  codePlaceholder: 'PHY-01',
  name: 'Room / Counter Name*',
  namePlaceholder: 'Physiotherapy Counter',
  roomNo: 'Room No / Display Name',
  roomNoPlaceholder: 'Room 01',
  department: 'Department*',
  departmentPlaceholder: 'Select Department',
  routing: 'Doctor Routing',
  active: 'Active Room',
  save: 'Save Room / Counter',
  update: 'Update Room / Counter',
}

const ROOM_TABLE = {
  title: 'Department Room Directory',
  count: 'rooms',
  columns: ['Code', 'Room / Counter', 'Room No', 'Department', 'Doctor Routing', 'Active', 'Action'],
}

/* ---------- Tab 3: Public displays ---------- */
const DISPLAY_FORM = {
  title: 'Public Display',
  subtitle: 'Configure display identity, bilingual voice and queue mapping.',
  newBtn: 'New Display',
  code: 'Display Code*',
  name: 'Display Name*',
  voiceLanguage: 'Voice',
  voice: 'Voice',
  patientName: 'Patient Name',
  active: 'Active',
  save: 'Save Display',
  update: 'Update Display',
}

const DISPLAY_TABLE = {
  title: 'Public Displays',
  columns: ['Code', 'Name', 'Voice', 'Patient Name', 'Active', 'Actions'],
  yes: 'Yes',
  no: 'No',
  edit: 'Edit',
  map: 'Map',
  open: 'Open',
}

/* {name} is replaced with the display name */
const MAPPING = {
  title: 'Display Queue Mapping — {name}',
  subtitle: 'Select queues to show on this display. Select none to show all active queues.',
  save: 'Save Display Mapping',
}

/* Public Display page. The display id is added as ?displayId= */
const DISPLAY_PATH = '/ehims/public-display'

const STATUS = {
  active: 'Active',
  inactive: 'Inactive',
  on: 'On',
  off: 'Off',
  edit: 'Edit',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  ruleRequired: 'Please fill configuration name, department and token prefix.',
  ruleDoctor: 'Please select a doctor for a doctor specific rule.',
  ruleNumbers: 'Start No must be 1 or more and Digits between 1 and 6.',
  ruleDuplicate: 'A rule for this department and doctor already exists. Edit that rule instead.',
  roomRequired: 'Please fill room / counter code, name and department.',
  roomDuplicate: 'This room / counter code already exists.',
  displayRequired: 'Please fill display code and display name.',
  displayDuplicate: 'This display code already exists.',
  savedTitle: 'Saved',
  ruleSaved: 'Token rule saved successfully.',
  roomSaved: 'Room / counter saved successfully.',
  displaySaved: 'Public display saved successfully.',
  mappingSaved: 'Public display queue mapping saved successfully.',
  ok: 'OK',
}

/* ---------- Shared settings ----------
   Saved in the browser under these names. The Doctor / Counter Console reads the rooms,
   and the Public Display reads the displays (and their queue mapping) and the rules. */
const STORE = {
  rules: 'hims_token_rules',
  rooms: 'hims_token_rooms',
  displays: 'hims_token_displays',
}

/* Default consultant shown on the Console for a room that uses the common department queue */
const DEPARTMENT_CONSULTANTS = {
  'Gen Surgery': 'DR. HAMZA',
  'General Medicine': 'DR. SARA',
  Neurosurgery: 'DR. KHAN',
  Othopaedic: 'DR. AHMED',
  Physiotherapy: 'ABDULLAH',
  'E.N.T': 'DR. NADIA',
  Dermatology: 'DR. AMNA',
}

/* ---------- Starting settings (used until something is saved) ---------- */
const rule = (id, department, prefix, scope = 'opd') => ({
  id,
  name: scope === 'global' ? 'Default OPD Queue' : `${department.replace(/\./g, '')} Token Queue`,
  scope,
  department: scope === 'global' ? '' : department,
  doctor: '',
  prefix,
  startNo: 1,
  digits: 3,
  voiceLanguage: 'both',
  voiceEnabled: true,
  active: true,
})

const DEFAULT_RULES = [
  rule(1, 'Dermatology', 'D'),
  rule(2, 'Employees Clinic', 'EC'),
  rule(3, 'E.N.T', 'ENT'),
  rule(4, 'Gen Surgery', 'GS'),
  rule(5, 'General Medicine', 'GM'),
  rule(6, 'Neurosurgery', 'NS'),
  rule(7, 'Othopaedic', 'OR'),
  rule(8, 'Physiotherapy', 'P'),
  rule(9, 'Special Clinics', 'SC'),
  rule(10, '', 'T', 'global'),
]

const DEFAULT_ROOMS = [
  { id: 1, code: 'PHY-01', name: 'Physiotherapy Counter', roomNo: 'Room 01', department: 'Physiotherapy', routing: ROUTING_COMMON, active: true },
  { id: 2, code: 'GS-01', name: 'Gen Surgery', roomNo: 'Room 02', department: 'Gen Surgery', routing: ROUTING_COMMON, active: true },
  { id: 3, code: 'NS-01', name: 'Neurosurgery', roomNo: 'Room 03', department: 'Neurosurgery', routing: ROUTING_COMMON, active: true },
  { id: 4, code: 'OR-01', name: 'Orthopaedic', roomNo: 'Room 04', department: 'Othopaedic', routing: ROUTING_COMMON, active: true },
  { id: 5, code: 'GM-01', name: 'General Medicine', roomNo: 'Room 05', department: 'General Medicine', routing: ROUTING_COMMON, active: true },
]

/* ruleIds = queues shown on the display ([] = all active queues) */
const DEFAULT_DISPLAYS = [{ id: 1, code: 'MAIN', name: 'Main OPD Public Display', voiceLanguage: 'both', voice: true, patientName: false, active: true, ruleIds: [] }]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  ticket: ['M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2z', 'M9 6v12'],
  door: ['M6 3h12v18H6z', 'M14 12h.01', 'M3 21h18'],
  monitor: ['M3 4h18v12H3z', 'M8 20h8', 'M12 16v4'],
  plus: ['M12 5v14', 'M5 12h14'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  sitemap: ['M10 3h4v4h-4z', 'M3 17h4v4H3z', 'M10 17h4v4h-4z', 'M17 17h4v4h-4z', 'M12 7v5', 'M5 17v-5h14v5', 'M12 12v5'],
  open: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v6H4V6h6'],
  check: ['M5 12l5 5L20 7'],
}

export {
  PAGE, COUNTERS, NOTE, TABS, DEPARTMENTS, DOCTORS, VOICE_LANGUAGES, SCOPES, RULE_FORM, RULE_TABLE, ROUTING_COMMON, ROUTINGS, ROOM_FORM, ROOM_TABLE,
  DISPLAY_FORM, DISPLAY_TABLE, MAPPING, DISPLAY_PATH, STATUS, DIALOG_TEXT, STORE, DEPARTMENT_CONSULTANTS, DEFAULT_RULES, DEFAULT_ROOMS, DEFAULT_DISPLAYS, ICONS,
}
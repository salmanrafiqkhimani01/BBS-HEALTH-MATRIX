/* Dialysis Registration (Wards > Dialysis Patient & Scheduling > Dialysis Registration) */
const PAGE = {
  eyebrow: 'WARDS · RENAL THERAPY',
  title: 'Dialysis Registration',
  subtitle: 'Register HIMS patients for Hemodialysis or Peritoneal Dialysis with live patient, service and nephrologist lookups.',
}

/* Header counters: registrations (by registration date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TOOLBAR = [
  { key: 'refresh', label: 'Refresh', icon: 'refresh' },
  { key: 'new', label: 'New', icon: 'plus' },
  { key: 'save', label: 'Save Registration', icon: 'save', primary: true },
]

const FORM = {
  title: 'Patient & Registration',
  newTag: 'NEW',
  patient: 'HIMS Patient / MR No *',
  patientHint: 'Select patient from HIMS lookup',
  lookup: 'Patient Lookup',
  emptyName: 'No patient selected',
  emptySub: 'Use the lookup button to select MEDI_REG / OPD / active IPD patient.',
  /* {type} · Gender {gender} · Age {age} · OPD {opd} · IPD {ipd} */
  patientSub: '{type} · Gender {gender} · Age {age} · OPD {opd} · IPD {ipd}',
  newPatient: 'New Dialysis Patient',
  regDate: 'Registration Date *',
  modality: 'Modality *',
  service: 'Dialysis Service',
  servicePick: 'Select Dialysis Service',
  nephrologist: 'Nephrologist',
  nephrologistPick: 'Select Nephrologist',
  access: 'Vascular / PD Access',
  accessPick: 'Select Vascular / PD Access',
  dryWeight: 'Dry Weight Kg',
  lastDialysis: 'Last Dialysis Date',
  lastConsultation: 'Last Consultation Date',
  remarks: 'Remarks',
  remarksHint: 'Registration / renal therapy remarks...',
  active: 'Active Dialysis Registration',
  activeHint: 'Only Active Registrations Are Available In Scheduling Patient Lookup.',
}

const MODALITIES = ['Hemodialysis', 'Peritoneal Dialysis']
const SERVICES = ['Hemodialysis', 'Peritoneal Dialysis']
const NEPHROLOGISTS = ['KISHOR KUMAR (NEPHRO)']

/* Vascular / PD access (grouped in the dropdown) */
const ACCESS_GROUPS = [
  {
    label: 'Hemodialysis Access',
    options: [
      'AV Fistula - Left Arm', 'AV Fistula - Right Arm', 'AV Graft - Left Arm', 'AV Graft - Right Arm',
      'Perm Cath / Tunneled Catheter', 'Double Lumen Catheter', 'Internal Jugular Catheter', 'Femoral Catheter', 'Subclavian Catheter',
    ],
  },
  { label: 'Peritoneal Dialysis Access', options: ['PD Catheter - Tenckhoff', 'PD Catheter'] },
]
const ACCESS_OTHER = 'Other'

/* Virology screening boxes (tone = coloured top line) */
const TESTS = [
  { key: 'hbv', label: 'HBV', tone: 'blue', results: ['Not Tested', 'Negative', 'Positive', 'Immune'] },
  { key: 'hcv', label: 'HCV', tone: 'amber', results: ['Not Tested', 'Negative', 'Positive'] },
  { key: 'hiv', label: 'HIV', tone: 'red', results: ['Not Tested', 'Negative', 'Positive'] },
]

const LIST = {
  title: 'Registration List',
  count: '{n} Registrations',
  search: 'Registration No / MR No / Patient / Phone',
  statuses: [
    { key: '', label: 'All Status' },
    { key: 'ACTIVE', label: 'Active' },
    { key: 'INACTIVE', label: 'Inactive' },
  ],
  columns: ['Reg No', 'MR No', 'Patient', 'Modality', 'Service', 'Nephrologist', 'Status', 'Schedules', 'Action'],
  empty: 'No dialysis registrations found.',
  edit: 'Edit',
}

/* Patient lookup popup */
const LOOKUP = {
  title: 'HIMS Patient / MR Lookup',
  subtitle: 'Live patient search from MEDI_REG with latest OPD / active IPD context.',
  search: 'Search Patient',
  placeholder: 'MR No, Patient Name, Phone, CNIC, OPD No or IPD No',
  type: 'Patient Type',
  types: [
    { key: '', label: 'All Patients' },
    { key: 'IPD', label: 'IPD' },
    { key: 'OPD', label: 'OPD' },
    { key: 'MR', label: 'MR Only' },
  ],
  count: '{n} Patients',
  columns: ['Select', 'MR No', 'Patient Name', 'Gender / Age', 'Phone', 'CNIC', 'Blood Group', 'OPD No', 'IPD No', 'Type', 'Dialysis Reg'],
  notRegistered: 'Not Registered',
  empty: 'No patient found.',
  close: 'Close',
}

const MSG = {
  selectPatient: 'Select patient from HIMS Patient Lookup.',
  modalityRequired: 'Please select the modality.',
  dateRequired: 'Please enter the registration date.',
  duplicate: 'This patient already has dialysis registration {reg}.',
  saved: 'Dialysis registration {reg} saved',
  updated: 'Dialysis registration {reg} updated',
  refreshed: 'Registration list refreshed',
  cleared: 'New registration',
  loaded: 'Registration {reg} loaded',
}

/* Registrations are kept in the browser */
const STORE = 'hims_dialysis_registrations'

/* MEDI_REG patients (type: IPD / OPD / MR) */
const PATIENTS = [
  { mr: '2026/000032', name: 'Mr. 34353363', gender: 'Male', age: '222 YEARS', phone: '03332811098', cnic: '35353-5353535-3', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000112', name: 'Mr. 434343434', gender: 'Male', age: '22 YEARS', phone: '2424242424', cnic: '24242-4242424-2', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000010', name: 'Mr. ABC', gender: 'Male', age: '20 YEARS', phone: '03213548978', cnic: '89764-5613215-6', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000033', name: 'Mr. ABC', gender: 'Male', age: '22 YEARS', phone: '03215648978', cnic: '89789-4561321-6', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000043', name: 'Mr. ABC', gender: 'Male', age: '- YEARS', phone: '-', cnic: '-', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000054', name: 'Mr. ABC', gender: 'Male', age: '22 YEARS', phone: '03213164897', cnic: '89789-4564132-1', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000084', name: 'Mr. ABC', gender: 'Male', age: '22 YEARS', phone: '03216489789', cnic: '89786-4564351-5', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000062', name: 'Mr. ABC PERSON', gender: 'Male', age: '22 YEARS', phone: '02313645646', cnic: '89764-1321564-6', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000113', name: 'Mr. ABCD', gender: 'Male', age: '22 YEARS', phone: '00000000000', cnic: '00000-0000000-0', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000106', name: 'Mr. HUSAIN', gender: 'Male', age: '35 YEARS', phone: '03001234567', cnic: '42101-1234567-1', blood: 'B+', opd: '-', ipd: 'I-2026/000008', type: 'IPD' },
  { mr: '2026/000115', name: 'Ms. HIRA NAZ', gender: 'Female', age: '28 YEARS', phone: '03112233445', cnic: '42201-7654321-2', blood: 'O+', opd: 'OPD-2026/000041', ipd: '-', type: 'OPD' },
  { mr: '2026/000006', name: 'Mr. ISMAIL', gender: 'Male', age: '20 YEARS', phone: '03217948561', cnic: '12141-5648923-1', blood: '-', opd: '-', ipd: 'ADM-2026/000007', type: 'IPD' },
  { mr: '2026/000003', name: 'Mr. SHAREEF', gender: 'Male', age: '50 YEARS', phone: '03215689150', cnic: '-', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000001', name: 'Mr. UXAIR KHAN', gender: 'Male', age: '22 YEARS', phone: '03215648978', cnic: '-', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000007', name: 'Mr. SAIFULLAH', gender: 'Male', age: '25 YEARS', phone: '03971133775', cnic: '-', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000004', name: 'Mr. MEHTA', gender: 'Male', age: '80 YEARS', phone: '03212484123', cnic: '-', blood: '-', opd: '-', ipd: '-', type: 'MR' },
  { mr: '2026/000002', name: 'Mr. SATTAR', gender: 'Male', age: '45 YEARS', phone: '03333333333', cnic: '-', blood: '-', opd: '-', ipd: '-', type: 'MR' },
]

/* Existing dialysis registrations */
const KK = 'KISHOR KUMAR (NEPHRO)'
const NEG = { hbv: 'Negative', hbvDate: '2026-08-20', hcv: 'Negative', hcvDate: '2026-08-20', hiv: 'Negative', hivDate: '2026-08-20' }
const NOT_TESTED = { hbv: 'Not Tested', hbvDate: '', hcv: 'Not Tested', hcvDate: '', hiv: 'Not Tested', hivDate: '' }
const BASE = { lastDialysis: '', lastConsultation: '', remarks: '', active: true, schedules: 1 }
const REGISTRATIONS = [
  { ...BASE, ...NEG, reg: 'DR-2026-000006', mr: '2026/000006', regDate: '2026-08-22', modality: 'Peritoneal Dialysis', service: 'Peritoneal Dialysis', nephrologist: KK, access: 'PD Catheter - Tenckhoff', dryWeight: '60', remarks: 'Patient registered for peritoneal dialysis program.' },
  { ...BASE, ...NOT_TESTED, reg: 'DR-2026-000005', mr: '2026/000003', regDate: '2026-08-18', modality: 'Hemodialysis', service: 'Hemodialysis', nephrologist: KK, access: 'AV Fistula - Left Arm', dryWeight: '68' },
  { ...BASE, ...NOT_TESTED, reg: 'DR-2026-000001', mr: '2026/000001', regDate: '2026-08-01', modality: 'Peritoneal Dialysis', service: 'Peritoneal Dialysis', nephrologist: KK, access: 'AV Graft - Left Arm', dryWeight: '62' },
  { ...BASE, ...NOT_TESTED, reg: 'DR-2026-000004', mr: '2026/000007', regDate: '2026-08-15', modality: 'Peritoneal Dialysis', service: 'Peritoneal Dialysis', nephrologist: KK, access: 'AV Fistula - Right Arm', dryWeight: '65' },
  { ...BASE, ...NOT_TESTED, reg: 'DR-2026-000003', mr: '2026/000004', regDate: '2026-08-12', modality: 'Hemodialysis', service: 'Hemodialysis', nephrologist: KK, access: 'AV Fistula - Left Arm', dryWeight: '58' },
  { ...BASE, ...NOT_TESTED, reg: 'DR-2026-000002', mr: '2026/000002', regDate: '2026-08-05', modality: 'Hemodialysis', service: 'Hemodialysis', nephrologist: KK, access: 'AV Fistula - Left Arm', dryWeight: '70' },
]

const ICONS = {
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  plus: ['M12 5v14', 'M5 12h14'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  userPlus: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 4a4 4 0 0 1 0 8', 'M18 14a6 6 0 0 1 4 7'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  check: ['M5 12l5 5L20 7'],
  folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  idCard: ['M3 5h18v14H3z', 'M8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M5 16a3 3 0 0 1 6 0', 'M14 10h4', 'M14 14h4'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, COUNTERS, ECG, TOOLBAR, FORM, MODALITIES, SERVICES, NEPHROLOGISTS, ACCESS_GROUPS, ACCESS_OTHER, TESTS,
  LIST, LOOKUP, MSG, STORE, PATIENTS, REGISTRATIONS, ICONS,
}
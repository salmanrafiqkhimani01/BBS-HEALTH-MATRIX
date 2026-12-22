/* Outside / Referral Laboratory Setup (L.M.S > LIMS Setup > Outside Referral Setup) */
const PAGE = {
  eyebrow: 'L.M.S · LIMS SETUP',
  title: 'Outside / Referral Laboratory Setup',
  subtitle: 'Configure referral laboratories, identify tests performed outside, and map each test to approved vendors.',
  badge: 'Setup-Driven Routing',
}

/* Header counters: records added (by created date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Routing rule banner: the parts in "bold" are shown in bold */
const RULE = [
  { bold: 'Routing rule:' },
  { text: ' Only tests marked ' },
  { bold: 'Outside / Referral' },
  { text: ' and mapped to at least one active vendor will appear in Outside Sample Sending. All other tests continue through normal internal Sample Sending.' },
]

const TABS = [
  { key: 'vendors', label: 'Outside Vendor Master', icon: 'building' },
  { key: 'tests', label: 'Outside Test Setup', icon: 'flask' },
  { key: 'mapping', label: 'Vendor Test Mapping', icon: 'link' },
]

/* ---------- Outside Vendor Master tab ---------- */
const VENDOR = {
  title: 'Vendor / Reference Laboratory',
  code: 'Vendor Code *',
  codeHint: 'e.g. AKU-REF',
  name: 'Vendor Name *',
  nameHint: 'Reference laboratory name',
  contact: 'Contact Person',
  phone: 'Phone',
  email: 'Email',
  city: 'City',
  tat: 'Default TAT (Hours)',
  active: 'Active Vendor',
  address: 'Address',
  save: 'Save Vendor',
  clear: 'Clear',
  listTitle: 'Approved Outside Vendors',
  listSub: 'Vendor list is client/location specific through current SYS_ID + LOCA_CODE.',
  search: 'Search vendor...',
  columns: ['Code', 'Vendor', 'Contact', 'TAT', 'Status', ''],
  empty: 'No vendors found.',
  hours: '{n} hrs',
}

/* ---------- Outside Test Setup tab ---------- */
const ROUTING = {
  title: 'Outside / Referral Test Routing',
  sub: 'Mark the HIMS service/test that must be referred outside for this client/location.',
  allDepts: 'All Departments',
  search: 'Search test / SER code...',
  stats: [
    { key: 'outside', label: 'Outside Tests' },
    { key: 'mapped', label: 'Vendor-Mapped' },
    { key: 'missing', label: 'Missing Vendor Mapping' },
  ],
  columns: ['Outside?', 'SER Code', 'Test / Service', 'Department', 'Default Referral Reason', 'Vendors', 'Status', ''],
  defaultReason: 'Referral / unavailable in-house',
  outside: 'OUTSIDE',
  internal: 'INTERNAL',
  save: 'Save',
  empty: 'No test found.',
}

/* ---------- Vendor Test Mapping tab ---------- */
const MAP = {
  title: 'Map Test to Outside Vendor',
  test: 'Outside / Referral Test *',
  testPick: 'Select configured outside test...',
  vendor: 'Approved Vendor *',
  vendorPick: 'Select vendor...',
  vendorCode: 'Vendor Test Code',
  rate: 'Vendor Rate',
  tat: 'TAT (Hours)',
  isDefault: 'Default Vendor',
  active: 'Active Mapping',
  save: 'Save Mapping',
  clear: 'Clear',
  note: 'A test can be mapped to multiple vendors. Only one vendor should be marked default.',
  listTitle: 'Mapped Vendors for Selected Test',
  listSubEmpty: 'Select an outside test.',
  listSub: '{n} vendor(s) mapped for {test}.',
  columns: ['Vendor', 'Vendor Code', 'Rate', 'TAT', 'Default', 'Status', ''],
  emptyNoTest: 'Select an outside test.',
  empty: 'No vendor mapped to this test yet.',
}

const ALERT = {
  title: 'Required',
  ok: 'OK',
}

const MSG = {
  vendorRequired: 'Vendor Code and Vendor Name are required.',
  vendorTaken: 'Vendor Code {code} already exists.',
  emailInvalid: 'Please enter a valid email address.',
  vendorSaved: 'Vendor {code} saved',
  testSaved: '{test} saved as {status}',
  mapRequired: 'Select Outside Test and Vendor.',
  mapTaken: 'This vendor is already mapped to the selected test.',
  mapSaved: '{vendor} mapped to {test}',
}

/* All referral setup data is kept in the browser */
const STORE = 'hims_lims_referral_setup'

/* HIMS tests (SER code, name, department) */
const TESTS = [
  { ser: '4534', name: 'Alpha Fetoprotein', dept: 'SPECIAL CHEMISTRY I' },
  { ser: '4513', name: 'Amylase Serum', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4538', name: 'ANA PROFILE', dept: 'SEROLOGY & IMMUNOLOGY ICT' },
  { ser: '4528', name: 'ANTI dsDNA (IgG) by ECLIA Method', dept: 'ROUTINE CHEMISTRY' },
  { ser: '809', name: 'Blood Urea Nitrogen (BUN)', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4527', name: 'CA 15-3', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4524', name: 'CA-125', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4529', name: 'CA19-9', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4514', name: 'Calcium Serum', dept: 'ROUTINE CHEMISTRY' },
  { ser: '806', name: 'CBC Profile', dept: 'GENERAL HEMATOLOGY' },
  { ser: '4523', name: 'CEA', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4512', name: 'CPK/CK', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4509', name: 'Creatinine', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4517', name: 'CRP (C-Reactive Protein)', dept: 'ROUTINE CHEMISTRY' },
  { ser: '4500', name: 'Urine Culture & Sensitivity', dept: 'MICROBIOLOGY' },
]

/* Starting data: empty, the same as the old site */
const SEED = { vendors: [], tests: [], maps: [] }

const ICONS = {
  building: ['M5 21V4h10v17', 'M15 9h4v12', 'M8 8h4', 'M8 12h4', 'M8 16h4', 'M3 21h18'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  route: ['M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  network: ['M9 3h6v5H9z', 'M3 16h6v5H3z', 'M15 16h6v5h-6z', 'M12 8v4', 'M6 16v-4h12v4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { PAGE, COUNTERS, ECG, RULE, TABS, VENDOR, ROUTING, MAP, ALERT, MSG, STORE, TESTS, SEED, ICONS }
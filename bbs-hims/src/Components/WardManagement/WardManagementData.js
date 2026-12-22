const PAGE = {
  eyebrow: 'WARDS · WARD MANAGEMENT',
  title: 'Ward & Bed Management',
}

/* Header counters: patients admitted to a bed (by admission date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* ---------- Bed status ---------- */
const STATUS = {
  available: 'Available',
  occupied: 'Occupied',
  reserved: 'Reserved',
  maintenance: 'Maintenance',
    outOfOrder: 'Out of Order',
}

/* Stat cards above the bed board */
const STATS = {
  total: 'TOTAL BEDS',
  available: 'AVAILABLE',
  occupied: 'OCCUPIED',
  reserved: 'RESERVED / MAINT.',
  ofTotal: 'of total',
  occupancy: 'occupancy',
  pending: 'Pending clearance',
}

/* ---------- Bed board ---------- */
const BOARD = {
  wards: 'Wards',
  total: 'total',
  beds: 'beds',
  subWard: 'Switch To Sub Wards',
  allSubWards: 'All Sub Wards',
  filter: 'FILTER',
  filters: [
    { key: 'all', label: 'All' },
    { key: 'available', label: 'Available' },
    { key: 'occupied', label: 'Occupied' },
    { key: 'reserved', label: 'Reserved' },
    { key: 'maintenance', label: 'Maintenance' },
        { key: 'outOfOrder', label: 'Out of Order' },
  ],
  search: 'Search bed or patient...',
    bell: 'Patients waiting for a bed',
  emptyTitle: 'No Beds Found',
  emptyText: 'No bed matched the selected ward, sub-ward, search, or filter.',
  tableEmpty: 'No beds found',
  /* Ticket cards */
  bedLabel: 'BED',
  days: 'days',
  noConsultant: 'No consultant',
  stayMax: 30,
  notes: {
    available: 'Ready for a patient',
    reserved: 'Held, pending clearance',
    maintenance: 'Under maintenance',
        outOfOrder: 'Out of order',
  },
  columns: ['Bed No.', 'Status', 'Patient', 'Consultant', 'Admitted', 'Days', 'Actions'],
  view: 'View',
  previous: 'Previous',
  next: 'Next',
  page: 'Page',
  of: 'of',
  pageSize: 20,
}

/* ---------- Bed side panel ---------- */
const DRAWER = {
  ward: 'WARD',
  subWard: 'SUB WARD',
  code: 'BED CODE',
  bedTag: 'BED',
  admittedTag: 'ADMITTED',
  stayTag: 'STAY',
  ipd: 'IPD',
  mr: 'MR',
  consultant: 'Consultant',
  noPatient: 'No patient admitted on this bed.',
  admit: 'Admit Patient',
  setStatus: 'CHANGE BED STATUS',
    changeStatus: 'Change Status',
  empty: '—',
}

/* Patient actions in the bed panel, shown in groups.
   main = highlighted button, open = which popup it opens (others show "coming soon").
   The 'danger' group is shown apart, in red, at the bottom of the panel. */
const ACTION_GROUPS = [
  { key: 'orders', label: 'ORDERS' },
  { key: 'clinical', label: 'CLINICAL' },
  { key: 'billing', label: 'BILLING' },
]

const ACTIONS = [
  { key: 'requisition', group: 'orders', title: 'Requisition', sub: 'Lab, Services, Medicine', icon: 'clipboard', main: true, open: 'requisition' },
    { key: 'ot', group: 'orders', title: 'OT / Procedure', sub: 'Patients OT/Request', icon: 'scissors', open: 'ot' },
    { key: 'cancel', group: 'orders', title: 'Cancel Requisitions', sub: 'Deactivate active requests', icon: 'ban', open: 'cancel' },
    { key: 'vitals', group: 'clinical', title: 'Vitals', sub: 'Clinical vitals', icon: 'heart', open: 'vitals' },
    { key: 'doctorNote', group: 'clinical', title: 'Doctor Note', sub: 'Progress note', icon: 'note', open: 'note' },
    { key: 'careSheet', group: 'clinical', title: 'Care Sheet', sub: 'Nursing Care Sheet', icon: 'nurse', open: 'care' },
  { key: 'history', group: 'clinical', title: 'History', sub: 'Patient timeline', icon: 'tree', open: 'history' },
    { key: 'transfer', group: 'clinical', title: 'Room Transfer', sub: 'Change ward / bed', icon: 'swap', open: 'transfer' },
    { key: 'runningBill', group: 'billing', title: 'Running Bill', sub: 'Current billing', icon: 'bill', open: 'bill' },
      { key: 'finalBill', group: 'billing', title: 'Final Billing', sub: 'Finalize patient bill', icon: 'bill', open: 'final' },
    { key: 'dischargeSummary', group: 'danger', title: 'Discharge Summary', sub: "Patient's Summary", icon: 'exit', open: 'summary' },
    { key: 'discharge', group: 'danger', title: 'Discharge Patient', sub: 'Finalize patient discharge', icon: 'walk', open: 'discharge' },
]

/* ---------- Search I.P.D.No popup (admit a patient to a free bed) ---------- */
const IPD_SEARCH = {
  title: 'Search I.P.D.No',
  search: 'Search By MR No, IPD No, Name, CNIC, Phone...',
  lookup: 'Lookup Type',
  types: [
    { key: 'ipd', label: 'IPD', icon: 'bed' },
    { key: 'welfare', label: 'IPD WELFARE', icon: 'hand' },
    { key: 'emergency', label: 'IPD EMERGENCY', icon: 'ambulance' },
  ],
  columns: ['Action', 'I.P.D No', 'M.R.No', 'Patient Name', 'Relative Name', 'Gender', 'CNIC', 'Phone', 'Age'],
  select: 'Select',
  empty: 'No records found.',
  previous: 'Previous',
  next: 'Next',
  pageSize: 8,
  footer: 'BBS HealthMatrix',
}

/* ---------- Requisition Center ---------- */
const REQ = {
  title: 'Requisition Center',
  chips: { ipd: 'IPD', mr: 'MR', bed: 'Bed', ward: 'Ward', consultant: 'Consultant' },
  tabs: [
    { key: 'medicine', label: 'Medicine', icon: 'pill' },
    { key: 'lab', label: 'Laboratory', icon: 'flask' },
    { key: 'radiology', label: 'Radiology', icon: 'film' },
    { key: 'blood', label: 'Blood Bank', icon: 'drop' },
    { key: 'services', label: 'Services', icon: 'bell' },
  ],
  footer: 'BBS HealthMatrix',
  total: 'Total',
  minChars: 'Please enter {n} or more characters',
  noMatch: 'No results found',
  remove: 'Remove',
}

const MEDICINE = {
  title: 'Medicine Request',
  name: 'Medicine Name',
  namePh: 'Search medicine name...',
  rate: 'Rate',
  qty: 'Qty',
  dose: 'Dose',
  dosePh: 'Select dose',
  doses: ['1 Tablet', '2 Tablets', '1/2 Tablet', '5 ml', '10 ml', '1 Ampoule'],
  frequency: 'Frequency',
  frequencyPh: 'Select frequency',
  frequencies: ['OD - Once Daily', 'BD - Twice Daily', 'TDS - Three Times Daily', 'QID - Four Times Daily', 'HS - At Bed Time', 'SOS - If Required'],
  notes: 'Notes',
  notesPh: 'Remarks / instructions...',
  columns: ['Code', 'Medicine Name', 'Dose', 'Frequency', 'Rate', 'Qty', 'Amount', 'Notes', 'Action'],
  empty: 'No medicine added yet.',
  place: 'Place Medicines',
  minChars: 1,
  pickError: 'Please select medicine from list.',
  emptyError: 'No medicines added',
  saved: 'Medicines placed successfully',
}

const LAB = {
  title: 'Laboratory Request',
  test: 'Test Selection',
  testPh: 'Search laboratory test...',
  priority: 'Collection Priority',
  priorities: ['Routine Draw', 'Timed Draw', 'Stat (ASAP)'],
  remarks: 'Remarks',
  remarksPh: 'Reason for test...',
  columns: ['Test', 'Specimen', 'Tube Type', 'Tube INS', 'Tube Vol', 'Report Days', 'Priority', 'Action'],
  empty: 'No lab test selected yet.',
  place: 'Place Lab Order',
  minChars: 2,
  emptyError: 'No lab tests selected',
  saved: 'Lab order placed successfully',
}

const RADIOLOGY = {
  title: 'Radiology Request',
  type: 'Radiology Type',
  types: ['X-Ray', 'Ultrasound', 'CT Scan', 'MRI', 'Mammography', 'Echocardiography'],
  test: 'Radiology Test',
  testPh: 'Search radiology test...',
  priority: 'Priority',
  priorities: ['Routine', 'Urgent', 'Stat'],
  notes: 'Clinical Notes',
  columns: ['Test', 'Type', 'Priority', 'Service Rate', 'No. of Times', 'D.Share', 'Total Amount', 'Action'],
  empty: 'No radiology test selected yet.',
  place: 'Place Radiology Order',
  minChars: 2,
  emptyError: 'No tests selected',
  saved: 'Radiology order placed successfully',
}

const BLOOD = {
  title: 'Blood Bank Request',
  selection: 'Blood Selection',
  selectionPh: 'Search blood component...',
  group: 'Blood Group',
  groups: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  units: 'Units Required',
  priority: 'Priority',
  priorities: ['Routine', 'Urgent', 'Emergency'],
  notes: 'Reason / Notes',
  columns: ['Blood', 'Group', 'Units', 'Priority', 'Action'],
  empty: 'No blood component selected yet.',
  place: 'Add Blood Component',
  minChars: 2,
  emptyError: 'No blood request selected.',
  saved: 'Blood request placed successfully',
}

const SERVICES = {
  title: 'Service Request',
  panel: 'Selected Panel',
  panelValue: 'HOSPITAL PATIENT',
  category: 'Service Category',
  categoryPh: 'Select category',
  name: 'Service Name',
  namePh: 'Search service...',
  nameLocked: 'First select a category',
  consultant: 'Consultant Name',
  remarks: 'Remarks / Notes',
  remarksPh: 'Additional notes...',
  selected: 'Selected Services',
  items: 'Items',
  columns: ['Service Name', 'Service Rate', 'No. of Times', 'D.Share', 'Total Amount', 'Action'],
  empty: 'No services selected yet.',
  clear: 'Clear Grid',
  place: 'Save Services',
  minChars: 0,
  emptyError: 'No services selected',
  saved: 'Services saved successfully',
  cleared: 'Grid cleared',
}

const CONSULTANTS = ['SELF', 'OPD Consultation', 'ASIF ALI BURNEY (PROF)', 'FIDA HUSSAIN SHAIKH (PROF)', 'SHAMS SOLANGI', 'ADNAN BAWANI']
const DEFAULT_CONSULTANT = 'FIDA HUSSAIN SHAIKH (PROF)'

/* ---------- Patient Medical Journey (History) ---------- */
const JOURNEY = {
  title: 'Patient Medical Journey',
  mr: 'MR NO',
  ipd: 'IPD NO',
  ward: 'Ward',
  active: 'Active Admission',
  tabs: [
    { key: 'timeline', label: 'Timeline', icon: 'tree' },
    { key: 'vitals', label: 'Vitals', icon: 'heart' },
    { key: 'lab', label: 'Lab Results', icon: 'flask' },
    { key: 'notes', label: 'Clinical Notes', icon: 'note' },
    { key: 'medicine', label: 'Medicines', icon: 'pill' },
    { key: 'transfers', label: 'Transfers', icon: 'swap' },
  ],
  days: 'Admission Days',
  events: 'Total Events',
  search: 'Search timeline activity...',
  empty: 'No records found.',
  admitted: 'Admitted to',
  kinds: {
    medicine: 'Medicines placed',
    lab: 'Lab order placed',
    radiology: 'Radiology order placed',
    blood: 'Blood request placed',
    services: 'Services saved',
  },
  footer: 'BBS HealthMatrix',
}

const TOAST = {
  soon: 'This action will be available soon',
  admitted: 'Patient admitted to',
  status: 'Bed status changed to',
    noFreeBed: 'No available bed in this ward',
}

/* Saved data is kept in the browser:
   BED_STORE = bed changes (admissions, status), REQ_STORE = placed requisitions */
const BED_STORE = 'hims_ward_beds'
const REQ_STORE = 'hims_ward_requisitions'

/* ---------- Wards, sub wards and beds (admitted = yyyy-mm-dd) ---------- */
const WARDS = [
  { id: 'gyn', name: 'Gynea and Obstetrics', subWards: ['HDU', 'tt'] },
  { id: 'onc', name: 'ONCOLOGY', subWards: ['General', 'Chemo Day Care'] },
]

const bed = (id, ward, subWard, code, status = 'available', patient = null) => ({ id, ward, subWard, code, status, patient })

const BEDS = [
  bed('BED-01', 'gyn', 'HDU', '1', 'occupied', { name: 'Mr. UZAIR KHAN', mrNo: '2026/000110', ipdNo: 'I-2026/000006', consultant: '', admitted: '' }),
  bed('BED-02', 'gyn', 'HDU', '2', 'occupied', { name: 'Mr. UZAIR KHAN', mrNo: '2026/000110', ipdNo: 'I-2026/000006', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', admitted: '2026-10-12' }),
  bed('BED-03', 'gyn', 'HDU', '3', 'occupied', { name: 'MR. ABC', mrNo: '2026/000033', ipdNo: 'I-2026/000005', consultant: 'FIDA HUSSAIN SHAIKH (PROF)', admitted: '2026-10-03' }),
  bed('BED-04', 'gyn', 'HDU', '4', 'occupied', { name: 'Mr. HUSAIN', mrNo: '2026/000106', ipdNo: 'I-2026/000008', consultant: 'ADNAN BAWANI', admitted: '2026-10-19' }),
  bed('BED-05', 'gyn', 'HDU', '5', 'occupied', { name: 'Mr. UZAIR KHAN', mrNo: '2026/000110', ipdNo: 'I-2026/000007', consultant: 'SHAMS SOLANGI', admitted: '2026-10-19' }),
  bed('BED-06', 'gyn', 'HDU', '6'),
  bed('BED-07', 'gyn', 'HDU', '7'),
  bed('BED-08', 'gyn', 'HDU', '8'),
  bed('BED-09', 'gyn', 'HDU', '9'),
  bed('BED-10', 'gyn', 'HDU', '10'),
  bed('BED-11', 'gyn', 'HDU', '11'),
  bed('BED-12', 'gyn', 'HDU', '12'),
  bed('BED-13', 'gyn', 'HDU', '13'),
  bed('HDU 1', 'gyn', 'HDU', '14'),
  bed('T-01', 'gyn', 'tt', '15'),
  bed('T-02', 'gyn', 'tt', '16'),
  bed('ONC-01', 'onc', 'General', '1'),
  bed('ONC-02', 'onc', 'General', '2'),
  bed('ONC-03', 'onc', 'General', '3'),
  bed('CDC-01', 'onc', 'Chemo Day Care', '4'),
]

/* Patients waiting for a bed (shown in Search I.P.D.No), by lookup type */
const IPD_PATIENTS = [
  { type: 'ipd', ipdNo: 'I-2026/000009', mrNo: '2026/000112', name: 'Mrs. SAMINA BIBI', relative: 'TARIQ MEHMOOD', gender: 'Female', cnic: '42201-7654321-2', phone: '03217654321', age: '41' },
  { type: 'ipd', ipdNo: 'I-2026/000010', mrNo: '2026/000115', name: 'Ms. HIRA NAZ', relative: 'NAZIR AHMED', gender: 'Female', cnic: '42301-9876543-4', phone: '03451239876', age: '19' },
  { type: 'ipd', ipdNo: 'I-2026/000011', mrNo: '2026/000118', name: 'Mrs. RUBINA ASLAM', relative: 'MUHAMMAD ASLAM', gender: 'Female', cnic: '42101-5566778-0', phone: '03009988776', age: '29' },
  { type: 'welfare', ipdNo: 'W-2026/000003', mrNo: '2026/000120', name: 'Mrs. NASREEN AKHTAR', relative: 'GHULAM RASOOL', gender: 'Female', cnic: '42501-1122334-6', phone: '03112233445', age: '36' },
  { type: 'emergency', ipdNo: 'E-2026/000004', mrNo: '2026/000121', name: 'Mrs. FARZANA', relative: 'IMTIAZ ALI', gender: 'Female', cnic: '42401-6677889-2', phone: '03334455667', age: '27' },
]

/* ---------- Requisition lists ---------- */
const MEDICINES = [
  { code: 'MED-0012', name: 'Paracetamol 500mg Tab', rate: 3 },
  { code: 'MED-0034', name: 'Amoxicillin 500mg Cap', rate: 18 },
  { code: 'MED-0041', name: 'Ceftriaxone 1g Inj', rate: 320 },
  { code: 'MED-0057', name: 'Metronidazole 400mg Tab', rate: 6 },
  { code: 'MED-0063', name: 'Omeprazole 20mg Cap', rate: 12 },
  { code: 'MED-0078', name: 'Oxytocin 10IU Inj', rate: 95 },
  { code: 'MED-0081', name: 'Ferrous Sulphate Syrup 120ml', rate: 140 },
  { code: 'MED-0090', name: 'Normal Saline 0.9% 1000ml', rate: 210 },
]

const LAB_TESTS = [
  { name: 'Complete Blood Count (CBC)', specimen: 'Whole Blood', tube: 'Lavender (EDTA)', ins: 'Invert 8-10 times', vol: '3 ml', days: 1 },
  { name: 'Blood Sugar Random', specimen: 'Plasma', tube: 'Grey (Fluoride)', ins: 'Invert 8 times', vol: '2 ml', days: 1 },
  { name: 'Liver Function Test (LFT)', specimen: 'Serum', tube: 'Yellow (Gel)', ins: 'Let clot 30 min', vol: '5 ml', days: 1 },
  { name: 'Renal Function Test (RFT)', specimen: 'Serum', tube: 'Yellow (Gel)', ins: 'Let clot 30 min', vol: '5 ml', days: 1 },
  { name: 'Urine Complete Examination', specimen: 'Urine', tube: 'Sterile Container', ins: 'Midstream sample', vol: '20 ml', days: 1 },
  { name: 'Blood Culture', specimen: 'Whole Blood', tube: 'Culture Bottle', ins: 'Clean site before draw', vol: '10 ml', days: 3 },
  { name: 'Prothrombin Time (PT/INR)', specimen: 'Plasma', tube: 'Light Blue (Citrate)', ins: 'Fill to line, invert 4 times', vol: '2.7 ml', days: 1 },
]

const RADIOLOGY_TESTS = [
  { name: 'X-Ray Chest PA View', type: 'X-Ray', rate: 800, dShare: 0 },
  { name: 'X-Ray Abdomen Erect', type: 'X-Ray', rate: 900, dShare: 0 },
  { name: 'Ultrasound Pelvis', type: 'Ultrasound', rate: 2000, dShare: 400 },
  { name: 'Ultrasound Obstetric', type: 'Ultrasound', rate: 2200, dShare: 450 },
  { name: 'Ultrasound Whole Abdomen', type: 'Ultrasound', rate: 2500, dShare: 500 },
  { name: 'CT Scan Brain Plain', type: 'CT Scan', rate: 6500, dShare: 1000 },
  { name: 'MRI Lumbar Spine', type: 'MRI', rate: 14000, dShare: 2000 },
  { name: 'Mammography Bilateral', type: 'Mammography', rate: 4500, dShare: 700 },
  { name: 'Echocardiography 2D', type: 'Echocardiography', rate: 3500, dShare: 600 },
]

const BLOOD_COMPONENTS = ['Whole Blood', 'Packed Red Cells (PRC)', 'Fresh Frozen Plasma (FFP)', 'Platelet Concentrate', 'Cryoprecipitate']

const SERVICE_CATEGORIES = ['BMSI', 'EMERGENCY', 'CONSULTATION', 'X-RAY', 'ULTRASOUND', 'MRI']

const SERVICE_LIST = [
  { name: 'Nursing Care (Per Day)', category: 'BMSI', rate: 1500, dShare: 0 },
  { name: 'Dressing Small', category: 'BMSI', rate: 500, dShare: 0 },
  { name: 'Oxygen (Per Hour)', category: 'EMERGENCY', rate: 300, dShare: 0 },
  { name: 'Nebulization', category: 'EMERGENCY', rate: 400, dShare: 0 },
  { name: 'Consultant Visit', category: 'CONSULTATION', rate: 2000, dShare: 1500 },
  { name: 'Specialist Opinion', category: 'CONSULTATION', rate: 2500, dShare: 2000 },
  { name: 'Portable X-Ray', category: 'X-RAY', rate: 1500, dShare: 0 },
  { name: 'Bedside Ultrasound', category: 'ULTRASOUND', rate: 3000, dShare: 600 },
  { name: 'MRI With Contrast', category: 'MRI', rate: 18000, dShare: 2500 },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  bedPatient: ['M12 3l9 7v10H3V10z', 'M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 20v-3.5a3.5 3.5 0 0 1 7 0V20'],
  check: ['M5 12l5 5L20 7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  clock: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4', 'M12 8v5l3 2'],
  layers: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  bell: ['M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7', 'M10 20a2 2 0 0 0 4 0'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  nurse: ['M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M6 21a6 6 0 0 1 12 0', 'M9 4h6l-1 2h-4z'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  tree: ['M12 4v5', 'M6 15v-3h12v3', 'M12 9v3', 'M10 2h4v3h-4z', 'M4 15h4v4H4z', 'M16 15h4v4h-4z'],
  swap: ['M4 8h14l-4-4', 'M20 16H6l4 4'],
  bill: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
  heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', 'M8 11h2l1-2 2 4 1-2h2'],
  note: ['M5 4h11l3 3v13H5z', 'M12 9v6', 'M9 12h6'],
  scissors: ['M6 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M6 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M8 9l12 8', 'M8 15l12-8'],
  exit: ['M14 4h5v16h-5', 'M10 8l-4 4 4 4', 'M6 12h10'],
  ban: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M6 6l12 12'],
  walk: ['M13 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z', 'M10 21l2-6 3 3v3', 'M8 12l3-3 3 2 3 1', 'M12 15l-1-4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M4 20l4-4h5a2 2 0 0 0 0-4h-3', 'M15 14l4-2'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
  pill: ['M10 4a5 5 0 0 1 7 7l-6 6a5 5 0 0 1-7-7z', 'M7.5 7.5l7 7'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', 'M7 15h10'],
  film: ['M4 4h16v16H4z', 'M8 4v16', 'M16 4v16', 'M4 12h16'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  plus: ['M12 5v14', 'M5 12h14'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  chevron: ['M6 9l6 6 6-6'],
  left: ['M15 6l-6 6 6 6'],
  right: ['M9 6l6 6-6 6'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  pulse: ['M3 12h4l2-5 4 10 2-5h6'],
  folder: ['M3 6h6l2 2h10v11H3z'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
    edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
}

export {
  PAGE, COUNTERS, STATUS, STATS, BOARD, DRAWER, ACTIONS, ACTION_GROUPS, IPD_SEARCH, REQ, MEDICINE, LAB, RADIOLOGY, BLOOD, SERVICES, CONSULTANTS, DEFAULT_CONSULTANT,
  JOURNEY, TOAST, BED_STORE, REQ_STORE, WARDS, BEDS, IPD_PATIENTS, MEDICINES, LAB_TESTS, RADIOLOGY_TESTS, BLOOD_COMPONENTS, SERVICE_CATEGORIES, SERVICE_LIST, ICONS,
}
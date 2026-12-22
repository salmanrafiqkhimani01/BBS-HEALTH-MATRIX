/* Dialysis Bed & Machine Allocation (Wards > Dialysis Daily Operations > Dialysis Bed Machine Allocation) */
const PAGE = {
  eyebrow: 'WARDS · RESOURCE MANAGEMENT',
  title: 'Dialysis Bed & Machine Allocation',
  subtitle: 'Live dialysis station and machine allocation using existing HIMS beds with time-slot conflict protection.',
}

/* Header counters: sessions allocated (by session date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TOOLBAR = [
  { key: 'allocate', label: 'Allocate Resources', icon: 'userPlus', primary: true },
  { key: 'mapping', label: 'Bed Mapping', icon: 'bed' },
  { key: 'machines', label: 'Machine Setup', icon: 'server' },
  { key: 'refresh', label: 'Refresh', icon: 'refresh' },
  { key: 'print', label: 'Print', icon: 'printer' },
]

const FILTERS = {
  date: 'Date',
  shift: 'Shift',
  zone: 'Sub-Ward / Zone',
  allZones: 'All Mapped Areas',
  status: 'Station Status',
  allStatus: 'All Status',
  load: 'Load',
  reset: 'Reset',
}

const SHIFTS = [
  { key: 'Morning', label: 'Morning 06:00 AM - 02:00 PM' },
  { key: 'Evening', label: 'Evening 02:00 PM - 10:00 PM' },
  { key: 'Night', label: 'Night 10:00 PM - 06:00 AM' },
]

/* Station status (key = status code, used for colours too) */
const STATUSES = [
  { key: 'AVAILABLE', label: 'Available', tile: 'AVAILABLE' },
  { key: 'ALLOCATED', label: 'Dialysis Allocated', tile: 'ALLOCATED', legend: 'Allocated' },
  { key: 'ISOLATION', label: 'Isolation', tile: 'ISOLATION' },
  { key: 'MAINTENANCE', label: 'Maintenance', tile: 'MAINTENANCE' },
  { key: 'OCCUPIED', label: 'Hospital Occupied', tile: 'HOSPITAL OCCUPIED' },
]

const STATS = [
  { key: 'mapped', label: 'Mapped Stations', sub: 'Dialysis-enabled hospital beds', icon: 'bed', tone: 'navy' },
  { key: 'allocated', label: 'Allocated', sub: 'Allocated in selected shift', icon: 'userCheck', tone: 'blue' },
  { key: 'available', label: 'Available', sub: 'Ready for dialysis allocation', icon: 'chair', tone: 'green' },
  { key: 'pending', label: 'Pending Sessions', sub: 'Need bed or machine', icon: 'clock', tone: 'amber' },
  { key: 'machines', label: 'Machines Available', sub: '{n} configured machines', icon: 'server', tone: 'purple' },
]

const LAYOUT = {
  title: 'Live Station Layout',
  stations: '{floor} · {n} stations',
  empty: 'No mapped dialysis stations match this filter. Use',
  emptyLink: 'Bed Mapping',
  emptyEnd: 'to map existing HIMS beds.',
  /* Ticket cards */
  bedLabel: 'BED',
  mr: 'MR',
  adm: 'ADM',
  machine: 'Machine',
  allocate: 'Allocate',
  change: 'Change',
  notes: {
    AVAILABLE: 'Ready for dialysis',
    ISOLATION: 'Isolation station · ready',
    MAINTENANCE: 'Under maintenance',
    OCCUPIED: 'Hospital bed in use',
  },
}

const SESSIONS_CARD = {
  title: 'Scheduled Sessions',
  count: '{n} Sessions',
  columns: ['Time', 'MR No', 'Patient', 'Dialysis', 'Doctor', 'Bed / Station', 'Machine', 'Action'],
  empty: 'No dialysis session scheduled for selected date / shift.',
  allocate: 'Allocate',
}

/* Allocate resources popup */
const ALLOCATE = {
  title: 'Allocate Dialysis Resources',
  subtitle: 'Assign a mapped station and an active machine to a scheduled session for the selected shift.',
  session: 'Scheduled Session *',
  station: 'Bed / Station *',
  machine: 'Machine *',
  pick: 'Select...',
  save: 'Save Allocation',
  release: 'Release',
  close: 'Close',
  info: 'A station or machine can be allocated to only one session in the same date / shift.',
}

/* Bed mapping popup */
const MAPPING = {
  title: 'Dialysis Bed Mapping',
  subtitle: 'Select which existing HIMS beds/stations are permitted for dialysis. No duplicate bed master is created.',
  search: 'Search Existing Bed',
  placeholder: 'Bed name, code, sub-ward, patient...',
  zone: 'Sub-Ward',
  allZones: 'All Sub-Wards',
  columns: ['Use for Dialysis', 'Isolation', 'Bed Code', 'Bed / Station', 'Sub-Ward', 'Floor', 'HIMS Status', 'Current Patient'],
  empty: 'No HIMS bed found.',
  info: 'Occupied hospital beds remain unavailable for dialysis allocation.',
  close: 'Close',
  save: 'Save Mapping',
}

/* Machine setup popup */
const MACHINE = {
  title: 'Dialysis Machine Setup',
  subtitle: 'Maintain actual dialysis machines. LIMS analyzer machines are not used here.',
  code: 'Machine Code *',
  codeHint: 'e.g. HD-01',
  name: 'Machine Name',
  nameHint: 'Hemodialysis Machine 01',
  serial: 'Serial No.',
  model: 'Model',
  manufacturer: 'Manufacturer',
  area: 'Sub-Ward / Area',
  notAssigned: 'Not Assigned',
  status: 'Status',
  lastService: 'Last Service Date',
  nextService: 'Next Service Date',
  active: 'Active Machine',
  isolation: 'Dedicated Isolation Machine',
  isolationType: 'Isolation Type',
  isolationHint: 'e.g. Hepatitis B',
  remarks: 'Remarks',
  remarksHint: 'Service or machine notes...',
  newBtn: 'New',
  save: 'Save Machine',
  close: 'Close',
  columns: ['Code', 'Name', 'Serial', 'Model', 'Area', 'Status', 'Isolation', 'Next Service', 'Action'],
  edit: 'Edit',
}

const MACHINE_STATUSES = ['Active', 'Maintenance', 'Out of Service']

const MSG = {
  refreshed: 'Allocation board refreshed',
  noSession: 'No scheduled session found for selected date / shift.',
  pickAll: 'Please select session, bed / station and machine.',
  bedBusy: 'This bed / station is already allocated in this shift.',
  machineBusy: 'This machine is already allocated in this shift.',
  allocated: 'Resources allocated to {name}',
  released: 'Allocation released for {name}',
  mappingSaved: 'Dialysis bed mapping saved successfully.',
  codeRequired: 'Machine Code is required.',
  codeDuplicate: 'This Machine Code already exists.',
  machineSaved: 'Machine saved successfully.',
  machineUpdated: 'Machine updated successfully.',
}

/* Printed board (PDF) */
const REPORT = {
  company: 'BBS HEALTH MATRIX',
  title: 'Dialysis Bed & Machine Allocation',
  printed: 'Printed:',
  filters: 'Date: {date}   |   Shift: {shift}   |   Zone: {zone}   |   Status: {status}',
  stations: 'Live Station Layout',
  stationCols: ['Sub-Ward', 'Floor', 'Bed / Station', 'Status', 'Patient / Note'],
  sessions: 'Scheduled Sessions',
  page: 'Page {p} of {n}',
  footer: '(c) 2026 Design and Developed by BBS HealthMatrix',
}

/* Kept in the browser */
const STORE = {
  mapping: 'hims_dialysis_bed_mapping',
  machines: 'hims_dialysis_machines',
  allocations: 'hims_dialysis_allocations',
}

const SUB_WARDS = ['HDU', 'ICU', 'Private AC Room', 'tt']

/* Existing HIMS beds (status: Available / Occupied / Maintenance) */
const BEDS = [
  { code: '1', name: 'BED-01', ward: 'HDU', floor: '1ST FLOOR', status: 'Occupied', patient: 'Mr. UZAIR KHAN', adm: 'I-2026/000006' },
  { code: '2', name: 'BED-02', ward: 'HDU', floor: '1ST FLOOR', status: 'Occupied', patient: 'Mr. UZAIR KHAN', adm: 'I-2026/000006' },
  { code: '3', name: 'BED-03', ward: 'HDU', floor: '1ST FLOOR', status: 'Occupied', patient: 'MR. ABC', adm: 'I-2026/000005' },
  { code: '4', name: 'BED-04', ward: 'HDU', floor: '1ST FLOOR', status: 'Occupied', patient: 'Mr. HUSAIN', adm: 'I-2026/000008' },
  { code: '5', name: 'BED-05', ward: 'HDU', floor: '1ST FLOOR', status: 'Occupied', patient: 'Mr. UZAIR KHAN', adm: 'I-2026/000007' },
  { code: '6', name: 'BED-06', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '7', name: 'BED-07', ward: 'HDU', floor: '1ST FLOOR', status: 'Maintenance' },
  { code: '8', name: 'BED-08', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '9', name: 'BED-09', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '10', name: 'BED-10', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '11', name: 'BED-11', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '12', name: 'BED-12', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '13', name: 'BED-13', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '14', name: 'HDU 1', ward: 'HDU', floor: '1ST FLOOR', status: 'Available' },
  { code: '15', name: 'PR-01', ward: 'Private AC Room', floor: '2ND FLOOR', status: 'Available' },
  { code: '16', name: 'PR-02', ward: 'Private AC Room', floor: '2ND FLOOR', status: 'Available' },
  { code: '18', name: 'L-01', ward: 'ICU', floor: '1ST FLOOR', status: 'Occupied', patient: 'MR. WASEEM', adm: 'E-2026/000001' },
  { code: '19', name: 'L-02', ward: 'ICU', floor: '1ST FLOOR', status: 'Occupied', patient: 'Mr. AFDFDSF', adm: 'E-2026/000002' },
  { code: '20', name: 'L-03', ward: 'ICU', floor: '1ST FLOOR', status: 'Available' },
  { code: '21', name: 'L-04', ward: 'ICU', floor: '1ST FLOOR', status: 'Available' },
  { code: '22', name: 'L-05', ward: 'ICU', floor: '1ST FLOOR', status: 'Available' },
  { code: '23', name: 'L-06', ward: 'ICU', floor: '1ST FLOOR', status: 'Available' },
  { code: '24', name: 'T-01', ward: 'tt', floor: '1ST FLOOR', status: 'Available' },
  { code: '25', name: 'T-02', ward: 'tt', floor: '1ST FLOOR', status: 'Available' },
  { code: '26', name: 'ICU-01', ward: 'ICU', floor: '1ST FLOOR', status: 'Occupied', patient: 'MR. RAFEY', adm: 'W-2026/000003' },
]

/* Beds already mapped for dialysis (key = bed code) */
const MAPPING_DEFAULT = {
  8: { isolation: false }, 9: { isolation: false }, 10: { isolation: false }, 11: { isolation: false },
  12: { isolation: false }, 13: { isolation: false }, 14: { isolation: false },
  26: { isolation: false }, 18: { isolation: false },
  24: { isolation: false }, 25: { isolation: false },
}

const MACHINES = [
  { code: '11111', name: 'MACHINE 1', serial: '23232323', model: '23323', manufacturer: '23232323', area: 'HDU', status: 'Active', lastService: '2026-08-19', nextService: '2026-08-29', active: true, isolation: false, isolationType: '', remarks: '' },
  { code: '23232', name: '232323', serial: '232323', model: '232323', manufacturer: '', area: 'ICU', status: 'Active', lastService: '', nextService: '2026-08-20', active: true, isolation: false, isolationType: '', remarks: '' },
  { code: 'HD-01', name: 'Hemodialysis Machine 01', serial: '', model: '', manufacturer: '', area: 'HDU', status: 'Active', lastService: '', nextService: '', active: true, isolation: false, isolationType: '', remarks: '' },
  { code: 'HD-02', name: 'Hemodialysis Machine 02', serial: 'HD02-SN-001', model: 'HD MODEL 02', manufacturer: '', area: 'HDU', status: 'Active', lastService: '', nextService: '', active: true, isolation: false, isolationType: '', remarks: '' },
]

/* Sample scheduled sessions.
   No "date" = scheduled for today, so the board always has sessions to try.
   bed / machine = allocation already made. */
const KK = 'KISHOR KUMAR (NEPHRO)'
const SESSIONS = [
  { id: 'bs1', shift: 'Morning', time: '08:00', mr: '2026/000004', patient: 'Mr. MEHTA', dialysis: 'Hemodialysis', doctor: KK, bed: '8', machine: 'HD-01' },
  { id: 'bs2', shift: 'Morning', time: '09:30', mr: '2026/000002', patient: 'Mr. SATTAR', dialysis: 'Hemodialysis', doctor: KK, bed: '', machine: '' },
  { id: 'bs3', shift: 'Evening', time: '14:00', mr: '2026/000003', patient: 'Mr. SHAREEF', dialysis: 'Hemodialysis', doctor: KK, bed: '', machine: '' },
  { id: 'bs4', shift: 'Evening', time: '16:00', mr: '2026/000001', patient: 'Mr. UXAIR KHAN', dialysis: 'Peritoneal Dialysis', doctor: KK, bed: '', machine: '' },
  { id: 'bs5', shift: 'Night', time: '23:00', mr: '2026/000006', patient: 'Mr. ISMAIL', dialysis: 'Peritoneal Dialysis', doctor: KK, bed: '24', machine: '23232' },
]

const ICONS = {
  userPlus: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  userCheck: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M16 11l2 2 4-4'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  bedUser: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  server: ['M4 4h16v6H4z', 'M4 14h16v6H4z', 'M8 7h.01', 'M8 17h.01'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  printer: ['M7 9V3h10v6', 'M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  filter: ['M4 5h16l-6 8v6l-4 2v-8z'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  chair: ['M7 11V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6', 'M5 11h14v4H5z', 'M7 15v5', 'M17 15v5'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  grid: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  calendarX: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4', 'M10 13l4 4', 'M14 13l-4 4'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  plus: ['M12 5v14', 'M5 12h14'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  unlink: ['M9 15l6-6', 'M11 6l1-1a5 5 0 0 1 7 7l-1 1', 'M13 18l-1 1a5 5 0 0 1-7-7l1-1'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, STATUSES, STATS, LAYOUT, SESSIONS_CARD, ALLOCATE, MAPPING, MACHINE,
  MACHINE_STATUSES, MSG, REPORT, STORE, SUB_WARDS, BEDS, MAPPING_DEFAULT, MACHINES, SESSIONS, ICONS,
}
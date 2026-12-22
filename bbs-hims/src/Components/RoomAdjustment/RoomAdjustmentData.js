/* Room Adjustment (Wards > I.P.D Services > Room Adjustment) */
const PAGE = {
  eyebrow: 'WARDS · I.P.D SERVICES',
  title: 'Room Adjustment',
}

/* Header counters: patients with saved adjustments (by admission date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'Patient Room Details',
  name: 'Patient Name',
  relative: 'Relative Name',
  mr: 'M.R No',
  ipd: 'I.P.D No',
  save: 'Save - Update',
  clear: 'Clear',
}

const BEDS_TABLE = {
  columns: ['S. No.', 'Floor', 'Bed Date', 'Ward', 'Sub Ward', 'Bed', 'Assigned', 'Adjustment'],
  empty: 'Select a patient to load bed details.',
  yes: 'Yes',
  no: 'No',
  minus: 'Decrease',
  plus: 'Increase',
}

/* Select I.P.D No popup */
const SEARCH = {
  title: 'Select I.P.D No',
  close: 'Close',
  category: 'IPD Category',
  from: 'From Date',
  to: 'To Date',
  search: 'Search',
  searchPh: 'Patient no, MR no or name',
  columns: ['Action', 'Patient No', 'M.R.No', 'Patient Name', 'Relative Name', 'Age', 'Phone', 'Panel'],
  empty: 'No I.P.D No records found.',
  select: 'Select',
  footer: 'BBS HealthMatrix',
}

/* IPD category buttons */
const TYPES = [
  { key: 'ipd', label: 'IPD', icon: 'bed' },
  { key: 'er', label: 'ER', icon: 'ambulance' },
  { key: 'welfare', label: 'WELFARE', icon: 'hand' },
  { key: 'dental', label: 'DENTAL', icon: 'tooth' },
]

const DIALOG = {
  saved: 'Bed adjustments saved successfully.',
  ok: 'OK',
}

/* Saved adjustments are kept in the browser */
const STORE = 'hims_room_adjustments'

/* Admitted patients (admitted = yyyy-mm-dd) and their beds (date = "yyyy-mm-dd hh:mm", 24 hour) */
const PATIENTS = [
  {
    type: 'ipd', ipdNo: 'I-2026/000008', mrNo: '2026/000106', name: 'Mr. HUSAIN', relative: 'S/O KHAN', age: '25 YEARS', phone: '03000000000', panel: 'HOSPITAL PATIENT', admitted: '2026-10-19',
    beds: [{ floor: '1ST FLOOR', date: '2026-10-23 02:10', ward: 'Gynea and Obstetrics', subWard: 'HDU', bed: 'BED-04', assigned: true }],
  },
  {
    type: 'ipd', ipdNo: 'I-2026/000007', mrNo: '2026/000110', name: 'Mr. UZAIR KHAN', relative: 'S/O ARIF KHAN', age: '22 YEARS', phone: '03214897897', panel: 'PIA', admitted: '2026-10-19',
    beds: [{ floor: '1ST FLOOR', date: '2026-10-19 12:31', ward: 'Gynea and Obstetrics', subWard: 'HDU', bed: 'BED-05', assigned: true }],
  },
  {
    type: 'ipd', ipdNo: 'I-2026/000006', mrNo: '2026/000110', name: 'Mr. UZAIR KHAN', relative: 'S/O ARIF KHAN', age: '22 YEARS', phone: '03214897897', panel: 'HOSPITAL PATIENT', admitted: '2026-10-12',
    beds: [
      { floor: '1ST FLOOR', date: '2026-10-12 10:15', ward: 'Gynea and Obstetrics', subWard: 'HDU', bed: 'BED-01', assigned: false },
      { floor: '1ST FLOOR', date: '2026-10-14 09:40', ward: 'Gynea and Obstetrics', subWard: 'HDU', bed: 'BED-02', assigned: true },
    ],
  },
  {
    type: 'ipd', ipdNo: 'I-2026/000005', mrNo: '2026/000033', name: 'Mr. ABC', relative: 'S/O XYZ', age: '22 YEARS', phone: '03215648978', panel: 'HOSPITAL PATIENT', admitted: '2026-10-03',
    beds: [{ floor: '1ST FLOOR', date: '2026-10-03 16:20', ward: 'Gynea and Obstetrics', subWard: 'HDU', bed: 'BED-03', assigned: true }],
  },
]

const ICONS = {
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-3a3 3 0 0 0-3-3h-7v6', 'M7 11h.01'],
  ambulance: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7', 'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8.5 9v4', 'M6.5 11h4'],
  hand: ['M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M4 20l4-4h5a2 2 0 0 0 0-4h-3', 'M15 14l4-2'],
  tooth: ['M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 5 2 8 .5 3 1 5.5 2.5 5.5S9.5 17 12 17s2.5 4 4.5 4 2-2.5 2.5-5.5c.5-3 2-5 2-8C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  minus: ['M5 12h14'],
  plus: ['M12 5v14', 'M5 12h14'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, ECG, FORM, BEDS_TABLE, SEARCH, TYPES, DIALOG, STORE, PATIENTS, ICONS }
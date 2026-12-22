const PAGE = {
  eyebrow: 'MANAGEMENT · PANEL MANAGEMENT',
  title: 'Panel Setup',
}

const COUNTERS = [
  { key: 'total', label: 'PANELS' },
  { key: 'locked', label: 'LOCKED' },
]

const FORM_TEXT = {
  title: 'Panel Information',
  save: 'Save',
  saving: 'Saving...',
  clear: 'Clear',
  requiredNote: 'required',
}

/* Form fields. The panel code is made by the database and never shown.
   Only Panel Name and Cash Mode are required (sir's rule).
   maxLength = the HIMS_PANEL column size (phones are 11 after the ALTER). */
const FIELD_ROWS = [
  {
    id: 'row1',
    layout: 'two',
    fields: [
      { name: 'name', label: 'Panel Name', type: 'text', required: true, maxLength: 100 },
      { name: 'mode', label: 'Cash Mode', required: true, placeholder: 'Select Mode', options: ['Cash', 'Credit', 'Panel'] },
    ],
  },
  {
    id: 'row2',
    layout: 'two',
    fields: [
      { name: 'address1', label: 'Address 1', type: 'text', maxLength: 30 },
      { name: 'address2', label: 'Address 2', type: 'text', maxLength: 30 },
    ],
  },
  {
    id: 'row3',
    layout: 'two',
    fields: [
      { name: 'phone1', label: 'Phone 1', type: 'tel', maxLength: 11 },
      { name: 'phone2', label: 'Phone 2', type: 'tel', maxLength: 11 },
    ],
  },
  {
    id: 'row4',
    layout: 'two',
    fields: [
      { name: 'discIpd', label: 'Discount For IPD %', type: 'number', mono: true },
      { name: 'discOpd', label: 'Discount For OPD %', type: 'number', mono: true },
    ],
  },
  {
    id: 'row5',
    layout: 'two',
    fields: [
      { name: 'abbreviation', label: 'Abbreviation', type: 'text', maxLength: 50 },
      { name: 'spec', label: 'SPEC', placeholder: 'Select', options: ['Y', 'N'] },
    ],
  },
]

const EMPTY_FORM = {
  mode: '',
  name: '',
  abbreviation: '',
  address1: '',
  address2: '',
  phone1: '',
  phone2: '',
  discIpd: '0',
  discOpd: '0',
  spec: '',
}

const TABLE_TEXT = {
  title: 'Panel List',
  hint: 'PANELS',
  select: 'Select',
  lock: 'Lock',
  unlock: 'Unlock',
  active: 'Active',
  deactive: 'Deactive',
  empty: 'No panels added yet.',
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  saveMsg: 'Are you sure to save this panel?',
  updateMsg: 'Are you sure to update this panel?',
  lockTitle: 'Lock Panel?',
  lockMsg: 'This panel will become Deactive.',
  unlockTitle: 'Unlock Panel?',
  unlockMsg: 'This panel will become Active.',
  nameLabel: 'PANEL NAME',
  yes: 'Yes',
  no: 'No',
}

const COLUMNS = ['SELECT', 'LOCK', 'PANEL NAME', 'DISC/IPD %', 'DISC/OPD %', 'SPEC', 'MODE', 'STATUS']

/* ---------- Backend (bbs-hims-api) ---------- */
const API = {
  panels: '/api/panels',
}

const MSG = {
  saved: 'Panel saved successfully.',
  updated: 'Panel updated successfully.',
  locked: 'Panel locked successfully. Status is Deactive.',
  unlocked: 'Panel unlocked successfully. Status is Active.',
  fillIn: 'Please fill in:',
  badDiscount: 'Discount must be a whole number from 0 to 100.',
  failed: 'Could not reach the server. Please make sure the backend is running.',
  notApi: 'The page could not reach the backend API. Please check the /api proxy in vite.config.js and restart the React site.',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
}

export { PAGE, COUNTERS, FORM_TEXT, FIELD_ROWS, EMPTY_FORM, TABLE_TEXT, CONFIRM_TEXT, COLUMNS, API, MSG, ICONS }
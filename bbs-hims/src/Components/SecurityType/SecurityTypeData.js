const PAGE = {
  eyebrow: 'SECURITY · SECURITY TYPE',
  title: 'Security Type',
}

const COUNTERS = [
  { key: 'types', label: 'TYPES' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Security Type Entry',
  editing: 'Editing: Code',
  label: 'Type Name',
  placeholder: 'Enter Security Type Name',
  save: 'Save',
  update: 'Update',
  clear: 'Clear Form',
  required: 'Please enter security type name.',
  duplicate: 'This security type already exists.',
  /* Shown when the backend cannot be reached or does not answer */
  failed: 'Could not save. Please try again.',
  loadFailed: 'Security types could not be loaded. Please refresh the page.',
}

const TABLE_TEXT = {
  title: 'Security Type Records',
  empty: 'No security types found.',
  active: 'Active',
  inactive: 'Inactive',
  lockHint: 'Click to lock',
  unlockHint: 'Click to unlock',
  editHint: 'Edit',
}

const COLUMNS = [
  { key: 'code', label: 'CODE' },
  { key: 'name', label: 'TYPE NAME' },
  { key: 'status', label: 'STATUS' },
  { key: 'action', label: 'ACTION' },
]

const DIALOG_TEXT = {
  ok: 'OK',
  locked: {
    title: 'Status Changed',
    message: 'Security Type locked successfully.',
  },
  unlocked: {
    title: 'Status Changed',
    message: 'Security Type unlocked successfully.',
  },
}

const CONFIRM_TEXT = {
  title: 'Are you sure?',
  lockMsg: 'Are you sure to lock this security type?',
  unlockMsg: 'Are you sure to unlock this security type?',
  saveMsg: 'Are you sure to save this security type?',
  updateMsg: 'Are you sure to update this security type?',
  nameLabel: 'TYPE NAME',
  yes: 'Yes',
  no: 'No',
}

/* Backend: the security types of the logged-in user's hospital / location (HIMS_SEC_TYPE) */
const API = {
  types: '/api/security-types',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  shield: ['M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z', 'M9 12l2 2 4-4'],
  list: ['M8 6h12', 'M8 12h12', 'M8 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  power: ['M12 3v9', 'M6.4 6.4a8 8 0 1 0 11.2 0'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  check: 'M5 12.5l4.5 4.5L19 7',
}

export { PAGE, COUNTERS, FORM_TEXT, TABLE_TEXT, COLUMNS, DIALOG_TEXT, CONFIRM_TEXT, API, ICONS }
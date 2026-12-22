const PAGE = {
  eyebrow: 'MANAGEMENT · ITEMS MANAGEMENT',
  title: 'Item Setup',
}

const COUNTERS = [
  { key: 'total', label: 'ITEMS' },
  { key: 'active', label: 'ACTIVE' },
]

const FORM_TEXT = {
  title: 'Item Setup',
  section: 'Item Information',
  editing: 'Editing: Code',
  autoCode: 'Auto',
  namePlaceholder: 'Enter item name',
  genericPlaceholder: 'Enter generic name',
  ratePlaceholder: '0.00',
  save: 'Save',
  update: 'Update',
  clear: 'Clear',
  requiredNote: 'required',
}

const LABELS = {
  code: 'Item Code',
  name: 'Item Name',
  generic: 'Generic Name',
  rate: 'Item Rate',
  active: 'Active',
}

const ACTIVE_OPTIONS = ['Yes', 'No']

const STATUS_FILTERS = ['All', 'Active', 'Inactive']

const EMPTY_FORM = { code: '', name: '', generic: '', rate: '0.00', active: 'Yes' }

const LIST_TEXT = {
  title: 'Item List',
  section: 'Search Items',
  hint: 'ITEMS',
  searchLabel: 'Search',
  searchPlaceholder: 'Item code / item name / generic name',
  statusLabel: 'Status',
  search: 'Search',
  active: 'Active',
  inactive: 'Inactive',
  editHint: 'Edit',
  deleteHint: 'Deactivate',
  empty: 'No items found.',
  showing: 'Showing',
  to: 'to',
  of: 'of',
  entries: 'entries',
}

const COLUMNS = ['S.NO', 'ITEM CODE', 'ITEM NAME', 'GENERIC NAME', 'ITEM RATE', 'STATUS', 'ACTION']

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  nameRequired: 'Item name is required.',
  rateRequired: 'Item rate is required.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this item?',
  updateMsg: 'Are you sure to update this item?',
  deactivateTitle: 'Deactivate Item?',
  deactivateMsg: 'This item will be marked inactive.',
  nameLabel: 'ITEM NAME',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

const RECORDS = [
  { code: 10001, name: 'Panadol', generic: 'Paracetamol', rate: 100, active: true },
  { code: 10002, name: 'Sofvasc 5mg', generic: 'Amplodin Besylate', rate: 435, active: true },
  { code: 10003, name: 'EXTOR 5/80', generic: 'AVSAR 5/80', rate: 655, active: true },
  { code: 10004, name: 'x', generic: '', rate: 0, active: true },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  box: ['M12 3l8 4.5v9L12 21l-8-4.5v-9z', 'M12 12l8-4.5', 'M12 12v9', 'M12 12L4 7.5'],
  list: ['M8 6h12', 'M8 12h12', 'M8 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  ACTIVE_OPTIONS,
  STATUS_FILTERS,
  EMPTY_FORM,
  LIST_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
}
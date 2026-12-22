const PAGE = {
  eyebrow: 'SECURITY · DEPARTMENT RIGHTS',
  title: 'OPD Department Assign Users',
}

const COUNTERS = [
  { key: 'departments', label: 'DEPARTMENTS' },
  { key: 'assigned', label: 'ASSIGNED' },
]

const FORM_TEXT = {
  title: 'OPD Department Assign Users',
  search: 'Search...',
  noMatch: 'No results found',
  departmentLabel: 'Department',
  departmentSearch: 'Search department name...',
}

const SELECTS = [
  { key: 'module', label: 'Module', placeholder: '----- Select Module -----' },
  { key: 'user', label: 'User', placeholder: '----- Select User -----' },
]

/* Backend: users, OPD departments (HIMS_OPD_DEPART) and assigning one (Module = the user's User Type) */
const API = {
  users: '/api/department-rights/users',
  departments: '/api/department-rights/departments',
}

const TABLE_TEXT = {
  selectUser: 'Please select a user to load the access list.',
  noMatch: 'No department matches your search.',
  assignedHint: 'DEPARTMENTS',
  assignedBadge: 'ASSIGNED',
  assign: 'Assign',
  remove: 'Remove',
}

const COLUMNS = [
  { key: 'name', label: 'DEPARTMENT NAME' },
  { key: 'action', label: 'ACTION' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  chevDown: 'M6 9l6 6 6-6',
  chevUp: 'M6 15l6-6 6 6',
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
}

export { PAGE, COUNTERS, FORM_TEXT, SELECTS, API, TABLE_TEXT, COLUMNS, ICONS }
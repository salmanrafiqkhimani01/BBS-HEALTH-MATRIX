/* Ward Rights (Master Setups > Security > Wards Rights) */
const PAGE = {
  eyebrow: 'SECURITY · WARDS RIGHTS',
  title: 'Ward Rights Record',
}

/* Header counters: all wards, and wards allowed for the selected user */
const COUNTERS = [
  { key: 'wards', label: 'WARDS' },
  { key: 'allowed', label: 'ALLOWED' },
]

const FORM_TEXT = {
  title: 'Ward Rights Management',
  editing: 'Editing:',
  module: 'Module',
  modulePlaceholder: '----- Select Module -----',
  user: 'User',
  userPlaceholder: '----- Select User -----',
  ward: 'Ward',
  wardSearch: 'Search ward or department...',
  noMatch: 'No results found',
}

const TABLE_TEXT = {
  empty: 'Please select a user to load the access list.',
  noWards: 'No ward found.',
  allowed: 'Allowed',
  noAccess: 'No access',
}

const COLUMNS = [
  { key: 'department', label: 'SERVICE / DEPARTMENT' },
  { key: 'ward', label: 'WARD NAME' },
  { key: 'allow', label: 'ALLOW' },
]

/* Backend: users (Module = User Type, no Admin), wards with this user's rights, and saving one right */
const API = {
  users: '/api/ward-rights/users',
  wards: '/api/ward-rights/wards',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21a7 7 0 0 1 14 0', 'M16 3.5a4 4 0 0 1 0 7', 'M18 14a6 6 0 0 1 4 7'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  chevron: ['M6 9l6 6 6-6'],
}

export { PAGE, COUNTERS, FORM_TEXT, TABLE_TEXT, COLUMNS, API, ICONS }
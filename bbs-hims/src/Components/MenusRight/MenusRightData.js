const PAGE = {
  eyebrow: 'SECURITY · MENUS RIGHT',
  title: 'Rights Record',
}

const COUNTERS = [
  { key: 'menus', label: 'SCREENS' },
  { key: 'allowed', label: 'ALLOWED' },
]

const FORM_TEXT = {
  title: 'User Rights Management',
  editing: 'Editing:',
  search: 'Search...',
  noMatch: 'No results found',
  clearValue: 'Clear selection',
  menuLabel: 'Menu',
  menuSearch: 'Search menu name...',
}

const SELECTS = [
  { key: 'module', label: 'Module', placeholder: '----- Select Module -----' },
  { key: 'user', label: 'User', placeholder: '----- Select User -----' },
]

/* Backend: users, screens and saving one right (Module = the user's User Type) */
const API = {
  users: '/api/menu-rights/users',
  menus: '/api/menu-rights/menus',
}

const TABLE_TEXT = {
  selectUser: 'Please select a user to load the access list.',
  noMatch: 'No menu matches your search.',
  insert: 'Insert',
  on: 'Allowed',
  off: 'No access',
}

const COLUMNS = [
  { key: 'group', label: 'MODULE GROUP' },
  { key: 'name', label: 'MENU / SCREEN NAME' },
  { key: 'insert', label: 'INSERT' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  chevDown: 'M6 9l6 6 6-6',
  chevUp: 'M6 15l6-6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  userShield: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 11-5.7', 'M18 13l4 1.5v3c0 2.3-1.7 3.8-4 4.5-2.3-.7-4-2.2-4-4.5v-3z'],
}

export { PAGE, COUNTERS, FORM_TEXT, SELECTS, API, TABLE_TEXT, COLUMNS, ICONS }
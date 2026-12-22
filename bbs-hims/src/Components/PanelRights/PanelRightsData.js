/* Panel Rights (Master Setups > Security > Panels Rights) */
const PAGE = {
  eyebrow: 'SECURITY · PANELS RIGHTS',
  title: 'Panel Rights Record',
}

/* Header counters: all panels, and panels allowed for the selected user */
const COUNTERS = [
  { key: 'panels', label: 'PANELS' },
  { key: 'allowed', label: 'ALLOWED' },
]

const FORM_TEXT = {
  title: 'Panel Rights Management',
  editing: 'Editing:',
  module: 'Module',
  modulePlaceholder: '----- Select Module -----',
  user: 'User',
  userPlaceholder: '----- Select User -----',
  panel: 'Panel',
  panelSearch: 'Search panel...',
  noMatch: 'No results found',
}

const TABLE_TEXT = {
  empty: 'Please select a user to load the access list.',
  noPanels: 'No panel found.',
  allowed: 'Allowed',
  noAccess: 'No access',
}

const COLUMNS = [
  { key: 'panel', label: 'PANEL NAME' },
  { key: 'allow', label: 'ALLOW' },
]

/* Backend: users (Module = User Type, no Admin), panels with this user's rights, and saving one right */
const API = {
  users: '/api/panel-rights/users',
  panels: '/api/panel-rights/panels',
}

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21a7 7 0 0 1 14 0', 'M16 3.5a4 4 0 0 1 0 7', 'M18 14a6 6 0 0 1 4 7'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  chevron: ['M6 9l6 6 6-6'],
}

export { PAGE, COUNTERS, FORM_TEXT, TABLE_TEXT, COLUMNS, API, ICONS }
const PAGE = {
  eyebrow: 'E.H.I.M.S · PATIENT TOKEN SYSTEM · QUEUE MANAGEMENT',
  title: 'Queue Management',
  subtitle: 'Live patient queue overview',
  live: 'LIVE',
}

/* Four count boxes for today (status = which tokens are counted) */
const STATS = [
  { key: 'waiting', label: 'Waiting', status: 'waiting' },
  { key: 'called', label: 'Called', status: 'called' },
  { key: 'serving', label: 'Serving', status: 'serving' },
  { key: 'completed', label: 'Completed', status: 'completed' },
]

const STATUS_LABELS = {
  waiting: 'Waiting',
  called: 'Called',
  serving: 'Serving',
  hold: 'Hold',
  completed: 'Completed',
  skipped: 'Skipped',
  cancelled: 'Cancelled',
}

const TABLE = {
  title: "Today's Queue",
  refresh: 'Refresh',
  columns: ['Token', 'Patient', 'Department', 'Doctor', 'Counter / Room', 'Status', 'Wait', 'Action'],
  empty: 'No queue data.',
  minutes: 'min',
  hours: 'h',
}

/* Row buttons (same as Token Management). Hold / Skip for active tokens, Restore for tokens on hold */
const ACTIONS = {
  hold: 'Hold',
  restore: 'Restore',
  skip: 'Skip',
  console: 'Open Doctor / Counter Console',
  active: ['waiting', 'called', 'serving'],
  result: { hold: 'hold', restore: 'waiting', skip: 'skipped' },
}
const CONSOLE_PATH = '/ehims/doctor-counter-console'

/* {action} is replaced with HOLD, RESTORE or SKIP */
const CONFIRM = {
  title: '{action} token?',
  text: 'The token queue status will be updated.',
  yes: 'Yes, continue',
  cancel: 'Cancel',
}

const TOAST = {
  updated: 'Token {token} status updated',
  refreshed: 'Queue refreshed',
}

/* Shared token list name (the same as in Token Management and the Console).
   The starting tokens come from TokenManagementData. The list reloads by itself every REFRESH_SECONDS */
const TOKEN_STORE = 'hims_tokens'
const REFRESH_SECONDS = 30

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  queue: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  pause: ['M8 5v14', 'M16 5v14'],
  undo: ['M9 14L4 9l5-5', 'M4 9h11a5 5 0 0 1 0 10h-3'],
  forward: ['M4 6l7 6-7 6z', 'M13 6l7 6-7 6z'],
  monitor: ['M3 4h18v12H3z', 'M8 20h8', 'M12 16v4'],
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14', 'M12 17h.01'],
}

export { PAGE, STATS, STATUS_LABELS, TABLE, ACTIONS, CONSOLE_PATH, CONFIRM, TOAST, TOKEN_STORE, REFRESH_SECONDS, ICONS }
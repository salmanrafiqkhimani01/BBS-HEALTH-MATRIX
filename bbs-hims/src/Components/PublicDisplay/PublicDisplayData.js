/* ---------- Header (same as the other pages) ---------- */
const PAGE = {
  eyebrow: 'E.H.I.M.S · PATIENT TOKEN SYSTEM · PUBLIC DISPLAY',
  title: 'Patient Token System',
}

/* Header counters for today */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'waiting', label: 'WAITING' },
  { key: 'rooms', label: 'IN ROOMS' },
]

/* ---------- Control bar under the header ---------- */
const HEADER = {
  ticker: 'Please keep your token visible and proceed when called',
  auto: 'AUTO',
  enableVoice: 'Enable Voice',
    voiceOff: 'Voice Off',
  inactive: 'This display is turned off in Token Configuration',
  fullScreen: 'Full Screen',
  exitFullScreen: 'Exit Full Screen',
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ---------- Now calling (latest call) ---------- */
const NOW_CALLING = {
  eyebrow: 'LATEST PATIENT CALL',
  title: 'NOW CALLING',
  ready: 'READY',
  calling: 'CALLING',
  tokenLabel: 'TOKEN NUMBER',
  liveCall: 'LIVE CALL',
  noToken: '---',
  proceedLabel: 'PLEASE PROCEED TO',
  waitingText: 'Waiting for next call',
  department: 'DEPARTMENT',
  consultant: 'CONSULTANT',
}

/* ---------- Rooms with a called / serving patient ---------- */
const ROOM_BOARD = {
  eyebrow: 'LIVE ROOM BOARD',
  title: 'CURRENTLY CALLED',
  rooms: 'ROOMS',
  emptyTitle: 'No active room calls',
  emptyText: 'Called patients will appear here automatically.',
  serving: 'SERVING',
  called: 'CALLED',
}

/* ---------- Waiting patients ---------- */
const UP_NEXT = {
  eyebrow: 'PATIENT WAITING LOUNGE',
  title: 'UP NEXT',
  waiting: 'Waiting',
  empty: 'Queue is clear',
}

/* ---------- Announcement bar. {token} and {room} are filled in for the latest call ---------- */
const ANNOUNCEMENT = {
  englishLabel: 'ENGLISH ANNOUNCEMENT',
  urduLabel: 'اردو اعلان',
  englishIdle: 'Please keep your token ready. You will be called shortly.',
  urduIdle: 'براہ کرم اپنا ٹوکن تیار رکھیں۔ آپ کا نمبر جلد پکارا جائے گا۔',
  englishCall: 'Token number {token}, please proceed to {room}.',
  urduCall: 'ٹوکن نمبر {token}، براہ کرم {room} میں تشریف لائیں۔',
}

/* ---------- Footer ---------- */
const FOOTER = {
  legends: [
    { key: 'ready', label: 'Keep Token Ready' },
    { key: 'proceed', label: 'Proceed When Called' },
    { key: 'queue', label: 'Please Maintain Queue' },
  ],
  brand: 'BBS HealthMatrix',
  updated: 'Updated:',
}

/* Shared token list name (the same as Token Management, Queue Management and the Console).
   The starting tokens come from TokenManagementData. The screen reloads every REFRESH_SECONDS */
const TOKEN_STORE = 'hims_tokens'
const REFRESH_SECONDS = 5

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  speaker: ['M4 9v6h4l5 4V5L8 9z', 'M16 9a4 4 0 0 1 0 6', 'M19 6a8 8 0 0 1 0 12'],
  door: ['M6 3h12v18H6z', 'M14 12h.01', 'M3 21h18'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M17 4a3.5 3.5 0 0 1 0 7', 'M19 14a6 6 0 0 1 3 7'],
  check: ['M5 12l5 5L20 7'],
  expand: ['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5'],
}

export { PAGE, COUNTERS, HEADER, DAYS, MONTHS, NOW_CALLING, ROOM_BOARD, UP_NEXT, ANNOUNCEMENT, FOOTER, TOKEN_STORE, REFRESH_SECONDS, ICONS }
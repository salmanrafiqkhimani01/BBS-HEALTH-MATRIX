const PAGE = {
  eyebrow: 'E.H.I.M.S · PATIENT TOKEN SYSTEM · DOCTOR / COUNTER CONSOLE',
  title: 'Doctor / Counter Console',
  subtitle: 'Room-wise calling with a live department patient queue',
  live: 'LIVE QUEUE',
}

const SELECT = {
  label: 'Select Department Room / Counter',
  placeholder: 'Select Counter / Room',
}

const BUTTONS = {
  callNext: 'Call Next',
  refresh: 'Refresh',
}

/* Rooms now come from Token Configuration (Rooms / Counters tab) */

/* Strip shown under the room picker once a room is selected */
const INFO = {
  department: 'Department',
  room: 'Room / Counter',
  routing: 'Consultant Routing',
  waiting: 'Waiting',
}

const CURRENT = {
  title: 'CURRENT PATIENT',
  subtitle: 'Patient currently assigned to this room',
  noToken: '---',
  noPatient: 'No patient called',
  fields: [
    { key: 'mrNo', label: 'MR No' },
    { key: 'department', label: 'Department' },
    { key: 'consultant', label: 'Consultant' },
    { key: 'roomLabel', label: 'Room / Counter' },
  ],
}

/* Message under the patient boxes. {token} is replaced with the token number */
const NOTES = {
  ready: 'Ready for next patient.',
  called: 'Token {token} called. Waiting for the patient to arrive.',
  recalled: 'Token {token} called again.',
  serving: 'Service in progress for token {token}.',
  hold: 'Token {token} put on hold. Ready for next patient.',
  skip: 'Token {token} skipped. Ready for next patient.',
  complete: 'Token {token} completed. Ready for next patient.',
}

/* Buttons under the current patient (tone = colour) */
const PATIENT_ACTIONS = [
  { key: 'recall', label: 'Recall', icon: 'speaker' },
  { key: 'serve', label: 'Start Serving', icon: 'play' },
  { key: 'hold', label: 'Hold', icon: 'pause' },
  { key: 'skip', label: 'Skip', icon: 'forward' },
  { key: 'complete', label: 'Complete', icon: 'check' },
]

/* Spoken when a token is called or recalled (browser voice) */
const ANNOUNCE = 'Token number {token}, please come to {room}.'

const QUEUE = {
  title: 'Live Patient Queue',
  noRoomSub: 'Select a room to view its department queue',
  waiting: 'Waiting',
  noRoomTitle: 'Select Counter / Room',
  noRoomText: 'The eligible patient queue will appear here.',
  clearTitle: 'Queue is clear',
  clearText: 'No eligible waiting patient for this room.',
}

const DIALOG_TEXT = {
  counterTitle: 'Counter Required',
  counterMsg: 'Please select counter / room.',
  busyTitle: 'Patient In Room',
  busyMsg: 'Please complete, hold or skip the current patient first.',
  queueTitle: 'Queue',
  queueMsg: 'No waiting token found for this room / department.',
  ok: 'OK',
}

const TOAST = {
  refreshed: 'Queue refreshed',
}

/* Shared token list name (the same as in Token Management and Queue Management).
   The starting tokens come from TokenManagementData */
const TOKEN_STORE = 'hims_tokens'

const ICONS = {
  doctor: ['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M12 15v4', 'M10 17h4'],
  megaphone: ['M3 10v4h4l7 4V6L7 10z', 'M17 9a4 4 0 0 1 0 6', 'M7 14l1 5h2'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  users: ['M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M2 21a7 7 0 0 1 14 0', 'M17 4a3.5 3.5 0 0 1 0 7', 'M19 14a6 6 0 0 1 3 7'],
  door: ['M6 3h12v18H6z', 'M14 12h.01', 'M3 21h18'],
  check: ['M5 12l5 5L20 7'],
  speaker: ['M4 9v6h4l5 4V5L8 9z', 'M16 9a4 4 0 0 1 0 6', 'M19 6a8 8 0 0 1 0 12'],
  play: ['M7 5l12 7-12 7z'],
  pause: ['M8 5v14', 'M16 5v14'],
  forward: ['M4 6l7 6-7 6z', 'M13 6l7 6-7 6z'],
}

export { PAGE, SELECT, BUTTONS, INFO, CURRENT, NOTES, PATIENT_ACTIONS, ANNOUNCE, QUEUE, DIALOG_TEXT, TOAST, TOKEN_STORE, ICONS }
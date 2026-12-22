const TEXT = {
  eyebrow: 'SECURE SESSION · TIMED OUT',
  title: 'Session Expired',
  message: 'Your session has expired. Please log in again to continue.',
  ok: 'OK, Log In Again',
  leaving: 'Signing out...',
  note: 'For your safety, you were signed out after a period of inactivity.',
}

const LINKS = {
  login: '/login',
  logout: '/api/auth/logout',
}

/* user = the logged-in user (the same key as USER_KEY in LoginData.js, kept in sessionStorage);
   flag = "session expired" mark (sessionStorage); lastCall = time of the last API call (localStorage, all tabs) */
const STORAGE = {
  user: 'hims_user',
  flag: 'hims_session_expired',
  lastCall: 'hims_last_api_call',
}

/* Browser event sent when the session ends */
const EVENT = 'hims:session-expired'

/* A 401 from these calls is a wrong password, a logout or the login page, not an ended session */
const SKIP_URLS = ['/api/auth/login', '/api/auth/logout', '/api/auth/locations']

/* Must be the same as SESSION_MINUTES of the backend (.env, 30 by default) */
const SESSION_MINUTES = 30

/* How often the page checks whether the session time is over */
const CHECK_EVERY_MS = 15000

/* How long the card takes to close before the Login page opens */
const LEAVE_MS = 320

const ICONS = {
  face: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  hour: 'M12 12l3 2',
  minute: 'M12 12V7',
  /* Heartbeat, then a flat line */
  ecg: 'M0 22h40l8-14 10 26 10-30 8 18h124',
  arrow: 'M5 12h14M13 6l6 6-6 6',
}

export { TEXT, LINKS, STORAGE, EVENT, SKIP_URLS, SESSION_MINUTES, CHECK_EVERY_MS, LEAVE_MS, ICONS }
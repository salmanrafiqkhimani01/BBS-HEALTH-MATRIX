/* Login page (full screen, no sidebar) */
const BRAND = {
  name: 'BBS HEALTH MATRIX',
  tagline: 'A COMPLETE HOSPITAL INTELLIGENCE MATRIX',
}

/* ---------- Dark left panel ---------- */
const HERO = {
  eyebrow: 'HIMS · HOSPITAL INFORMATION MANAGEMENT',
  /* One line per item */
  title: ['Every patient,', 'every ward,', 'one place.'],
  modules: ['E.H.I.M.S', 'WARDS', 'L.M.S', 'PSYCHIATRIST', 'MASTER SETUPS'],
  footer: '© 2026 Design and Developed by BBS HealthMatrix',
}

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* ---------- Sign-in form ---------- */
const FORM = {
  eyebrow: 'Secure sign in',
  title: 'Welcome back',
  text: 'Sign in with your HIMS username and password.',
  system: 'System Name',
  systemHint: 'Enter system name',
  systemSearch: 'Load locations',
  location: 'Location',
  locationHint: '-- Select Location --',
  locationWait: 'Search a system name first',
  noLocation: 'No location found',
  username: 'Username',
  usernameHint: 'Enter your username',
  password: 'Password',
  passwordHint: 'Enter your password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  forgot: 'Forgot password?',
  login: 'Login',
  loggingIn: 'Logging in...',
  loading: 'Loading...',
  note: 'Your session ends automatically after inactivity.',
}

/* Popup messages (type: warning = !, error = X, info = i, success = tick) */
const MSG = {
  systemRequired: { type: 'warning', title: 'System Name Required', text: 'Enter a system name before loading locations.' },
  /* Title only: the text comes from the backend */
  systemNotFound: { type: 'error', title: 'System Not Found' },
  loginFailed: { type: 'error', title: 'Authentication Failed' },
  server: { type: 'error', title: 'Server Not Reachable', text: 'Could not reach the server. Please make sure the backend is running.' },
  searchFirst: { type: 'warning', title: 'Locations Not Loaded', text: 'Search the system name first, then select your location.' },
  locationRequired: { type: 'warning', title: 'Location Required', text: 'Please select your location.' },
  usernameRequired: { type: 'warning', title: 'Username Required', text: 'Please enter your username.' },
  passwordRequired: { type: 'warning', title: 'Password Required', text: 'Please enter your password.' },
  forgot: { type: 'info', title: 'Forgot Password', text: 'Please contact the HIMS administrator to reset your password.' },
}

const POPUP = { ok: 'OK' }

/* Small message in the top right corner of the dashboard after login ({name} = the user's name) */
const TOAST = {
  title: 'Login Successful',
  text: 'Welcome back, {name}!',
  close: 'Close message',
  /* How long it stays (milliseconds) */
  duration: 4000,
}

/* Backend (bbs-hims-api) */
const API = {
  locations: '/api/auth/locations',
  login: '/api/auth/login',
}

/* Where to go after login */
const AFTER_LOGIN = '/dashboard'

/* The logged-in user's name and type, for the sidebar (cleared when the browser tab closes) */
const USER_KEY = 'hims_user'

const ICONS = {
  cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  system: ['M7 7h10v10H7z', 'M10 10h4v4h-4z', 'M10 3v4', 'M14 3v4', 'M10 17v4', 'M14 17v4', 'M3 10h4', 'M3 14h4', 'M17 10h4', 'M17 14h4'],
  location: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v3', 'M12 19v3', 'M2 12h3', 'M19 12h3'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  user: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
  lock: ['M6 11h12v10H6z', 'M8 11V8a4 4 0 0 1 8 0v3'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  eyeOff: [
    'M3 3l18 18',
    'M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2',
    'M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6',
    'M9.9 9.9a3 3 0 0 0 4.2 4.2',
  ],
  chevron: ['M6 9l6 6 6-6'],
  check: ['M5 12l5 5 9-10'],
  close: ['M18 6 6 18', 'M6 6l12 12'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  warning: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  error: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  success: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export { BRAND, HERO, ECG, FORM, MSG, POPUP, TOAST, API, AFTER_LOGIN, USER_KEY, ICONS }
/* 404 page (any address that has no page) */
const TEXT = {
  tabTitle: '404 · Page not found',
  eyebrow: 'ERROR · PAGE NOT FOUND',
  title: 'Page not found',
  text: "The page you're looking for may have been moved, deleted, or never existed.",
  login: 'Back to Login',
  back: 'Go back',
  footer: 'BBS HEALTHMATRIX',
}

/* login = the login page; home = Main; logout = the backend call that ends the session */
const LINKS = { login: '/login', home: '/', logout: '/api/auth/logout' }

/* Where the login page saves the logged-in user (same key as the sidebar; cleared on logout) */
const USER_KEY = 'hims_user'

/* tilt = how far the card leans with the mouse (degrees); dotSeconds = one trip of the light on the pulse */
const MOTION = { tilt: 8, dotSeconds: 2.4 }

/* Small dots that float up in the background (left in %, size in px, times in seconds) */
const PARTICLES = [
  { id: 1, left: 6, size: 4, dur: 14, delay: 0 },
  { id: 2, left: 14, size: 3, dur: 18, delay: 4 },
  { id: 3, left: 22, size: 5, dur: 16, delay: 9 },
  { id: 4, left: 31, size: 3, dur: 20, delay: 2 },
  { id: 5, left: 40, size: 4, dur: 15, delay: 11 },
  { id: 6, left: 49, size: 3, dur: 19, delay: 6 },
  { id: 7, left: 58, size: 5, dur: 17, delay: 1 },
  { id: 8, left: 66, size: 3, dur: 21, delay: 8 },
  { id: 9, left: 74, size: 4, dur: 15, delay: 13 },
  { id: 10, left: 82, size: 3, dur: 18, delay: 3 },
  { id: 11, left: 90, size: 5, dur: 16, delay: 10 },
  { id: 12, left: 96, size: 3, dur: 22, delay: 5 },
]

const ICONS = {
  /* Heartbeat line that runs into the plug */
  pulse: 'M0 50h40l10-22 12 44 12-56 10 34h44',
  /* Sparks between the plug and the socket */
  spark: 'M178 36l5-8M181 50h8M178 64l5 8',
  /* Dead (dashed) line after the socket */
  flat: 'M226 50h94',
  login: ['M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3', 'M10 17l5-5-5-5', 'M15 12H4'],
  back: ['M19 12H5', 'M11 18l-6-6 6-6'],
}

export { TEXT, LINKS, USER_KEY, MOTION, PARTICLES, ICONS }
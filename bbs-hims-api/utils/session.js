import { createHmac, timingSafeEqual } from 'node:crypto'

/* Login session kept in a signed cookie (Node's built-in crypto, no extra package).
   The cookie holds who is logged in; the signature stops anyone from changing it. */
const COOKIE = 'hims_session'
const SECRET = process.env.SESSION_SECRET || ''
/* The session ends after this many minutes without using the site */
const MINUTES = Number(process.env.SESSION_MINUTES) || 30
const MAX_AGE = MINUTES * 60 * 1000

const sign = (data) => createHmac('sha256', SECRET).update(data).digest('base64url')

const makeToken = (user) => {
  const body = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + MAX_AGE })).toString('base64url')
  return `${body}.${sign(body)}`
}

const readToken = (token) => {
  if (!token) return null
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const given = Buffer.from(sig)
  const expected = Buffer.from(sign(body))
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString())
    return data.exp > Date.now() ? data : null
  } catch {
    return null
  }
}

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: MAX_AGE,
}

/* Start or renew the session (renewing keeps an active user logged in) */
const setSession = (res, user) => {
  const { exp, ...clean } = user
  res.cookie(COOKIE, makeToken(clean), cookieOptions)
}

const clearSession = (res) => res.clearCookie(COOKIE, { ...cookieOptions, maxAge: undefined })

/* The logged-in user, or null */
const getSession = (req) => {
  const raw = (req.headers.cookie || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
  return readToken(raw ? decodeURIComponent(raw.slice(COOKIE.length + 1)) : null)
}

if (!SECRET) console.warn('SESSION_SECRET is missing in .env: logins will not work until it is set.')

export { setSession, clearSession, getSession }
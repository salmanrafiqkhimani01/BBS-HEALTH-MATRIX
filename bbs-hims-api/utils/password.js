import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/* Password check for the login.
   The users' passwords are saved as plain text (same as the old site), so verifyPassword compares them directly.
   hashPassword is kept for later: if the passwords are ever moved to hashes, the format is s1$<salt>$<hash>
   (48 characters, so it fits the old nvarchar(50) Password column) and verifyPassword already understands it.
   Uses Node's built-in crypto, so no extra package is needed. */
const PREFIX = 's1$'

const hashPassword = (plain) => {
  const salt = randomBytes(9).toString('base64')
  const hash = scryptSync(plain, salt, 24).toString('base64')
  return `${PREFIX}${salt}$${hash}`
}

/* Checks a typed password against the saved one: plain text is compared directly, s1$ hashes are checked */
const verifyPassword = (plain, stored) => {
  if (!stored) return false
  if (!stored.startsWith(PREFIX)) return plain === stored
  const [salt, hash] = stored.slice(PREFIX.length).split('$')
  const saved = Buffer.from(hash, 'base64')
  const typed = scryptSync(plain, salt, saved.length)
  return timingSafeEqual(saved, typed)
}

export { hashPassword, verifyPassword }
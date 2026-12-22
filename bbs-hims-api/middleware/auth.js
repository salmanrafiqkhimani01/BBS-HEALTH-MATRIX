import { sql, getPool } from '../config/db.js'
import { getSession, setSession } from '../utils/session.js'
import { fail } from '../utils/httpError.js'

const PROC_MY_MENUS = 'dbo.HIMS_LOGIN_MENUS_GET'

/* Must be logged in: puts the logged-in user in req.user, otherwise 401 */
const requireLogin = (req, res, next) => {
  const user = getSession(req)
  if (!user) return res.status(401).json({ ok: false, message: 'Please log in again.' })
  req.user = user
  /* Every request renews the session, so it ends only after 30 minutes without using the site */
  setSession(res, user)
  next()
}

/* Must have this page (MenuID in HIMS_MENUS) on Menus Right, otherwise 403.
   Admin users have every page. Use it after requireLogin. */
const requirePage = (menuId, pageName) => async (req, res, next) => {
  const { sysId, locaCode, userId, userType } = req.user
  if (String(userType || '').trim().toLowerCase() === 'admin') return next()
  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Numeric(18, 0), sysId)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .input('U_ID', sql.Int, userId)
    .input('UserType', sql.NVarChar(50), userType || '')
    .execute(PROC_MY_MENUS)
  if (!result.recordset.some((r) => r.MenuID === menuId)) throw fail(403, `You do not have access to ${pageName}.`)
  next()
}

export { requireLogin, requirePage }    
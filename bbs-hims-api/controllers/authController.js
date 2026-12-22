import { sql, getPool } from '../config/db.js'
import { verifyPassword } from '../utils/password.js'
import { setSession, clearSession, getSession } from '../utils/session.js'
import { fail } from '../utils/httpError.js'


/* Stored procedures in the database (see sql/1_login_procedures.sql) */
const PROC_LOCATIONS = 'dbo.HIMS_LOGIN_LOCATIONS_GET'
const PROC_USER = 'dbo.HIMS_LOGIN_USER_GET'
const PROC_MENUS = 'dbo.HIMS_LOGIN_MENUS_GET'

/* Same message as the old site, so nobody can tell which part was wrong */
const WRONG = 'Username, password, or location is incorrect.'

/* What the website keeps about the logged-in user (never the password) */
const toSessionUser = (r) => ({
  sysId: Number(r.SYS_ID),
  locaCode: r.LOCA_CODE,
  userId: r.U_ID,
  firstName: r.FirstName || '',
  lastName: r.LastName || '',
  username: r.UserName,
  userType: r.UserType || '',
  email: r.Email || '',
  department: r.USER_DEPT || null,
})

/* ---------- GET /api/auth/locations?system=BBS : step 1, the system's locations ---------- */
const getLocations = async (req, res) => {
  const name = String(req.query.system ?? '').trim()
  if (!name) throw fail(400, 'Enter a system name before loading locations.')

  const pool = await getPool()
  const result = await pool.request().input('SYS_NAME', sql.NVarChar(100), name).execute(PROC_LOCATIONS)

  if (!result.recordset.length) throw fail(404, 'No system was found with this name. Please check the spelling.')
  const first = result.recordset[0]
  res.json({
    ok: true,
    system: { name: first.SYS_NAME, sysId: Number(first.SYS_ID) },
    locations: result.recordset.map((r) => ({ code: r.LOCA_CODE, name: r.LOCA_NAME })),
  })
}

/* ---------- POST /api/auth/login : step 2, check the user in that system + location ---------- */
const login = async (req, res) => {
  const systemName = String(req.body.systemName ?? '').trim()
  const locaCode = String(req.body.locaCode ?? '').trim()
  const username = String(req.body.username ?? '').trim()
  const password = String(req.body.password ?? '')
  if (!systemName || !locaCode || !username || !password) throw fail(400, 'Please fill in all the fields.')

  

  /* The procedure finds SYS_ID itself from HIMS_LOCATION (never trusted from the page) */
  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_NAME', sql.NVarChar(100), systemName)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .input('USERNAME', sql.NVarChar(50), username)
    .execute(PROC_USER)

  /* Username and password are compared in Node, so capital letters must match exactly
     (SQL Server ignores capital letters). Old data can have the same username twice:
     use the one whose username and password both match. */
  const match = result.recordset.find(
    (r) => String(r.UserName ?? '').trim() === username && verifyPassword(password, r.Password),
  )
    if (!match) throw fail(401, WRONG)
  
  const user = toSessionUser(match)
  setSession(res, user)
  res.json({ ok: true, user })
}

/* ---------- GET /api/auth/me : who is logged in (renews the session) ---------- */
const me = (req, res) => {
  const user = getSession(req)
  if (!user) throw fail(401, 'Please log in again.')
  setSession(res, user)
  const { exp, ...clean } = user
  res.json({ ok: true, user: clean })
}

/* ---------- GET /api/auth/menus : the pages this user may open (for the sidebar) ---------- */
const menus = async (req, res) => {
  const { sysId, locaCode, userId, userType } = req.user
  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Numeric(18, 0), sysId)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .input('U_ID', sql.Int, userId)
    .input('UserType', sql.NVarChar(50), userType || '')
    .execute(PROC_MENUS)

  res.json({
    ok: true,
    /* Admin users see every page */
    isAdmin: String(userType || '').trim().toLowerCase() === 'admin',
    menus: result.recordset.map((r) => ({ id: r.MenuID, parentId: r.ParentID, name: r.MenuName, module: r.Module })),
    /* For the sidebar's user box */
    user: { firstName: req.user.firstName || '', lastName: req.user.lastName || '', username: req.user.username, userType },
  })
}

/* ---------- POST /api/auth/logout ---------- */
const logout = (req, res) => {
  clearSession(res)
  res.json({ ok: true })
}

export { getLocations, login, me, menus, logout }
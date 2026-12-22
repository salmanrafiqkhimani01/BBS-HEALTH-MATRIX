import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'
import { loadRightsUsers } from '../utils/rightsUsers.js'

/* Stored procedures (HIMS_SAVE_USER_DEP already exists in the database from the old site) */
const PROC_DEPARTMENTS = 'dbo.HIMS_HEAD_RIGHTS_GET'
const PROC_SAVE = 'dbo.HIMS_SAVE_USER_DEP'

/* Saved in TERM_ID: the old site saved the computer name, a website cannot read it */
const TERMINAL = 'HIMS-WEB'

/* Every department of this location, with allowed for one user (userId 0 = nobody) */
const loadDepartments = async (pool, { sysId, locaCode }, userId) => {
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, sysId)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .input('U_ID', sql.Int, userId)
    .execute(PROC_DEPARTMENTS)
  return result.recordset.map((r) => ({
    code: String(r.HEAD_CODE).trim(),
    name: String(r.HEAD_NAME ?? '').trim(),
    allowed: Number(r.IsAllowed) === 1,
  }))
}

/* ---------- GET /api/service-rights/users : users of this location (for the Module and User lists) ---------- */
const listUsers = async (req, res) => {
  const pool = await getPool()
  res.json({ ok: true, users: await loadRightsUsers(pool, req.user) })
}

/* ---------- GET /api/service-rights/departments?userId=5 : every department, and which ones this user has ---------- */
const listDepartments = async (req, res) => {
  const userId = Number(req.query.userId ?? 0)
  if (!Number.isInteger(userId) || userId < 0) throw fail(400, 'User not found.')
  const pool = await getPool()
  res.json({ ok: true, departments: await loadDepartments(pool, req.user, userId) })
}

/* ---------- PUT /api/service-rights/departments : allow or remove one department for one user ---------- */
const saveDepartment = async (req, res) => {
  const userId = Number(req.body.userId)
  const headCode = String(req.body.headCode ?? '').trim()
  const allowed = req.body.allowed === true
  if (!Number.isInteger(userId) || userId <= 0) throw fail(400, 'User not found.')
  if (!headCode) throw fail(400, 'Department not found.')

  const pool = await getPool()
  /* The user and the department must both belong to this hospital / location */
  const users = await loadRightsUsers(pool, req.user)
  if (!users.some((u) => u.id === userId)) throw fail(404, 'User not found.')
  const departments = await loadDepartments(pool, req.user, userId)
  if (!departments.some((d) => d.code === headCode)) throw fail(404, 'Department not found.')

  /* Same procedure as the old site: IsActive 1 = allowed, 0 = no access; UserName = who saved it */
  await pool
    .request()
    .input('SysId', sql.Int, req.user.sysId)
    .input('LocaCode', sql.NVarChar(50), req.user.locaCode)
    .input('U_ID', sql.Int, userId)
    .input('HeadCode', sql.NVarChar(100), headCode)
    .input('UserName', sql.NVarChar(100), req.user.username)
    .input('IP_Address', sql.NVarChar(50), String(req.ip || '').slice(0, 50))
    .input('TermID', sql.NVarChar(50), TERMINAL)
    .input('CanView', sql.Int, allowed ? 1 : 0)
    .execute(PROC_SAVE)

  res.json({ ok: true })
}

export { listUsers, listDepartments, saveDepartment }
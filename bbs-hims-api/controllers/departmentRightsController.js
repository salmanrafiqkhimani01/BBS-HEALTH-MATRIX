import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'
import { loadRightsUsers } from '../utils/rightsUsers.js'

/* Stored procedures (HIMS_OPD_DEPART_USERWISE already exists in the database from the old site) */
const PROC_DEPARTMENTS = 'dbo.HIMS_OPD_DEPART_USERWISE'
const PROC_SAVE = 'dbo.HIMS_OPD_RIGHT_SAVE'

/* Every OPD department of this location, with assigned for one user (userId 0 = nobody).
   A department shows once even if old data has the same mapping twice. */
const loadDepartments = async (pool, { sysId, locaCode }, userId) => {
  const result = await pool
    .request()
    .input('SysId', sql.Int, sysId)
    .input('LocaCode', sql.NVarChar(5), locaCode)
    .input('U_ID', sql.Int, userId)
    .execute(PROC_DEPARTMENTS)
  const byCode = new Map()
  for (const r of result.recordset) {
    const code = Number(r.OPD_CODE)
    const assigned = Number(r.IsAssigned) === 1
    const old = byCode.get(code)
    byCode.set(code, { code, name: String(r.OPD_NAME ?? '').trim(), assigned: assigned || Boolean(old?.assigned) })
  }
  return [...byCode.values()]
}

/* ---------- GET /api/department-rights/users : users of this location (for the Module and User lists) ---------- */
const listUsers = async (req, res) => {
  const pool = await getPool()
  res.json({ ok: true, users: await loadRightsUsers(pool, req.user) })
}

/* ---------- GET /api/department-rights/departments?userId=5 : every OPD department, and which ones this user has ---------- */
const listDepartments = async (req, res) => {
  const userId = Number(req.query.userId ?? 0)
  if (!Number.isInteger(userId) || userId < 0) throw fail(400, 'User not found.')
  const pool = await getPool()
  res.json({ ok: true, departments: await loadDepartments(pool, req.user, userId) })
}

/* ---------- PUT /api/department-rights/departments : assign or remove one OPD department for one user ---------- */
const saveDepartment = async (req, res) => {
  const userId = Number(req.body.userId)
  const opdCode = Number(req.body.opdCode)
  const assigned = req.body.assigned === true
  if (!Number.isInteger(userId) || userId <= 0) throw fail(400, 'User not found.')
  if (!Number.isInteger(opdCode) || opdCode <= 0) throw fail(400, 'Department not found.')

  const pool = await getPool()
  /* The user and the department must both belong to this hospital / location */
  const users = await loadRightsUsers(pool, req.user)
  if (!users.some((u) => u.id === userId)) throw fail(404, 'User not found.')
  const departments = await loadDepartments(pool, req.user, userId)
  if (!departments.some((d) => d.code === opdCode)) throw fail(404, 'Department not found.')

  /* Assign = add a row to USER_OPD_MAPPING, Remove = delete it */
  try {
    await pool
      .request()
      .input('SYS_ID', sql.Int, req.user.sysId)
      .input('LOCA_CODE', sql.NVarChar(5), req.user.locaCode)
      .input('U_ID', sql.Int, userId)
      .input('OPD_CODE', sql.Int, opdCode)
      .input('IsAllowed', sql.Bit, assigned)
      .execute(PROC_SAVE)
  } catch (err) {
    /* 2627 = UC_UserOpd: the same row already exists (the rule now includes SYS_ID + LOCA_CODE) */
    if (err.number === 2627) throw fail(409, 'This department is already assigned to this user.')
    throw err
  }

  res.json({ ok: true })
}

export { listUsers, listDepartments, saveDepartment }
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'
import { loadRightsUsers } from '../utils/rightsUsers.js'

/* New stored procedures made for this site */
const PROC_WARDS = 'dbo.HIMS_WARD_RIGHTS_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_WARD_RIGHT_UPDATE'

/* Every active ward of this location, with allowed for one user (userId 0 = nobody) */
const loadWards = async (pool, { sysId, locaCode }, userId) => {
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, sysId)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .input('U_ID', sql.Int, userId)
    .execute(PROC_WARDS)
  return result.recordset.map((r) => ({
    code: Number(r.WCODE),
    ward: String(r.WNAME ?? '').trim(),
    department: String(r.HEAD_NAME ?? '').trim(),
    allowed: Number(r.IsAllowed) === 1,
  }))
}

/* ---------- GET /api/ward-rights/users : users of this location (for the Module and User lists) ---------- */
const listUsers = async (req, res) => {
  const pool = await getPool()
  res.json({ ok: true, users: await loadRightsUsers(pool, req.user) })
}

/* ---------- GET /api/ward-rights/wards?userId=5 : every ward, and which ones this user has ---------- */
const listWards = async (req, res) => {
  const userId = Number(req.query.userId ?? 0)
  if (!Number.isInteger(userId) || userId < 0) throw fail(400, 'User not found.')
  const pool = await getPool()
  res.json({ ok: true, wards: await loadWards(pool, req.user, userId) })
}

/* ---------- PUT /api/ward-rights/wards : allow or remove one ward for one user ---------- */
const saveWard = async (req, res) => {
  const userId = Number(req.body.userId)
  const wardCode = Number(req.body.wardCode)
  const allowed = req.body.allowed === true
  if (!Number.isInteger(userId) || userId <= 0) throw fail(400, 'User not found.')
  if (!Number.isInteger(wardCode) || wardCode <= 0) throw fail(400, 'Ward not found.')

  const pool = await getPool()
  /* The user must belong to this hospital / location (Admin users are not in the list) */
  const users = await loadRightsUsers(pool, req.user)
  if (!users.some((u) => u.id === userId)) throw fail(404, 'User not found.')

  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(3), req.user.locaCode)
    .input('U_ID', sql.Int, userId)
    .input('WARD_CODE', sql.Int, wardCode)
    .input('IsAllowed', sql.Bit, allowed ? 1 : 0)
    .execute(PROC_SAVE)

  /* The procedure checks the ward belongs to this location and is active */
  if (result.recordset[0]?.Result === 'WARD_NOT_FOUND') throw fail(404, 'Ward not found.')
  res.json({ ok: true })
}

export { listUsers, listWards, saveWard }
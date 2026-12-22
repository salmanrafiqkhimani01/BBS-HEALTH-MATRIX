import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'
import { loadRightsUsers } from '../utils/rightsUsers.js'

/* New stored procedures made for this site */
const PROC_PANELS = 'dbo.HIMS_PANEL_RIGHTS_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_PANEL_RIGHT_UPDATE'

/* Every active panel of this location, with allowed for one user (userId 0 = nobody).
   code stays text: '0001' must not become 1 */
const loadPanels = async (pool, { sysId, locaCode }, userId) => {
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, sysId)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .input('U_ID', sql.Int, userId)
    .execute(PROC_PANELS)
  return result.recordset.map((r) => ({
    code: String(r.COMP1_CODE ?? '').trim(),
    name: String(r.COMP1_NAME ?? '').trim(),
    allowed: Number(r.IsAllowed) === 1,
  }))
}

/* ---------- GET /api/panel-rights/users : users of this location (for the Module and User lists) ---------- */
const listUsers = async (req, res) => {
  const pool = await getPool()
  res.json({ ok: true, users: await loadRightsUsers(pool, req.user) })
}

/* ---------- GET /api/panel-rights/panels?userId=5 : every panel, and which ones this user has ---------- */
const listPanels = async (req, res) => {
  const userId = Number(req.query.userId ?? 0)
  if (!Number.isInteger(userId) || userId < 0) throw fail(400, 'User not found.')
  const pool = await getPool()
  res.json({ ok: true, panels: await loadPanels(pool, req.user, userId) })
}

/* ---------- PUT /api/panel-rights/panels : allow or remove one panel for one user ---------- */
const savePanel = async (req, res) => {
  const userId = Number(req.body.userId)
  const panelCode = String(req.body.panelCode ?? '').trim()
  const allowed = req.body.allowed === true
  if (!Number.isInteger(userId) || userId <= 0) throw fail(400, 'User not found.')
  if (!panelCode || panelCode.length > 10) throw fail(400, 'Panel not found.')

  const pool = await getPool()
  /* The user must belong to this hospital / location (Admin users are not in the list) */
  const users = await loadRightsUsers(pool, req.user)
  if (!users.some((u) => u.id === userId)) throw fail(404, 'User not found.')

  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(3), req.user.locaCode)
    .input('U_ID', sql.Int, userId)
    .input('PANEL_CODE', sql.NVarChar(10), panelCode)
    .input('IsAllowed', sql.Bit, allowed ? 1 : 0)
    .execute(PROC_SAVE)

  /* The procedure checks the panel belongs to this location and is active */
  if (result.recordset[0]?.Result === 'PANEL_NOT_FOUND') throw fail(404, 'Panel not found.')
  res.json({ ok: true })
}

export { listUsers, listPanels, savePanel }
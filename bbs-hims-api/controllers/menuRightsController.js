import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'
import { loadRightsUsers } from '../utils/rightsUsers.js'

/* Stored procedures (both already exist in the database from the old site) */
const PROC_MENUS = 'dbo.HIMS_MENUS_USERWISE'
const PROC_SAVE = 'dbo.HIMS_SaveUserRight'

/* Every screen of this location, with IsAllowed for one user (userId 0 = nobody) */
const loadMenus = async (pool, { sysId, locaCode }, userId) => {
  const result = await pool
    .request()
    .input('SysId', sql.Int, sysId)
    .input('U_ID', sql.Int, userId)
    .input('LocaCode', sql.NVarChar(3), locaCode)
    .execute(PROC_MENUS)
  return result.recordset.map((r) => ({ id: r.MenuID, group: r.Module, name: r.MenuName, allowed: Number(r.IsAllowed) === 1 }))
}

/* ---------- GET /api/menu-rights/users : users of this location (for the Module and User lists) ---------- */
const listUsers = async (req, res) => {
  const pool = await getPool()
  res.json({ ok: true, users: await loadRightsUsers(pool, req.user) })
}

/* ---------- GET /api/menu-rights/menus?userId=5 : every screen, and which ones this user has ---------- */
const listMenus = async (req, res) => {
  const userId = Number(req.query.userId ?? 0)
  if (!Number.isInteger(userId) || userId < 0) throw fail(400, 'User not found.')
  const pool = await getPool()
  res.json({ ok: true, menus: await loadMenus(pool, req.user, userId) })
}

/* ---------- PUT /api/menu-rights/menus : allow or remove one screen for one user ---------- */
const saveMenu = async (req, res) => {
  const userId = Number(req.body.userId)
  const menuId = Number(req.body.menuId)
  const allowed = req.body.allowed === true
  if (!Number.isInteger(userId) || userId <= 0) throw fail(400, 'User not found.')
  if (!Number.isInteger(menuId) || menuId <= 0) throw fail(400, 'Screen not found.')

  const pool = await getPool()
  /* The user and the screen must both belong to this hospital / location */
  const users = await loadRightsUsers(pool, req.user)
  if (!users.some((u) => u.id === userId)) throw fail(404, 'User not found.')
  const menus = await loadMenus(pool, req.user, userId)
  if (!menus.some((m) => m.id === menuId)) throw fail(404, 'Screen not found.')

  /* Same procedure as the old site: MenuKey holds the MenuID, CanView 1 = allowed, 0 = no access */
  await pool
    .request()
    .input('U_ID', sql.Int, userId)
    .input('MenuKey', sql.NVarChar(50), String(menuId))
    .input('CanView', sql.Int, allowed ? 1 : 0)
    .input('SysId', sql.Int, req.user.sysId)
    .input('LocaCode', sql.NVarChar(3), req.user.locaCode)
    .execute(PROC_SAVE)

  res.json({ ok: true })
}

export { listUsers, listMenus, saveMenu }
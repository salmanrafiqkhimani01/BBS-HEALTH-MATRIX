import { sql } from '../config/db.js'

const PROC_USERS = 'dbo.HIMS_USERS_LIST_GET'

/* Users of the logged-in user's hospital / location, for the Menus / Services / Department Rights pages.
   Admin users are left out: they always have every page, so their rights are never changed. */
const loadRightsUsers = async (pool, { sysId, locaCode }) => {
  const result = await pool
    .request()
    .input('SYS_ID', sql.Numeric(18, 0), sysId)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .execute(PROC_USERS)
  return result.recordset
    .map((r) => ({ id: r.U_ID, username: String(r.UserName ?? '').trim(), userType: String(r.UserType ?? '').trim() }))
    .filter((u) => u.username && u.userType && u.userType.toLowerCase() !== 'admin')
}

export { loadRightsUsers }
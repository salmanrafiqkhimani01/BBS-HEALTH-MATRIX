import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/5_security_type_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_SEC_TYPE_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_SEC_TYPE_SAVE'
const PROC_UPDATE = 'dbo.HIMS_SEC_TYPE_UPDATE'
const PROC_STATUS = 'dbo.HIMS_SEC_TYPE_STATUS_UPDATE'

/* Admin gets every page, so its name and status are protected (renaming or locking it could lock everyone out) */
const PROTECTED_TYPE = 'admin'

const DUPLICATE = 'This security type already exists.'

/* The security types of the logged-in user's hospital / location */
const loadTypes = async (pool, { sysId, locaCode }) => {
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, sysId)
    .input('LOCA_CODE', sql.NVarChar(10), locaCode)
    .execute(PROC_LIST)
  return result.recordset.map((r) => ({
    code: Number(r.TypeCode),
    name: String(r.TypeName ?? '').trim(),
    active: Number(r.TypeStatus) === 1,
  }))
}

/* Checks the name sent by the page */
const readName = (body) => {
  const name = String(body.name ?? '').trim()
  if (!name) throw fail(400, 'Please enter security type name.')
  if (name.length > 50) throw fail(400, 'Security type name can be at most 50 characters.')
  return name
}

/* The type with this code; Admin may not be changed */
const findChangeable = async (pool, user, codeText) => {
  const code = Number(codeText)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Security type not found.')
  const type = (await loadTypes(pool, user)).find((t) => t.code === code)
  if (!type) throw fail(404, 'Security type not found.')
  if (type.name.toLowerCase() === PROTECTED_TYPE) throw fail(403, 'The Admin security type cannot be changed.')
  return type
}

/* ---------- GET /api/security-types : the list ---------- */
const listTypes = async (req, res) => {
  const pool = await getPool()
  res.json({ ok: true, types: await loadTypes(pool, req.user) })
}

/* ---------- POST /api/security-types : add a new type (Active) ---------- */
const createType = async (req, res) => {
  const name = readName(req.body)
  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(10), req.user.locaCode)
    .input('TYPE_NAME', sql.NVarChar(50), name)
    .execute(PROC_SAVE)
  if (result.recordset[0]?.Result === 'DUPLICATE') throw fail(409, DUPLICATE)
  res.status(201).json({ ok: true, code: Number(result.recordset[0]?.TypeCode) })
}

/* ---------- PUT /api/security-types/:code : change the name ---------- */
const updateType = async (req, res) => {
  const name = readName(req.body)
  const pool = await getPool()
  const type = await findChangeable(pool, req.user, req.params.code)
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(10), req.user.locaCode)
    .input('TYPE_CODE', sql.Numeric(18, 0), type.code)
    .input('TYPE_NAME', sql.NVarChar(50), name)
    .execute(PROC_UPDATE)
  const outcome = result.recordset[0]?.Result
  if (outcome === 'NOT_FOUND') throw fail(404, 'Security type not found.')
  if (outcome === 'DUPLICATE') throw fail(409, DUPLICATE)
  res.json({ ok: true })
}

/* ---------- PUT /api/security-types/:code/status : Active (unlocked) or Inactive (locked) ---------- */
const updateStatus = async (req, res) => {
  const pool = await getPool()
  const type = await findChangeable(pool, req.user, req.params.code)
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(10), req.user.locaCode)
    .input('TYPE_CODE', sql.Numeric(18, 0), type.code)
    .input('TYPE_STATUS', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Security type not found.')
  res.json({ ok: true })
}

export { listTypes, createType, updateType, updateStatus }
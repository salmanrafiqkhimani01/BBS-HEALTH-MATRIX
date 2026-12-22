import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_SUBWARD_ENTRY_procedures.sql) */
const PROC_WARDS = 'dbo.HIMS_SUBWARD_ENTRY_WARDS_GET'
const PROC_LIST = 'dbo.HIMS_SUBWARD_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_SUBWARD_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_SUBWARD_ENTRY_STATUS_UPDATE'

/* Longest text (the SETUP_HIMS_SWARDS column sizes) */
const MAX = { name: 250, floor: 250 }

const text = (v) => String(v ?? '').trim()

/* Ward, sub-ward name and floor are all required */
const readForm = (body) => {
  const wardCode = Number(body.wardCode)
  const name = text(body.name)
  const floor = text(body.floor)
  const missing = []
  if (!Number.isInteger(wardCode) || wardCode <= 0) missing.push('ward')
  if (!name) missing.push('sub-ward name')
  if (!floor) missing.push('floor name')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)
  if (name.length > MAX.name) throw fail(400, `Sub-ward name can be at most ${MAX.name} characters.`)
  if (floor.length > MAX.floor) throw fail(400, `Floor name can be at most ${MAX.floor} characters.`)
  return { wardCode, name, floor }
}

/* Sub-ward code from the address (/api/sub-wards/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Sub ward not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* C_USER = the logged-in user's ID (U_ID), not the computer name */
const editUser = (user) => text(user.userId).slice(0, 50) || null

/* Runs the Save | Update procedure (code null = new sub ward) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('SWCODE', sql.Int, code)
    .input('SWNAME', sql.NVarChar(250), form.name)
    .input('WCODE', sql.Int, form.wardCode)
    .input('FLOOR', sql.NVarChar(250), form.floor)
    .input('C_USER', sql.NVarChar(50), editUser(user))
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter sub-ward name.')
  if (row.Result === 'NO_FLOOR') throw fail(400, 'Please enter floor name.')
  if (row.Result === 'NO_WARD') throw fail(400, 'The selected ward was not found or is locked.')
  if (row.Result === 'DUPLICATE') throw fail(409, 'This sub-ward name already exists in this ward.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Sub ward not found.')
  return row
}

/* ---------- GET /api/sub-wards : unlocked wards and the sub wards of this hospital / location ---------- */
const listSubWards = async (req, res) => {
  const pool = await getPool()
  const [wards, list] = await Promise.all([
    byUser(pool.request(), req.user).execute(PROC_WARDS),
    byUser(pool.request(), req.user).execute(PROC_LIST),
  ])
  res.json({
    ok: true,
    wards: wards.recordset.map((r) => ({ code: String(Number(r.WCODE)), name: text(r.WNAME) })),
    subWards: list.recordset.map((r) => ({
      code: Number(r.SWCODE),
      name: text(r.SWNAME),
      wardCode: r.WCODE === null || r.WCODE === undefined ? '' : String(Number(r.WCODE)),
      floor: text(r.FLOOR),
      active: Number(r.ACTIVE) === 1,
    })),
  })
}

/* ---------- POST /api/sub-wards : new sub ward (the code is made by the database) ---------- */
const createSubWard = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.SubWardCode) })
}

/* ---------- PUT /api/sub-wards/:code : change name, ward and floor ---------- */
const updateSubWard = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/sub-wards/:code/status : active or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('SWCODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Sub ward not found.')
  res.json({ ok: true })
}

export { listSubWards, createSubWard, updateSubWard, updateStatus }
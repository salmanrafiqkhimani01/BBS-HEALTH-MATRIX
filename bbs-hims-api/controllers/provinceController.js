import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_PROVINCE_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_PROVINCE_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_PROVINCE_ENTRY_SAVE'

/* Longest name (the SETUP_PROVINCE.PRV_NAME column size) */
const MAX_NAME = 150

const text = (v) => String(v ?? '').trim()

/* The province name is the only field, and it is required (the same name may be saved again) */
const readForm = (body) => {
  const name = text(body.name)
  if (!name) throw fail(400, 'Please enter province name.')
  if (name.length > MAX_NAME) throw fail(400, `Province name can be at most ${MAX_NAME} characters.`)
  return { name }
}

/* Province code from the address (/api/provinces/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Province not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* Runs the Save | Update procedure (code null = new province) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('PRV_ID', sql.Int, code)
    .input('PRV_NAME', sql.NVarChar(150), form.name)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter province name.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Province not found.')
  return row
}

/* ---------- GET /api/provinces : the provinces of this hospital / location (A-Z) ---------- */
const listProvinces = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    provinces: result.recordset.map((r) => ({
      code: Number(r.PRV_ID),
      name: text(r.PRV_NAME),
    })),
  })
}

/* ---------- POST /api/provinces : new province (the code is made by the database) ---------- */
const createProvince = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.PrvId) })
}

/* ---------- PUT /api/provinces/:code : change the name ---------- */
const updateProvince = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

export { listProvinces, createProvince, updateProvince }
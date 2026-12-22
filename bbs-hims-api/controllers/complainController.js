import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_COMPLAIN_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_COMPLAIN_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_COMPLAIN_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_COMPLAIN_ENTRY_STATUS_UPDATE'

/* Longest name (the SETUP_HIMS_COMPLAIN.ComplainName column size) */
const MAX_NAME = 250

const text = (v) => String(v ?? '').trim()

/* The complain name is the only field, and it is required (the same name may be saved again) */
const readForm = (body) => {
  const name = text(body.name)
  if (!name) throw fail(400, 'Please enter complain name.')
  if (name.length > MAX_NAME) throw fail(400, `Complain name can be at most ${MAX_NAME} characters.`)
  return { name }
}

/* Complain code from the address (/api/complains/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Complain not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* Runs the Save | Update procedure (code null = new complain) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('COMPLAIN_CODE', sql.Int, code)
    .input('COMPLAIN_NAME', sql.NVarChar(250), form.name)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter complain name.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Complain not found.')
  return row
}

/* ---------- GET /api/complains : the complains of this hospital / location (A-Z) ---------- */
const listComplains = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    complains: result.recordset.map((r) => ({
      code: Number(r.ComplainCode),
      name: text(r.ComplainName),
      active: Number(r.IS_ACTIVE) === 1,
      createdAt: text(r.CreateAtText),
    })),
  })
}

/* ---------- POST /api/complains : new complain (the code is made by the database) ---------- */
const createComplain = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.ComplainCode) })
}

/* ---------- PUT /api/complains/:code : change the name ---------- */
const updateComplain = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/complains/:code/status : active or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('COMPLAIN_CODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Complain not found.')
  res.json({ ok: true })
}

export { listComplains, createComplain, updateComplain, updateStatus }
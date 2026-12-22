import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_CATASTRO_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_CATASTRO_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_CATASTRO_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_CATASTRO_ENTRY_STATUS_UPDATE'

/* Longest name (the SETUP_HIMS_Catastro.CatasName column size) */
const MAX_NAME = 240

const text = (v) => String(v ?? '').trim()

/* The catastro name is the only field, and it is required */
const readForm = (body) => {
  const name = text(body.name)
  if (!name) throw fail(400, 'Please enter catastro name.')
  if (name.length > MAX_NAME) throw fail(400, `Catastro name can be at most ${MAX_NAME} characters.`)
  return { name }
}

/* Catastro code from the address (/api/catastros/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Catastrophe not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* Runs the Save | Update procedure (code null = new catastrophe) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('CATAS_CODE', sql.Int, code)
    .input('CATAS_NAME', sql.NVarChar(240), form.name)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter catastro name.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Catastrophe not found.')
  return row
}

/* ---------- GET /api/catastros : the catastrophes of this hospital / location ---------- */
const listCatastros = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    catastros: result.recordset.map((r) => ({
      code: Number(r.CatasCode),
      name: text(r.CatasName),
      active: Number(r.IS_ACTIVE) === 1,
      createdAt: text(r.CreateAtText),
    })),
  })
}

/* ---------- POST /api/catastros : new catastrophe (the code is made by the database) ---------- */
const createCatastro = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.CatasCode) })
}

/* ---------- PUT /api/catastros/:code : change the name ---------- */
const updateCatastro = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/catastros/:code/status : active or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('CATAS_CODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Catastrophe not found.')
  res.json({ ok: true })
}

export { listCatastros, createCatastro, updateCatastro, updateStatus }
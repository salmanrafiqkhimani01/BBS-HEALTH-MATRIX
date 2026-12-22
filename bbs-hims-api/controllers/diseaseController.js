import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_DISEASE_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_DISEASE_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_DISEASE_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_DISEASE_ENTRY_STATUS_UPDATE'

/* Longest name (the SETUP_DISEASE.Disease_Name column size; Description is NVARCHAR(MAX)) */
const MAX_NAME = 200

const text = (v) => String(v ?? '').trim()

/* The disease name is required; the description is optional (empty = saved as NULL) */
const readForm = (body) => {
  const name = text(body.name)
  const description = text(body.description)
  if (!name) throw fail(400, 'Please enter disease name.')
  if (name.length > MAX_NAME) throw fail(400, `Disease name can be at most ${MAX_NAME} characters.`)
  return { name, description: description || null }
}

/* Disease code from the address (/api/diseases/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Disease not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* Runs the Save | Update procedure (code null = new disease) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('DISEASE_ID', sql.Int, code)
    .input('DISEASE_NAME', sql.NVarChar(200), form.name)
    .input('DESCRIPTION', sql.NVarChar(sql.MAX), form.description)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter disease name.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Disease not found.')
  return row
}

/* ---------- GET /api/diseases : the diseases of this hospital / location (A-Z) ---------- */
const listDiseases = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    diseases: result.recordset.map((r) => ({
      code: Number(r.Disease_ID),
      name: text(r.Disease_Name),
      description: text(r.Description),
      active: Number(r.IS_ACTIVE) === 1,
      createdAt: text(r.CreatedText),
      updatedAt: text(r.UpdatedText),
    })),
  })
}

/* ---------- POST /api/diseases : new disease (the code is made by the database) ---------- */
const createDisease = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.DiseaseId) })
}

/* ---------- PUT /api/diseases/:code : change the name and description ---------- */
const updateDisease = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/diseases/:code/status : active or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('DISEASE_ID', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Disease not found.')
  res.json({ ok: true })
}

export { listDiseases, createDisease, updateDisease, updateStatus }
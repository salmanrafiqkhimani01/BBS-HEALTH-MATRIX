import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_AREA_ENTRY_procedures.sql) */
const PROC_DISTRICTS = 'dbo.HIMS_AREA_ENTRY_DISTRICTS_GET'
const PROC_LIST = 'dbo.HIMS_AREA_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_AREA_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_AREA_ENTRY_STATUS_UPDATE'

/* Longest name (the SETUP_AREA.AREA_NAME column size) */
const MAX_NAME = 100

const text = (v) => String(v ?? '').trim()

/* Positive whole number, or null (a NULL code from the database stays null) */
const toCode = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

/* District and area name are both required (sir's rule) */
const readForm = (body) => {
  const district = toCode(body.district)
  const name = text(body.name)
  const missing = []
  if (!district) missing.push('district')
  if (!name) missing.push('area name')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)
  if (name.length > MAX_NAME) throw fail(400, `Area name can be at most ${MAX_NAME} characters.`)
  return { district, name }
}

/* Area code from the address (/api/areas/3). Code 0 ("NONE") is never accepted. */
const readCode = (value) => {
  const code = toCode(value)
  if (!code) throw fail(400, 'Area not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* Runs the Save | Update procedure (code null = new area) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('AREA_CODE', sql.Int, code)
    .input('DIST_ID', sql.Int, form.district)
    .input('AREA_NAME', sql.NVarChar(400), form.name)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_DISTRICT') throw fail(400, 'Please select a district.')
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter area name.')
  if (row.Result === 'NAME_TOO_LONG') throw fail(400, `Area name can be at most ${MAX_NAME} characters.`)
  if (row.Result === 'DISTRICT_NOT_FOUND') throw fail(400, 'This district was not found. Please refresh the page.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Area not found.')
  return row
}

/* ---------- GET /api/areas/districts : District dropdown / filter (A-Z) ---------- */
const listDistricts = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_DISTRICTS)
  res.json({
    ok: true,
    districts: result.recordset.map((r) => ({ code: Number(r.DIST_ID), name: text(r.DIST_NAME) })),
  })
}

/* ---------- GET /api/areas : the areas of this hospital / location (A-Z) ---------- */
const listAreas = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    areas: result.recordset.map((r) => ({
      code: Number(r.AREA_CODE),
      name: text(r.AREA_NAME),
      districtCode: toCode(r.DIST_ID),
      districtName: text(r.DIST_NAME),
      active: r.FLAG === true || r.FLAG === 1,
    })),
  })
}

/* ---------- POST /api/areas : new area (the code is made by the database, saved Active) ---------- */
const createArea = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.AreaCode) })
}

/* ---------- PUT /api/areas/:code : change the name and / or the district (inactive areas too) ---------- */
const updateArea = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/areas/:code/status : Active or Inactive ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('AREA_CODE', sql.Int, code)
    .input('FLAG', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Area not found.')
  res.json({ ok: true })
}

export { listDistricts, listAreas, createArea, updateArea, updateStatus }
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_CITY_ENTRY_procedures.sql) */
const PROC_PROVINCES = 'dbo.HIMS_CITY_ENTRY_PROVINCES_GET'
const PROC_LIST = 'dbo.HIMS_CITY_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_CITY_ENTRY_SAVE'

/* Longest name (the SETUP_CITY.CT_NAME column size) */
const MAX_NAME = 200

const text = (v) => String(v ?? '').trim()

/* Positive whole number, or null */
const toCode = (value) => {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

/* Province and city name are both required (the same city name may be saved again) */
const readForm = (body) => {
  const province = toCode(body.province)
  const name = text(body.name)
  const missing = []
  if (!province) missing.push('province')
  if (!name) missing.push('city name')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)
  if (name.length > MAX_NAME) throw fail(400, `City name can be at most ${MAX_NAME} characters.`)
  return { province, name }
}

/* City code from the address (/api/cities/3) */
const readCode = (value) => {
  const code = toCode(value)
  if (!code) throw fail(400, 'City not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* Runs the Save | Update procedure (code null = new city) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('CT_ID', sql.Int, code)
    .input('PRV_ID', sql.Int, form.province)
    .input('CT_NAME', sql.NVarChar(200), form.name)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_PROV') throw fail(400, 'Please select a province.')
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter city name.')
  if (row.Result === 'PROV_NOT_FOUND') throw fail(400, 'This province was not found. Please refresh the page.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'City not found.')
  return row
}

/* ---------- GET /api/cities/provinces : Province dropdown / filter (A-Z) ---------- */
const listProvinces = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_PROVINCES)
  res.json({
    ok: true,
    provinces: result.recordset.map((r) => ({ code: Number(r.PRV_ID), name: text(r.PRV_NAME) })),
  })
}

/* ---------- GET /api/cities : the cities of this hospital / location (A-Z) ---------- */
const listCities = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    cities: result.recordset.map((r) => ({
      code: Number(r.CT_ID),
      name: text(r.CT_NAME),
      provinceCode: Number(r.HAS_PROVINCE) === 1 ? Number(r.PRV_ID) : null,
      provinceName: text(r.PRV_NAME),
    })),
  })
}

/* ---------- POST /api/cities : new city (the code is made by the database) ---------- */
const createCity = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.CtId) })
}

/* ---------- PUT /api/cities/:code : change the name and / or the province ---------- */
const updateCity = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

export { listProvinces, listCities, createCity, updateCity }
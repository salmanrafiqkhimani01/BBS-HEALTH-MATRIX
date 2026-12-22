import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_DISTRICT_ENTRY_procedures.sql) */
const PROC_PROVINCES = 'dbo.HIMS_DISTRICT_ENTRY_PROVINCES_GET'
const PROC_CITIES = 'dbo.HIMS_DISTRICT_ENTRY_CITIES_GET'
const PROC_LIST = 'dbo.HIMS_DISTRICT_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_DISTRICT_ENTRY_SAVE'

/* Longest name (the SETUP_DISTRICT.DIST_NAME column size) */
const MAX_NAME = 200

const text = (v) => String(v ?? '').trim()

/* Positive whole number, or null (a NULL code from the database stays null) */
const toCode = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

/* City and district name are both required (the province only narrows the city list and is not saved) */
const readForm = (body) => {
  const city = toCode(body.city)
  const name = text(body.name)
  const missing = []
  if (!city) missing.push('city')
  if (!name) missing.push('district name')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)
  if (name.length > MAX_NAME) throw fail(400, `District name can be at most ${MAX_NAME} characters.`)
  return { city, name }
}

/* District code from the address (/api/districts/3) */
const readCode = (value) => {
  const code = toCode(value)
  if (!code) throw fail(400, 'District not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* Runs the Save | Update procedure (code null = new district) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('DIST_ID', sql.Int, code)
    .input('CT_ID', sql.Int, form.city)
    .input('DIST_NAME', sql.NVarChar(200), form.name)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_CITY') throw fail(400, 'Please select a city.')
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter district name.')
  if (row.Result === 'CITY_NOT_FOUND') throw fail(400, 'This city was not found. Please refresh the page.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'District not found.')
  return row
}

/* ---------- GET /api/districts/provinces : Province dropdown / filter (A-Z) ---------- */
const listProvinces = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_PROVINCES)
  res.json({
    ok: true,
    provinces: result.recordset.map((r) => ({ code: Number(r.PRV_ID), name: text(r.PRV_NAME) })),
  })
}

/* ---------- GET /api/districts/cities : City dropdown / filter (A-Z), with each city's province ---------- */
const listCities = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_CITIES)
  res.json({
    ok: true,
    cities: result.recordset.map((r) => ({
      code: Number(r.CT_ID),
      provinceCode: toCode(r.PRV_ID),
      name: text(r.CT_NAME),
    })),
  })
}

/* ---------- GET /api/districts : the districts of this hospital / location (A-Z) ---------- */
const listDistricts = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    districts: result.recordset.map((r) => ({
      code: Number(r.DIST_ID),
      name: text(r.DIST_NAME),
      cityCode: toCode(r.CT_ID),
      cityName: text(r.CT_NAME),
      provinceCode: toCode(r.PRV_ID),
      provinceName: text(r.PRV_NAME),
    })),
  })
}

/* ---------- POST /api/districts : new district (the code is made by the database) ---------- */
const createDistrict = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.DistId) })
}

/* ---------- PUT /api/districts/:code : change the name and / or the city ---------- */
const updateDistrict = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

export { listProvinces, listCities, listDistricts, createDistrict, updateDistrict }
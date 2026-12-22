import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_WARD_ENTRY_procedures.sql) */
const PROC_DEPTS = 'dbo.HIMS_WARD_ENTRY_DEPTS_GET'
const PROC_LIST = 'dbo.HIMS_WARD_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_WARD_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_WARD_ENTRY_STATUS_UPDATE'

/* Longest ward name (the SETUP_HIMS_WARDS.WNAME column size) */
const MAX_NAME = 250

const text = (v) => String(v ?? '').trim()

/* Department and ward name are both required */
const readForm = (body) => {
  const deptCode = Number(body.deptCode)
  const name = text(body.name)
  const noDept = text(body.deptCode) === '' || !Number.isInteger(deptCode) || deptCode < 0
  if (noDept && !name) throw fail(400, 'Please select department and enter ward name.')
  if (noDept) throw fail(400, 'Please select department.')
  if (!name) throw fail(400, 'Please enter ward name.')
  if (name.length > MAX_NAME) throw fail(400, `Ward name can be at most ${MAX_NAME} characters.`)
  return { deptCode, name }
}

/* Ward code from the address (/api/wards/7) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Ward not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* Runs the Save | Update procedure (code null = new ward) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('WCODE', sql.Int, code)
    .input('WNAME', sql.NVarChar(250), form.name)
    .input('HEAD_CODE', sql.Int, form.deptCode)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter ward name.')
  if (row.Result === 'NO_DEPT') throw fail(400, 'The selected department was not found.')
  if (row.Result === 'DEPT_LOCKED') throw fail(400, 'The selected department is locked. Please choose another department.')
  if (row.Result === 'DUPLICATE') throw fail(409, 'This ward name already exists.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Ward not found.')
  return row
}

/* ---------- GET /api/wards : departments and wards of this hospital / location ---------- */
const listWards = async (req, res) => {
  const pool = await getPool()
  const [depts, list] = await Promise.all([
    byUser(pool.request(), req.user).execute(PROC_DEPTS),
    byUser(pool.request(), req.user).execute(PROC_LIST),
  ])
  res.json({
    ok: true,
    departments: depts.recordset.map((r) => ({
      code: String(Number(r.OPD_CODE)),
      name: text(r.OPD_NAME),
      active: Number(r.IsActive) === 1,
    })),
    wards: list.recordset.map((r) => ({
      code: Number(r.WCODE),
      name: text(r.WNAME),
      deptCode: r.HEAD_CODE === null || r.HEAD_CODE === undefined ? '' : String(Number(r.HEAD_CODE)),
      deptName: text(r.DeptName),
      active: Number(r.IsActive) === 1,
    })),
  })
}

/* ---------- POST /api/wards : new ward (the code is made by the database) ---------- */
const createWard = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.WardCode) })
}

/* ---------- PUT /api/wards/:code : change the name and / or department of a ward ---------- */
const updateWard = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/wards/:code/status : active (unlocked) or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('WCODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Ward not found.')
  res.json({ ok: true })
}

export { listWards, createWard, updateWard, updateStatus }
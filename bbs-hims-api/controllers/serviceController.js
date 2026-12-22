import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_SERVICE_ENTRY_procedures.sql) */
const PROC_HEADS = 'dbo.HIMS_SERVICE_ENTRY_HEADS_GET'
const PROC_DEPTS = 'dbo.HIMS_SERVICE_ENTRY_DEPTS_GET'
const PROC_LIST = 'dbo.HIMS_SERVICE_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_SERVICE_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_SERVICE_ENTRY_STATUS_UPDATE'

/* Longest text each field may have (the SETUP_HIMS_SERVICE column sizes) */
const MAX = { name: 250, labCode: 20, tubeType: 50, tubeInstruction: 230, sampleVolume: 50, department: 3 }
const MAX_DAYS = 999

/* Field names shown in error messages */
const LABEL = {
  labCode: 'Lab code',
  tubeType: 'Tube type',
  tubeInstruction: 'Tube instruction',
  sampleVolume: 'Sample volume',
  department: 'Department',
}

const text = (v) => String(v ?? '').trim()

/* Optional lab text field: empty = NULL in the database */
const optional = (body, key) => {
  const value = text(body[key])
  if (value.length > MAX[key]) throw fail(400, `${LABEL[key]} can be at most ${MAX[key]} characters.`)
  return value || null
}

/* Control (head) and service name are both required. The lab fields are optional; the database
   saves them only when the control is LABORATORY. */
const readForm = (body) => {
  const headCode = Number(body.headCode)
  const name = text(body.name)
  const noHead = !Number.isInteger(headCode) || headCode <= 0
  if (noHead && !name) throw fail(400, 'Please select control name and enter service name.')
  if (noHead) throw fail(400, 'Please select control name.')
  if (!name) throw fail(400, 'Please enter service name.')
  if (name.length > MAX.name) throw fail(400, `Service name can be at most ${MAX.name} characters.`)

  /* Report days: whole number 0 - 999 ('' = not given) */
  const daysText = text(body.reportDays)
  const reportDays = daysText === '' ? null : Number(daysText)
  if (reportDays !== null && (!Number.isInteger(reportDays) || reportDays < 0 || reportDays > MAX_DAYS)) {
    throw fail(400, `Report days must be a whole number from 0 to ${MAX_DAYS}.`)
  }

  return {
    headCode,
    name,
    labCode: optional(body, 'labCode'),
    tubeType: optional(body, 'tubeType'),
    tubeInstruction: optional(body, 'tubeInstruction'),
    sampleVolume: optional(body, 'sampleVolume'),
    reportDays,
    department: optional(body, 'department'),
  }
}

/* Service code from the address (/api/services/0012). It is text: some codes start with 0, so it is kept as it is. */
const readCode = (value) => {
  const code = text(value)
  if (!/^\d{1,12}$/.test(code)) throw fail(400, 'Service not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* Runs the Save | Update procedure (code null = new service) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('SER_CODE', sql.NVarChar(12), code)
    .input('HEAD_CODE', sql.Int, form.headCode)
    .input('SER_NAME', sql.NVarChar(250), form.name)
    .input('LAB_CODE', sql.NVarChar(20), form.labCode)
    .input('TUB_TYPE', sql.NVarChar(50), form.tubeType)
    .input('TUB_INST', sql.NVarChar(230), form.tubeInstruction)
    .input('TUB_VOL', sql.NVarChar(50), form.sampleVolume)
    .input('DAYS', sql.Float, form.reportDays)
    .input('DEPT_CODE', sql.NVarChar(3), form.department)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter service name.')
  if (row.Result === 'NO_HEAD') throw fail(400, 'The selected control was not found.')
  if (row.Result === 'NO_DEPT') throw fail(400, 'The selected department was not found.')
  if (row.Result === 'DUPLICATE') throw fail(409, 'This service name already exists in this control.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Service not found.')
  return row
}

/* ---------- GET /api/services : controls (heads), lab departments and all services of this hospital / location ---------- */
const listServices = async (req, res) => {
  const pool = await getPool()
  const [heads, depts, list] = await Promise.all([
    byUser(pool.request(), req.user).execute(PROC_HEADS),
    byUser(pool.request(), req.user).execute(PROC_DEPTS),
    byUser(pool.request(), req.user).execute(PROC_LIST),
  ])
  res.json({
    ok: true,
    heads: heads.recordset.map((r) => ({ code: Number(r.HEAD_CODE), name: text(r.HEAD_NAME) })),
    departments: depts.recordset.map((r) => ({ code: text(r.DEPT_CODE), name: text(r.DEPT_NAME) })),
    services: list.recordset.map((r) => ({
      code: text(r.SER_CODE),
      headCode: Number(r.HEAD_CODE),
      name: text(r.SER_NAME),
      active: Number(r.ACTIVE) === 1,
      labCode: text(r.LAB_CODE),
      tubeType: text(r.TUB_TYPE),
      tubeInstruction: text(r.TUB_INST),
      sampleVolume: text(r.TUB_VOL),
      reportDays: r.DAYS === null || r.DAYS === undefined ? '' : String(r.DAYS),
      department: text(r.DEPT_CODE),
    })),
  })
}

/* ---------- POST /api/services : new service (the code is made by the database) ---------- */
const createService = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: text(row.SerCode) })
}

/* ---------- PUT /api/services/:code : change a service (control, name and, for LABORATORY, the lab fields) ---------- */
const updateService = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/services/:code/status : active (unlocked) or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('SER_CODE', sql.NVarChar(12), code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Service not found.')
  res.json({ ok: true })
}

export { listServices, createService, updateService, updateStatus }
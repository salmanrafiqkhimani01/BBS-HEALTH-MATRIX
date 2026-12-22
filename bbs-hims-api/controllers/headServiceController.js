import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_HEAD_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_HEAD_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_HEAD_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_HEAD_ENTRY_STATUS_UPDATE'

/* Longest head name (the SETUP_HIMS_HSERVICE.HEAD_NAME column size) */
const MAX_NAME = 200

const text = (v) => String(v ?? '').trim()

/* The head name is always required */
const readName = (body) => {
  const name = text(body.name)
  if (!name) throw fail(400, 'Please enter head name.')
  if (name.length > MAX_NAME) throw fail(400, `Head name can be at most ${MAX_NAME} characters.`)
  return name
}

/* Head code from the address (/api/head-services/12) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Head service not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* Runs the Save | Update procedure (code null = new head) and turns its result into a reply */
const runSave = async (user, code, name) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('HEAD_CODE', sql.Int, code)
    .input('HEAD_NAME', sql.NVarChar(200), name)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter head name.')
  if (row.Result === 'DUPLICATE') throw fail(409, 'This head name already exists.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Head service not found.')
  return row
}

/* ---------- GET /api/head-services : the head services of this hospital / location ---------- */
const listHeads = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    heads: result.recordset.map((r) => ({
      code: Number(r.HEAD_CODE),
      name: text(r.HEAD_NAME),
      active: Number(r.IsActive) === 1,
    })),
  })
}

/* ---------- POST /api/head-services : new head (the code is made by the database) ---------- */
const createHead = async (req, res) => {
  const row = await runSave(req.user, null, readName(req.body))
  res.status(201).json({ ok: true, code: Number(row.HeadCode) })
}

/* ---------- PUT /api/head-services/:code : change the name of a head ---------- */
const updateHead = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readName(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/head-services/:code/status : active (unlocked) or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('HEAD_CODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Head service not found.')
  res.json({ ok: true })
}

export { listHeads, createHead, updateHead, updateStatus }
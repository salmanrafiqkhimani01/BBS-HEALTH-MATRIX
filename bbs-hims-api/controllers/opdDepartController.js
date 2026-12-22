import os from 'os'
import { promises as dns } from 'dns'
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_OPD_DEPART_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_OPD_DEPART_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_OPD_DEPART_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_OPD_DEPART_ENTRY_STATUS_UPDATE'

/* Category: H = Hospital, T = Token (the only two values the database accepts) */
const CATEGORIES = ['H', 'T']

/* How long to wait for the network to tell the machine name (milliseconds) */
const NAME_LOOKUP_MS = 1500

const LOCAL_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

const text = (v) => String(v ?? '').trim()

/* The department name and the category are both required (the same name may be saved again) */
const readForm = (body) => {
  const name = text(body.name)
  const category = text(body.category).toUpperCase()
  const missing = []
  if (!name) missing.push('department name')
  if (!CATEGORIES.includes(category)) missing.push('category (Hospital or Token)')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)
  return { name, category }
}

/* Department code from the address (/api/opd-departments/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code < 0) throw fail(400, 'Department not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(10), user.locaCode)

/* USER_ID = the logged-in user's ID (U_ID) */
const editUser = (user) => text(user.userId).slice(0, 50) || null

/* TERM_ID = the user's machine name, like the old site (e.g. UZAIR-17).
   A web page cannot read the computer name, so the server finds it from the user's network address:
   - the site is opened on the same computer as the server: that computer's name
   - another computer on the network: its name from the network (reverse DNS)
   - the name cannot be found: the user's IP address, so TERM_ID is never empty */
const machineName = async (req) => {
  const ip = text(req.ip || req.socket?.remoteAddress)
  if (!ip || LOCAL_IPS.has(ip)) return os.hostname().toUpperCase()

  const address = ip.replace(/^::ffff:/, '')
  try {
    const names = await Promise.race([
      dns.reverse(address),
      new Promise((resolve) => setTimeout(() => resolve([]), NAME_LOOKUP_MS)),
    ])
    const host = text(names[0]).split('.')[0]
    if (host) return host.toUpperCase()
  } catch {
    /* No name on the network: the IP address is saved instead */
  }
  return address
}

/* Runs the Save | Update procedure (code null = new department) and turns its result into a reply */
const runSave = async (req, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('OPD_CODE', sql.Int, code)
    .input('OPD_NAME', sql.NVarChar(sql.MAX), form.name)
    .input('D_CATE', sql.NVarChar(1), form.category)
    .input('TERM_ID', sql.NVarChar(sql.MAX), await machineName(req))
    .input('USER_ID', sql.NVarChar(50), editUser(req.user))
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter department name.')
  if (row.Result === 'NO_CATE') throw fail(400, 'Please select Hospital or Token.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Department not found.')
  return row
}

/* ---------- GET /api/opd-departments : the departments of this hospital / location (A-Z) ---------- */
const listDepartments = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    departments: result.recordset.map((r) => ({
      code: Number(r.OPD_CODE),
      name: text(r.OPD_NAME),
      category: CATEGORIES.includes(text(r.D_CATE)) ? text(r.D_CATE) : '',
      active: Number(r.IS_ACTIVE) === 1,
      createdAt: text(r.CreateAtText),
    })),
  })
}

/* ---------- POST /api/opd-departments : new department (the code is made by the database) ---------- */
const createDepartment = async (req, res) => {
  const row = await runSave(req, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.OpdCode) })
}

/* ---------- PUT /api/opd-departments/:code : change the name and category ---------- */
const updateDepartment = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/opd-departments/:code/status : active or inactive ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('OPD_CODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Department not found.')
  res.json({ ok: true })
}

export { listDepartments, createDepartment, updateDepartment, updateStatus }
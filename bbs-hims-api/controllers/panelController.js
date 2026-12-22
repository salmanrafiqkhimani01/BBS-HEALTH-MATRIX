import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/2_HIMS_PANEL_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_PANEL_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_PANEL_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_PANEL_ENTRY_STATUS_UPDATE'

/* Allowed values, the same as the old HIMS_PANEL_REG */
const MODES = ['Cash', 'Credit', 'Panel']
const SPECS = ['Y', 'N']

/* Longest text of each field (HIMS_PANEL column sizes; phones are 11 after 1_ALTER_HIMS_PANEL_phone.sql) */
const MAX = { name: 100, address: 30, phone: 11, abbr: 50 }

const text = (v) => String(v ?? '').trim()

/* Discount %: empty = 0, otherwise a whole number from 0 to 100 (the columns are INT) */
const readDiscount = (value, label) => {
  const raw = text(value)
  if (raw === '') return 0
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 0 || n > 100) throw fail(400, `${label} must be a whole number from 0 to 100.`)
  return n
}

/* Text that may be empty, with its longest length checked */
const readOptional = (value, max, label) => {
  const v = text(value)
  if (v.length > max) throw fail(400, `${label} can be at most ${max} characters.`)
  return v || null
}

/* Only Panel Name and Cash Mode are required (sir's rule); the same name may be saved again */
const readForm = (body) => {
  const name = text(body.name)
  const mode = text(body.mode)
  const missing = []
  if (!name) missing.push('panel name')
  if (!MODES.includes(mode)) missing.push('cash mode')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)
  if (name.length > MAX.name) throw fail(400, `Panel name can be at most ${MAX.name} characters.`)

  const spec = text(body.spec).toUpperCase()
  if (spec && !SPECS.includes(spec)) throw fail(400, 'SPEC must be Y or N.')

  return {
    name,
    mode,
    address1: readOptional(body.address1, MAX.address, 'Address 1'),
    address2: readOptional(body.address2, MAX.address, 'Address 2'),
    phone1: readOptional(body.phone1, MAX.phone, 'Phone 1'),
    phone2: readOptional(body.phone2, MAX.phone, 'Phone 2'),
    discIpd: readDiscount(body.discIpd, 'Discount for IPD'),
    discOpd: readDiscount(body.discOpd, 'Discount for OPD'),
    spec: spec || null,
    abbr: readOptional(body.abbr, MAX.abbr, 'Abbreviation'),
  }
}

/* Panel code from the address (/api/panels/0004): 1 to 5 digits, never shown on the page */
const readCode = (value) => {
  const code = text(value)
  if (!/^\d{1,5}$/.test(code)) throw fail(400, 'Panel not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* Runs the Save | Update procedure (code null = new panel) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('COMP1_CODE', sql.NVarChar(5), code)
    .input('COMP1_NAME', sql.NVarChar(100), form.name)
    .input('CMODE', sql.NVarChar(8), form.mode)
    .input('ADDRESS1', sql.NVarChar(30), form.address1)
    .input('ADDRESS2', sql.NVarChar(30), form.address2)
    .input('PHONE1', sql.NVarChar(11), form.phone1)
    .input('PHONE2', sql.NVarChar(11), form.phone2)
    .input('DISC', sql.Int, form.discIpd)
    .input('DISCOPD', sql.Int, form.discOpd)
    .input('SPEC', sql.NVarChar(1), form.spec)
    .input('ABBR', sql.NVarChar(50), form.abbr)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter panel name.')
  if (row.Result === 'NO_MODE') throw fail(400, 'Please select cash mode.')
  if (row.Result === 'BAD_SPEC') throw fail(400, 'SPEC must be Y or N.')
  if (row.Result === 'BAD_DISC') throw fail(400, 'Discount must be a whole number from 0 to 100.')
  if (row.Result === 'CODE_LIMIT') throw fail(400, 'Panel code limit reached (9999).')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Panel not found.')
  return row
}

/* ---------- GET /api/panels : the panels of this hospital / location ---------- */
const listPanels = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    panels: result.recordset.map((r) => ({
      code: text(r.COMP1_CODE),
      name: text(r.COMP1_NAME),
      address1: text(r.ADDRESS1),
      address2: text(r.ADDRESS2),
      phone1: text(r.PHONE1),
      phone2: text(r.PHONE2),
      discIpd: Number(r.DISC) || 0,
      discOpd: Number(r.DISCOPD) || 0,
      spec: SPECS.includes(text(r.SPEC)) ? text(r.SPEC) : '',
      abbr: text(r.ABBR),
      mode: text(r.CMODE),
      active: Number(r.IS_ACTIVE) === 1,
    })),
  })
}

/* ---------- POST /api/panels : new panel (the 4-digit code is made by the database) ---------- */
const createPanel = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: text(row.Comp1Code) })
}

/* ---------- PUT /api/panels/:code : change the panel ---------- */
const updatePanel = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/panels/:code/status : active or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('COMP1_CODE', sql.NVarChar(5), code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Panel not found.')
  res.json({ ok: true })
}

export { listPanels, createPanel, updatePanel, updateStatus }
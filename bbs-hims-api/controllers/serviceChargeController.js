import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_SRATE_ENTRY_procedures.sql) */
const PROC_HEADS = 'dbo.HIMS_SRATE_ENTRY_HEADS_GET'
const PROC_PANELS = 'dbo.HIMS_SRATE_ENTRY_PANELS_GET'
const PROC_LIST = 'dbo.HIMS_SRATE_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_SRATE_ENTRY_SAVE'

/* Rates are numeric(18,1) in SETUP_HIMS_SRATE: 0 or more, at most 1 decimal */
const MAX_RATE = 99999999.9
const MAX_ROWS = 2000

const text = (v) => String(v ?? '').trim()

/* Head code: whole number > 0 */
const readHead = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Please select service head.')
  return code
}

/* Panel code is text (leading zeros like 0003 must stay) */
const readPanel = (value) => {
  const code = text(value)
  if (!/^[0-9A-Za-z]{1,20}$/.test(code)) throw fail(400, 'Please select panel name.')
  return code
}

/* Service code is text (some codes start with 0) */
const readService = (value) => {
  const code = text(value)
  if (!/^\d{1,20}$/.test(code)) throw fail(400, 'A service in the list is not valid. Please reload the page.')
  return code
}

/* One rate: empty = 0; 0 is saved too */
const readRate = (value, label, serviceName) => {
  const raw = text(value)
  if (raw === '') return 0
  if (!/^\d+(\.\d)?$/.test(raw)) {
    throw fail(400, `${label} of "${serviceName}" must be 0 or more, with at most 1 decimal.`)
  }
  const rate = Number(raw)
  if (rate > MAX_RATE) throw fail(400, `${label} of "${serviceName}" is too large.`)
  return rate
}

/* Checks the whole "Save All Rates" request */
const readSave = (body) => {
  const headCode = readHead(body.headCode)
  const panelCode = readPanel(body.panelCode)
  const rows = Array.isArray(body.rates) ? body.rates : []
  if (rows.length === 0) throw fail(400, 'There are no services to save.')
  if (rows.length > MAX_ROWS) throw fail(400, `At most ${MAX_ROWS} services can be saved at once.`)

  const seen = new Set()
  const rates = rows.map((r) => {
    const code = readService(r.code)
    if (seen.has(code)) throw fail(400, 'A service is repeated in the list. Please reload the page.')
    seen.add(code)
    const name = text(r.name) || code
    return {
      code,
      name,
      charges: readRate(r.charges, 'Charges', name),
      drCharges: readRate(r.drCharges, 'Dr charges', name),
      procCharges: readRate(r.procCharges, 'Proc charges', name),
    }
  })
  return { headCode, panelCode, rates }
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* Who saved the rates (LASTEDITUSER) and from where (LASTEDITTERM) */
const editUser = (user) => text(user.username).slice(0, 50) || null
const editTerm = (req) => text(req.ip).slice(0, 50) || null

/* ---------- GET /api/service-charges : Service Head and (active) Panel dropdowns ---------- */
const listSetup = async (req, res) => {
  const pool = await getPool()
  const [heads, panels] = await Promise.all([
    byUser(pool.request(), req.user).execute(PROC_HEADS),
    byUser(pool.request(), req.user).execute(PROC_PANELS),
  ])
  res.json({
    ok: true,
    heads: heads.recordset.map((r) => ({ code: Number(r.HEAD_CODE), name: text(r.HEAD_NAME) })),
    panels: panels.recordset.map((r) => ({ code: text(r.COMP1_CODE), name: text(r.COMP1_NAME) })),
  })
}

/* ---------- GET /api/service-charges/rates?head=4&panel=0003 : services of the head with this panel's rates ---------- */
const listRates = async (req, res) => {
  const headCode = readHead(req.query.head)
  const panelCode = readPanel(req.query.panel)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('HEAD_CODE', sql.Int, headCode)
    .input('COMP1_CODE', sql.NVarChar(20), panelCode)
    .execute(PROC_LIST)
  res.json({
    ok: true,
    services: result.recordset.map((r) => ({
      code: text(r.SER_CODE),
      name: text(r.SER_NAME),
      charges: Number(r.CHARGES) || 0,
      drCharges: Number(r.DCHARGES) || 0,
      procCharges: Number(r.PCHARGES) || 0,
    })),
  })
}

/* ---------- PUT /api/service-charges : Save All Rates (every row, 0 too) in ONE transaction ---------- */
const saveRates = async (req, res) => {
  const form = readSave(req.body)
  const user = editUser(req.user)
  const term = editTerm(req)
  const pool = await getPool()
  const tx = new sql.Transaction(pool)
  let saved = 0
  let updated = 0

  await tx.begin()
  try {
    for (const r of form.rates) {
      const result = await byUser(new sql.Request(tx), req.user)
        .input('HEAD_CODE', sql.Int, form.headCode)
        .input('SER_CODE', sql.NVarChar(20), r.code)
        .input('COMP1_CODE', sql.NVarChar(20), form.panelCode)
        .input('CHARGES', sql.Numeric(18, 1), r.charges)
        .input('DCHARGES', sql.Numeric(18, 1), r.drCharges)
        .input('PCHARGES', sql.Numeric(18, 1), r.procCharges)
        .input('EDIT_USER', sql.NVarChar(50), user)
        .input('EDIT_TERM', sql.NVarChar(50), term)
        .execute(PROC_SAVE)
      const outcome = result.recordset[0]?.Result
      if (outcome === 'NO_SERVICE') throw fail(400, `"${r.name}" is not a service of the selected head.`)
      if (outcome === 'NO_PANEL') throw fail(400, 'The selected panel was not found or is not active.')
      if (outcome === 'BAD_RATE') throw fail(400, `Rates of "${r.name}" cannot be less than 0.`)
      if (outcome === 'SAVED') saved += 1
      else if (outcome === 'UPDATED') updated += 1
      else throw fail(500, 'The rates could not be saved.')
    }
    await tx.commit()
  } catch (err) {
    /* Nothing is kept when one row fails */
    try {
      await tx.rollback()
    } catch {
      /* already rolled back by SQL Server */
    }
    throw err
  }

  res.json({ ok: true, saved, updated })
}

export { listSetup, listRates, saveRates }
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_BED_ENTRY_procedures.sql) */
const PROC_SWARDS = 'dbo.HIMS_BED_ENTRY_SWARDS_GET'
const PROC_LIST = 'dbo.HIMS_BED_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_BED_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_BED_ENTRY_STATUS_UPDATE'

/* Longest text and biggest charges (the SETUP_HIMS_BEDS column sizes; CHARGES is numeric(18,0)) */
const MAX = { name: 250, floor: 250, charges: 999999999 }

const text = (v) => String(v ?? '').trim()

/* Sub ward, bed name, floor and charges are all required; charges are a whole number, 0 or more */
const readForm = (body) => {
  const subWardCode = Number(body.subWardCode)
  const name = text(body.name)
  const floor = text(body.floor)
  const chargesText = text(body.charges)
  const missing = []
  if (!Number.isInteger(subWardCode) || subWardCode <= 0) missing.push('sub-ward')
  if (!name) missing.push('bed name')
  if (!floor) missing.push('floor')
  if (chargesText === '') missing.push('charges')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)
  if (name.length > MAX.name) throw fail(400, `Bed name can be at most ${MAX.name} characters.`)
  if (floor.length > MAX.floor) throw fail(400, `Floor can be at most ${MAX.floor} characters.`)
  if (!/^\d+$/.test(chargesText) || Number(chargesText) > MAX.charges) {
    throw fail(400, 'Charges must be a whole number, 0 or more.')
  }
  return { subWardCode, name, floor, charges: Number(chargesText) }
}

/* Bed code from the address (/api/beds/12) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Bed not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(5), user.locaCode)

/* C_USER = the logged-in user's ID (U_ID), not the computer name */
const editUser = (user) => text(user.userId).slice(0, 50) || null

/* Runs the Save | Update procedure (code null = new bed) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('BCODE', sql.Int, code)
    .input('BNAME', sql.NVarChar(250), form.name)
    .input('SWCODE', sql.Int, form.subWardCode)
    .input('FLOOR', sql.NVarChar(250), form.floor)
    .input('CHARGES', sql.Numeric(18, 0), form.charges)
    .input('C_USER', sql.NVarChar(50), editUser(user))
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter bed name.')
  if (row.Result === 'NO_FLOOR') throw fail(400, 'Please enter floor.')
  if (row.Result === 'BAD_CHARGES') throw fail(400, 'Charges must be a whole number, 0 or more.')
  if (row.Result === 'NO_SWARD') throw fail(400, 'The selected sub-ward was not found or is locked.')
  if (row.Result === 'OCCUPIED') {
    throw fail(409, 'A patient is admitted on this bed. Only its floor and charges can be changed.')
  }
  if (row.Result === 'DUPLICATE') throw fail(409, 'This bed name already exists in this sub-ward.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Bed not found.')
  return row
}

/* ---------- GET /api/beds : active sub wards and the beds of this hospital / location ---------- */
const listBeds = async (req, res) => {
  const pool = await getPool()
  const [subWards, list] = await Promise.all([
    byUser(pool.request(), req.user).execute(PROC_SWARDS),
    byUser(pool.request(), req.user).execute(PROC_LIST),
  ])
  res.json({
    ok: true,
    subWards: subWards.recordset.map((r) => ({
      code: String(Number(r.SWCODE)),
      name: text(r.SWNAME),
      floor: text(r.FLOOR),
    })),
    beds: list.recordset.map((r) => ({
      code: Number(r.BCODE),
      name: text(r.BNAME),
      subWardCode: r.SWCODE === null || r.SWCODE === undefined ? '' : String(Number(r.SWCODE)),
      floor: text(r.FLOOR),
      charges: r.CHARGES === null || r.CHARGES === undefined ? '' : String(Number(r.CHARGES)),
      active: Number(r.ACTIVE) === 1,
      occupied: text(r.STATUS).toLowerCase() === 'occupied',
      status: text(r.STATUS),
    })),
  })
}

/* ---------- POST /api/beds : new bed (the code is made by the database) ---------- */
const createBed = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.BedCode) })
}

/* ---------- PUT /api/beds/:code : change a bed (occupied: floor and charges only) ---------- */
const updateBed = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/beds/:code/status : active or locked (an occupied bed cannot be locked) ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('BCODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  const outcome = result.recordset[0]?.Result
  if (outcome === 'NOT_FOUND') throw fail(404, 'Bed not found.')
  if (outcome === 'OCCUPIED') throw fail(409, 'A patient is admitted on this bed. It cannot be locked.')
  res.json({ ok: true })
}

export { listBeds, createBed, updateBed, updateStatus }
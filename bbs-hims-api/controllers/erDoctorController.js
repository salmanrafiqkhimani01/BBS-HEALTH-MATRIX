import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_ER_DOCTOR_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_ER_DOCTOR_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_ER_DOCTOR_ENTRY_SAVE'
const PROC_STATUS = 'dbo.HIMS_ER_DOCTOR_ENTRY_STATUS_UPDATE'

/* Page names of the columns, for the "too long" message */
const FIELD_NAMES = {
  DR_NAME: 'Doctor name',
  PMDC: 'P.M.D.C',
  DR_NIC: 'CNIC',
  DR_PHONE: 'Phone',
  DR_ADD: 'Address',
}

const text = (v) => String(v ?? '').trim()
const digits = (v) => text(v).replace(/\D/g, '')

/* YYYY-MM-DD that is a real calendar date, or null */
const toDate = (value) => {
  const s = text(value)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null
}

/* All fields are required (sir's rule).
   CNIC: 13 digits, saved as 12345-1234567-1. Phone: 11 digits (e.g. 03001234567). */
const readForm = (body) => {
  const name = text(body.doctorName)
  const pmdc = text(body.pmdc)
  const cnicDigits = digits(body.cnic)
  const phone = digits(body.phone)
  const address = text(body.address)
  const doj = toDate(body.doj)

  const missing = []
  if (!name) missing.push('doctor name')
  if (!pmdc) missing.push('P.M.D.C')
  if (!cnicDigits) missing.push('CNIC')
  if (!phone) missing.push('phone')
  if (!text(body.doj)) missing.push('D.O.J')
  if (!address) missing.push('address')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)

  if (cnicDigits.length !== 13) throw fail(400, 'CNIC must be 13 digits (e.g. 42101-1234567-1).')
  if (phone.length !== 11) throw fail(400, 'Phone must be 11 digits (e.g. 03001234567).')
  if (!doj) throw fail(400, 'Please enter a valid D.O.J.')

  const cnic = `${cnicDigits.slice(0, 5)}-${cnicDigits.slice(5, 12)}-${cnicDigits.slice(12)}`
  return { name, pmdc, cnic, phone, address, doj }
}

/* Doctor code from the address (/api/er-doctors/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Doctor not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(10), user.locaCode)

/* Runs the Save | Update procedure (code null = new doctor) and turns its result into a reply */
const runSave = async (user, code, form) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('DR_CODE', sql.Int, code)
    .input('DR_NAME', sql.NVarChar(4000), form.name)
    .input('PMDC', sql.NVarChar(4000), form.pmdc)
    .input('DR_NIC', sql.NVarChar(4000), form.cnic)
    .input('DR_PHONE', sql.NVarChar(4000), form.phone)
    .input('DR_ADD', sql.NVarChar(4000), form.address)
    .input('D_O_J', sql.Date, form.doj)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_NAME') throw fail(400, 'Please enter doctor name.')
  if (row.Result === 'NO_PMDC') throw fail(400, 'Please enter P.M.D.C.')
  if (row.Result === 'NO_CNIC') throw fail(400, 'Please enter CNIC.')
  if (row.Result === 'NO_PHONE') throw fail(400, 'Please enter phone.')
  if (row.Result === 'NO_ADDRESS') throw fail(400, 'Please enter address.')
  if (row.Result === 'NO_DOJ') throw fail(400, 'Please enter D.O.J.')
  if (row.Result === 'TOO_LONG') {
    throw fail(400, `${FIELD_NAMES[row.Field] || 'A field'} can be at most ${Number(row.MaxLen)} characters.`)
  }
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Doctor not found.')
  return row
}

/* ---------- GET /api/er-doctors : all doctors of this hospital / location (A-Z, no limit) ---------- */
const listDoctors = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LIST)
  res.json({
    ok: true,
    doctors: result.recordset.map((r) => ({
      code: Number(r.DR_CODE),
      name: text(r.DR_NAME),
      pmdc: text(r.PMDC),
      cnic: text(r.DR_NIC),
      phone: text(r.DR_PHONE),
      address: text(r.DR_ADD),
      doj: text(r.D_O_J_TEXT),
      active: r.IS_ACTIVE === true || Number(r.IS_ACTIVE) === 1,
    })),
  })
}

/* ---------- POST /api/er-doctors : new doctor (the code is made by the database) ---------- */
const createDoctor = async (req, res) => {
  const row = await runSave(req.user, null, readForm(req.body))
  res.status(201).json({ ok: true, code: Number(row.DrCode) })
}

/* ---------- PUT /api/er-doctors/:code : change the doctor (locked doctors too) ---------- */
const updateDoctor = async (req, res) => {
  const code = readCode(req.params.code)
  await runSave(req.user, code, readForm(req.body))
  res.json({ ok: true })
}

/* ---------- PUT /api/er-doctors/:code/status : active (Unlocked) or inactive (Locked) ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  if (typeof req.body.active !== 'boolean') throw fail(400, 'Status must be active or inactive.')
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('DR_CODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Doctor not found.')
  res.json({ ok: true })
}

export { listDoctors, createDoctor, updateDoctor, updateStatus }
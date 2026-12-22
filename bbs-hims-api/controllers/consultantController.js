import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_CONSULTANT_ENTRY_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_CONSULTANT_ENTRY_LIST_GET'
const PROC_SPECS = 'dbo.HIMS_CONSULTANT_ENTRY_SPEC_GET'
const PROC_SAVE = 'dbo.HIMS_CONSULTANT_ENTRY_SAVE'
const PROC_UPDATE = 'dbo.HIMS_CONSULTANT_ENTRY_UPDATE'
const PROC_STATUS = 'dbo.HIMS_CONSULTANT_ENTRY_STATUS_UPDATE'

/* Longest text each field may have (the HIMS_DOCTORS column sizes) */
const MAX = { name: 50, mobile: 15, email: 30, address: 70, area: 50, residence: 15, office: 15, ntn: 50 }

/* Field names shown in error messages */
const LABEL = {
  mobile: 'Mobile no',
  email: 'Email',
  address: 'Address',
  area: 'Area',
  residence: 'Residence',
  office: 'Office',
  ntn: 'N.T.N',
}

/* RPT choices (same as the old site's dropdown) */
const RPT_VALUES = ['YES', 'NO']

const text = (v) => String(v ?? '').trim()

/* Optional text field: empty = NULL in the database */
const optional = (body, key) => {
  const value = text(body[key])
  if (value.length > MAX[key]) throw fail(400, `${LABEL[key]} can be at most ${MAX[key]} characters.`)
  return value || null
}

/* Checks the form sent by the page. Only the name is required. */
const readForm = (body) => {
  const name = text(body.name)
  if (!name) throw fail(400, 'Please enter consultant name.')
  if (name.length > MAX.name) throw fail(400, `Consultant name can be at most ${MAX.name} characters.`)

  /* Speciality code ('' = not chosen = NULL); 0 is a real speciality (NONE) */
  const specText = text(body.specCode)
  const specCode = specText === '' ? null : Number(specText)
  if (specCode !== null && (!Number.isInteger(specCode) || specCode < 0)) throw fail(400, 'Please select a valid speciality.')

  /* Share % : whole number 0 - 100 (the column keeps no decimals) */
  const shareText = text(body.share)
  const share = shareText === '' ? 0 : Number(shareText)
  if (!Number.isInteger(share) || share < 0 || share > 100) throw fail(400, 'Share must be a whole number from 0 to 100.')

  const rpt = text(body.rpt).toUpperCase()
  if (rpt && !RPT_VALUES.includes(rpt)) throw fail(400, 'Please select RPT as YES or NO.')

  return {
    name,
    specCode,
    mobile: optional(body, 'mobile'),
    email: optional(body, 'email'),
    address: optional(body, 'address'),
    area: optional(body, 'area'),
    residence: optional(body, 'residence'),
    office: optional(body, 'office'),
    ntn: optional(body, 'ntn'),
    share,
    rpt: rpt || null,
  }
}

/* Consultant code from the address (/api/consultants/12); 0 is a real code (SELF) */
const readCode = (value) => {
  const code = Number(value)
  if (String(value ?? '').trim() === '' || !Number.isInteger(code) || code < 0) throw fail(400, 'Consultant not found.')
  return code
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* The form's fields on a save / update call */
const withForm = (request, user, form) =>
  byUser(request, user)
    .input('DOCT_NAME', sql.NVarChar(50), form.name)
    .input('DR_SPEC', sql.Int, form.specCode)
    .input('DR_MOB', sql.NVarChar(15), form.mobile)
    .input('DR_EMAIL', sql.NVarChar(30), form.email)
    .input('DR_ADD', sql.NVarChar(70), form.address)
    .input('DR_AREA', sql.NVarChar(50), form.area)
    .input('DR_RES', sql.NVarChar(15), form.residence)
    .input('DR_OFF', sql.NVarChar(15), form.office)
    .input('NTN', sql.NVarChar(50), form.ntn)
    .input('SHARE', sql.Numeric(18, 0), form.share)
    .input('RPT', sql.NVarChar(3), form.rpt)

/* ---------- GET /api/consultants : the consultants and the Speciality list ---------- */
const listConsultants = async (req, res) => {
  const pool = await getPool()
  const [list, specs] = await Promise.all([
    byUser(pool.request(), req.user).execute(PROC_LIST),
    byUser(pool.request(), req.user).execute(PROC_SPECS),
  ])

  res.json({
    ok: true,
    consultants: list.recordset.map((r) => ({
      code: Number(r.DOCT_CODE),
      name: text(r.DOCT_NAME),
      specCode: text(r.SpecCode),
      specName: text(r.SpecName),
      mobile: text(r.DR_MOB),
      email: text(r.DR_EMAIL),
      address: text(r.DR_ADD),
      area: text(r.DR_AREA),
      residence: text(r.DR_RES),
      office: text(r.DR_OFF),
      ntn: text(r.NTN),
      share: Number(r.SHARE) || 0,
      rpt: text(r.RPT).toUpperCase(),
      active: Number(r.IsActive) === 1,
    })),
    specialities: specs.recordset.map((r) => ({ code: String(Number(r.spec_code)), name: text(r.spec_name) })),
  })
}

/* ---------- POST /api/consultants : add a consultant (the code is made by the database) ---------- */
const createConsultant = async (req, res) => {
  const form = readForm(req.body)
  const pool = await getPool()
  const result = await withForm(pool.request(), req.user, form).execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_SPEC') throw fail(400, 'The selected speciality was not found.')
  res.status(201).json({ ok: true, code: Number(row.DoctCode) })
}

/* ---------- PUT /api/consultants/:code : change a consultant ---------- */
const updateConsultant = async (req, res) => {
  const code = readCode(req.params.code)
  const form = readForm(req.body)
  const pool = await getPool()
  const result = await withForm(pool.request(), req.user, form).input('DOCT_CODE', sql.Int, code).execute(PROC_UPDATE)
  const outcome = result.recordset[0]?.Result
  if (outcome === 'NO_SPEC') throw fail(400, 'The selected speciality was not found.')
  if (outcome === 'NOT_FOUND') throw fail(404, 'Consultant not found.')
  res.json({ ok: true })
}

/* ---------- PUT /api/consultants/:code/status : active (unlocked) or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('DOCT_CODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Consultant not found.')
  res.json({ ok: true })
}

export { listConsultants, createConsultant, updateConsultant, updateStatus }
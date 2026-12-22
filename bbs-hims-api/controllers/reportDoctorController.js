import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_RP_DOCTOR_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_RP_DOCTOR_LIST_GET'
const PROC_HEADS = 'dbo.HIMS_RP_DOCTOR_HEADS_GET'
const PROC_SAVE = 'dbo.HIMS_RP_DOCTOR_SAVE'
const PROC_UPDATE = 'dbo.HIMS_RP_DOCTOR_UPDATE'
const PROC_STATUS = 'dbo.HIMS_RP_DOCTOR_STATUS_UPDATE'

/* Longest text each field may have (fits the HIMS_RP_DOCTOR columns) */
const MAX = { name: 125, fDegree: 100, degree: 100 }

/* Biggest signature image (the image is saved in the database, not in a folder) */
const MAX_IMAGE_MB = 2
const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024

/* Image types allowed for a signature, found from the file's first bytes (not from its name) */
const IMAGE_TYPES = [
  { mime: 'image/png', test: (b) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: 'image/jpeg', test: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/gif', test: (b) => b.length > 6 && b.toString('ascii', 0, 4) === 'GIF8' },
  {
    mime: 'image/webp',
    test: (b) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP',
  },
]

const text = (v) => String(v ?? '').trim()

/* Saved image bytes -> 'data:image/png;base64,...' for the page ('' when there is none) */
const toDataUrl = (bytes) => {
  if (!bytes || !bytes.length) return ''
  const type = IMAGE_TYPES.find((t) => t.test(bytes))
  return type ? `data:${type.mime};base64,${bytes.toString('base64')}` : ''
}

/* Image sent by the page ('data:image/...;base64,...') -> bytes for the database (null = no new image) */
const readImage = (value) => {
  if (value === undefined || value === null || value === '') return null
  const match = /^data:image\/[a-z+.-]+;base64,([A-Za-z0-9+/=]+)$/i.exec(String(value))
  if (!match) throw fail(400, 'Please choose a valid signature image.')
  const bytes = Buffer.from(match[1], 'base64')
  if (bytes.length > MAX_IMAGE_BYTES) throw fail(400, `The signature image can be at most ${MAX_IMAGE_MB} MB.`)
  if (!IMAGE_TYPES.some((t) => t.test(bytes))) throw fail(400, 'The signature must be a PNG, JPG, GIF or WEBP image.')
  return bytes
}

/* Checks the form sent by the page */
const readForm = (body) => {
  const name = text(body.name)
  const fDegree = text(body.fDegree)
  const degree = text(body.degree)
  const headCode = Number(body.headCode)
  if (!name) throw fail(400, 'Please enter doctor name.')
  if (name.length > MAX.name) throw fail(400, `Doctor name can be at most ${MAX.name} characters.`)
  if (!Number.isInteger(headCode) || headCode <= 0) throw fail(400, 'Please select head service.')
  if (fDegree.length > MAX.fDegree) throw fail(400, `Foreign degree can be at most ${MAX.fDegree} characters.`)
  if (degree.length > MAX.degree) throw fail(400, `Qualification / degree can be at most ${MAX.degree} characters.`)
  return { name, fDegree: fDegree || null, degree: degree || null, headCode, sign: readImage(body.signature) }
}

/* Doctor code from the address (/api/report-doctors/3) */
const readCode = (value) => {
  const code = Number(value)
  if (!Number.isInteger(code) || code <= 0) throw fail(400, 'Doctor not found.')
  return code
}

/* The form's fields on a procedure call (the hospital / location always come from the login) */
const withForm = (request, user, form) =>
  request
    .input('SYS_ID', sql.Int, user.sysId)
    .input('LOCA_CODE', sql.NVarChar(10), user.locaCode)
    .input('DR_NAME', sql.NVarChar(125), form.name)
    .input('DR_SIGN', sql.VarBinary(sql.MAX), form.sign)
    .input('DR_F', sql.NVarChar(200), form.fDegree)
    .input('DR_DEG', sql.NVarChar(200), form.degree)
    .input('HEAD_CODE', sql.Int, form.headCode)

/* ---------- GET /api/report-doctors : the doctors and the Head Service list ---------- */
const listDoctors = async (req, res) => {
  const pool = await getPool()
  const byUser = () =>
    pool.request().input('SYS_ID', sql.Int, req.user.sysId).input('LOCA_CODE', sql.NVarChar(10), req.user.locaCode)
  const [list, heads] = await Promise.all([byUser().execute(PROC_LIST), byUser().execute(PROC_HEADS)])

  res.json({
    ok: true,
    doctors: list.recordset.map((r) => ({
      code: Number(r.RP_DR_CODE),
      name: text(r.RP_DR_NAME),
      signature: toDataUrl(r.RP_DR_SIGN),
      fDegree: text(r.RP_DR_F),
      degree: text(r.RP_DR_DEG),
      headCode: Number(r.HEAD_CODE) || 0,
      headName: text(r.HEAD_NAME),
      active: r.IsActive === true || Number(r.IsActive) === 1,
    })),
    heads: heads.recordset.map((r) => ({ code: Number(r.HEAD_CODE), name: text(r.HEAD_NAME) })),
  })
}

/* ---------- POST /api/report-doctors : add a doctor (the code is made by the database) ---------- */
const createDoctor = async (req, res) => {
  const form = readForm(req.body)
  const pool = await getPool()
  const result = await withForm(pool.request(), req.user, form).execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  if (row.Result === 'NO_HEAD') throw fail(400, 'The selected head service was not found.')
  res.status(201).json({ ok: true, code: Number(row.DrCode) })
}

/* ---------- PUT /api/report-doctors/:code : change a doctor (no new image = keep the saved one) ---------- */
const updateDoctor = async (req, res) => {
  const code = readCode(req.params.code)
  const form = readForm(req.body)
  const pool = await getPool()
  const result = await withForm(pool.request(), req.user, form).input('DR_CODE', sql.Int, code).execute(PROC_UPDATE)
  const outcome = result.recordset[0]?.Result
  if (outcome === 'NO_HEAD') throw fail(400, 'The selected head service was not found.')
  if (outcome === 'NOT_FOUND') throw fail(404, 'Doctor not found.')
  res.json({ ok: true })
}

/* ---------- PUT /api/report-doctors/:code/status : Active (unlocked) or locked ---------- */
const updateStatus = async (req, res) => {
  const code = readCode(req.params.code)
  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(10), req.user.locaCode)
    .input('DR_CODE', sql.Int, code)
    .input('IS_ACTIVE', sql.Bit, req.body.active === true)
    .execute(PROC_STATUS)
  if (result.recordset[0]?.Result === 'NOT_FOUND') throw fail(404, 'Doctor not found.')
  res.json({ ok: true })
}

export { listDoctors, createDoctor, updateDoctor, updateStatus }
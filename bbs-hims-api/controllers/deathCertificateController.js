import os from 'os'
import { promises as dns } from 'dns'
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_DEATH_ENTRY_procedures.sql) */
const PROC_COUNTS = 'dbo.HIMS_DEATH_ENTRY_COUNTS_GET'
const PROC_PATIENTS = 'dbo.HIMS_DEATH_ENTRY_PATIENTS_GET'
const PROC_LIST = 'dbo.HIMS_DEATH_ENTRY_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_DEATH_ENTRY_SAVE'
const PROC_PASSWORD = 'dbo.HIMS_DEATH_ENTRY_USER_PASSWORD_GET'

/* Fixed lists of the page (keep the same as DeathCertificateData.js). Empty is allowed except gender. */
const GENDERS = ['Male', 'Female', 'Transgender']
const MARITAL_STATUS = ['Single', 'Married', 'Divorced', 'Widowed']
const MANNER_OF_DEATH = ['Natural', 'Accident', 'Suicide', 'Homicide', 'Pending Investigation', 'Undetermined']
const DEATH_TYPES = ['Hospital Death', 'Brought Dead', 'Maternal Death', 'Neonatal Death', 'Stillbirth']

/* Column sizes (HIMS_DEATH, and HIMS_MEDI_REG for the values that are copied to the patient):
   longer text would be cut off by SQL Server, so it is refused here */
const SIZES = {
  fatherName: 100,
  age: 40,
  religion: 20,
  caste: 80,
  address: 250,
  diagnosis: 500,
  immediateCause: 240,
  underlyingCause: 500,
  designation: 100,
  recipientName: 240,
  recipientParentage: 150,
  relationship: 50,
  recipientAddress: 500,
  handoverDoctor: 150,
  handoverDesignation: 100,
}

const FIELD_NAMES = {
  fatherName: 'Father / Husband Name',
  age: 'Age',
  religion: 'Religion',
  caste: 'Caste',
  address: 'Complete Address',
  diagnosis: 'Diagnosis',
  immediateCause: 'Immediate Cause Of Death',
  underlyingCause: 'Underlying Cause Of Death',
  designation: 'Designation',
  recipientName: 'Recipient Name',
  recipientParentage: 'Recipient Parentage',
  relationship: 'Relationship To Deceased',
  recipientAddress: 'Recipient Address',
  handoverDoctor: 'Body Handing-Over Doctor',
  handoverDesignation: 'Handover Doctor Designation',
}

const NAME_LOOKUP_MS = 1500
const LOCAL_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

const text = (v) => String(v ?? '').trim()
const digits = (v) => text(v).replace(/\D/g, '')

/* 13 digits -> 12345-1234567-1 */
const formatCnic = (d) => `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`

/* Saved CNIC -> 12345-1234567-1 when it has 13 digits, otherwise as saved */
const showCnic = (value) => {
  const d = digits(value)
  return d.length === 13 ? formatCnic(d) : text(value)
}

/* YYYY-MM-DD that is a real calendar date, or null */
const toDate = (value) => {
  const s = text(value)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null
}

/* HH:MM (00:00 - 23:59), or null */
const toTime = (value) => {
  const s = text(value).slice(0, 5)
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : null
}

/* Received Dead: Yes / No (or true / false) -> true / false; anything else -> null */
const toYesNo = (value) => {
  if (value === true || value === 1 || value === '1' || text(value).toLowerCase() === 'yes' || value === 'true') return true
  if (value === false || value === 0 || value === '0' || text(value).toLowerCase() === 'no' || value === 'false') return false
  return null
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* The user's IP address (without the IPv6 prefix) */
const clientIp = (req) => text(req.ip || req.socket?.remoteAddress).replace(/^::ffff:/, '').slice(0, 100)

/* Machine name, like the old site (same way as the other pages):
   same computer as the server -> its name; another computer -> its network name; otherwise the IP address */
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

/* Name of the logged-in user, shown and saved as the Duty Doctor (CMO) */
const userName = (user) => (text(user.name) || text(user.username)).slice(0, 80)

/* Checks the password typed in the "Enter your password" pop-up against the logged-in user's saved password.
   Compared exactly (capital letters count), the same way as the Login page. A wrong password is 400, not 401,
   so the page does not take it as an ended session. */
const checkPassword = async (req) => {
  const typed = String(req.body.password ?? '')
  if (!typed) throw fail(400, 'Please enter your password.')
  if (typed.length > 100) throw fail(400, 'Wrong password. Please try again.')

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('U_ID', sql.NVarChar(50), text(req.user.userId).slice(0, 50))
    .execute(PROC_PASSWORD)
  const row = result.recordset[0]
  if (!row || row.IsActive === false || row.IsActive === 0) throw fail(403, 'Your user is inactive. Please contact the HIMS administrator.')
  if (String(row.Password ?? '') !== typed) throw fail(400, 'Wrong password. Please try again.')
}

/* From / To of the search pop-ups (both optional) */
const readRange = (query) => {
  const from = text(query.from) ? toDate(query.from) : null
  const to = text(query.to) ? toDate(query.to) : null
  if (text(query.from) && !from) throw fail(400, 'Please enter a valid From Date.')
  if (text(query.to) && !to) throw fail(400, 'Please enter a valid To Date.')
  if (from && to && from > to) throw fail(400, 'From Date cannot be after To Date.')
  return { from, to, search: text(query.text).slice(0, 100) }
}

/* Reads the form. Required (sir's rule): gender, CNIC, phone, date / time of death, immediate cause,
   received dead. The name of the deceased is taken from the patient's record by the procedure. */
const readForm = (body) => {
  const form = {}
  for (const key of Object.keys(SIZES)) form[key] = text(body[key])
  form.gender = text(body.gender)
  form.maritalStatus = text(body.maritalStatus)
  form.manner = text(body.manner)
  form.deathType = text(body.deathType)
  form.receivedDead = toYesNo(body.receivedDead)
  const cnicDigits = digits(body.cnic)
  const phoneDigits = digits(body.phone)
  const deathDateText = text(body.deathDate)
  const deathTimeText = text(body.deathTime)

  const missing = []
  if (!form.gender) missing.push('gender')
  if (!cnicDigits) missing.push('patient CNIC')
  if (!phoneDigits) missing.push('patient contact number')
  if (!deathDateText) missing.push('date of death')
  if (!deathTimeText) missing.push('time of death')
  if (!form.immediateCause) missing.push('immediate cause of death')
  if (text(body.receivedDead) === '' && typeof body.receivedDead !== 'boolean') missing.push('received dead')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)

  if (!GENDERS.includes(form.gender)) throw fail(400, 'Please select gender.')
  if (form.maritalStatus && !MARITAL_STATUS.includes(form.maritalStatus)) throw fail(400, 'Please select a valid marital status.')
  if (form.manner && !MANNER_OF_DEATH.includes(form.manner)) throw fail(400, 'Please select a valid manner of death.')
  if (form.deathType && !DEATH_TYPES.includes(form.deathType)) throw fail(400, 'Please select a valid death type.')
  if (form.receivedDead === null) throw fail(400, 'Please select Received Dead (Yes or No).')
  if (cnicDigits.length !== 13) throw fail(400, 'Patient CNIC must be 13 digits (e.g. 42101-1234567-1).')
  if (phoneDigits.length !== 11) throw fail(400, 'Patient contact number must be 11 digits (e.g. 03001234567).')

  form.deathDate = toDate(deathDateText)
  form.deathTime = toTime(deathTimeText)
  if (!form.deathDate) throw fail(400, 'Please enter a valid date of death.')
  if (!form.deathTime) throw fail(400, 'Please enter a valid time of death.')

  /* Recipient CNIC / phone are optional, but must be right when filled */
  const recipientCnic = digits(body.recipientCnic)
  const recipientPhone = digits(body.recipientPhone)
  if (recipientCnic && recipientCnic.length !== 13) throw fail(400, 'Recipient CNIC must be 13 digits (e.g. 42101-1234567-1).')
  if (recipientPhone && recipientPhone.length !== 11) throw fail(400, 'Recipient contact number must be 11 digits (e.g. 03001234567).')

  /* Handover date and time is not read from the page: the procedure sets it (server time) */

  for (const [key, size] of Object.entries(SIZES)) {
    if (form[key].length > size) throw fail(400, `${FIELD_NAMES[key]} can be at most ${size} characters.`)
  }

  form.cnic = formatCnic(cnicDigits)
  form.phone = phoneDigits
  form.recipientCnic = recipientCnic ? formatCnic(recipientCnic) : ''
  form.recipientPhone = recipientPhone
  return form
}

/* One admitted patient in the shape the page uses */
const patientFields = (r) => ({
  id: text(r.IPD_NO),
  mrNo: text(r.MR_NO),
  ipdNo: text(r.IPD_NO),
  name: text(r.PAT_NAME),
  guardian: text(r.GUARDIAN),
  fatherName: text(r.RELAT_NAME),
  age: text(r.AGE_TEXT),
  dob: text(r.DOB),
  gender: text(r.PAT_GENDER),
  maritalStatus: text(r.MARI_STAT),
  religion: text(r.PAT_RELIG),
  cnic: showCnic(r.PAT_NIC),
  phone: text(r.PAT_P_NO),
  address: text(r.PAT_ADDR),
  date: text(r.ADM_DATE),
  time: text(r.ADM_TIME),
  ward: text(r.WARD_NAME),
  diagnosis: text(r.DIAGNOSIS),
  hasCertificate: Number(r.HAS_CERT) === 1,
  dcno: text(r.DCNO),
})

/* One saved certificate in the shape the page uses (same names as the form) */
const certificateFields = (r) => ({
  id: text(r.DCNO),
  dcno: text(r.DCNO),
  mrNo: text(r.MR_NO),
  ipdNo: text(r.IPD_NO),
  patientName: text(r.DECEDENT_NAME),
  fatherName: text(r.RELATIVE_NAME),
  cnic: showCnic(r.DECEDENT_CNIC),
  phone: text(r.DECEDENT_PHONE),
  age: text(r.DECEDENT_AGE),
  gender: text(r.GENDER),
  maritalStatus: text(r.DECEDENT_MARITAL),
  religion: text(r.RELIGION),
  caste: text(r.CASTE),
  address: text(r.DECEDENT_ADDRESS),
  admissionDate: text(r.ADMISSION_DATE),
  admissionTime: text(r.ADMISSION_TIME),
  ward: text(r.WARD_NAME),
  diagnosis: text(r.DIAGNOSIS),
  deathDate: text(r.DEATH_DATE),
  deathTime: text(r.DEATH_TIME),
  immediateCause: text(r.IMMEDIATE_CAUSE),
  underlyingCause: text(r.UNDERLYING_CAUSE),
  manner: text(r.MANNER_OF_DEATH),
  deathType: text(r.DEATH_TYPE),
  receivedDead: r.RECEIVED_DEAD === null || r.RECEIVED_DEAD === undefined ? '' : r.RECEIVED_DEAD ? 'Yes' : 'No',
  doctor: text(r.DOCTOR_NAME),
  designation: text(r.DUTY_DESIGNATION),
  recipientName: text(r.RECIPIENT_NAME),
  recipientParentage: text(r.RECIPIENT_PARENTAGE),
  recipientCnic: showCnic(r.RECIPIENT_CNIC),
  recipientPhone: text(r.RECIPIENT_PHONE),
  relationship: text(r.RELATIONSHIP),
  handoverAt: text(r.HANDOVER_AT).replace(' ', 'T'),
  recipientAddress: text(r.RECIPIENT_ADDRESS),
  handoverDoctor: text(r.HANDOVER_DOCTOR),
  handoverDesignation: text(r.HANDOVER_DESIGNATION),
  savedDate: text(r.SAVED_DATE),
  savedTime: text(r.SAVED_TIME),
})

/* Runs the Save | Update procedure (dcno null = new certificate) and turns its result into a reply */
const runSave = async (req, dcno, mrNo, ipdNo, form) => {
  const user = req.user
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('DCNO', sql.NVarChar(50), dcno)
    .input('M_R_NO', sql.NVarChar(20), mrNo)
    .input('IPD_NO', sql.NVarChar(20), ipdNo)
    .input('RELATIVE_NAME', sql.NVarChar(100), form.fatherName || null)
    .input('DECEDENT_CNIC', sql.NVarChar(20), form.cnic)
    .input('DECEDENT_PHONE', sql.NVarChar(20), form.phone)
    .input('DECEDENT_AGE', sql.NVarChar(40), form.age || null)
    .input('GENDER', sql.NVarChar(15), form.gender)
    .input('DECEDENT_MARITAL', sql.NVarChar(20), form.maritalStatus || null)
    .input('RELIGION', sql.NVarChar(20), form.religion || null)
    .input('CASTE', sql.NVarChar(80), form.caste || null)
    .input('DECEDENT_ADDRESS', sql.NVarChar(250), form.address || null)
    .input('DEATH_DATE', sql.NVarChar(10), form.deathDate)
    .input('DEATH_TIME', sql.NVarChar(5), form.deathTime)
    .input('DIAGNOSIS', sql.NVarChar(500), form.diagnosis || null)
    .input('IMMEDIATE_CAUSE', sql.NVarChar(240), form.immediateCause)
    .input('UNDERLYING_CAUSE', sql.NVarChar(500), form.underlyingCause || null)
    .input('MANNER_OF_DEATH', sql.NVarChar(30), form.manner || null)
    .input('DEATH_TYPE', sql.NVarChar(30), form.deathType || null)
    .input('RECEIVED_DEAD', sql.Bit, form.receivedDead)
    .input('DUTY_DESIGNATION', sql.NVarChar(100), form.designation || null)
    .input('RECIPIENT_NAME', sql.NVarChar(240), form.recipientName || null)
    .input('RECIPIENT_PARENTAGE', sql.NVarChar(150), form.recipientParentage || null)
    .input('RECIPIENT_CNIC', sql.NVarChar(50), form.recipientCnic || null)
    .input('RECIPIENT_PHONE', sql.NVarChar(20), form.recipientPhone || null)
    .input('RELATIONSHIP', sql.NVarChar(50), form.relationship || null)
    .input('RECIPIENT_ADDRESS', sql.NVarChar(500), form.recipientAddress || null)
    .input('HANDOVER_DOCTOR', sql.NVarChar(150), form.handoverDoctor || null)
    .input('HANDOVER_DESIGNATION', sql.NVarChar(100), form.handoverDesignation || null)
    .input('USER_ID', sql.NVarChar(50), text(user.userId).slice(0, 50) || null)
    /* CMO = the logged-in user's name (sir's rule) */
    .input('USER_NAME', sql.NVarChar(80), userName(user) || null)
    .input('TERM_ID', sql.NVarChar(100), (await machineName(req)).slice(0, 100))
    .input('IP', sql.NVarChar(100), clientIp(req) || null)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  const messages = {
    NO_GENDER: 'Please select gender.',
    NO_CNIC: 'Please enter patient CNIC.',
    NO_PHONE: 'Please enter patient contact number.',
    NO_DEATH_TIME: 'Please enter the date and time of death.',
    NO_CAUSE: 'Please enter the immediate cause of death.',
    NO_RECEIVED_DEAD: 'Please select Received Dead (Yes or No).',
    NO_NAME: 'This patient has no name in the medical record. Please fix it in E.M.R Registration first.',
    NOT_ADMITTED: 'This patient is not admitted (already discharged), so a death certificate can not be made.',
    FUTURE_DEATH: 'Date and time of death cannot be in the future (server time). Please select a past date and time.',
    BEFORE_ADMISSION: 'Date of death cannot be before the date of admission.',
  }
  if (messages[row.Result]) throw fail(400, messages[row.Result])
  if (row.Result === 'ALREADY_EXISTS') {
    throw fail(409, `This patient already has a death certificate (${text(row.DCNO)}). Open it to edit instead.`)
  }
  if (row.Result === 'IPD_NOT_FOUND') throw fail(404, 'This admission was not found for this patient in this location.')
  if (row.Result === 'MR_NOT_FOUND') throw fail(404, 'Medical record not found in this location.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Death certificate not found.')
  if (row.Result !== 'SAVED' && row.Result !== 'UPDATED') throw fail(500, 'The death certificate could not be saved.')
  return text(row.DCNO)
}

/* ---------- GET /api/death-certificates/counts : today / this month / this year + the CMO's name ---------- */
const getCounts = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_COUNTS)
  const r = result.recordset[0] || {}
  res.json({
    ok: true,
    counts: { today: Number(r.TODAY_COUNT) || 0, month: Number(r.MONTH_COUNT) || 0, year: Number(r.YEAR_COUNT) || 0 },
    cmo: userName(req.user),
  })
}

/* ---------- GET /api/death-certificates/patients?from=&to=&text=   or   ?ipdNo=I-2026/000006 ----------
   Admitted patients only (sir's rule) */
const getPatients = async (req, res) => {
  const ipdNo = text(req.query.ipdNo)
  if (ipdNo.length > 50) throw fail(404, 'Admission not found.')
  const range = ipdNo ? { from: null, to: null, search: '' } : readRange(req.query)

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('FROM_DATE', sql.NVarChar(10), range.from)
    .input('TO_DATE', sql.NVarChar(10), range.to)
    .input('SEARCH', sql.NVarChar(100), range.search || null)
    .input('IPD_NO', sql.NVarChar(50), ipdNo || null)
    .execute(PROC_PATIENTS)
  if (ipdNo && !result.recordset.length) throw fail(404, 'No admitted patient with this IPD No in this location.')
  res.json({ ok: true, records: result.recordset.map(patientFields) })
}

/* ---------- GET /api/death-certificates?from=&to=&text=   or   ?dcno=2026-12-10-00001 ----------
   Saved certificates (to open one for editing) */
const getCertificates = async (req, res) => {
  const dcno = text(req.query.dcno)
  if (dcno.length > 50) throw fail(404, 'Death certificate not found.')
  const range = dcno ? { from: null, to: null, search: '' } : readRange(req.query)

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('FROM_DATE', sql.NVarChar(10), range.from)
    .input('TO_DATE', sql.NVarChar(10), range.to)
    .input('SEARCH', sql.NVarChar(100), range.search || null)
    .input('DCNO', sql.NVarChar(50), dcno || null)
    .execute(PROC_LIST)
  if (dcno && !result.recordset.length) throw fail(404, 'Death certificate not found in this location.')
  res.json({ ok: true, records: result.recordset.map(certificateFields) })
}

/* ---------- POST /api/death-certificates : new certificate (one per patient), after the password check ---------- */
const createCertificate = async (req, res) => {
  const mrNo = text(req.body.mrNo)
  const ipdNo = text(req.body.ipdNo)
  if (!mrNo || !ipdNo) throw fail(400, 'Please select an admitted patient first.')
  if (mrNo.length > 20 || ipdNo.length > 20) throw fail(404, 'This admission was not found for this patient in this location.')
  const form = readForm(req.body)
  await checkPassword(req)
  const dcno = await runSave(req, null, mrNo, ipdNo, form)
  res.status(201).json({ ok: true, dcno })
}

/* ---------- PUT /api/death-certificates : edit the certificate whose DCNO is in the body, after the password check ---------- */
const updateCertificate = async (req, res) => {
  const dcno = text(req.body.dcno)
  if (!dcno) throw fail(400, 'Please select the death certificate to update.')
  if (dcno.length > 50) throw fail(404, 'Death certificate not found.')
  const form = readForm(req.body)
  await checkPassword(req)
  /* The MR No and IPD No of a certificate never change: the procedure reads them from HIMS_DEATH */
  await runSave(req, dcno, null, null, form)
  res.json({ ok: true, dcno })
}

export { getCounts, getPatients, getCertificates, createCertificate, updateCertificate }
import os from 'os'
import { promises as dns } from 'dns'
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site):
   PART 1 Emergency = sql/1_HIMS_ER_ADM_ENTRY_procedures.sql, PART 2 Admission = sql/3_HIMS_ER_ADM_ENTRY_part2_admission.sql */
const PROC_INFO = 'dbo.HIMS_ER_ADM_ENTRY_INFO_GET'
const PROC_LOOKUPS = 'dbo.HIMS_ER_ADM_ENTRY_LOOKUPS_GET'
const PROC_WARDS = 'dbo.HIMS_ER_ADM_ENTRY_WARDS_GET'
const PROC_PATIENTS = 'dbo.HIMS_ER_ADM_ENTRY_PATIENTS_GET'
const PROC_ER_LIST = 'dbo.HIMS_ER_ADM_ENTRY_ER_LIST_GET'
const PROC_ER_SAVE = 'dbo.HIMS_ER_ADM_ENTRY_ER_SAVE'
const PROC_ADM_LIST = 'dbo.HIMS_ER_ADM_ENTRY_ADM_LIST_GET'
const PROC_ADM_SAVE = 'dbo.HIMS_ER_ADM_ENTRY_ADM_SAVE'

/* Fixed values saved as words, the same as the E.M.R Registration page */
const GENDERS = ['Male', 'Female', 'Transgender', 'Other']
const UNITS = ['YEARS', 'MONTHS', 'DAYS']

/* Admission types on the page, saved in HIMS_IPD_REG.ITYP */
const ADMISSION_TYPES = ['I.P.D', 'Welfare', 'Emergency']

/* Highest age for each unit (150 years) */
const MAX_AGE = { YEARS: 150, MONTHS: 1800, DAYS: 54750 }

/* Column sizes of HIMS_MEDI_REG (patient): longer text would be cut off by SQL Server, so it is refused here */
const PATIENT_SIZES = {
  prefix: 10,
  patientName: 100,
  relation: 10,
  fatherName: 100,
  address: 250,
}

/* Column sizes of HIMS_EMG_REG (E.R visit) */
const ER_SIZES = {
  mlNo: 15,
  ambPerson: 250,
  ambIncident: 250,
  ambName: 200,
  ambVehicle: 15,
  ambCenter: 200,
  ambMadadgar: 200,
  ambLocation: 200,
}

/* Column sizes of HIMS_IPD_REG (admission) */
const ADM_SIZES = {
  mlNo: 100,
  erNo: 50,
}

const FIELD_NAMES = {
  erNo: 'ER. Reg. No',
  prefix: 'Prefix',
  patientName: 'Patient name',
  relation: 'Relation',
  fatherName: 'Father name',
  address: 'Address',
  mlNo: 'ML No',
  ambPerson: 'Person name',
  ambIncident: 'Incident address',
  ambName: 'Ambulance name',
  ambVehicle: 'Vehicle#',
  ambCenter: 'Center',
  ambMadadgar: 'Madadgar',
  ambLocation: 'Location',
}

const NAME_LOOKUP_MS = 1500
const LOCAL_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

const text = (v) => String(v ?? '').trim()
const digits = (v) => text(v).replace(/\D/g, '')
const yes = (v) => v === true || v === 1 || v === '1' || v === 'true'

/* Positive whole number, or null */
const toCode = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

/* 13 digits -> 12345-1234567-1 (the way the old site saves CNIC) */
const formatCnic = (d) => `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`

/* Saved CNIC -> 12345-1234567-1 when it has 13 digits, otherwise as saved */
const showCnic = (value) => {
  const d = digits(value)
  return d.length === 13 ? formatCnic(d) : text(value)
}

/* Database unit (YEARS / Year / M ...) -> page unit (Years / Months / Days) */
const unitLabel = (unit) => {
  const u = text(unit).toUpperCase()
  if (u.startsWith('M')) return 'Months'
  if (u.startsWith('D')) return 'Days'
  return 'Years'
}

/* YYYY-MM-DD that is a real calendar date, or null */
const toDate = (value) => {
  const s = text(value)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null
}

/* YYYY-MM-DD of a Date, in the server's own time zone */
const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/* Date of birth from the age, the same way as the E.M.R Registration page.
   Today minus the age in its unit; e.g. 22 YEARS on 2026-12-08 = 2004-12-08. */
const birthDate = (age, unit) => {
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  if (unit === 'DAYS') {
    today.setDate(today.getDate() - age)
    return ymd(today)
  }
  /* Years / months: same day of the month, or the last day when that month is shorter (31 Mar - 1 month = 28/29 Feb) */
  const months = unit === 'YEARS' ? age * 12 : age
  const first = new Date(today.getFullYear(), today.getMonth() - months, 1, 12)
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  first.setDate(Math.min(today.getDate(), lastDay))
  return ymd(first)
}

/* Checks the text sizes of one group of fields */
const checkSizes = (form, sizes) => {
  for (const [key, size] of Object.entries(sizes)) {
    if (form[key].length > size) throw fail(400, `${FIELD_NAMES[key]} can be at most ${size} characters.`)
  }
}

/* Reads the patient part of the form (the same for Emergency and Admission).
   Required (sir's rule): patient name, father name, age + unit, gender, CNIC, phone. The rest may be empty. */
const readPatient = (body) => {
  const form = {}
  for (const key of Object.keys(PATIENT_SIZES)) form[key] = text(body[key])

  form.gender = text(body.gender)
  form.unit = text(body.ageUnit).toUpperCase()
  const ageText = text(body.age)
  const cnicDigits = digits(body.cnic)
  const phoneDigits = digits(body.phone)

  const missing = []
  if (!form.patientName) missing.push('patient name')
  if (!form.fatherName) missing.push('father name')
  if (!ageText) missing.push('age')
  if (!form.gender) missing.push('gender')
  if (!cnicDigits) missing.push('CNIC')
  if (!phoneDigits) missing.push('phone no')
  if (missing.length) throw fail(400, `Please fill in: ${missing.join(', ')}.`)

  if (!GENDERS.includes(form.gender)) throw fail(400, 'Please select gender.')
  if (!UNITS.includes(form.unit)) throw fail(400, 'Please select the age unit (Years, Months or Days).')
  if (!/^\d+$/.test(ageText)) throw fail(400, 'Age must be a whole number.')
  form.age = Number(ageText)
  if (form.age > MAX_AGE[form.unit]) throw fail(400, `Age can be at most ${MAX_AGE[form.unit]} ${form.unit.toLowerCase()}.`)
  if (cnicDigits.length !== 13) throw fail(400, 'CNIC must be 13 digits (e.g. 42101-1234567-1).')
  if (phoneDigits.length !== 11) throw fail(400, 'Phone No must be 11 digits (e.g. 03001234567).')
  checkSizes(form, PATIENT_SIZES)

  form.cnic = formatCnic(cnicDigits)
  form.phone = phoneDigits
  form.dob = birthDate(form.age, form.unit)
  form.province = toCode(body.province)
  form.city = toCode(body.city)
  return form
}

/* Reads the Emergency form: the patient + the visit */
const readErForm = (body) => {
  const form = readPatient(body)
  for (const key of Object.keys(ER_SIZES)) form[key] = text(body[key])

  form.ml = yes(body.ml)
  form.broughtDead = yes(body.broughtDead)
  form.broughtBy = yes(body.broughtBy)

  /* ML No only with ML#; ambulance fields only with Brought By (the same rule is in the procedure) */
  if (!form.ml) form.mlNo = ''
  form.ambCnic = ''
  form.ambPhone = ''
  if (form.broughtBy) {
    const ambCnic = digits(body.ambCnic)
    const ambPhone = digits(body.ambPhone)
    if (ambCnic && ambCnic.length !== 13) throw fail(400, 'Ambulance section: CNIC# must be 13 digits.')
    if (ambPhone && (ambPhone.length < 3 || ambPhone.length > 15)) {
      throw fail(400, 'Ambulance section: Phone No. must be 3 to 15 digits.')
    }
    form.ambCnic = ambCnic ? formatCnic(ambCnic) : ''
    form.ambPhone = ambPhone
  } else {
    for (const key of ['ambPerson', 'ambIncident', 'ambName', 'ambVehicle', 'ambCenter', 'ambMadadgar', 'ambLocation']) {
      form[key] = ''
    }
  }
  checkSizes(form, ER_SIZES)

  form.complaint = toCode(body.complaint)
  form.catastrophe = toCode(body.catastrophe)
  return form
}

/* Reads the Admission form: the patient + the admission (type is required, sir's rule for the page) */
const readAdmForm = (body) => {
  const form = readPatient(body)
  for (const key of Object.keys(ADM_SIZES)) form[key] = text(body[key])

  form.admissionType = text(body.admissionType)
  if (!ADMISSION_TYPES.includes(form.admissionType)) throw fail(400, 'Please select Admission Type (I.P.D, Welfare or Emergency).')
  form.ml = yes(body.ml)
  if (!form.ml) form.mlNo = ''
  checkSizes(form, ADM_SIZES)

  /* Admission Request is not connected yet (HIMS_REQ_ADM columns are still to be checked) */
  if (text(body.requestNo)) throw fail(400, 'Admission Request is not connected yet. Please leave A.D.M Request No empty.')

  form.ward = toCode(body.ward)
  return form
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* The user's IP address (without the IPv6 prefix) */
const clientIp = (req) => text(req.ip || req.socket?.remoteAddress).replace(/^::ffff:/, '').slice(0, 50)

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

/* From / To of the search pop-ups (both optional) */
const readRange = (query) => {
  const from = text(query.from) ? toDate(query.from) : null
  const to = text(query.to) ? toDate(query.to) : null
  if (text(query.from) && !from) throw fail(400, 'Please enter a valid From Date.')
  if (text(query.to) && !to) throw fail(400, 'Please enter a valid To Date.')
  if (from && to && from > to) throw fail(400, 'From Date cannot be after To Date.')
  return { from, to, search: text(query.text).slice(0, 100) }
}

/* Patient fields in the shape the page uses */
const patientFields = (r) => ({
  mrNo: text(r.M_R_NO ?? r.MR_NO),
  prefix: text(r.PAT_PREFIX),
  patientName: text(r.PAT_NAME),
  relation: text(r.RELAT_PREFIX),
  fatherName: text(r.RELAT_NAME),
  age: r.PAT_AGE === null || r.PAT_AGE === undefined ? '' : String(r.PAT_AGE),
  ageUnit: unitLabel(r.PAT_UNIT),
  gender: text(r.PAT_GENDER),
  province: toCode(r.PROV_ID) ?? '',
  city: toCode(r.CITY_ID) ?? '',
  address: text(r.PAT_ADDR),
  cnic: showCnic(r.PAT_NIC),
  phone: text(r.PAT_P_NO),
  date: text(r.REG_DATE),
  time: text(r.REG_TIME),
})

/* One E.R visit in the shape the page uses */
const erFields = (r) => ({
  ...patientFields(r),
  id: text(r.ER_NO),
  erNo: text(r.ER_NO),
  canEdit: Number(r.CAN_EDIT) === 1,
  complaint: toCode(r.COMPL_CODE) ?? '',
  complaintName: text(r.COMPL_NAME),
  catastrophe: toCode(r.CATA_CODE) ?? '',
  catastropheName: text(r.CATA_NAME),
  ml: Boolean(r.ML_BY),
  mlNo: text(r.M_L_NO),
  broughtDead: Boolean(r.BROU_DEAD),
  broughtBy: Boolean(r.BROU_BY),
  ambPerson: text(r.PER_NAME),
  ambCnic: showCnic(r.PER_NIC),
  ambPhone: text(r.PER_PHON),
  ambIncident: text(r.PER_ADD),
  ambName: text(r.AMBU_NAME),
  ambVehicle: text(r.VEHI_NO),
  ambCenter: text(r.CENTER),
  ambMadadgar: text(r.MADADGAR),
  ambLocation: text(r.LOCATION),
})

/* One admission in the shape the page uses */
const admFields = (r) => ({
  ...patientFields(r),
  id: text(r.ADM_NO),
  admNo: text(r.ADM_NO),
  erNo: text(r.ER_NO),
  requestNo: text(r.REQ_NO),
  admissionType: text(r.ITYP),
  ml: Boolean(r.M_L_C),
  mlNo: text(r.M_L_NO),
  ward: toCode(r.WARD_CODE) ?? '',
  wardName: text(r.WARD_NAME),
  hasBed: Number(r.HAS_BED) === 1,
})

/* Runs the Emergency Save | Update procedure (erNo null = new visit) and turns its result into a reply */
const runErSave = async (req, erNo, mrNo, form) => {
  const user = req.user
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('ER_NO', sql.NVarChar(15), erNo)
    .input('M_R_NO', sql.NVarChar(15), mrNo)
    .input('PAT_PREFIX', sql.NVarChar(10), form.prefix || null)
    .input('PAT_NAME', sql.NVarChar(100), form.patientName)
    .input('RELAT_PREFIX', sql.NVarChar(10), form.relation || null)
    .input('RELAT_NAME', sql.NVarChar(100), form.fatherName)
    .input('PAT_GENDER', sql.NVarChar(15), form.gender)
    .input('PAT_AGE', sql.Int, form.age)
    .input('PAT_UNIT', sql.NVarChar(50), form.unit)
    .input('PAT_DOB', sql.NVarChar(10), form.dob)
    .input('PAT_NIC', sql.NVarChar(25), form.cnic)
    .input('PAT_P_NO', sql.NVarChar(30), form.phone)
    .input('PROV_ID', sql.Int, form.province)
    .input('CITY_ID', sql.Int, form.city)
    .input('PAT_ADDR', sql.NVarChar(250), form.address || null)
    .input('ML_BY', sql.Bit, form.ml)
    .input('M_L_NO', sql.NVarChar(15), form.mlNo || null)
    .input('BROU_DEAD', sql.Bit, form.broughtDead)
    .input('CATA_CODE', sql.Int, form.catastrophe)
    .input('COMPL_CODE', sql.Int, form.complaint)
    .input('BROU_BY', sql.Bit, form.broughtBy)
    .input('PER_NAME', sql.NVarChar(250), form.ambPerson || null)
    .input('PER_NIC', sql.NVarChar(20), form.ambCnic || null)
    .input('PER_PHON', sql.NVarChar(15), form.ambPhone || null)
    .input('PER_ADD', sql.NVarChar(250), form.ambIncident || null)
    .input('AMBU_NAME', sql.NVarChar(200), form.ambName || null)
    .input('VEHI_NO', sql.NVarChar(15), form.ambVehicle || null)
    .input('CENTER', sql.NVarChar(200), form.ambCenter || null)
    .input('MADADGAR', sql.NVarChar(200), form.ambMadadgar || null)
    .input('LOCATION', sql.NVarChar(200), form.ambLocation || null)
    .input('USER_ID', sql.NVarChar(50), text(user.userId).slice(0, 50) || null)
    .input('USER_NAME', sql.NVarChar(20), text(user.username).slice(0, 20) || null)
    .input('TERM_ID', sql.NVarChar(150), (await machineName(req)).slice(0, 150))
    .input('IP', sql.NVarChar(50), clientIp(req) || null)
    .execute(PROC_ER_SAVE)
  const row = result.recordset[0] || {}
  const messages = {
    NO_NAME: 'Please enter patient name.',
    NO_FATHER: 'Please enter father name.',
    NO_AGE: 'Please enter age.',
    NO_GENDER: 'Please select gender.',
    NO_CNIC: 'Please enter CNIC.',
    NO_PHONE: 'Please enter phone no.',
    PROVINCE_NOT_FOUND: 'This province was not found. Please refresh the page.',
    CITY_NOT_FOUND: 'This city was not found in the chosen province. Please select the city again.',
    COMPLAINT_NOT_FOUND: 'This complaint was not found or is locked. Please select another complaint.',
    CATASTROPHE_NOT_FOUND: 'This catastrophe was not found or is locked. Please select another catastrophe.',
    NO_SERVICE: 'The "E.R REGISTRATION" service is not set up for this location. Please add it in Services first.',
    EDIT_EXPIRED: 'This E.R visit is older than 24 hours, so it can not be edited.',
    ER_NO_FULL: 'All E.R numbers of this year are used (999999). Please contact the administrator.',
  }
  if (messages[row.Result]) throw fail(400, messages[row.Result])
  if (row.Result === 'MR_NOT_FOUND') throw fail(404, 'Medical record not found in this location.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'E.R visit not found.')
  if (row.Result !== 'SAVED' && row.Result !== 'UPDATED') throw fail(500, 'The E.R visit could not be saved.')
  return row
}

/* Runs the Admission Save | Update procedure (admNo null = new admission) and turns its result into a reply */
const runAdmSave = async (req, admNo, mrNo, form) => {
  const user = req.user
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('ADM_NO', sql.VarChar(50), admNo)
    .input('M_R_NO', sql.NVarChar(14), mrNo)
    .input('ER_NO', sql.NVarChar(50), form.erNo || null)
    .input('PAT_PREFIX', sql.NVarChar(10), form.prefix || null)
    .input('PAT_NAME', sql.NVarChar(100), form.patientName)
    .input('RELAT_PREFIX', sql.NVarChar(10), form.relation || null)
    .input('RELAT_NAME', sql.NVarChar(100), form.fatherName)
    .input('PAT_GENDER', sql.NVarChar(15), form.gender)
    .input('PAT_AGE', sql.Int, form.age)
    .input('PAT_UNIT', sql.NVarChar(50), form.unit)
    .input('PAT_DOB', sql.NVarChar(10), form.dob)
    .input('PAT_NIC', sql.NVarChar(25), form.cnic)
    .input('PAT_P_NO', sql.NVarChar(30), form.phone)
    .input('PROV_ID', sql.Int, form.province)
    .input('CITY_ID', sql.Int, form.city)
    .input('PAT_ADDR', sql.NVarChar(250), form.address || null)
    .input('ITYP', sql.NVarChar(30), form.admissionType)
    .input('M_L_C', sql.Bit, form.ml)
    .input('M_L_NO', sql.NVarChar(100), form.mlNo || null)
    .input('WARD_CODE', sql.Int, form.ward)
    .input('USER_ID', sql.NVarChar(50), text(user.userId).slice(0, 50) || null)
    .input('USER_NAME', sql.NVarChar(40), text(user.username).slice(0, 40) || null)
    .input('TERM_ID', sql.NVarChar(150), (await machineName(req)).slice(0, 150))
    .input('IP', sql.NVarChar(50), clientIp(req) || null)
    .execute(PROC_ADM_SAVE)
  const row = result.recordset[0] || {}
  const messages = {
    NO_NAME: 'Please enter patient name.',
    NO_FATHER: 'Please enter father name.',
    NO_AGE: 'Please enter age.',
    NO_GENDER: 'Please select gender.',
    NO_CNIC: 'Please enter CNIC.',
    NO_PHONE: 'Please enter phone no.',
    NO_TYPE: 'Please select Admission Type (I.P.D, Welfare or Emergency).',
    PROVINCE_NOT_FOUND: 'This province was not found. Please refresh the page.',
    CITY_NOT_FOUND: 'This city was not found in the chosen province. Please select the city again.',
    WARD_NOT_FOUND: 'This ward was not found or is locked. Please select another ward.',
    WARD_HAS_BED: 'A bed is already given in this ward, so the ward can only be changed by a ward / bed transfer.',
    ER_NOT_FOUND: 'This E.R visit was not found in this location.',
    ER_OTHER_PATIENT: 'This E.R visit belongs to another patient. Please select the E.R visit of this patient.',
    ADM_NO_FULL: 'All admission numbers of this year are used (999999). Please contact the administrator.',
  }
  if (messages[row.Result]) throw fail(400, messages[row.Result])
  if (row.Result === 'MR_NOT_FOUND') throw fail(404, 'Medical record not found in this location.')
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Admission not found.')
  if (row.Result !== 'SAVED' && row.Result !== 'UPDATED') throw fail(500, 'The admission could not be saved.')
  return row
}

/* ---------- GET /api/er-adm/info : counters (E.R and admission) + last ER No + last admission No ---------- */
const getInfo = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_INFO)
  const r = result.recordset[0] || {}
  res.json({
    ok: true,
    counts: {
      er: { today: Number(r.ER_TODAY) || 0, month: Number(r.ER_MONTH) || 0, year: Number(r.ER_YEAR) || 0 },
      adm: { today: Number(r.ADM_TODAY) || 0, month: Number(r.ADM_MONTH) || 0, year: Number(r.ADM_YEAR) || 0 },
    },
    lastNo: { er: text(r.LAST_ER_NO), ipd: text(r.LAST_IPD_NO) },
  })
}

/* ---------- GET /api/er-adm/lookups : provinces, cities, complaints, catastrophes, wards ---------- */
const getLookups = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LOOKUPS)
  const wardResult = await byUser(pool.request(), req.user).execute(PROC_WARDS)
  const [provinces = [], cities = [], complaints = [], catastrophes = []] = result.recordsets
  const option = (r) => ({ value: Number(r.CODE), label: text(r.NAME), active: Number(r.IS_ACTIVE) === 1 })
  res.json({
    ok: true,
    provinces: provinces.map((r) => ({ value: Number(r.PRV_ID), label: text(r.PRV_NAME) })),
    cities: cities.map((r) => ({ value: Number(r.CT_ID), label: text(r.CT_NAME), province: toCode(r.PRV_ID) })),
    complaints: complaints.map(option),
    catastrophes: catastrophes.map(option),
    wards: wardResult.recordset.map(option),
  })
}

/* ---------- GET /api/er-adm/patients?from=&to=&text=   or   ?mrNo=2026/000113 ---------- */
const getPatients = async (req, res) => {
  const mrNo = text(req.query.mrNo)
  if (mrNo.length > 20) throw fail(404, 'Medical record not found.')
  const range = mrNo ? { from: null, to: null, search: '' } : readRange(req.query)

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('FROM_DATE', sql.NVarChar(10), range.from)
    .input('TO_DATE', sql.NVarChar(10), range.to)
    .input('SEARCH', sql.NVarChar(100), range.search || null)
    .input('M_R_NO', sql.NVarChar(20), mrNo || null)
    .execute(PROC_PATIENTS)
  if (mrNo && !result.recordset.length) throw fail(404, 'Medical record not found in this location.')
  res.json({ ok: true, records: result.recordset.map((r) => ({ ...patientFields(r), id: text(r.M_R_NO) })) })
}

/* ---------- GET /api/er-adm/er?from=&to=&text=   or   ?erNo=EMG-2026/000084 ---------- */
const getErVisits = async (req, res) => {
  const erNo = text(req.query.erNo)
  if (erNo.length > 15) throw fail(404, 'E.R visit not found.')
  const range = erNo ? { from: null, to: null, search: '' } : readRange(req.query)

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('FROM_DATE', sql.NVarChar(10), range.from)
    .input('TO_DATE', sql.NVarChar(10), range.to)
    .input('SEARCH', sql.NVarChar(100), range.search || null)
    .input('ER_NO', sql.NVarChar(15), erNo || null)
    .execute(PROC_ER_LIST)
  if (erNo && !result.recordset.length) throw fail(404, 'E.R visit not found in this location.')
  res.json({ ok: true, records: result.recordset.map(erFields) })
}

/* ---------- POST /api/er-adm/er : new E.R visit (mrNo empty = new patient as well) ---------- */
const createErVisit = async (req, res) => {
  const mrNo = text(req.body.mrNo)
  if (mrNo.length > 15) throw fail(404, 'Medical record not found in this location.')
  const row = await runErSave(req, null, mrNo || null, readErForm(req.body))
  res.status(201).json({ ok: true, erNo: text(row.ErNo), mrNo: text(row.MrNo), newPatient: Boolean(row.NewPatient) })
}

/* ---------- PUT /api/er-adm/er : update the E.R visit whose ER No is in the body (within 24 hours) ---------- */
const updateErVisit = async (req, res) => {
  const erNo = text(req.body.erNo)
  if (!erNo) throw fail(400, 'Please select the E.R visit to update.')
  if (erNo.length > 15) throw fail(404, 'E.R visit not found.')
  /* The MR No of a visit never changes: the procedure reads it from HIMS_EMG_REG */
  const row = await runErSave(req, erNo, null, readErForm(req.body))
  res.json({ ok: true, erNo: text(row.ErNo), mrNo: text(row.MrNo) })
}

/* ---------- GET /api/er-adm/adm?from=&to=&text=   or   ?admNo=ADM-2026/000003 ---------- */
const getAdmissions = async (req, res) => {
  const admNo = text(req.query.admNo)
  if (admNo.length > 50) throw fail(404, 'Admission not found.')
  const range = admNo ? { from: null, to: null, search: '' } : readRange(req.query)

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('FROM_DATE', sql.NVarChar(10), range.from)
    .input('TO_DATE', sql.NVarChar(10), range.to)
    .input('SEARCH', sql.NVarChar(100), range.search || null)
    .input('IPD_NO', sql.VarChar(50), admNo || null)
    .execute(PROC_ADM_LIST)
  if (admNo && !result.recordset.length) throw fail(404, 'Admission not found in this location.')
  res.json({ ok: true, records: result.recordset.map(admFields) })
}

/* ---------- POST /api/er-adm/adm : new admission (mrNo empty = new patient as well) ---------- */
const createAdmission = async (req, res) => {
  const mrNo = text(req.body.mrNo)
  if (mrNo.length > 14) throw fail(404, 'Medical record not found in this location.')
  const row = await runAdmSave(req, null, mrNo || null, readAdmForm(req.body))
  res.status(201).json({ ok: true, admNo: text(row.AdmNo), mrNo: text(row.MrNo), newPatient: Boolean(row.NewPatient) })
}

/* ---------- PUT /api/er-adm/adm : update the admission whose number is in the body (any time, sir's rule) ---------- */
const updateAdmission = async (req, res) => {
  const admNo = text(req.body.admNo)
  if (!admNo) throw fail(400, 'Please select the admission to update.')
  if (admNo.length > 50) throw fail(404, 'Admission not found.')
  /* The MR No of an admission never changes: the procedure reads it from HIMS_IPD_REG */
  const row = await runAdmSave(req, admNo, null, readAdmForm(req.body))
  res.json({ ok: true, admNo: text(row.AdmNo), mrNo: text(row.MrNo) })
}

export {
  getInfo,
  getLookups,
  getPatients,
  getErVisits,
  createErVisit,
  updateErVisit,
  getAdmissions,
  createAdmission,
  updateAdmission,
}
import os from 'os'
import { promises as dns } from 'dns'
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_EMR_ENTRY_procedures.sql) */
const PROC_COUNTS = 'dbo.HIMS_EMR_ENTRY_COUNTS_GET'
const PROC_LOOKUPS = 'dbo.HIMS_EMR_ENTRY_LOOKUPS_GET'
const PROC_HISTORY = 'dbo.HIMS_EMR_ENTRY_HISTORY_GET'
const PROC_GET = 'dbo.HIMS_EMR_ENTRY_GET'
const PROC_SAVE = 'dbo.HIMS_EMR_ENTRY_SAVE'
const PROC_SEARCH = 'dbo.HIMS_EMR_ENTRY_SEARCH_GET'

/* Fixed values saved as words, the same as the old data */
const GENDERS = ['Male', 'Female', 'Transgender', 'Other']
const UNITS = ['YEARS', 'MONTHS', 'DAYS']

/* Highest age for each unit (150 years) */
const MAX_AGE = { YEARS: 150, MONTHS: 1800, DAYS: 54750 }

/* Column sizes of HIMS_MEDI_REG: longer text would be cut off by SQL Server, so it is refused here */
const SIZES = {
  oldMrNo: 20,
  prefix: 10,
  name: 100,
  relation: 10,
  relationName: 100,
  maritalStatus: 20,
  occupation: 50,
  religion: 20,
  email: 100,
  bloodGroup: 10,
  nationality: 50,
  address: 250,
}

const FIELD_NAMES = {
  oldMrNo: 'Old MR No',
  prefix: 'Prefix',
  name: 'Patient name',
  relation: 'Relation',
  relationName: 'Relation name',
  maritalStatus: 'Marital status',
  occupation: 'Occupation',
  religion: 'Religion',
  email: 'Email',
  bloodGroup: 'Blood group',
  nationality: 'Nationality',
  address: 'Address',
}

/* Picture: JPG or PNG, at most 2 MB */
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

const NAME_LOOKUP_MS = 1500
const LOCAL_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

const text = (v) => String(v ?? '').trim()
const digits = (v) => text(v).replace(/\D/g, '')

/* Positive whole number, or null */
const toCode = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

/* 13 digits -> 12345-1234567-1 (the way the old site saves CNIC) */
const formatCnic = (d) => `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`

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

/* Date of birth from the age (sir's rule: PAT_DOB is worked out here, not typed by the user).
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

/* Picture sent by the page as a data URL (data:image/png;base64,....), or null when no new picture was chosen */
const readImage = (value) => {
  const s = text(value)
  if (!s) return null
  const match = /^data:image\/(png|jpe?g);base64,([A-Za-z0-9+/=\s]+)$/i.exec(s)
  if (!match) throw fail(400, 'Picture must be a JPG or PNG file.')
  const bytes = Buffer.from(match[2].replace(/\s/g, ''), 'base64')
  const isPng = bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  const isJpg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (!isPng && !isJpg) throw fail(400, 'Picture must be a JPG or PNG file.')
  if (bytes.length > MAX_IMAGE_BYTES) throw fail(400, 'Picture can be at most 2 MB.')
  return bytes
}

/* Saved picture (binary) -> data URL for the page, or '' */
const imageUrl = (bytes) => {
  if (!bytes || !bytes.length) return ''
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8
  if (!isPng && !isJpg) return ''
  return `data:image/${isPng ? 'png' : 'jpeg'};base64,${Buffer.from(bytes).toString('base64')}`
}

/* Required (sir's rule): patient name, gender, age + unit, CNIC, phone. The rest may be empty. */
const readForm = (body) => {
  const form = {}
  for (const key of Object.keys(SIZES)) form[key] = text(body[key])

  form.gender = text(body.gender)
  form.unit = text(body.unit).toUpperCase()
  const ageText = text(body.age)
  const cnicDigits = digits(body.cnic)
  const phoneDigits = digits(body.phone)

  const missing = []
  if (!form.name) missing.push('patient name')
  if (!form.gender) missing.push('gender')
  if (!ageText) missing.push('age')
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
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) throw fail(400, 'Please enter a valid email.')

  for (const [key, size] of Object.entries(SIZES)) {
    if (form[key].length > size) throw fail(400, `${FIELD_NAMES[key]} can be at most ${size} characters.`)
  }

  form.cnic = formatCnic(cnicDigits)
  form.phone = phoneDigits
  form.dob = birthDate(form.age, form.unit)
  form.disease = toCode(body.disease)
  form.province = toCode(body.province)
  form.city = toCode(body.city)
  form.district = toCode(body.district)
  form.image = readImage(body.image)
  return form
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

/* The user's IP address (without the IPv6 prefix) */
const clientIp = (req) => text(req.ip || req.socket?.remoteAddress).replace(/^::ffff:/, '').slice(0, 50)

/* TERM_ID = the user's machine name, like the old site (same way as the O.P.D Department page):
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

/* MR No from the page: trimmed, at most 20 characters */
const readMrNo = (value) => {
  const mrNo = text(value)
  if (!mrNo) throw fail(400, 'Please enter Medical Record No.')
  if (mrNo.length > 20) throw fail(404, 'Medical record not found.')
  return mrNo
}

/* Runs the Save | Update procedure (mrNo null = new patient) and turns its result into a reply */
const runSave = async (req, mrNo, form) => {
  const user = req.user
  const pool = await getPool()
  const result = await byUser(pool.request(), user)
    .input('M_R_NO', sql.NVarChar(20), mrNo)
    .input('O_M_R_NO', sql.NVarChar(20), form.oldMrNo)
    .input('PAT_IMAGE', sql.VarBinary(sql.MAX), form.image)
    .input('PAT_PREFIX', sql.NVarChar(10), form.prefix)
    .input('PAT_NAME', sql.NVarChar(100), form.name)
    .input('RELAT_PREFIX', sql.NVarChar(10), form.relation)
    .input('RELAT_NAME', sql.NVarChar(100), form.relationName)
    .input('PAT_GENDER', sql.NVarChar(15), form.gender)
    .input('MARI_STAT', sql.NVarChar(20), form.maritalStatus)
    .input('PAT_OCCUP', sql.NVarChar(50), form.occupation)
    .input('DISEA_ID', sql.Int, form.disease)
    .input('PAT_AGE', sql.Int, form.age)
    .input('PAT_UNIT', sql.NVarChar(50), form.unit)
    .input('PAT_DOB', sql.Date, form.dob)
    .input('PAT_RELIG', sql.NVarChar(20), form.religion)
    .input('PAT_NIC', sql.NVarChar(25), form.cnic)
    .input('PAT_P_NO', sql.NVarChar(30), form.phone)
    .input('PAT_MAIL', sql.NVarChar(100), form.email)
    .input('PAT_B_G', sql.NVarChar(10), form.bloodGroup)
    .input('PAT_NATI', sql.NVarChar(50), form.nationality)
    .input('PROV_ID', sql.Int, form.province)
    .input('CITY_ID', sql.Int, form.city)
    .input('DIST_ID', sql.Int, form.district)
    .input('PAT_ADDR', sql.NVarChar(250), form.address)
    .input('USER_ID', sql.NVarChar(50), text(user.userId).slice(0, 50) || null)
    .input('USER_NAME', sql.NVarChar(20), text(user.username).slice(0, 20) || null)
    .input('TERM_ID', sql.NVarChar(150), (await machineName(req)).slice(0, 150))
    .input('IP', sql.NVarChar(50), clientIp(req) || null)
    .execute(PROC_SAVE)
  const row = result.recordset[0] || {}
  const messages = {
    NO_NAME: 'Please enter patient name.',
    NO_GENDER: 'Please select gender.',
    NO_AGE: 'Please enter age.',
    NO_CNIC: 'Please enter CNIC.',
    NO_PHONE: 'Please enter phone no.',
    DISEASE_NOT_FOUND: 'This disease was not found. Please refresh the page.',
    PROVINCE_NOT_FOUND: 'This province was not found. Please refresh the page.',
    CITY_NOT_FOUND: 'This city was not found. Please refresh the page.',
    DISTRICT_NOT_FOUND: 'This district was not found. Please refresh the page.',
  }
  if (messages[row.Result]) throw fail(400, messages[row.Result])
  if (row.Result === 'NOT_FOUND') throw fail(404, 'Medical record not found.')
  return row
}

/* ---------- GET /api/emr/counts : Today / This Month / This Year ---------- */
const getCounts = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_COUNTS)
  const r = result.recordset[0] || {}
  res.json({
    ok: true,
    counts: { today: Number(r.TODAY_COUNT) || 0, month: Number(r.MONTH_COUNT) || 0, year: Number(r.YEAR_COUNT) || 0 },
  })
}

/* ---------- GET /api/emr/lookups : diseases (active), provinces, cities, districts ---------- */
const getLookups = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LOOKUPS)
  const [diseases = [], provinces = [], cities = [], districts = []] = result.recordsets
  res.json({
    ok: true,
    diseases: diseases.map((r) => ({ code: Number(r.DISEASE_ID), name: text(r.DISEASE_NAME) })),
    provinces: provinces.map((r) => ({ code: Number(r.PRV_ID), name: text(r.PRV_NAME) })),
    cities: cities.map((r) => ({ code: Number(r.CT_ID), provinceCode: toCode(r.PRV_ID), name: text(r.CT_NAME) })),
    districts: districts.map((r) => ({ code: Number(r.DIST_ID), cityCode: toCode(r.CT_ID), name: text(r.DIST_NAME) })),
  })
}

/* ---------- GET /api/emr/history?cnic=...  or  ?phone=... : old records for the side pop-up ---------- */
const getHistory = async (req, res) => {
  const cnic = digits(req.query.cnic)
  const phone = digits(req.query.phone)
  if (cnic && cnic.length !== 13) throw fail(400, 'CNIC must be 13 digits.')
  if (phone && phone.length !== 11) throw fail(400, 'Phone No must be 11 digits.')
  if (!cnic && !phone) throw fail(400, 'Please enter CNIC or phone no.')

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('CNIC', sql.NVarChar(13), cnic || null)
    .input('PHONE', sql.NVarChar(30), cnic ? null : phone)
    .execute(PROC_HISTORY)
  res.json({
    ok: true,
    records: result.recordset.map((r) => ({ mrNo: text(r.M_R_NO), name: text(r.PAT_NAME) })),
  })
}

/* ---------- GET /api/emr/search?from=YYYY-MM-DD&to=YYYY-MM-DD&text=... : "Search M.R.No" pop-up ---------- */
const searchRecords = async (req, res) => {
  const from = text(req.query.from) ? toDate(req.query.from) : null
  const to = text(req.query.to) ? toDate(req.query.to) : null
  if (text(req.query.from) && !from) throw fail(400, 'Please enter a valid From Date.')
  if (text(req.query.to) && !to) throw fail(400, 'Please enter a valid To Date.')
  if (from && to && from > to) throw fail(400, 'From Date cannot be after To Date.')
  const search = text(req.query.text).slice(0, 100)

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('FROM_DATE', sql.Date, from)
    .input('TO_DATE', sql.Date, to)
    .input('SEARCH', sql.NVarChar(100), search || null)
    .execute(PROC_SEARCH)
  res.json({
    ok: true,
    records: result.recordset.map((r) => ({
      mrNo: text(r.M_R_NO),
      prefix: text(r.PAT_PREFIX),
      name: text(r.PAT_NAME),
      relation: text(r.RELAT_PREFIX),
      relationName: text(r.RELAT_NAME),
      gender: text(r.PAT_GENDER),
      cnic: text(r.PAT_NIC),
      phone: text(r.PAT_P_NO),
      age: r.PAT_AGE === null || r.PAT_AGE === undefined ? '' : String(r.PAT_AGE),
      unit: text(r.PAT_UNIT).toUpperCase(),
    })),
  })
}

/* ---------- GET /api/emr/record?mrNo=2026/000113 : one patient (any year), to fill the form ---------- */
const getRecord = async (req, res) => {
  const mrNo = readMrNo(req.query.mrNo)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).input('M_R_NO', sql.NVarChar(20), mrNo).execute(PROC_GET)
  const r = result.recordset[0]
  if (!r) throw fail(404, 'Medical record not found.')
  const cnicDigits = digits(r.PAT_NIC)
  res.json({
    ok: true,
    record: {
      mrNo: text(r.M_R_NO),
      oldMrNo: text(r.O_M_R_NO),
      image: imageUrl(r.PAT_IMAGE_PATH),
      prefix: text(r.PAT_PREFIX),
      name: text(r.PAT_NAME),
      relation: text(r.RELAT_PREFIX),
      relationName: text(r.RELAT_NAME),
      gender: text(r.PAT_GENDER),
      maritalStatus: text(r.MARI_STAT),
      occupation: text(r.PAT_OCCUP),
      disease: toCode(r.DISEA_ID),
      age: r.PAT_AGE === null || r.PAT_AGE === undefined ? '' : String(r.PAT_AGE),
      unit: text(r.PAT_UNIT).toUpperCase(),
      religion: text(r.PAT_RELIG),
      cnic: cnicDigits.length === 13 ? formatCnic(cnicDigits) : text(r.PAT_NIC),
      phone: text(r.PAT_P_NO),
      email: text(r.PAT_MAIL),
      bloodGroup: text(r.PAT_B_G),
      nationality: text(r.PAT_NATI),
      province: toCode(r.PROV_ID),
      city: toCode(r.CITY_ID),
      district: toCode(r.DIST_ID),
      address: text(r.PAT_ADDR),
    },
  })
}

/* ---------- POST /api/emr : new patient (the MR No is made by the database) ---------- */
const createRecord = async (req, res) => {
  const row = await runSave(req, null, readForm(req.body))
  res.status(201).json({ ok: true, mrNo: text(row.MrNo) })
}

/* ---------- PUT /api/emr : update the patient whose MR No is in the body (the MR No never changes) ---------- */
const updateRecord = async (req, res) => {
  const mrNo = readMrNo(req.body.mrNo)
  const row = await runSave(req, mrNo, readForm(req.body))
  res.json({ ok: true, mrNo: text(row.MrNo) })
}

export { getCounts, getLookups, getHistory, searchRecords, getRecord, createRecord, updateRecord }
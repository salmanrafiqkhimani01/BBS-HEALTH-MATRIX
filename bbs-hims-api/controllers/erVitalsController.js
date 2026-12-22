import os from 'os'
import { promises as dns } from 'dns'
import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures (new, made for this site: see sql/1_HIMS_ER_VITALS_ENTRY_procedures.sql) */
const PROC_LOOKUPS = 'dbo.HIMS_ER_VITALS_ENTRY_LOOKUPS_GET'
const PROC_PATIENTS = 'dbo.HIMS_ER_VITALS_ENTRY_PATIENTS_GET'
const PROC_PREVIOUS = 'dbo.HIMS_ER_VITALS_ENTRY_PREVIOUS_GET'
const PROC_SAVE = 'dbo.HIMS_ER_VITALS_ENTRY_SAVE'

/* No wrong values (sir's rule): allowed range of each number. Temperature is always in Fahrenheit.
   whole = no decimals. The procedure checks the same ranges again. */
const NUMBERS = {
  temperature: { label: 'Temperature (°F)', min: 85, max: 115 },
  pulse: { label: 'Pulse', min: 0, max: 300, whole: true },
  respiratoryRate: { label: 'Respiratory rate', min: 0, max: 80, whole: true },
  systolicBp: { label: 'Systolic BP', min: 0, max: 300, whole: true },
  diastolicBp: { label: 'Diastolic BP', min: 0, max: 200, whole: true },
  spo2: { label: 'SpO2', min: 0, max: 100 },
  bloodSugar: { label: 'Random blood sugar', min: 10, max: 1000 },
  gcsEye: { label: 'GCS Eye', min: 1, max: 4, whole: true },
  gcsVerbal: { label: 'GCS Verbal', min: 1, max: 5, whole: true },
  gcsMotor: { label: 'GCS Motor', min: 1, max: 6, whole: true },
  painScale: { label: 'Pain score', min: 0, max: 10, whole: true },
  oxygenFlow: { label: 'Oxygen flow', min: 0, max: 60 },
  observationHours: { label: 'Observation hours', min: 1, max: 72, whole: true },
}

/* Text fields: HIMS_ER_VITALS column sizes (null = no limit, NVARCHAR(MAX)) */
const TEXTS = {
  oxygenSupport: { label: 'Oxygen support', max: 100 },
  avpu: { label: 'Conscious level', max: 30 },
  vitalsTakenBy: { label: 'Taken by', max: 120 },
  airway: { label: 'Airway', max: 40 },
  breathing: { label: 'Breathing', max: 40 },
  circulation: { label: 'Circulation', max: 40 },
  provisionalDiagnosis: { label: 'Provisional diagnosis', max: null },
  immediateTreatment: { label: 'Immediate treatment', max: null },
  clinicalNotes: { label: 'Clinical notes', max: null },
  condition: { label: 'Condition', max: 30 },
  admitType: { label: 'Admission type', max: 30 },
  bedPriority: { label: 'Bed priority', max: 30 },
  admissionReason: { label: 'Admission reason', max: null },
  observationArea: { label: 'Observation area', max: 50 },
  dischargeCondition: { label: 'Discharge condition', max: 50 },
  dischargeInstructions: { label: 'Discharge instructions', max: null },
  referralFacility: { label: 'Referral facility', max: 150 },
  acceptingDoctor: { label: 'Accepting doctor', max: 120 },
  transportMode: { label: 'Transport mode', max: 50 },
  referralReason: { label: 'Referral reason', max: null },
  dispositionPlan: { label: 'Disposition plan', max: null },
}

/* Longest free text accepted for the NVARCHAR(MAX) columns (about 4 pages) */
const MAX_LONG_TEXT = 8000

const DISPOSITIONS = ['ADMIT', 'OBSERVATION', 'DISCHARGE', 'REFER']
/* Triage: 1 Resuscitation, 2 Emergency, 3 Urgent, 4 Less Urgent, 5 Non Urgent (the page's 5 levels) */
const TRIAGE_LEVELS = ['1', '2', '3', '4', '5']
const CHECKLIST = ['patientStabilized', 'relativeCounselled', 'handoverCompleted', 'documentsCompleted']

const NAME_LOOKUP_MS = 1500
const LOCAL_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

const text = (v) => String(v ?? '').trim()

/* Positive whole number, or null */
const toCode = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

/* A number from the page: empty = null; otherwise inside its range, at most 2 decimals (whole when required) */
const readNumber = (body, key) => {
  const raw = text(body[key])
  if (!raw) return null
  const rule = NUMBERS[key]
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    throw fail(400, `${rule.label} must be a number${rule.whole ? '' : ' (at most 2 decimals)'}.`)
  }
  const n = Number(raw)
  if (rule.whole && !Number.isInteger(n)) throw fail(400, `${rule.label} must be a whole number.`)
  if (n < rule.min || n > rule.max) throw fail(400, `${rule.label} must be between ${rule.min} and ${rule.max}.`)
  return n
}

/* YYYY-MM-DDTHH:MM (date-time box) -> YYYY-MM-DD HH:MM:00, or null */
const readDateTime = (value, label) => {
  const s = text(value)
  if (!s) return null
  const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::\d{2})?$/.exec(s)
  if (!m || Number(m[2]) > 23 || Number(m[3]) > 59 || !toDate(m[1])) throw fail(400, `Please enter a valid ${label}.`)
  return `${m[1]} ${m[2]}:${m[3]}:00`
}

/* YYYY-MM-DD that is a real calendar date, or null */
const toDate = (value) => {
  const s = text(value)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null
}

/* No field is required (sir's rule); every value that is given must be right */
const readForm = (body) => {
  const form = { erNo: text(body.erNo) }
  if (!form.erNo) throw fail(400, 'Please select an ER patient first.')

  for (const key of Object.keys(NUMBERS)) form[key] = readNumber(body, key)
  for (const [key, rule] of Object.entries(TEXTS)) {
    form[key] = text(body[key])
    const limit = rule.max ?? MAX_LONG_TEXT
    if (form[key].length > limit) throw fail(400, `${rule.label} can be at most ${limit} characters.`)
  }

  if ((form.systolicBp === null) !== (form.diastolicBp === null)) {
    throw fail(400, 'Please enter both blood pressure values (SYS and DIA).')
  }
  if (form.systolicBp !== null && form.systolicBp <= form.diastolicBp) {
    throw fail(400, 'Systolic BP must be higher than diastolic BP.')
  }
  const gcsGiven = [form.gcsEye, form.gcsVerbal, form.gcsMotor].filter((v) => v !== null).length
  if (gcsGiven !== 0 && gcsGiven !== 3) throw fail(400, 'Please enter all three GCS values (E, V and M).')

  form.triageLevel = text(body.triageLevel)
  if (form.triageLevel && !TRIAGE_LEVELS.includes(form.triageLevel)) throw fail(400, 'Please select a valid triage level.')
  form.disposition = text(body.disposition).toUpperCase()
  if (form.disposition && !DISPOSITIONS.includes(form.disposition)) throw fail(400, 'Please select Admit, Observation, Discharge or Refer.')

  form.consultant = toCode(body.consultant)
  form.wardCode = toCode(body.wardCode)
  form.takenAt = readDateTime(body.takenAt, 'assessment date / time')
  form.reassessmentAt = readDateTime(body.reassessmentAt, 'reassessment time')
  form.followupDate = text(body.followupDate) ? toDate(body.followupDate) : null
  if (text(body.followupDate) && !form.followupDate) throw fail(400, 'Please enter a valid follow-up date.')
  for (const key of CHECKLIST) form[key] = body[key] === true
  return form
}

/* The hospital / location always come from the login, never from the page */
const byUser = (request, user) =>
  request.input('SYS_ID', sql.Int, user.sysId).input('LOCA_CODE', sql.NVarChar(3), user.locaCode)

const clientIp = (req) => text(req.ip || req.socket?.remoteAddress).replace(/^::ffff:/, '').slice(0, 50)

/* TERM_ID = the user's machine name (same way as the other pages); otherwise the IP address */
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

/* Messages for the procedure results */
const SAVE_MESSAGES = {
  NOTHING_TO_SAVE: 'Please enter at least one value before saving.',
  ER_NOT_FOUND: 'This ER patient was not found. Please select the patient again.',
  BP_PARTIAL: 'Please enter both blood pressure values (SYS and DIA).',
  BP_ORDER: 'Systolic BP must be higher than diastolic BP.',
  GCS_PARTIAL: 'Please enter all three GCS values (E, V and M).',
  BAD_TRIAGE: 'Please select a valid triage level.',
  BAD_DISPOSITION: 'Please select Admit, Observation, Discharge or Refer.',
  BAD_TIME: 'Please enter a valid assessment date / time.',
  FUTURE_TIME: 'Assessment date / time cannot be in the future.',
  BEFORE_REGISTRATION: 'Assessment date cannot be before the ER registration date.',
  BAD_REASSESSMENT: 'Reassessment time cannot be before the assessment time.',
  BAD_FOLLOWUP: 'Follow-up date cannot be before the assessment date.',
  DOCTOR_NOT_FOUND: 'This doctor was not found or is locked. Please refresh the page.',
  WARD_NOT_FOUND: 'This ward was not found or is locked. Please refresh the page.',
  DUPLICATE: 'The same vitals entry is already saved for this patient.',
}

/* Column names from the procedure's OUT_OF_RANGE result -> page names */
const COLUMN_TO_KEY = {
  TEMPERATURE: 'temperature',
  PULSE: 'pulse',
  RESPIRATORY_RATE: 'respiratoryRate',
  SYSTOLIC_BP: 'systolicBp',
  DIASTOLIC_BP: 'diastolicBp',
  SPO2: 'spo2',
  BLOOD_SUGAR: 'bloodSugar',
  GCS_EYE: 'gcsEye',
  GCS_VERBAL: 'gcsVerbal',
  GCS_MOTOR: 'gcsMotor',
  PAIN_SCALE: 'painScale',
  OXYGEN_FLOW: 'oxygenFlow',
  OBSERVATION_HOURS: 'observationHours',
}

/* ---------- GET /api/er-vitals/lookups : active doctors (consultants) and wards ---------- */
const getLookups = async (req, res) => {
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).execute(PROC_LOOKUPS)
  const [doctors = [], wards = []] = result.recordsets
  res.json({
    ok: true,
    doctors: doctors.map((r) => ({ code: Number(r.DOCT_CODE), name: text(r.DOCT_NAME) })),
    wards: wards.map((r) => ({ code: Number(r.WCODE), name: text(r.WNAME) })),
  })
}

/* ---------- GET /api/er-vitals/patients?from=&to=&text= : "Select ER Patient" pop-up ---------- */
const getPatients = async (req, res) => {
  const from = text(req.query.from) ? toDate(req.query.from) : null
  const to = text(req.query.to) ? toDate(req.query.to) : null
  if (text(req.query.from) && !from) throw fail(400, 'Please enter a valid From Date.')
  if (text(req.query.to) && !to) throw fail(400, 'Please enter a valid To Date.')
  if (from && to && from > to) throw fail(400, 'From Date cannot be after To Date.')

  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('FROM_DATE', sql.NVarChar(10), from)
    .input('TO_DATE', sql.NVarChar(10), to)
    .input('SEARCH', sql.NVarChar(100), text(req.query.text).slice(0, 100) || null)
    .execute(PROC_PATIENTS)
  res.json({
    ok: true,
    patients: result.recordset.map((r) => ({
      erNo: text(r.ER_NO),
      mrNo: text(r.MR_NO),
      regDate: text(r.REG_DATE),
      regTime: text(r.REG_TIME),
      prefix: text(r.PAT_PREFIX),
      name: text(r.PAT_NAME),
      relation: text(r.RELAT_PREFIX),
      relationName: text(r.RELAT_NAME),
      gender: text(r.PAT_GENDER),
      age: r.PAT_AGE === null || r.PAT_AGE === undefined ? '' : String(r.PAT_AGE),
      unit: text(r.PAT_UNIT).toUpperCase(),
      phone: text(r.PAT_P_NO),
      cnic: text(r.PAT_NIC),
      address: text(r.PAT_ADDR),
      complaint: text(r.COMPLAINT),
      vitalsCount: Number(r.VITALS_COUNT) || 0,
    })),
  })
}

/* Decimal from the database -> number, or null */
const num = (v) => (v === null || v === undefined ? null : Number(v))

/* ---------- GET /api/er-vitals/previous?erNo=EMG-2026/000086 : saved entries of one ER patient ---------- */
const getPrevious = async (req, res) => {
  const erNo = text(req.query.erNo)
  if (!erNo || erNo.length > 40) throw fail(400, 'Please select an ER patient first.')
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user).input('ER_NO', sql.NVarChar(40), erNo).execute(PROC_PREVIOUS)
  res.json({
    ok: true,
    vitals: result.recordset.map((r) => ({
      id: Number(r.VITALS_ID),
      takenAt: text(r.TAKEN_AT_TEXT),
      temperature: num(r.TEMPERATURE),
      pulse: num(r.PULSE),
      respiratoryRate: num(r.RESPIRATORY_RATE),
      systolicBp: num(r.SYSTOLIC_BP),
      diastolicBp: num(r.DIASTOLIC_BP),
      spo2: num(r.SPO2),
      painScale: num(r.PAIN_SCALE),
      gcs: num(r.GCS_SCORE),
      condition: text(r.CONDITION),
      triageLevel: text(r.TRIAGE_LEVEL),
      disposition: text(r.DISPOSITION),
      doctor: text(r.DOCTOR_NAME),
      takenBy: text(r.VITALS_TAKEN_BY),
    })),
  })
}

/* ---------- POST /api/er-vitals : save a NEW entry (a saved entry is never changed) ---------- */
const createVitals = async (req, res) => {
  const form = readForm(req.body)
  /* Taken By left empty = the logged-in user's name */
  if (!form.vitalsTakenBy) form.vitalsTakenBy = text(req.user.name || req.user.username).slice(0, 120)
  const pool = await getPool()
  const result = await byUser(pool.request(), req.user)
    .input('ER_NO', sql.NVarChar(40), form.erNo)
    .input('TEMPERATURE', sql.Decimal(18, 2), form.temperature)
    .input('PULSE', sql.Decimal(18, 2), form.pulse)
    .input('RESPIRATORY_RATE', sql.Decimal(18, 2), form.respiratoryRate)
    .input('SPO2', sql.Decimal(18, 2), form.spo2)
    .input('SYSTOLIC_BP', sql.Decimal(18, 2), form.systolicBp)
    .input('DIASTOLIC_BP', sql.Decimal(18, 2), form.diastolicBp)
    .input('BLOOD_SUGAR', sql.Decimal(18, 2), form.bloodSugar)
    .input('GCS_EYE', sql.TinyInt, form.gcsEye)
    .input('GCS_VERBAL', sql.TinyInt, form.gcsVerbal)
    .input('GCS_MOTOR', sql.TinyInt, form.gcsMotor)
    .input('PAIN_SCALE', sql.Decimal(18, 2), form.painScale)
    .input('OXYGEN_SUPPORT', sql.NVarChar(100), form.oxygenSupport)
    .input('OXYGEN_FLOW', sql.Decimal(18, 2), form.oxygenFlow)
    .input('AVPU', sql.NVarChar(30), form.avpu)
    .input('VITALS_TAKEN_AT', sql.NVarChar(19), form.takenAt)
    .input('VITALS_TAKEN_BY', sql.NVarChar(120), form.vitalsTakenBy)
    .input('AIRWAY_STATUS', sql.NVarChar(40), form.airway)
    .input('BREATHING_STATUS', sql.NVarChar(40), form.breathing)
    .input('CIRCULATION_STATUS', sql.NVarChar(40), form.circulation)
    .input('CONSULTANT_CODE', sql.Int, form.consultant)
    .input('PROVISIONAL_DIAGNOSIS', sql.NVarChar(sql.MAX), form.provisionalDiagnosis)
    .input('IMMEDIATE_TREATMENT', sql.NVarChar(sql.MAX), form.immediateTreatment)
    .input('CLINICAL_NOTES', sql.NVarChar(sql.MAX), form.clinicalNotes)
    .input('CONDITION', sql.NVarChar(30), form.condition)
    .input('TRIAGE_LEVEL', sql.NVarChar(20), form.triageLevel)
    .input('DISPOSITION', sql.NVarChar(30), form.disposition)
    .input('ADMIT_TYPE', sql.NVarChar(30), form.admitType)
    .input('RECOMMENDED_WARD_CODE', sql.Int, form.wardCode)
    .input('BED_PRIORITY', sql.NVarChar(30), form.bedPriority)
    .input('ADMISSION_REASON', sql.NVarChar(sql.MAX), form.admissionReason)
    .input('OBSERVATION_AREA', sql.NVarChar(50), form.observationArea)
    .input('OBSERVATION_HOURS', sql.Int, form.observationHours)
    .input('REASSESSMENT_AT', sql.NVarChar(19), form.reassessmentAt)
    .input('DISCHARGE_CONDITION', sql.NVarChar(50), form.dischargeCondition)
    .input('FOLLOWUP_DATE', sql.NVarChar(10), form.followupDate)
    .input('DISCHARGE_INSTRUCTIONS', sql.NVarChar(sql.MAX), form.dischargeInstructions)
    .input('REFERRAL_FACILITY', sql.NVarChar(150), form.referralFacility)
    .input('ACCEPTING_DOCTOR', sql.NVarChar(120), form.acceptingDoctor)
    .input('TRANSPORT_MODE', sql.NVarChar(50), form.transportMode)
    .input('REFERRAL_REASON', sql.NVarChar(sql.MAX), form.referralReason)
    .input('DISPOSITION_PLAN', sql.NVarChar(sql.MAX), form.dispositionPlan)
    .input('PATIENT_STABILIZED', sql.Bit, form.patientStabilized)
    .input('RELATIVE_COUNSELLED', sql.Bit, form.relativeCounselled)
    .input('HANDOVER_COMPLETED', sql.Bit, form.handoverCompleted)
    .input('DOCUMENTS_COMPLETED', sql.Bit, form.documentsCompleted)
    .input('USER_ID', sql.NVarChar(120), text(req.user.userId).slice(0, 120) || null)
    .input('TERM_ID', sql.NVarChar(120), (await machineName(req)).slice(0, 120))
    .input('IP_ADDRESS', sql.NVarChar(50), clientIp(req) || null)
    .execute(PROC_SAVE)

  const row = result.recordset[0] || {}
  if (row.Result === 'OUT_OF_RANGE') {
    const rule = NUMBERS[COLUMN_TO_KEY[row.Field]]
    throw fail(400, rule ? `${rule.label} must be between ${rule.min} and ${rule.max}.` : 'A value is out of range.')
  }
  if (SAVE_MESSAGES[row.Result]) throw fail(row.Result === 'DUPLICATE' ? 409 : 400, SAVE_MESSAGES[row.Result])
  if (row.Result !== 'SAVED') throw fail(500, 'The vitals could not be saved.')
  res.status(201).json({ ok: true, id: Number(row.VitalsId) })
}

export { getLookups, getPatients, getPrevious, createVitals }
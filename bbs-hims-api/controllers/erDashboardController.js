import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* New stored procedure made for this site (read-only) */
const PROC_DASHBOARD = 'dbo.HIMS_ER_DASHBOARD_DATA_GET'

/* Longest range one request may ask for (protects the server from very large reads) */
const MAX_DAYS = 1100

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const pad = (n) => String(n).padStart(2, '0')

/* SQL date -> 'YYYY-MM-DD' (dates come back from SQL Server as UTC midnight) */
const toISO = (d) => (d ? `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` : '')

const text = (v) => String(v ?? '').trim()

/* Male / Female / Shemale stay as they are; anything else with a value counts as Others */
const genderOf = (value) => {
  const g = text(value).toLowerCase()
  if (g === 'male' || g === 'm') return 'Male'
  if (g === 'female' || g === 'f') return 'Female'
  if (g === 'shemale') return 'Shemale'
  return g ? 'Others' : ''
}

/* Cata_Code: C = Chronic, A = Acute (empty in the current data, so both stay 0) */
const typeOf = (value) => {
  const c = text(value).toUpperCase()
  if (c.startsWith('C')) return 'Chronic'
  if (c.startsWith('A')) return 'Acute'
  return ''
}

/* ---------- GET /api/er-dashboard?from=2026-11-01&to=2026-11-24 ---------- */
const getDashboard = async (req, res) => {
  const from = String(req.query.from ?? '')
  const to = String(req.query.to ?? '')
  if (!ISO_DATE.test(from) || !ISO_DATE.test(to) || Number.isNaN(Date.parse(from)) || Number.isNaN(Date.parse(to))) {
    throw fail(400, 'Please select valid dates.')
  }
  if (from > to) throw fail(400, 'From Date cannot be after To Date.')
  if ((Date.parse(to) - Date.parse(from)) / 86400000 > MAX_DAYS) throw fail(400, 'Please select a shorter date range.')

  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(3), req.user.locaCode)
    .input('FROM_DATE', sql.Date, from)
    .input('TO_DATE', sql.Date, to)
    .execute(PROC_DASHBOARD)

  const [countRows = [], regRows = [], deathRows = []] = result.recordsets
  const c = countRows[0] || {}

  const patients = regRows.map((r, i) => ({
    id: text(r.IPD_NO) || `row-${i}`,
    name: text(r.PAT_NAME),
    mrNo: text(r.M_R_No),
    address: text(r.PAT_ADDR),
    regDate: toISO(r.R_Date),
    gender: genderOf(r.PAT_GENDER),
    regBy: text(r.I_USER) || 'N/A',
    admitted: r.Adt_Ward === true || Number(r.Adt_Ward) === 1,
    mlc: r.ML_BY === true || Number(r.ML_BY) === 1 || Boolean(text(r.M_L_No)),
  }))

  /* One complaint row per registration that has a complaint */
  const complaints = regRows
    .filter((r) => text(r.ComplainName))
    .map((r) => ({ date: toISO(r.R_Date), complain: text(r.ComplainName), cases: 1, type: typeOf(r.Cata_Code) }))

  /* Patient and relative with their prefix (Mr. / S/O ...), doctor from SETUP_HIMS_DR, like the old dashboard */
  const deaths = deathRows.map((r, i) => ({
    id: text(r.DCNO) || `death-${i}`,
    date: toISO(r.dodeath),
    mrNo: text(r.M_R_NO),
    patient: `${text(r.PAT_PREFIX)} ${text(r.PAT_NAME)}`.trim(),
    relative: `${text(r.RELAT_PREFIX)} ${text(r.RELAT_NAME)}`.trim(),
    doctor: text(r.DR_NAME) || 'N/A',
    certNo: text(r.DCNO),
  }))

  res.json({
    ok: true,
    counts: { today: Number(c.TodayCount) || 0, month: Number(c.MonthCount) || 0, year: Number(c.YearCount) || 0 },
    patients,
    complaints,
    deaths,
  })
}

export { getDashboard }
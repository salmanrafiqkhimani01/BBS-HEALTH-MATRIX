import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* New stored procedure made for this site (read-only) */
const PROC_DASHBOARD = 'dbo.HIMS_ADM_DASHBOARD_DATA_GET'

/* Longest range one request may ask for (protects the server from very large reads) */
const MAX_DAYS = 1100

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const pad = (n) => String(n).padStart(2, '0')

/* SQL datetime -> 'YYYY-MM-DDTHH:mm' (SQL Server dates come back as UTC, so the UTC parts are the saved time) */
const toISOTime = (d) =>
  d
    ? `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
    : ''

const text = (v) => String(v ?? '').trim()

/* Male / Female / Shemale stay as they are; anything else counts as Others */
const genderOf = (value) => {
  const g = text(value).toLowerCase()
  if (g === 'male' || g === 'm') return 'Male'
  if (g === 'female' || g === 'f') return 'Female'
  if (g === 'shemale') return 'Shemale'
  return 'Others'
}

/* ---------- GET /api/adm-dashboard?from=2026-11-01&to=2026-11-24 ---------- */
const getDashboard = async (req, res) => {
  const from = String(req.query.from ?? '')
  const to = String(req.query.to ?? '')
  if (!ISO_DATE.test(from) || !ISO_DATE.test(to) || Number.isNaN(Date.parse(from)) || Number.isNaN(Date.parse(to))) {
    throw fail(400, 'Please select valid dates.')
  }
  if (from > to) throw fail(400, 'From Date cannot be greater than To Date.')
  if ((Date.parse(to) - Date.parse(from)) / 86400000 > MAX_DAYS) throw fail(400, 'Please select a shorter date range.')

  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(3), req.user.locaCode)
    .input('FROM_DATE', sql.Date, from)
    .input('TO_DATE', sql.Date, to)
    .execute(PROC_DASHBOARD)

  const [countRows = [], admRows = []] = result.recordsets
  const c = countRows[0] || {}

  const admissions = admRows.map((r) => ({
    ipdNo: text(r.IPD_NO),
    name: text(r.PAT_NAME),
    gender: genderOf(r.PAT_GENDER),
    mrNo: text(r.M_R_NO),
    admitDate: toISOTime(r.D_O_A),
    dischargeDate: toISOTime(r.DIS_DATE),
    ward: text(r.WARD_NAME) || 'N/A',
    bed: text(r.BED_NAME) || 'N/A',
    user: text(r.USER_NAME) || 'N/A',
    mlNo: text(r.ML_NO),
  }))

  res.json({
    ok: true,
    counts: { today: Number(c.TodayCount) || 0, month: Number(c.MonthCount) || 0, year: Number(c.YearCount) || 0 },
    admissions,
  })
}

export { getDashboard }
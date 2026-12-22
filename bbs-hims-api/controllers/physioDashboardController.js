import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* New stored procedure made for this site (read-only) */
const PROC_DASHBOARD = 'dbo.HIMS_PHYSIO_DASHBOARD_DATA_GET'

/* Longest range one request may ask for (protects the server from very large reads) */
const MAX_DAYS = 1100

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const pad = (n) => String(n).padStart(2, '0')

/* SQL date -> 'YYYY-MM-DD' (SQL Server dates come back as UTC, so the UTC parts are the saved date) */
const toISO = (d) => (d ? `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` : '')

const text = (v) => String(v ?? '').trim()

/* Same as the old site: Male / Female / Shemale, anything else is Others */
const genderOf = (value) => {
  const g = text(value)
  if (g === 'Male' || g === 'Female' || g === 'Shemale') return g
  return 'Others'
}

/* ---------- GET /api/physio-dashboard?from=2026-06-01&to=2026-09-30 ---------- */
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

  const [countRows = [], visitRows = [], serviceRows = []] = result.recordsets
  const c = countRows[0] || {}

  /* One row per physiotherapy entry (Gender Wise and Age Wise), in the procedure's order */
  const visits = visitRows.map((r, i) => ({
    id: `${text(r.OPD_NO)}-${i}`,
    name: text(r.PAT_NAME),
    mrNo: text(r.M_R_NO),
    opdNo: text(r.OPD_NO),
    address: text(r.PAT_ADDR),
    age: Number(r.PAT_AGE) || 0,
    regDate: toISO(r.E_DATE),
    gender: genderOf(r.PAT_GENDER),
  }))

  /* One row per physiotherapy service; serviceCode is sent with the name, the page shows the name */
  const services = serviceRows.map((r, i) => ({
    id: `${text(r.OPD_NO)}-${i}`,
    name: text(r.PAT_NAME),
    mrNo: text(r.M_R_NO),
    opdNo: text(r.OPD_NO),
    serviceCode: text(r.ServiceCode),
    service: text(r.ServiceName) || 'Not Defined',
    regDate: toISO(r.E_DATE),
  }))

  res.json({
    ok: true,
    counts: { today: Number(c.TodayCount) || 0, month: Number(c.MonthCount) || 0, year: Number(c.YearCount) || 0 },
    visits,
    services,
  })
}

export { getDashboard }
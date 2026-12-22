import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* New stored procedure made for this site (read-only) */
const PROC_DASHBOARD = 'dbo.HIMS_OPD_DASHBOARD_DATA_GET'

/* Longest range one request may ask for (protects the server from very large reads) */
const MAX_DAYS = 1100

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const pad = (n) => String(n).padStart(2, '0')

/* SQL date -> 'YYYY-MM-DD' (SQL Server dates come back as UTC, so the UTC parts are the saved date) */
const toISO = (d) => (d ? `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` : '')

const text = (v) => String(v ?? '').trim()

const isOn = (v) => v === true || Number(v) === 1

/* Same as the old site: Male / Female / Shemale, anything else is Others */
const genderOf = (value) => {
  const g = text(value)
  if (g === 'Male' || g === 'Female' || g === 'Shemale') return g
  return 'Others'
}

/* ---------- GET /api/opd-dashboard?from=2026-11-01&to=2026-11-24 ---------- */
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

  /* hasPatient = Gender Wise Data; deptCode is sent with the name; department is '' when it is not active (not counted, like the old site) */
  const visits = visitRows.map((r, i) => ({
    id: text(r.OPD_NO) || `opd-${i}`,
    opdNo: text(r.OPD_NO),
    mrNo: text(r.M_R_NO),
    regDate: toISO(r.E_DATE),
    regBy: text(r.USER_NAME) || 'N/A',
    hasPatient: isOn(r.HasPatient),
    name: text(r.PAT_NAME),
    address: text(r.PAT_ADDR),
    gender: genderOf(r.PAT_GENDER),
    consultant: text(r.ConsultantName) || 'Not Defined',
    deptCode: text(r.DeptCode),
    department: isOn(r.DeptActive) ? text(r.DepartmentName) : '',
  }))

  /* Already grouped per service code by the procedure; the page shows the name. Type is not saved in the database */
  const services = serviceRows.map((r) => ({ serviceCode: text(r.ServiceCode), service: text(r.ServiceName), count: Number(r.ServiceCount) || 0, type: '' }))

  res.json({
    ok: true,
    counts: { today: Number(c.TodayCount) || 0, month: Number(c.MonthCount) || 0, year: Number(c.YearCount) || 0 },
    visits,
    services,
  })
}

export { getDashboard }
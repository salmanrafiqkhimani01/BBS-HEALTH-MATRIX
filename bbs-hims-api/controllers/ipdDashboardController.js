import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* New stored procedure made for this site (read-only) */
const PROC_DASHBOARD = 'dbo.HIMS_IPD_DASHBOARD_DATA_GET'

/* Longest span from the first date to the last date (the daily trend shows one point per day) */
const MAX_DAYS = 800

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/* Patient categories: the first letter of IPD_NO */
const CATEGORIES = ['I', 'E', 'W']

const pad = (n) => String(n).padStart(2, '0')

/* SQL date -> 'YYYY-MM-DD' (SQL Server dates come back as UTC, so the UTC parts are the saved date) */
const toISO = (d) => (d ? `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` : '')

const text = (v) => String(v ?? '').trim()

const isOn = (v) => v === true || Number(v) === 1

const validDate = (v) => ISO_DATE.test(v) && !Number.isNaN(Date.parse(v))

/* ---------- GET /api/ipd-dashboard?p1From=2026-10-01&p1To=2026-10-31&p2From=2026-11-01&p2To=2026-11-30 ---------- */
const getDashboard = async (req, res) => {
  const p1From = String(req.query.p1From ?? '')
  const p1To = String(req.query.p1To ?? '')
  const p2From = String(req.query.p2From ?? '')
  const p2To = String(req.query.p2To ?? '')
  if (![p1From, p1To, p2From, p2To].every(validDate)) throw fail(400, 'Select both comparison date ranges.')
  if (p1From > p1To) throw fail(400, 'Period 1 From Date cannot be greater than To Date.')
  if (p2From > p2To) throw fail(400, 'Period 2 From Date cannot be greater than To Date.')
  const first = p1From < p2From ? p1From : p2From
  const last = p1To > p2To ? p1To : p2To
  if ((Date.parse(last) - Date.parse(first)) / 86400000 > MAX_DAYS) throw fail(400, 'Please select dates closer together.')

  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Int, req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(3), req.user.locaCode)
    .input('FROM_DATE_1', sql.Date, p1From)
    .input('TO_DATE_1', sql.Date, p1To)
    .input('FROM_DATE_2', sql.Date, p2From)
    .input('TO_DATE_2', sql.Date, p2To)
    .execute(PROC_DASHBOARD)

  const [countRows = [], admissionRows = []] = result.recordsets

  /* Counters for every category (0 when a category has no admissions this year) */
  const counts = {}
  CATEGORIES.forEach((cat) => {
    const c = countRows.find((r) => text(r.Category) === cat) || {}
    counts[cat] = { today: Number(c.TodayCount) || 0, month: Number(c.MonthCount) || 0, year: Number(c.YearCount) || 0 }
  })

  /* One row per admission; the page counts the cards, departments, consultants and trend from them */
  const admissions = admissionRows.map((r, i) => ({
    id: text(r.IPD_NO) || `ipd-${i}`,
    category: text(r.Category),
    admitDate: toISO(r.D_O_A),
    dischargeDate: toISO(r.DIS_DATE),
    expired: isOn(r.IsExpired),
    referred: isOn(r.IsReferred),
    lama: isOn(r.IsLama),
    dor: isOn(r.IsDor),
    department: text(r.DepartmentName) || 'Not Specified',
        deptCode: text(r.DeptCode),
    doctCode: text(r.DoctCode),
    consultant: text(r.ConsultantName) || 'Unassigned Consultant',
  }))

  res.json({ ok: true, counts, admissions })
}

export { getDashboard }
import { useEffect, useState } from 'react'
import styles from './EMRDashboard.module.css'
import {
  PAGE,
  COUNTERS,
  FILTER_TEXT,
  GENDER,
  REGISTRATION,
  COMPLAIN,
  DEATH,
  EXCEL,
  MONTHS,
  API,
  ICONS,
} from './EMRDashboardData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')

/* Date -> 'YYYY-MM-DD' (local time, same format as <input type="date">) */
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/* 'YYYY-MM-DD' -> '22-Nov-2026' */
const showDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}

/* Number of days in the chosen range (at least 1) */
const daysBetween = (from, to) => Math.max(1, Math.round((new Date(to) - new Date(from)) / 86400000) + 1)

/* Adds up a number field per name: [{ name, value }] sorted from biggest to smallest */
const groupCount = (list, nameKey, valueOf = () => 1) => {
  const map = {}
  list.forEach((row) => {
    map[row[nameKey]] = (map[row[nameKey]] || 0) + valueOf(row)
  })
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

const icon = (paths, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {[].concat(paths).map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Clickable legend: a crossed-out item is hidden from its chart */
const legend = (items, chart, hidden, onToggle) => (
  <div className={styles.legend}>
    {items.map((it) => {
      const key = `${chart}:${it.label}`
      return (
        <button
          key={key}
          type="button"
          className={`${styles.legendItem} ${hidden.includes(key) ? styles.legendOff : ''}`}
          onClick={() => onToggle(key)}
        >
          <span className={styles.legendSwatch} style={{ background: it.color }} />
          {it.label}
        </button>
      )
    })}
  </div>
)

/* Pie (inner = false) or doughnut (inner = true) chart drawn with SVG circles */
const ringChart = (items, chart, hidden, onToggle, inner) => {
  const shown = items.filter((it) => it.value > 0 && !hidden.includes(`${chart}:${it.label}`))
  const total = shown.reduce((sum, it) => sum + it.value, 0)
  let start = 0
  return (
    <div className={styles.chartBox}>
      {legend(items, chart, hidden, onToggle)}
      {total > 0 && (
        <svg className={styles.ring} viewBox="0 0 220 220" role="img" aria-label={chart}>
          {shown.map((it) => {
            const part = (it.value / total) * 100
            const slice = (
              <circle
                key={it.label}
                className={styles.slice}
                cx="110"
                cy="110"
                r={inner ? 75 : 50}
                fill="none"
                stroke={it.color}
                strokeWidth={inner ? 50 : 100}
                pathLength="100"
                strokeDasharray={`${part} ${100 - part}`}
                strokeDashoffset={-start}
                transform="rotate(-90 110 110)"
              >
                <title>{`${it.label}: ${it.value}`}</title>
              </circle>
            )
            start += part
            return slice
          })}
        </svg>
      )}
    </div>
  )
}

/* Bar chart drawn with SVG */
const barChart = (items, chart, label, color, hidden, onToggle) => {
  const off = hidden.includes(`${chart}:${label}`)
  const max = Math.max(0, ...items.map((it) => it.value))
  const step = off || max === 0 ? 0.2 : Math.max(1, Math.ceil(max / 5))
  const top = step * 5
  const ticks = [0, 1, 2, 3, 4, 5].map((i) => Number((i * step).toFixed(1)))
  const left = 40
  const right = 410
  const plotTop = 12
  const bottom = 212
  const slot = items.length ? (right - left) / items.length : 0
  const y = (v) => bottom - (v / top) * (bottom - plotTop)
  return (
    <div className={styles.chartBox}>
      {legend([{ label, color }], chart, hidden, onToggle)}
      {items.length > 0 && (
        <svg className={styles.bars} viewBox="0 0 420 240" role="img" aria-label={label}>
          {ticks.map((t) => (
            <g key={t}>
              <line className={styles.gridLine} x1={left} x2={right} y1={y(t)} y2={y(t)} />
              <text className={styles.axisText} x={left - 8} y={y(t) + 4} textAnchor="end">{t}</text>
            </g>
          ))}
          {items.map((it, i) => (
            <g key={it.name}>
              {!off && (
                <rect
                  className={styles.bar}
                  x={left + i * slot + slot * 0.1}
                  y={y(it.value)}
                  width={slot * 0.8}
                  height={bottom - y(it.value)}
                  fill={color}
                >
                  <title>{`${it.name}: ${it.value}`}</title>
                </rect>
              )}
              <text className={styles.axisText} x={left + i * slot + slot / 2} y={bottom + 18} textAnchor="middle">
                {it.name}
              </text>
            </g>
          ))}
          <line className={styles.axisLine} x1={left} x2={right} y1={bottom} y2={bottom} />
        </svg>
      )}
    </div>
  )
}

/* Excel: all four tables in one file (Excel opens this HTML table file directly) */
const downloadExcel = (sheets) => {
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const body = sheets
    .map(
      (s) =>
        `<h3>${esc(s.title)}</h3><table border="1"><tr>${s.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>` +
        s.rows.map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('') +
        '</table><br/>'
    )
    .join('')
  const html = `<html><head><meta charset="utf-8" /></head><body>${body}</body></html>`
  const now = new Date()
  const h = now.getHours()
  const stamp = `${showDate(toISO(now))}_${pad(h % 12 || 12)}-${pad(now.getMinutes())}_${h < 12 ? 'AM' : 'PM'}`
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }))
  link.download = `${EXCEL.fileName}_${stamp}.xls`
  link.click()
  URL.revokeObjectURL(link.href)
}

/* E.M.R Dashboard (Dashboard > E.R Dashboard) */
const EMRDashboard = () => {
  const today = toISO(new Date())
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  /* Legend items turned off: ['gender:Male', ...] */
  const [hidden, setHidden] = useState([])
  /* Data from the backend for the chosen dates (HIMS_EMG_REG, HIMS_MEDI_REG, SETUP_HIMS_COMPLAIN, HIMS_DEATH) */
  const [data, setData] = useState({ counts: { today: 0, month: 0, year: 0 }, patients: [], complaints: [], deaths: [] })

  /* Load the dashboard again whenever a date changes */
  useEffect(() => {
    if (!from || !to || from > to) return
    let alive = true
    fetch(`${API.dashboard}?from=${from}&to=${to}`)
      .then((res) => res.json())
      .then((json) => {
        if (alive && json.ok) setData(json)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [from, to])
  /* Same names the sections below already use */
  const PATIENTS = data.patients
  const COMPLAINTS = data.complaints
  const DEATHS = data.deaths

  const toggle = (key) => setHidden((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  const inRange = (iso) => iso >= from && iso <= to
  const days = daysBetween(from, to)

  /* Header counters (all patients, not only the chosen range) */
  const counts = data.counts

  /* 1. Gender wise */
  const patients = PATIENTS.filter((p) => inRange(p.regDate)).sort((a, b) => b.regDate.localeCompare(a.regDate))
  const byGender = (g) => patients.filter((p) => p.gender === g).length
  const genderSum = {
    male: byGender('Male'),
    female: byGender('Female'),
    others: byGender('Others'),
    shemale: byGender('Shemale'),
    total: patients.length,
  }
  const genderChart = GENDER.chart.map((c) => ({
    ...c,
    /* "Others" in the chart also counts Shemale */
    value: c.label === 'Others' ? genderSum.others + genderSum.shemale : genderSum[c.label.toLowerCase()],
  }))

  /* 2. User registration performance */
  const registrations = groupCount(patients, 'regBy')
  const regSum = {
    admissions: patients.filter((p) => p.admitted).length,
    mlCases: patients.filter((p) => p.mlc).length,
    avgDay: Math.round(patients.length / days),
    totalReg: patients.length,
  }

  /* 3. Complain wise */
  const complaints = COMPLAINTS.filter((c) => inRange(c.date))
  const byComplain = groupCount(complaints, 'complain', (c) => c.cases)
  const totalCases = byComplain.reduce((sum, c) => sum + c.value, 0)
  const casesOf = (type) => complaints.filter((c) => c.type === type).reduce((sum, c) => sum + c.cases, 0)
  const complainSum = {
    top: byComplain[0]?.name || COMPLAIN.none,
    chronic: casesOf('Chronic'),
    acute: casesOf('Acute'),
    total: totalCases,
  }
  const percent = (v) => `${((v / totalCases) * 100).toFixed(2)}%`
  const complainChart = byComplain.map((c, i) => ({ label: c.name, value: c.value, color: COMPLAIN.colors[i % COMPLAIN.colors.length] }))

  /* 4. Death count (by doctor) */
  const deaths = DEATHS.filter((d) => inRange(d.date))
  const byDoctor = groupCount(deaths, 'doctor')
  const deathSum = {
    top: byDoctor[0]?.name || DEATH.none,
    total: deaths.length,
    certificates: deaths.filter((d) => d.certNo).length,
    avgDay: Math.round(deaths.length / days),
  }
  const deathChart = byDoctor.map((d, i) => ({ label: d.name, value: d.value, color: DEATH.colors[i % DEATH.colors.length] }))

  const exportExcel = () =>
    downloadExcel([
      {
        title: GENDER.title,
        columns: GENDER.columns.map((c) => c.label),
        rows: patients.map((p, i) => [i + 1, p.name, p.mrNo, p.address, showDate(p.regDate)]),
      },
      {
        title: REGISTRATION.title,
        columns: REGISTRATION.columns.map((c) => c.label),
        rows: registrations.map((r) => [r.name, r.value, Math.round(r.value / days)]),
      },
      {
        title: COMPLAIN.title,
        columns: COMPLAIN.columns.map((c) => c.label),
        rows: byComplain.map((c) => [c.name, c.value, percent(c.value)]),
      },
      {
        title: DEATH.title,
        columns: DEATH.columns.map((c) => c.label),
        rows: deaths.map((d) => [d.mrNo, d.patient, d.relative, d.doctor, d.certNo]),
      },
    ])

  /* Dark summary bar under each table */
  const summary = (items, values) => (
    <div className={styles.summary}>
      {items.map((s) => (
        <div key={s.key} className={styles.summaryItem}>
          <span className={styles.summaryLabel}>{s.label}</span>
          <strong className={styles.summaryValue}>{values[s.key]}</strong>
        </div>
      ))}
    </div>
  )

  const head = (columns) => (
    <thead>
      <tr>
        {columns.map((c) => (
          <th key={c.key} className={c.center ? styles.center : ''}>{c.label}</th>
        ))}
      </tr>
    </thead>
  )

  const emptyRow = (columns, text) => (
    <tr>
      <td colSpan={columns.length} className={styles.empty}>{text}</td>
    </tr>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Page header ---------- */}
      <header className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>
        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>
        <div className={styles.counters}>
          {COUNTERS.map((c) => (
            <div key={c.key} className={styles.counter}>
              <span className={styles.counterLabel}>{c.label}</span>
              <strong className={styles.counterValue}>{counts[c.key]}</strong>
            </div>
          ))}
        </div>
      </header>

      {/* ---------- Date filter + Excel ---------- */}
      <section className={styles.filterCard}>
        <div className={styles.field}>
          <label htmlFor="emr-from" className={styles.label}>{FILTER_TEXT.from}</label>
          <input id="emr-from" className={styles.dateInput} type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className={styles.field}>
          <label htmlFor="emr-to" className={styles.label}>{FILTER_TEXT.to}</label>
          <input id="emr-to" className={styles.dateInput} type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button type="button" className={styles.excelBtn} onClick={exportExcel}>
          {icon(ICONS.download)}
          {FILTER_TEXT.excel}
        </button>
      </section>

      {/* ---------- 1. Gender wise ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{GENDER.title}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {head(GENDER.columns)}
              <tbody>
                {patients.length === 0 && emptyRow(GENDER.columns, GENDER.empty)}
                {patients.map((p, i) => (
                  <tr key={p.id}>
                    <td>{i + 1}</td>
                    <td>{p.name}</td>
                    <td>{p.mrNo}</td>
                    <td>{p.address}</td>
                    <td>{showDate(p.regDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(GENDER.summary, genderSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{GENDER.chartTitle}</h2>
          {ringChart(genderChart, 'gender', hidden, toggle, false)}
        </section>
      </div>

      {/* ---------- 2. User registration performance ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{REGISTRATION.title}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {head(REGISTRATION.columns)}
              <tbody>
                {registrations.length === 0 && emptyRow(REGISTRATION.columns, REGISTRATION.empty)}
                {registrations.map((r) => (
                  <tr key={r.name}>
                    <td>{r.name}</td>
                    <td>{r.value}</td>
                    <td>{Math.round(r.value / days)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(REGISTRATION.summary, regSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{REGISTRATION.chartTitle}</h2>
          {barChart(registrations, 'registration', REGISTRATION.chartLabel, REGISTRATION.color, hidden, toggle)}
        </section>
      </div>

      {/* ---------- 3. Complain wise ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{COMPLAIN.title}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {head(COMPLAIN.columns)}
              <tbody>
                {byComplain.length === 0 && emptyRow(COMPLAIN.columns, COMPLAIN.empty)}
                {byComplain.map((c) => (
                  <tr key={c.name}>
                    <td>{c.name}</td>
                    <td className={styles.center}>{c.value}</td>
                    <td className={styles.center}>{percent(c.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(COMPLAIN.summary, complainSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{COMPLAIN.chartTitle}</h2>
          {ringChart(complainChart, 'complain', hidden, toggle, true)}
        </section>
      </div>

      {/* ---------- 4. Death count (by doctor) ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{DEATH.title}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {head(DEATH.columns)}
              <tbody>
                {deaths.length === 0 && emptyRow(DEATH.columns, DEATH.empty)}
                {deaths.map((d) => (
                  <tr key={d.id}>
                    <td>{d.mrNo}</td>
                    <td>{d.patient}</td>
                    <td>{d.relative}</td>
                    <td>{d.doctor}</td>
                    <td>{d.certNo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(DEATH.summary, deathSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{DEATH.chartTitle}</h2>
          {ringChart(deathChart, 'death', hidden, toggle, true)}
        </section>
      </div>
    </div>
  )
}

export default EMRDashboard
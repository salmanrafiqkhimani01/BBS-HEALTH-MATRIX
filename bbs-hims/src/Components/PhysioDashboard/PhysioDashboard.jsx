import { useEffect, useState } from 'react'
import styles from './PhysioDashboard.module.css'
import { PAGE, COUNTERS, FILTER_TEXT, GENDER, AGE, SERVICE, EXCEL, MONTHS, COLORS, API, ICONS } from './PhysioDashboardData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')

/* Date -> 'YYYY-MM-DD' (local time, same format as <input type="date">) */
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/* 'YYYY-MM-DD' -> '22-Nov-2026' */
const showDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}

/* Counts rows per name: [{ name, value }] sorted from biggest to smallest */
const groupCount = (list, nameKey) => {
  const map = {}
  list.forEach((row) => {
    map[row[nameKey]] = (map[row[nameKey]] || 0) + 1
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

/* Pie (inner = false) or doughnut (inner = true); clicking a legend item hides it */
const ringChart = (items, chart, hidden, onToggle, inner) => {
  const shown = items.filter((it) => it.value > 0 && !hidden.includes(`${chart}:${it.label}`))
  const total = shown.reduce((sum, it) => sum + it.value, 0)
  let start = 0
  return (
    <div className={styles.chartBox}>
      <div className={styles.chartArea}>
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
      {items.length > 0 && (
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
      )}
    </div>
  )
}

/* Axis steps: 0 to top in 5 equal steps */
const scale = (items) => {
  const max = Math.max(0, ...items.map((it) => it.value))
  const step = Math.max(1, Math.ceil(max / 5))
  return { top: step * 5, ticks: [0, 1, 2, 3, 4, 5].map((i) => i * step) }
}

/* Upright bars, one colour per bar */
const columnChart = (items, label) => {
  const { top, ticks } = scale(items)
  const left = 36
  const right = 410
  const plotTop = 12
  const bottom = 212
  const slot = items.length ? (right - left) / items.length : 0
  const y = (v) => bottom - (v / top) * (bottom - plotTop)
  return (
    <div className={styles.chartBox}>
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
              <rect
                className={styles.bar}
                x={left + i * slot + slot * 0.1}
                y={y(it.value)}
                width={slot * 0.8}
                height={bottom - y(it.value)}
                fill={COLORS[i % COLORS.length]}
              >
                <title>{`${it.name} · ${label}: ${it.value}`}</title>
              </rect>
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

/* Excel: all three tables in one file (Excel opens this HTML table file directly) */
const downloadExcel = (sheets, from, to) => {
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
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }))
  link.download = `${EXCEL.fileName}_${showDate(from)}_to_${showDate(to)}.xls`
  link.click()
  URL.revokeObjectURL(link.href)
}

/* Physiotherapy Dashboard (Dashboard > Physiotherapy Dashboard) */
const PhysioDashboard = () => {
  const today = toISO(new Date())
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  /* Legend items turned off: ['gender:Male', ...] */
  const [hidden, setHidden] = useState([])
  /* true = "Generating Report..." message while the Excel file is made */
  const [busy, setBusy] = useState(false)

    /* Data from the backend for the chosen dates (HIMS_DIAGNOSIS_DATA, HIMS_MEDI_REG, HIMS_OPD_REG, HIMS_SER_BOOK, SETUP_HIMS_SERVICE) */
  const [data, setData] = useState({ counts: { today: 0, month: 0, year: 0 }, visits: [], services: [] })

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
  const VISITS = data.visits
  const SERVICES = data.services

  const toggle = (key) => setHidden((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  const inRange = (iso) => iso >= from && iso <= to

  /* Header counters (all visits, not only the chosen range) */
    /* Header counters (physiotherapy entries today / this month / this year, from the backend) */
  const counts = data.counts

  /* 1. Gender wise (sorted by patient name, like the old page) */
    /* 1. Gender wise (kept in the backend's order: newest registered patient first, like the old page) */
  const visits = VISITS.filter((v) => inRange(v.regDate))
  const total = visits.length
  const byGender = (g) => visits.filter((v) => v.gender === g).length
  const genderSum = { male: byGender('Male'), female: byGender('Female'), others: byGender('Others'), shemale: byGender('Shemale'), total }
  const genderChart = GENDER.chart.map((c) => ({ ...c, value: c.keys.reduce((sum, k) => sum + genderSum[k], 0) }))

  /* 2. Age wise (newest first); an age outside every group (for example 0) is only in the total */
  const byAge = [...visits].sort((a, b) => b.regDate.localeCompare(a.regDate))
  const ageSum = { total }
  AGE.groups.forEach((g) => {
    ageSum[g.key] = visits.filter((v) => v.age >= g.min && v.age <= g.max).length
  })
  const ageChart = AGE.groups.map((g) => ({ label: g.label, value: ageSum[g.key], color: g.color }))

  /* 3. Service wise */
  const services = SERVICES.filter((s) => inRange(s.regDate)).sort((a, b) => b.regDate.localeCompare(a.regDate))
  const byService = groupCount(services, 'service')

  const exportExcel = () => {
    setBusy(true)
    downloadExcel(
      [
        {
          title: GENDER.title,
          columns: GENDER.columns.map((c) => c.label),
          rows: visits.map((v, i) => [i + 1, v.name, v.mrNo, v.opdNo, v.address, showDate(v.regDate)]),
        },
        {
          title: AGE.title,
          columns: AGE.columns.map((c) => c.label),
          rows: byAge.map((v, i) => [i + 1, v.name, v.mrNo, v.opdNo, v.age, showDate(v.regDate)]),
        },
        {
          title: SERVICE.title,
          columns: SERVICE.columns.map((c) => c.label),
          rows: services.map((s, i) => [i + 1, s.name, s.mrNo, s.opdNo, s.service, showDate(s.regDate)]),
        },
      ],
      from,
      to
    )
    setTimeout(() => setBusy(false), 800)
  }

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
          <th key={c.key}>{c.label}</th>
        ))}
      </tr>
    </thead>
  )

  const emptyRow = (columns, text) => (
    <tr>
      <td colSpan={columns.length} className={styles.empty}>{text}</td>
    </tr>
  )

  /* # | Patient Name | M.R.No | O.P.D No | (one more column) | Reg Date */
  const patientTable = (section, list, extra) => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        {head(section.columns)}
        <tbody>
          {list.length === 0 && emptyRow(section.columns, section.empty)}
          {list.map((r, i) => (
            <tr key={r.id}>
              <td>{i + 1}</td>
              <td>{r.name}</td>
              <td>{r.mrNo}</td>
              <td>{r.opdNo}</td>
              <td>{r[extra]}</td>
              <td>{showDate(r.regDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
          <label htmlFor="physio-from" className={styles.label}>{FILTER_TEXT.from}</label>
          <input id="physio-from" className={styles.dateInput} type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className={styles.field}>
          <label htmlFor="physio-to" className={styles.label}>{FILTER_TEXT.to}</label>
          <input id="physio-to" className={styles.dateInput} type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button type="button" className={styles.excelBtn} onClick={exportExcel} disabled={busy}>
          {icon(ICONS.download)}
          {busy ? FILTER_TEXT.generating : FILTER_TEXT.excel}
        </button>
      </section>

      {/* ---------- 1. Gender wise ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{GENDER.title}</h2>
          {patientTable(GENDER, visits, 'address')}
          {summary(GENDER.summary, genderSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{GENDER.chartTitle}</h2>
          {ringChart(genderChart, 'gender', hidden, toggle, false)}
        </section>
      </div>

      {/* ---------- 2. Age wise ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{AGE.title}</h2>
          {patientTable(AGE, byAge, 'age')}
          {summary(AGE.summary, ageSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{AGE.chartTitle}</h2>
          {ringChart(ageChart, 'age', hidden, toggle, true)}
        </section>
      </div>

      {/* ---------- 3. Service wise ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{SERVICE.title}</h2>
          {patientTable(SERVICE, services, 'service')}
          {summary(SERVICE.summary, { total: services.length })}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{SERVICE.chartTitle}</h2>
          {columnChart(byService, SERVICE.chartLabel)}
        </section>
      </div>

      {/* ---------- "Generating Report..." message while the Excel file is made ---------- */}
      {busy && (
        <div className={styles.overlay} role="status">
          <div className={styles.popup}>
            <h3 className={styles.popupTitle}>{EXCEL.title}</h3>
            <p className={styles.popupText}>{EXCEL.text}</p>
            <span className={styles.spinner} aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  )
}

export default PhysioDashboard
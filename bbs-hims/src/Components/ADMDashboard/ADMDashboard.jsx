import { useEffect, useState } from 'react'
import styles from './ADMDashboard.module.css'
import {
  PAGE,
  COUNTERS,
  FILTER_TEXT,
  ADMISSION,
  ENTRY,
  WARD,
  ML,
  EXCEL,
  MONTHS,
  COLORS,
  API,
  ICONS,
} from './ADMDashboardData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')

/* Date -> 'YYYY-MM-DD' (local time, same format as <input type="date">) */
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/* 'YYYY-MM-DD' -> '22-Nov-2026' */
const showDate = (iso) => {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}

/* 'YYYY-MM-DDTHH:mm' -> '22-Nov-2026 08:19 PM' */
const showDateTime = (iso) => {
  const [h, min] = iso.slice(11, 16).split(':').map(Number)
  return `${showDate(iso)} ${pad(h % 12 || 12)}:${pad(min)} ${h < 12 ? 'AM' : 'PM'}`
}

/* Number of days in the chosen range (at least 1) */
const daysBetween = (from, to) => Math.max(1, Math.round((new Date(to) - new Date(from)) / 86400000) + 1)

/* Counts rows per name: [{ name, value }] sorted from biggest to smallest */
const groupCount = (list, nameOf) => {
  const map = {}
  list.forEach((row) => {
    const name = nameOf(row)
    map[name] = (map[name] || 0) + 1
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

/* Pie chart drawn with SVG circles; clicking a legend item hides it */
const pieChart = (items, hidden, onToggle) => {
  const shown = items.filter((it) => it.value > 0 && !hidden.includes(it.label))
  const total = shown.reduce((sum, it) => sum + it.value, 0)
  let start = 0
  return (
    <div className={styles.chartBox}>
      {total > 0 && (
        <svg className={styles.ring} viewBox="0 0 220 220" role="img" aria-label={ADMISSION.chartTitle}>
          {shown.map((it) => {
            const part = (it.value / total) * 100
            const slice = (
              <circle
                key={it.label}
                className={styles.slice}
                cx="110"
                cy="110"
                r="50"
                fill="none"
                stroke={it.color}
                strokeWidth="100"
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
      <div className={styles.legend}>
        {items.map((it) => (
          <button
            key={it.label}
            type="button"
            className={`${styles.legendItem} ${hidden.includes(it.label) ? styles.legendOff : ''}`}
            onClick={() => onToggle(it.label)}
          >
            <span className={styles.legendSwatch} style={{ background: it.color }} />
            {it.label}
          </button>
        ))}
      </div>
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
    </div>
  )
}

/* Sideways bars (name on the left), one colour per bar */
const rowChart = (items, label) => {
  const { top, ticks } = scale(items)
  const left = 150
  const right = 410
  const rowH = 24
  const bottom = 8 + Math.max(1, items.length) * rowH
  const x = (v) => left + (v / top) * (right - left)
  return (
    <div className={styles.chartBox}>
      <svg className={styles.bars} viewBox={`0 0 420 ${bottom + 26}`} role="img" aria-label={label}>
        {ticks.map((t) => (
          <g key={t}>
            <line className={styles.gridLine} x1={x(t)} x2={x(t)} y1={8} y2={bottom} />
            <text className={styles.axisText} x={x(t)} y={bottom + 18} textAnchor="middle">{t}</text>
          </g>
        ))}
        {items.map((it, i) => (
          <g key={it.name}>
            <text className={styles.axisText} x={left - 8} y={8 + i * rowH + rowH / 2 + 4} textAnchor="end">
              {it.name.length > 26 ? `${it.name.slice(0, 25)}…` : it.name}
            </text>
            <rect
              className={styles.bar}
              x={left}
              y={8 + i * rowH + 4}
              width={x(it.value) - left}
              height={rowH - 8}
              fill={COLORS[i % COLORS.length]}
            >
              <title>{`${it.name} · ${label}: ${it.value}`}</title>
            </rect>
          </g>
        ))}
        <line className={styles.axisLine} x1={left} x2={left} y1={8} y2={bottom} />
      </svg>
    </div>
  )
}

/* Excel: all four tables in one file (Excel opens this HTML table file directly) */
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

/* A.D.M Dashboard (Dashboard > A.D.M Dashboard) */
const ADMDashboard = () => {
  const today = toISO(new Date())
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  /* Gender legend items turned off: ['Male', ...] */
  const [hidden, setHidden] = useState([])
  /* true = "Generating..." message while the Excel file is made */
  const [busy, setBusy] = useState(false)
  /* Data from the backend for the chosen dates (HIMS_IPD_REG, HIMS_MEDI_REG, SETUP_HIMS_WARDS, SETUP_HIMS_BEDS) */
  const [data, setData] = useState({ counts: { today: 0, month: 0, year: 0 }, admissions: [] })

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
  /* Same name the sections below already use */
  const ADMISSIONS = data.admissions

  const toggle = (key) => setHidden((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  const days = daysBetween(from, to)

  /* Header counters (all admissions, not only the chosen range) */
  const counts = data.counts

  /* 1. Patient admission records */
  const rows = ADMISSIONS.filter((a) => a.admitDate.slice(0, 10) >= from && a.admitDate.slice(0, 10) <= to).sort((a, b) =>
    b.admitDate.localeCompare(a.admitDate)
  )
  const total = rows.length
  const byGender = (g) => rows.filter((a) => a.gender === g).length
  const genderSum = { male: byGender('Male'), female: byGender('Female'), shemale: byGender('Shemale'), others: byGender('Others'), total }
  const genderChart = ADMISSION.chart.map((c) => ({ ...c, value: genderSum[c.label.toLowerCase()] }))
  const percent = (v) => `${((v / total) * 100).toFixed(2)}%`

  /* 2. User entry performance */
  const byUser = groupCount(rows, (a) => a.user)
  const entrySum = {
    top: byUser[0]?.name || ENTRY.none,
    users: byUser.length,
    entries: total,
    avgDay: (total / days).toFixed(2),
  }

  /* 3. Ward and bed wise */
  const byWardBed = groupCount(rows, (a) => `${a.ward}|${a.bed}`).map((g) => {
    const [ward, bed] = g.name.split('|')
    return { ward, bed, value: g.value, name: `${ward} - ${bed}` }
  })
  const wardSum = {
    topWard: groupCount(rows, (a) => a.ward)[0]?.name || WARD.none,
    topBed: groupCount(rows, (a) => a.bed)[0]?.name || WARD.none,
    groups: byWardBed.length,
    total,
  }

  /* 4. ML number wise */
  const mlRows = rows.filter((a) => a.mlNo)
  const mlByUser = groupCount(mlRows, (a) => a.user)
  const mlSum = { total: mlRows.length, users: mlByUser.length, top: mlByUser[0]?.name || ML.none }

  const exportExcel = () => {
    setBusy(true)
    downloadExcel(
      [
        {
          title: ADMISSION.title,
          columns: ADMISSION.columns.map((c) => c.label),
          rows: rows.map((a, i) => [i + 1, a.name, a.gender, a.ipdNo, a.mrNo, showDateTime(a.admitDate), a.dischargeDate ? showDateTime(a.dischargeDate) : ADMISSION.noDischarge, a.ward, a.bed, a.user]),
        },
        {
          title: ENTRY.title,
          columns: ENTRY.columns.map((c) => c.label),
          rows: byUser.map((u) => [u.name, u.value, (u.value / days).toFixed(2), percent(u.value)]),
        },
        {
          title: WARD.title,
          columns: WARD.columns.map((c) => c.label),
          rows: byWardBed.map((w) => [w.ward, w.bed, w.value, percent(w.value)]),
        },
        {
          title: ML.title,
          columns: ML.columns.map((c) => c.label),
          rows: mlRows.map((a, i) => [i + 1, a.name, a.mrNo, a.ipdNo, a.mlNo, showDateTime(a.admitDate), a.user]),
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
          <label htmlFor="adm-from" className={styles.label}>{FILTER_TEXT.from}</label>
          <input id="adm-from" className={styles.dateInput} type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className={styles.field}>
          <label htmlFor="adm-to" className={styles.label}>{FILTER_TEXT.to}</label>
          <input id="adm-to" className={styles.dateInput} type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button type="button" className={styles.excelBtn} onClick={exportExcel} disabled={busy}>
          {icon(ICONS.download)}
          {busy ? FILTER_TEXT.generating : FILTER_TEXT.excel}
        </button>
      </section>

      {/* ---------- 1. Patient admission records ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{ADMISSION.title}</h2>
          <div className={styles.tableWrap}>
            <table className={`${styles.table} ${styles.wide}`}>
              {head(ADMISSION.columns)}
              <tbody>
                {rows.length === 0 && emptyRow(ADMISSION.columns, ADMISSION.empty)}
                {rows.map((a, i) => (
                  <tr key={a.ipdNo}>
                    <td>{i + 1}</td>
                    <td>{a.name}</td>
                    <td>{a.gender}</td>
                    <td>{a.ipdNo}</td>
                    <td>{a.mrNo}</td>
                    <td>{showDateTime(a.admitDate)}</td>
                    <td>{a.dischargeDate ? showDateTime(a.dischargeDate) : ADMISSION.noDischarge}</td>
                    <td>{a.ward}</td>
                    <td>{a.bed}</td>
                    <td>{a.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(ADMISSION.summary, genderSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{ADMISSION.chartTitle}</h2>
          {pieChart(genderChart, hidden, toggle)}
        </section>
      </div>

      {/* ---------- 2. User entry performance ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{ENTRY.title}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {head(ENTRY.columns)}
              <tbody>
                {byUser.length === 0 && emptyRow(ENTRY.columns, ENTRY.empty)}
                {byUser.map((u) => (
                  <tr key={u.name}>
                    <td>{u.name}</td>
                    <td className={styles.center}>{u.value}</td>
                    <td className={styles.center}>{(u.value / days).toFixed(2)}</td>
                    <td className={styles.center}>{percent(u.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(ENTRY.summary, entrySum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{ENTRY.chartTitle}</h2>
          {columnChart(byUser, ENTRY.chartLabel)}
        </section>
      </div>

      {/* ---------- 3. Ward and bed wise admissions ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{WARD.title}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {head(WARD.columns)}
              <tbody>
                {byWardBed.length === 0 && emptyRow(WARD.columns, WARD.empty)}
                {byWardBed.map((w) => (
                  <tr key={w.name}>
                    <td>{w.ward}</td>
                    <td>{w.bed}</td>
                    <td className={styles.center}>{w.value}</td>
                    <td className={styles.center}>{percent(w.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(WARD.summary, wardSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{WARD.chartTitle}</h2>
          {rowChart(byWardBed.slice(0, WARD.chartTop), WARD.chartLabel)}
        </section>
      </div>

      {/* ---------- 4. ML number wise records ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{ML.title}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {head(ML.columns)}
              <tbody>
                {mlRows.length === 0 && emptyRow(ML.columns, ML.empty)}
                {mlRows.map((a, i) => (
                  <tr key={a.ipdNo}>
                    <td>{i + 1}</td>
                    <td>{a.name}</td>
                    <td>{a.mrNo}</td>
                    <td>{a.ipdNo}</td>
                    <td>{a.mlNo}</td>
                    <td>{showDateTime(a.admitDate)}</td>
                    <td>{a.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {summary(ML.summary, mlSum)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{ML.chartTitle}</h2>
          {columnChart(mlByUser, ML.chartLabel)}
        </section>
      </div>

      {/* ---------- "Generating..." message while the Excel file is made ---------- */}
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

export default ADMDashboard
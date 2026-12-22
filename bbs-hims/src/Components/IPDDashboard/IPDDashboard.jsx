import { useEffect, useState } from 'react'
import styles from './IPDDashboard.module.css'
import { PAGE, COUNTERS, FILTER_TEXT, CATEGORIES, STATS, COMPARISON, DEPARTMENTS, CONSULTANTS, TREND, MSG, POPUP, MONTHS, API, ICONS } from './IPDDashboardData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')

/* Date -> 'YYYY-MM-DD' (local time, same format as <input type="date">) */
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/* Default ranges: Period 1 = last month, Period 2 = this month */
const defaultDates = () => {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  return {
    p1From: toISO(new Date(y, m - 1, 1)),
    p1To: toISO(new Date(y, m, 0)),
    p2From: toISO(new Date(y, m, 1)),
    p2To: toISO(new Date(y, m + 1, 0)),
  }
}

/* Checks the four dates: returns a popup message, or null when they are fine */
const checkDates = (d) => {
  if (!d.p1From || !d.p1To || !d.p2From || !d.p2To) return MSG.datesRequired
  if (d.p1From > d.p1To) return MSG.invalidP1
  if (d.p2From > d.p2To) return MSG.invalidP2
  return null
}

/* 'YYYY-MM-DD' -> '01 Oct 2026' (chart labels) */
const shortDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`
}

/* Every day from 'from' to 'to' as 'YYYY-MM-DD' */
const dayList = (from, to) => {
  const days = []
  const d = new Date(`${from}T00:00:00`)
  const end = new Date(`${to}T00:00:00`)
  while (d <= end && days.length < 800) {
    days.push(toISO(d))
    d.setDate(d.getDate() + 1)
  }
  return days
}

/* Numbers for one period, like the old site: admissions by admit date; every discharge card by
   discharge date (Discharged = every discharge, the others only rows with their flag) */
const periodStats = (rows, from, to) => {
  const inRange = (iso) => Boolean(iso) && iso >= from && iso <= to
  const out = { admissions: rows.filter((r) => inRange(r.admitDate)).length }
  STATS.filter((s) => s.discharge).forEach((s) => {
    out[s.key] = rows.filter((r) => inRange(r.dischargeDate) && (!s.flag || r[s.flag])).length
  })
  return out
}

/* Admissions per name in one period: { name: count } */
const countBy = (rows, key, from, to) => {
  const map = {}
  rows
    .filter((r) => r.admitDate >= from && r.admitDate <= to)
    .forEach((r) => {
      map[r[key]] = (map[r[key]] || 0) + 1
    })
  return map
}

/* Axis steps: 0 to top in 5 equal steps */
const scale = (values) => {
  const max = Math.max(0, ...values)
  const step = Math.max(1, Math.ceil(max / 5))
  return { top: step * 5, ticks: [0, 1, 2, 3, 4, 5].map((i) => i * step) }
}

/* "Change" text: arrow + difference + percent of the previous period
   (previous 0 and current more than 0 = 100%, like the old site) */
const changeText = (now, before) => {
  const diff = now - before
  const pct = before ? (diff / before) * 100 : now ? 100 : 0
  return { diff, text: `${Math.abs(diff)} (${Math.abs(pct).toFixed(2)}%)` }
}

const icon = (paths, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {[].concat(paths).map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Clickable legend (crossed-out item = hidden from its chart) */
const legend = (items, chart, hidden, onToggle) => (
  <div className={styles.legend}>
    {items.map((it) => {
      const key = `${chart}:${it.key}`
      return (
        <button
          key={key}
          type="button"
          className={`${styles.legendItem} ${hidden.includes(key) ? styles.legendOff : ''}`}
          onClick={() => onToggle(key)}
        >
          <span className={styles.legendDot} style={{ background: it.color }} />
          {it.label}
        </button>
      )
    })}
  </div>
)

/* Upright bars: two bars (Period 1 / Period 2) per group */
const groupedColumns = (groups, series, chart, hidden, onToggle) => {
  const shown = series.filter((s) => !hidden.includes(`${chart}:${s.key}`))
  const { top, ticks } = scale(groups.flatMap((g) => shown.map((s) => g[s.key])))
  const left = 40
  const right = 690
  const plotTop = 12
  const bottom = 232
  const slot = (right - left) / groups.length
  const barW = (slot * 0.6) / Math.max(1, shown.length)
  const y = (v) => bottom - (v / top) * (bottom - plotTop)
  return (
    <div className={styles.chartBox}>
      {legend(series, chart, hidden, onToggle)}
      <svg className={styles.chart} viewBox="0 0 700 260" role="img" aria-label={chart}>
        {ticks.map((t) => (
          <g key={t}>
            <line className={styles.gridLine} x1={left} x2={right} y1={y(t)} y2={y(t)} />
            <text className={styles.axisText} x={left - 8} y={y(t) + 4} textAnchor="end">{t}</text>
          </g>
        ))}
        {groups.map((g, i) => (
          <g key={g.label}>
            {shown.map((s, j) => (
              <rect
                key={s.key}
                className={styles.bar}
                x={left + i * slot + slot * 0.2 + j * barW}
                y={y(g[s.key])}
                width={barW - 2}
                height={bottom - y(g[s.key])}
                fill={s.color}
              >
                <title>{`${g.label} · ${s.label}: ${g[s.key]}`}</title>
              </rect>
            ))}
            <text className={styles.axisText} x={left + i * slot + slot / 2} y={bottom + 18} textAnchor="middle">{g.label}</text>
          </g>
        ))}
        <line className={styles.axisLine} x1={left} x2={right} y1={bottom} y2={bottom} />
      </svg>
    </div>
  )
}

/* Sideways bars: two bars (Period 1 / Period 2) per department */
const groupedRows = (groups, series, chart, hidden, onToggle) => {
  const shown = series.filter((s) => !hidden.includes(`${chart}:${s.key}`))
  const { top, ticks } = scale(groups.flatMap((g) => shown.map((s) => g[s.key])))
  const left = 130
  const right = 410
  const rowH = 44
  const bottom = 8 + Math.max(1, groups.length) * rowH
  const barH = (rowH - 14) / Math.max(1, shown.length)
  const x = (v) => left + (v / top) * (right - left)
  return (
    <div className={styles.chartBox}>
      {legend(series, chart, hidden, onToggle)}
      <svg className={styles.chart} viewBox={`0 0 420 ${bottom + 26}`} role="img" aria-label={chart}>
        {ticks.map((t) => (
          <g key={t}>
            <line className={styles.gridLine} x1={x(t)} x2={x(t)} y1={8} y2={bottom} />
            <text className={styles.axisText} x={x(t)} y={bottom + 18} textAnchor="middle">{t}</text>
          </g>
        ))}
        {groups.map((g, i) => (
          <g key={g.label}>
            <text className={styles.axisText} x={left - 8} y={8 + i * rowH + rowH / 2 + 4} textAnchor="end">
              {g.label.length > 20 ? `${g.label.slice(0, 19)}…` : g.label}
            </text>
            {shown.map((s, j) => (
              <rect
                key={s.key}
                className={styles.bar}
                x={left}
                y={8 + i * rowH + 7 + j * barH}
                width={x(g[s.key]) - left}
                height={barH - 2}
                fill={s.color}
              >
                <title>{`${g.label} · ${s.label}: ${g[s.key]}`}</title>
              </rect>
            ))}
          </g>
        ))}
        <line className={styles.axisLine} x1={left} x2={left} y1={8} y2={bottom} />
      </svg>
    </div>
  )
}

/* Line chart: one point per day for each line */
const lineChart = (days, series, chart, hidden, onToggle) => {
  const shown = series.filter((s) => !hidden.includes(`${chart}:${s.key}`))
  const { top, ticks } = scale(shown.flatMap((s) => s.values))
  const left = 40
  const right = 1180
  const plotTop = 12
  const bottom = 250
  const gap = days.length > 1 ? (right - left) / (days.length - 1) : 0
  const x = (i) => left + i * gap
  const y = (v) => bottom - (v / top) * (bottom - plotTop)
  /* Show about 30 date labels, not every day */
  const every = Math.max(1, Math.ceil(days.length / 30))
  return (
    <div className={styles.chartBox}>
      {legend(series, chart, hidden, onToggle)}
      <svg className={styles.chart} viewBox="0 0 1200 330" role="img" aria-label={chart}>
        {ticks.map((t) => (
          <g key={t}>
            <line className={styles.gridLine} x1={left} x2={right} y1={y(t)} y2={y(t)} />
            <text className={styles.axisText} x={left - 8} y={y(t) + 4} textAnchor="end">{t}</text>
          </g>
        ))}
        {shown.map((s) => (
          <g key={s.key}>
            <polyline className={styles.line} points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} stroke={s.color} />
            {s.values.map((v, i) => (
              <circle key={days[i]} className={styles.point} cx={x(i)} cy={y(v)} r="3" fill={s.color}>
                <title>{`${shortDate(days[i])} · ${s.label}: ${v}`}</title>
              </circle>
            ))}
          </g>
        ))}
        {days.map((d, i) =>
          i % every === 0 ? (
            <text key={d} className={styles.axisText} transform={`translate(${x(i)} ${bottom + 14}) rotate(-45)`} textAnchor="end">
              {shortDate(d)}
            </text>
          ) : null
        )}
        <line className={styles.axisLine} x1={left} x2={right} y1={bottom} y2={bottom} />
      </svg>
    </div>
  )
}

/* I.P.D Dashboard (Dashboard > I.P.D Dashboard: monthly performance) */
const IPDDashboard = () => {
  const [category, setCategory] = useState(CATEGORIES[1].code)
  const [dates, setDates] = useState(defaultDates)
  /* Popup message: { type, title, text } or null */
  const [popup, setPopup] = useState(null)
  /* Legend items turned off: ['comparison:p1', ...] */
  const [hidden, setHidden] = useState([])
  /* Data from the backend for the four dates, all three categories (HIMS_IPD_REG, HIMS_DOCTORS) */
  const [data, setData] = useState({ counts: {}, admissions: [] })

  /* Load the dashboard again whenever a date changes (only when the dates are valid) */
  useEffect(() => {
    if (checkDates(dates)) return
    let alive = true
    const query = `p1From=${dates.p1From}&p1To=${dates.p1To}&p2From=${dates.p2From}&p2To=${dates.p2To}`
    fetch(`${API.dashboard}?${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (alive && json.ok) setData(json)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [dates])

  /* Header counters: admissions of the chosen category today / this month / this year */
  const counts = data.counts[category] || { today: 0, month: 0, year: 0 }

  const toggle = (key) => setHidden((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))

  /* Change one date, then warn when the ranges are not valid (like the old page) */
  const changeDate = (key, value) => {
    const next = { ...dates, [key]: value }
    setDates(next)
    const problem = checkDates(next)
    if (problem) setPopup(problem)
  }

  /* Wrong dates: every number shows 0 */
  const valid = !checkDates(dates)
  const rows = valid ? data.admissions.filter((a) => a.category === category) : []
  const { p1From, p1To, p2From, p2To } = dates
  const p1 = periodStats(rows, p1From, p1To)
  const p2 = periodStats(rows, p2From, p2To)

  /* Performance comparison: one group per stat */
  const comparison = STATS.map((s) => ({ label: s.label, p1: p1[s.key], p2: p2[s.key] }))

  /* Top departments by admissions (both periods together) */
  const dep1 = countBy(rows, 'department', p1From, p1To)
  const dep2 = countBy(rows, 'department', p2From, p2To)
  const departments = [...new Set([...Object.keys(dep1), ...Object.keys(dep2)])]
    .map((name) => ({ label: name, p1: dep1[name] || 0, p2: dep2[name] || 0 }))
    .sort((a, b) => b.p2 - a.p2 || b.p1 - a.p1 || a.label.localeCompare(b.label))
    .slice(0, DEPARTMENTS.top)

  /* Top 3 consultants, like the old site: counted per doctor code (two doctors can share a name),
     ordered by Period 2, then Period 1, then name; a doctor with Period 1 admissions only is included */
  const con1 = countBy(rows, 'doctCode', p1From, p1To)
  const con2 = countBy(rows, 'doctCode', p2From, p2To)
  const nameOf = {}
  rows.forEach((r) => {
    nameOf[r.doctCode] = r.consultant
  })
  const consultants = [...new Set([...Object.keys(con1), ...Object.keys(con2)])]
    .map((code) => ({ key: code, name: nameOf[code], now: con2[code] || 0, before: con1[code] || 0 }))
    .sort((a, b) => b.now - a.now || b.before - a.before || a.name.localeCompare(b.name))
    .slice(0, CONSULTANTS.top)

  /* Daily trend: from the earliest start date to the latest end date */
  const days = valid ? dayList(p1From < p2From ? p1From : p2From, p1To > p2To ? p1To : p2To) : []
  const perDay = (field, status) =>
    days.map((d) => rows.filter((r) => r[field] === d && (!status || r.status === status)).length)
  const trend = TREND.series.map((s) => ({ ...s, values: perDay(s.field, s.status) }))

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

      {/* ---------- Comparison filters ---------- */}
      <section className={styles.card}>
        <h2 className={styles.cardHead}>{FILTER_TEXT.title}</h2>
        <div className={styles.filters}>
          <div className={styles.field}>
            <span className={styles.label}>{FILTER_TEXT.category}</span>
            <div className={styles.categoryRow} role="group" aria-label={FILTER_TEXT.category}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className={`${styles.categoryBtn} ${category === c.code ? styles.categoryOn : ''}`}
                  aria-pressed={category === c.code}
                  onClick={() => setCategory(c.code)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          {FILTER_TEXT.dates.map((d) => (
            <div key={d.key} className={styles.field}>
              <label htmlFor={`ipd-${d.key}`} className={styles.label}>{d.label}</label>
              <input
                id={`ipd-${d.key}`}
                className={styles.dateInput}
                type="date"
                value={dates[d.key]}
                onChange={(e) => changeDate(d.key, e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Stat cards: current period (Period 2) vs previous (Period 1) ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => {
          const ch = changeText(p2[s.key], p1[s.key])
          const arrow = ch.diff > 0 ? ICONS.up : ch.diff < 0 ? ICONS.down : ICONS.same
          return (
            <section key={s.key} className={styles.card}>
              <h2 className={styles.cardHead}>
                {icon(ICONS[s.key], styles.headIcon)}
                {s.label}
              </h2>
              <div className={styles.statBody}>
                <strong className={styles.statValue}>{p2[s.key]}</strong>
                <span className={styles.statLabel}>{FILTER_TEXT.current}</span>
              </div>
              <div className={styles.summary}>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>{FILTER_TEXT.previous}</span>
                  <strong className={styles.summaryValue}>{p1[s.key]}</strong>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>{FILTER_TEXT.change}</span>
                  <strong className={`${styles.summaryValue} ${styles.change}`}>
                    {icon(arrow, styles.changeIcon)}
                    {ch.text}
                  </strong>
                </div>
              </div>
            </section>
          )
        })}
      </div>

      {/* ---------- Performance comparison + top departments ---------- */}
      <div className={styles.row}>
        <section className={styles.card}>
          <h2 className={`${styles.cardHead} ${styles.headSplit}`}>
            {COMPARISON.title}
            <small className={styles.headNote}>{COMPARISON.note}</small>
          </h2>
          {groupedColumns(comparison, COMPARISON.series, 'comparison', hidden, toggle)}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardHead}>{DEPARTMENTS.title}</h2>
          {departments.length === 0 ? (
            <p className={styles.empty}>{DEPARTMENTS.empty}</p>
          ) : (
            groupedRows(departments, COMPARISON.series, 'departments', hidden, toggle)
          )}
        </section>
      </div>

      {/* ---------- Top 3 consultants ---------- */}
      <section className={styles.card}>
        <h2 className={styles.cardHead}>{CONSULTANTS.title}</h2>
        {consultants.length === 0 ? (
          <p className={styles.empty}>{CONSULTANTS.empty}</p>
        ) : (
          <div className={styles.consultants}>
            {consultants.map((c, i) => (
              <div key={c.key} className={styles.consultant}>
                <span className={styles.rank}>{i + 1}</span>
                <div className={styles.consultantText}>
                  <strong className={styles.consultantName}>{c.name}</strong>
                  <span className={styles.consultantMeta}>
                    {CONSULTANTS.previous} {c.before}
                  </span>
                </div>
                <div className={styles.consultantCount}>
                  <strong>{c.now}</strong>
                  <span>{CONSULTANTS.admissions}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Daily admission and discharge trend ---------- */}
      <section className={styles.card}>
        <h2 className={styles.cardHead}>{TREND.title}</h2>
        {lineChart(days, trend, 'trend', hidden, toggle)}
      </section>

      {/* ---------- Message popup ---------- */}
      {popup && (
        <div className={styles.overlay} onClick={() => setPopup(null)}>
          <div
            className={styles.popup}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="ipd-popup-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === 'Escape' && setPopup(null)}
          >
            <span className={styles.popupIcon}>{icon(ICONS.warning, styles.popupSvg)}</span>
            <h3 id="ipd-popup-title" className={styles.popupTitle}>{popup.title}</h3>
            <p className={styles.popupText}>{popup.text}</p>
            <button type="button" className={styles.okBtn} onClick={() => setPopup(null)} autoFocus>
              {POPUP.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default IPDDashboard
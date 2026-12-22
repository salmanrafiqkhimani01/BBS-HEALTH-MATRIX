import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './DialysisDashboard.module.css'
import {
  PAGE,
  COUNTERS,
  FILTER_TEXT,
  SHIFTS,
  STATUSES,
  KPIS,
  CARDS,
  QUEUE_COLUMNS,
  VITALS_COLUMNS,
  SCREENING,
  QUICK_ACTIONS,
  LINKS,
  EXCEL,
  MONTHS,
  DAYS,
  REGISTRATIONS,
  SESSIONS,
  BEDS,
  MACHINES,
  ICONS,
} from './DialysisDashboardData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')

/* Date -> 'YYYY-MM-DD' (local time, same format as <input type="date">) */
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/* 'YYYY-MM-DD' moved by n days */
const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

/* 'YYYY-MM-DD' -> { day: 'Mon', date: '23 Nov' } */
const dayLabel = (iso) => {
  const d = new Date(`${iso}T00:00:00`)
  return { day: DAYS[d.getDay()], date: `${pad(d.getDate())} ${MONTHS[d.getMonth()]}` }
}

/* Current time like '01:47 PM' */
const clock = () => {
  const d = new Date()
  const h = d.getHours()
  return `${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`
}

const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0)

const icon = (paths, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {[].concat(paths).map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Doughnut with the total in the middle (grey ring when there is nothing) */
const donut = (items, total, label) => {
  let start = 0
  return (
    <svg className={styles.donut} viewBox="0 0 120 120" role="img" aria-label={label}>
      <circle className={styles.ringBase} cx="60" cy="60" r="46" />
      {total > 0 &&
        items
          .filter((it) => it.value > 0)
          .map((it) => {
            const part = (it.value / total) * 100
            const slice = (
              <circle
                key={it.label}
                className={styles.ringPart}
                cx="60"
                cy="60"
                r="46"
                stroke={it.color}
                pathLength="100"
                strokeDasharray={`${part} ${100 - part}`}
                strokeDashoffset={-start}
                transform="rotate(-90 60 60)"
              >
                <title>{`${it.label}: ${it.value}`}</title>
              </circle>
            )
            start += part
            return slice
          })}
      <text className={styles.donutValue} x="60" y="62" textAnchor="middle">{total}</text>
      <text className={styles.donutLabel} x="60" y="78" textAnchor="middle">{label}</text>
    </svg>
  )
}

/* One coloured ring that fills up to a percentage */
const gauge = (pct, sub, color) => (
  <svg className={styles.donut} viewBox="0 0 120 120" role="img" aria-label={`${pct}%`}>
    <circle className={styles.ringBase} cx="60" cy="60" r="46" />
    {pct > 0 && (
      <circle
        className={styles.ringPart}
        cx="60"
        cy="60"
        r="46"
        stroke={color}
        pathLength="100"
        strokeDasharray={`${pct} ${100 - pct}`}
        transform="rotate(-90 60 60)"
      />
    )}
    <text className={styles.donutValue} x="60" y="62" textAnchor="middle">{`${pct}%`}</text>
    <text className={styles.donutLabel} x="60" y="78" textAnchor="middle">{sub}</text>
  </svg>
)

/* Line chart for the last 7 days (number above every point) */
const trendChart = (points) => {
  const max = Math.max(5, ...points.map((p) => p.value))
  const left = 28
  const right = 392
  const top = 14
  const bottom = 150
  const gap = (right - left) / (points.length - 1)
  const y = (v) => bottom - (v / max) * (bottom - top)
  const ticks = [0, 1, 2, 3, 4, 5].map((i) => Math.round((i * max) / 5))
  return (
    <svg className={styles.trend} viewBox="0 0 400 190" role="img" aria-label={CARDS.trend.title}>
      {ticks.map((t) => (
        <g key={t}>
          <line className={styles.gridLine} x1={left} x2={right} y1={y(t)} y2={y(t)} />
          <text className={styles.axisText} x={left - 8} y={y(t) + 3} textAnchor="end">{t}</text>
        </g>
      ))}
      <polyline className={styles.trendLine} points={points.map((p, i) => `${left + i * gap},${y(p.value)}`).join(' ')} />
      {points.map((p, i) => (
        <g key={p.iso}>
          <circle className={styles.trendPoint} cx={left + i * gap} cy={y(p.value)} r="4">
            <title>{`${p.day} ${p.date}: ${p.value}`}</title>
          </circle>
          <text className={styles.pointText} x={left + i * gap} y={y(p.value) - 8} textAnchor="middle">{p.value}</text>
          <text className={styles.dayText} x={left + i * gap} y={bottom + 16} textAnchor="middle">{p.day}</text>
          <text className={styles.axisText} x={left + i * gap} y={bottom + 29} textAnchor="middle">{p.date}</text>
        </g>
      ))}
    </svg>
  )
}

/* Excel: today's queue in one file (Excel opens this HTML table file directly) */
const downloadExcel = (rows, date) => {
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const head = QUEUE_COLUMNS.map((c) => `<th>${esc(c.label)}</th>`).join('')
  const body = rows
    .map((s, i) => `<tr>${[i + 1, s.patient, s.mrNo, s.regNo, s.shift, s.bed, s.machine, s.doctor, s.nurse, s.status, s.start].map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`)
    .join('')
  const html = `<html><head><meta charset="utf-8" /></head><body><h3>${esc(EXCEL.title)}</h3><table border="1"><tr>${head}</tr>${body}</table></body></html>`
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }))
  link.download = `${EXCEL.fileName}_${date}.xls`
  link.click()
  URL.revokeObjectURL(link.href)
}

/* Dialysis Dashboard (Dashboard > Dialysis Dashboard) */
const DialysisDashboard = () => {
  const today = toISO(new Date())
  /* What is typed in the filter card */
  const [draft, setDraft] = useState({ date: today, shift: '', search: '' })
  /* What the dashboard shows (changes on "Load Dashboard") */
  const [filters, setFilters] = useState(draft)
  /* Time shown in the "Live" badge (updated by Refresh / Load) */
  const [liveTime, setLiveTime] = useState(clock)

  const load = () => {
    setFilters(draft)
    setLiveTime(clock())
  }

  /* Sessions that match the shift and patient search (all dates) */
  const term = filters.search.trim().toLowerCase()
  const matches = (s) =>
    (!filters.shift || s.shift === filters.shift) &&
    (!term || [s.patient, s.mrNo, s.regNo].some((v) => v.toLowerCase().includes(term)))
  const filtered = SESSIONS.filter(matches)
  const daySessions = filtered.filter((s) => s.date === filters.date).sort((a, b) => a.start.localeCompare(b.start))
  const count = (status) => daySessions.filter((s) => s.status === status).length

  /* Resources */
  const active = REGISTRATIONS.filter((r) => r.status === 'Active')
  const running = daySessions.filter((s) => s.status === 'In Progress')
  const bedsUsed = new Set(running.map((s) => s.bed).filter(Boolean)).size
  const machinesUsed = new Set(running.map((s) => s.machine).filter(Boolean)).size
  const machinesActive = MACHINES.filter((m) => m.status !== 'Maintenance')
  const maintenance = MACHINES.length - machinesActive.length
  const doctors = new Set(daySessions.map((s) => s.doctor).filter(Boolean)).size
  const nurses = new Set(daySessions.map((s) => s.nurse).filter(Boolean)).size
  const open = daySessions.filter((s) => s.status !== 'Cancelled')
  const pending = open.filter((s) => !s.bed || !s.machine).length
  const noDoctor = open.filter((s) => !s.doctor).length
  const noNurse = open.filter((s) => !s.nurse).length

  /* Header counters: sessions today / this month / this year (cancelled not counted) */
  const counted = SESSIONS.filter((s) => s.status !== 'Cancelled')
  const counts = {
    today: counted.filter((s) => s.date === today).length,
    month: counted.filter((s) => s.date.startsWith(today.slice(0, 7))).length,
    year: counted.filter((s) => s.date.startsWith(today.slice(0, 4))).length,
  }

  const values = {
    registered: { value: active.length, note: KPIS[0].note },
    sessions: { value: daySessions.length, note: `${count('Scheduled')} scheduled · ${count('Received')} received` },
    progress: { value: running.length, note: KPIS[2].note },
    completed: { value: count('Completed'), note: `${percent(count('Completed'), daySessions.length)}% of selected sessions` },
    pending: { value: pending, note: KPIS[4].note },
    machines: { value: machinesActive.length, note: `${machinesActive.length - machinesUsed} available · ${machinesUsed} occupied` },
    beds: { value: bedsUsed, note: `${BEDS.length - bedsUsed} available · ${BEDS.length} total` },
    staff: { value: doctors + nurses, note: `${doctors} doctors · ${nurses} nurses` },
  }

  /* 1. Weekly trend: the 7 days ending on the chosen date */
  const week = [-6, -5, -4, -3, -2, -1, 0].map((n) => {
    const iso = addDays(filters.date, n)
    return { iso, ...dayLabel(iso), value: filtered.filter((s) => s.date === iso && s.status !== 'Cancelled').length }
  })

  /* 2 and 3. Shift and status breakdown */
  const shifts = SHIFTS.map((s) => ({ ...s, value: daySessions.filter((x) => x.shift === s.value).length }))
  const statuses = STATUSES.map((s) => ({ ...s, value: count(s.value) }))

  /* 6. Alerts */
  const serviceDue = MACHINES.filter((m) => m.serviceDue).length
  const alerts = [
    { key: 'service', count: serviceDue, ...CARDS.alerts.items.service },
    { key: 'allocation', count: pending, ...CARDS.alerts.items.allocation },
    { key: 'doctor', count: noDoctor, ...CARDS.alerts.items.doctor },
    { key: 'nurse', count: noNurse, ...CARDS.alerts.items.nurse },
  ].filter((a) => a.count > 0)
  const alertTotal = alerts.reduce((sum, a) => sum + a.count, 0)

  /* 7. Coverage: sessions that have a nurse / doctor */
  const coverage = [
    { key: 'nursing', ...CARDS.coverage.items.nursing, covered: open.length - noNurse, missing: noNurse },
    { key: 'doctors', ...CARDS.coverage.items.doctors, covered: open.length - noDoctor, missing: noDoctor },
  ].map((c) => ({ ...c, pct: open.length ? percent(c.covered, open.length) : 100 }))

  /* 8 and 9. Clinical activity and vitals of the chosen day */
  const activity = daySessions.flatMap((s) => s.activity.map((a) => ({ ...a, patient: s.patient }))).sort((a, b) => b.time.localeCompare(a.time))
  const vitals = daySessions.flatMap((s) => s.vitals.map((v) => ({ ...v, patient: s.patient }))).sort((a, b) => b.time.localeCompare(a.time))

  /* 10. Screening of active registrations */
  const screening = SCREENING.items.map((it) => ({
    ...it,
    value: it.key === 'negative'
      ? active.filter((r) => r.hbv === 'Negative' && r.hcv === 'Negative' && r.hiv === 'Negative').length
      : active.filter((r) => r[it.key] === 'Positive').length,
  }))

  /* 11. Upcoming sessions: the chosen date and the next 6 days */
  const upcoming = [0, 1, 2, 3, 4, 5, 6].map((n) => {
    const iso = addDays(filters.date, n)
    const list = filtered.filter((s) => s.date === iso)
    return {
      iso,
      ...dayLabel(iso),
      total: list.filter((s) => s.status !== 'Cancelled').length,
      done: list.filter((s) => s.status === 'Completed').length,
      cancelled: list.filter((s) => s.status === 'Cancelled').length,
    }
  })

  /* Small numbered title bar of each card (link = optional link on the right) */
  const cardHead = (no, card, extra) => (
    <div className={styles.cardHead}>
      <h2 className={styles.cardTitle}>
        <span className={styles.cardNo}>{no}</span>
        {card.title}
      </h2>
      {extra}
    </div>
  )

  const headLink = (text, to) => (
    <Link to={to} className={styles.headLink}>
      {text}
      {icon(ICONS.arrow, styles.linkIcon)}
    </Link>
  )

  const statusChip = (status) => {
    const found = STATUSES.find((s) => s.value === status)
    return (
      <span className={styles.status} style={{ '--tone': found ? found.color : '#6B6358' }}>
        {found ? found.label : status}
      </span>
    )
  }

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

      {/* ---------- Action bar: live time, refresh, export, new session ---------- */}
      <section className={styles.actionBar}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.headerActions}>
          <span className={styles.live}>
            <span className={styles.liveDot} aria-hidden="true" />
            <span className={styles.liveText}>
              <strong>{PAGE.live}</strong>
              <small>{liveTime}</small>
            </span>
          </span>
          <button type="button" className={styles.ghostBtn} onClick={load}>
            {icon(ICONS.refresh)}
            {PAGE.refresh}
          </button>
          <button type="button" className={styles.ghostBtn} onClick={() => downloadExcel(daySessions, filters.date)}>
            {icon(ICONS.download)}
            {PAGE.export}
          </button>
          <Link to={LINKS.newSession} className={styles.primaryBtn}>
            {icon(ICONS.plus)}
            {PAGE.newSession}
          </Link>
        </div>
      </section>

      {/* ---------- Filters ---------- */}
      <section className={styles.filterCard}>
        <div className={styles.field}>
          <label htmlFor="dialysis-date" className={styles.label}>{FILTER_TEXT.date}</label>
          <input
            id="dialysis-date"
            className={styles.input}
            type="date"
            value={draft.date}
            onChange={(e) => setDraft({ ...draft, date: e.target.value || today })}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="dialysis-shift" className={styles.label}>{FILTER_TEXT.shift}</label>
          <select id="dialysis-shift" className={styles.input} value={draft.shift} onChange={(e) => setDraft({ ...draft, shift: e.target.value })}>
            <option value="">{FILTER_TEXT.allShifts}</option>
            {SHIFTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className={`${styles.field} ${styles.searchField}`}>
          <label htmlFor="dialysis-search" className={styles.label}>{FILTER_TEXT.search}</label>
          <span className={styles.searchBox}>
            {icon(ICONS.search)}
            <input
              id="dialysis-search"
              className={styles.searchInput}
              type="text"
              value={draft.search}
              placeholder={FILTER_TEXT.searchHint}
              autoComplete="off"
              onChange={(e) => setDraft({ ...draft, search: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
          </span>
        </div>
        <button type="button" className={styles.loadBtn} onClick={load}>
          {icon(ICONS.chart)}
          {FILTER_TEXT.load}
        </button>
      </section>

      {/* ---------- KPI cards ---------- */}
      <div className={styles.kpis}>
        {KPIS.map((k) => (
          <div key={k.key} className={styles.kpi} style={{ '--tone': k.color }}>
            <div className={styles.kpiTop}>
              <span className={styles.kpiIcon}>{icon(ICONS[k.icon])}</span>
              <span className={styles.kpiLabel}>{k.label}</span>
            </div>
            <strong className={styles.kpiValue}>{values[k.key].value}</strong>
            <span className={styles.kpiNote}>{values[k.key].note}</span>
          </div>
        ))}
      </div>

      {/* ---------- Row 1: trend, shifts, status, utilization ---------- */}
      <div className={styles.rowFour}>
        <section className={styles.card}>
          {cardHead(1, CARDS.trend, <span className={styles.pill}>{CARDS.trend.badge}</span>)}
          <div className={styles.cardBody}>{trendChart(week)}</div>
        </section>

        <section className={styles.card}>
          {cardHead(2, CARDS.shifts)}
          <div className={`${styles.cardBody} ${styles.donutRow}`}>
            {donut(shifts, daySessions.length, CARDS.total)}
            <ul className={styles.breakdown}>
              {shifts.map((s) => (
                <li key={s.value}>
                  <span className={styles.dot} style={{ background: s.color }} />
                  <span className={styles.breakName}>
                    {s.label} <small>{s.time}</small>
                  </span>
                  <strong>{s.value}</strong>
                  <small className={styles.breakPct}>{percent(s.value, daySessions.length)}%</small>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(3, CARDS.status)}
          <div className={`${styles.cardBody} ${styles.donutRow}`}>
            {donut(statuses, daySessions.length, CARDS.total)}
            <ul className={styles.breakdown}>
              {statuses.map((s) => (
                <li key={s.value}>
                  <span className={styles.dot} style={{ background: s.color }} />
                  <span className={styles.breakName}>{s.label}</span>
                  <strong>{s.value}</strong>
                  <small className={styles.breakPct}>{percent(s.value, daySessions.length)}%</small>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(4, CARDS.utilization, headLink(CARDS.utilization.link, LINKS.allocation))}
          <div className={`${styles.cardBody} ${styles.gauges}`}>
            <div className={styles.gaugeBox}>
              <span className={styles.gaugeTitle}>{CARDS.utilization.beds}</span>
              {gauge(percent(bedsUsed, BEDS.length), `${bedsUsed} / ${BEDS.length}`, '#C2410C')}
              <span className={styles.gaugeLegend}>
                <i style={{ background: '#C2410C' }} /> {CARDS.utilization.occupied} {bedsUsed}
                <i style={{ background: '#16A34A' }} /> {CARDS.utilization.available} {BEDS.length - bedsUsed}
              </span>
            </div>
            <div className={styles.gaugeBox}>
              <span className={styles.gaugeTitle}>{CARDS.utilization.machines}</span>
              {gauge(percent(machinesUsed, machinesActive.length), `${machinesUsed} / ${machinesActive.length}`, '#1B2433')}
              <span className={styles.gaugeLegend}>
                <i style={{ background: '#C2410C' }} /> {CARDS.utilization.occupied} {machinesUsed}
                <i style={{ background: '#16A34A' }} /> {CARDS.utilization.available} {machinesActive.length - machinesUsed}
                <i style={{ background: '#F59E0B' }} /> {CARDS.utilization.maintenance} {maintenance}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Row 2: queue, alerts, coverage ---------- */}
      <div className={styles.rowThree}>
        <section className={styles.card}>
          {cardHead(5, CARDS.queue, headLink(CARDS.queue.link, LINKS.fullDay))}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {QUEUE_COLUMNS.map((c) => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {daySessions.length === 0 && (
                  <tr>
                    <td colSpan={QUEUE_COLUMNS.length} className={styles.empty}>{CARDS.queue.empty}</td>
                  </tr>
                )}
                {daySessions.map((s, i) => (
                  <tr key={s.id}>
                    <td>{i + 1}</td>
                    <td className={styles.strong}>{s.patient}</td>
                    <td>{s.mrNo}</td>
                    <td>{s.regNo}</td>
                    <td>{s.shift}</td>
                    <td>{s.bed || '—'}</td>
                    <td>{s.machine || '—'}</td>
                    <td>{s.doctor || '—'}</td>
                    <td>{s.nurse || '—'}</td>
                    <td>{statusChip(s.status)}</td>
                    <td>{s.start}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(6, CARDS.alerts, <span className={styles.countBadge}>{alertTotal}</span>)}
          <div className={`${styles.cardBody} ${styles.list}`}>
            {alerts.length === 0 && <p className={styles.empty}>{CARDS.alerts.empty}</p>}
            {alerts.map((a) => (
              <div key={a.key} className={styles.alert}>
                <span className={styles.alertIcon}>{icon(ICONS[a.icon])}</span>
                <span className={styles.alertText}>
                  <strong>{a.title}</strong>
                  <small>{a.text}</small>
                </span>
                <span className={styles.alertCount}>{a.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(7, CARDS.coverage)}
          <div className={`${styles.cardBody} ${styles.list}`}>
            {coverage.map((c) => (
              <div key={c.key} className={styles.coverage}>
                <div className={styles.coverageTop}>
                  <span className={styles.coverageIcon}>{icon(ICONS.user)}</span>
                  <span className={styles.alertText}>
                    <strong>{c.title}</strong>
                    <small>
                      {c.covered} {CARDS.coverage.covered} · {c.missing} {CARDS.coverage.pending}
                    </small>
                  </span>
                  <strong className={styles.coveragePct}>{c.pct}%</strong>
                </div>
                <span className={styles.progress}>
                  <span style={{ width: `${c.pct}%`, background: c.color }} />
                </span>
              </div>
            ))}
            <div className={styles.staffRow}>
              <span>
                {icon(ICONS.user, styles.smallIcon)} <strong>{doctors}</strong> {CARDS.coverage.doctorsAssigned}
              </span>
              <span>
                {icon(ICONS.user, styles.smallIcon)} <strong>{nurses}</strong> {CARDS.coverage.nursesAssigned}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Row 3: activity, vitals, screening, upcoming ---------- */}
      <div className={styles.rowFour}>
        <section className={styles.card}>
          {cardHead(8, CARDS.activity)}
          <div className={`${styles.cardBody} ${styles.list}`}>
            {activity.length === 0 && <p className={styles.empty}>{CARDS.activity.empty}</p>}
            {activity.map((a) => (
              <div key={`${a.patient}-${a.time}-${a.text}`} className={styles.activity}>
                <span className={styles.activityDot} />
                <span className={styles.alertText}>
                  <strong>{a.patient}</strong>
                  <small>{a.text}</small>
                </span>
                <small className={styles.time}>{a.time}</small>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(9, CARDS.vitals, headLink(CARDS.vitals.link, LINKS.monitoring))}
          <div className={styles.tableWrap}>
            <table className={`${styles.table} ${styles.small}`}>
              <thead>
                <tr>
                  {VITALS_COLUMNS.map((c) => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vitals.length === 0 && (
                  <tr>
                    <td colSpan={VITALS_COLUMNS.length} className={styles.empty}>{CARDS.vitals.empty}</td>
                  </tr>
                )}
                {vitals.map((v) => (
                  <tr key={`${v.patient}-${v.time}`}>
                    <td className={styles.strong}>{v.patient}</td>
                    <td>{v.stage}</td>
                    <td>{v.bp}</td>
                    <td>{v.pulse}</td>
                    <td>{v.temp}</td>
                    <td>{v.spo2}</td>
                    <td>{v.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(10, CARDS.screening, <span className={styles.pill}>{CARDS.screening.badge}</span>)}
          <div className={styles.cardBody}>
            <div className={styles.screening}>
              {screening.map((s) => (
                <div key={s.key} className={styles.screenTile} style={{ '--tone': s.color }}>
                  <span>{s.label}</span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </div>
            <div className={styles.screenFoot}>
              <span>{CARDS.screening.active}</span>
              <strong>{active.length}</strong>
            </div>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(11, CARDS.upcoming, headLink(CARDS.upcoming.link, LINKS.calendar))}
          <div className={`${styles.cardBody} ${styles.days}`}>
            {upcoming.map((d, i) => (
              <div key={d.iso} className={`${styles.dayTile} ${i === 0 ? styles.dayToday : ''}`}>
                <strong className={styles.dayName}>{d.day}</strong>
                <small>{d.date}</small>
                <strong className={styles.dayCount}>{d.total}</strong>
                <small>
                  {d.done} {CARDS.upcoming.done}
                  {d.cancelled > 0 && ` · ${d.cancelled} ${CARDS.upcoming.cancelled}`}
                </small>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ---------- 12. Quick actions (open the dialysis pages) ---------- */}
      <section className={styles.card}>
        {cardHead(12, CARDS.quick, <span className={styles.pill}>{CARDS.quick.badge}</span>)}
        <div className={`${styles.cardBody} ${styles.actions}`}>
          {QUICK_ACTIONS.map((a) => (
            <Link key={a.path} to={a.path} className={styles.action} style={{ '--tone': a.color }}>
              <span className={styles.actionIcon}>{icon(ICONS[a.icon])}</span>
              <span className={styles.alertText}>
                <strong>{a.title}</strong>
                <small>{a.text}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

export default DialysisDashboard
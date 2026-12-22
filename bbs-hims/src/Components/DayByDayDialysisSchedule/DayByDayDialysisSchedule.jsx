import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './DayByDayDialysisSchedule.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, DAYBAR, SHIFTS, STATS, TABLE, STATUSES, ALERTS, COVERAGE, OPERATIONS, DETAIL, MSG, REPORT, STORE,
  FREQUENCIES, PATIENTS, ICONS,
} from './DayByDayDialysisScheduleData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => toIso(new Date())
const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const addDays = (iso, n) => {
  const d = parse(iso)
  d.setDate(d.getDate() + n)
  return toIso(d)
}
const isIso = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '')

/* "Fri, 30 Oct 2026" */
const dayText = (iso) => parse(iso).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
const nowTime = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
const nowText = () => new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

/* 24h "14:00" → "02:00 PM" */
const time12 = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
}

/* "04:00 Hours" → minutes */
const minutesOf = (duration) => {
  const [h, m] = duration.split(' ')[0].split(':').map(Number)
  return h * 60 + m
}

/* End time = start + duration */
const endTime = (start, duration) => {
  const [h, m] = start.split(':').map(Number)
  const total = (h * 60 + m + minutesOf(duration)) % 1440
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

const readSchedules = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const patientByMr = (mr) => PATIENTS.find((p) => p.mr === mr) || {}
const statusOf = (key) => STATUSES.find((s) => s.key === key) || STATUSES[1]

/* All dated sessions of a schedule (session #1, #2 ...).
   Sessions on / after the cancel date show as CANCELLED. */
const sessionsOf = (s) => {
  const days = s.frequency === 'Custom' ? s.customDays : FREQUENCIES[s.frequency] || []
  const list = []
  for (let d = s.startDate; d <= s.endDate; d = addDays(d, 1)) {
    if (days.includes(parse(d).getDay())) {
      list.push({
        ...s,
        key: `${s.id}|${d}`,
        date: d,
        no: list.length + 1,
        status: s.cancelledOn && d >= s.cancelledOn ? 'CANCELLED' : 'SCHEDULED',
        bed: s.bed || '',
        machine: s.machine || '',
        nurse: s.nurse || '',
      })
    }
  }
  return list
}

const isActive = (s) => s.status !== 'CANCELLED' && s.status !== 'COMPLETED'
const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0)

/* Day by Day Dialysis Schedule */
const DayByDayDialysisSchedule = () => {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [schedules, setSchedules] = useState(readSchedules)
  const [lastRefresh, setLastRefresh] = useState(nowTime)
  const [detailKey, setDetailKey] = useState(null)
  const [toast, setToast] = useState(null)

  /* Selected day comes from ?date= (Generate Day Plan sends it) */
  const date = isIso(params.get('date')) ? params.get('date') : todayIso()
  const goTo = (d) => {
    setParams({ date: d })
    setLastRefresh(nowTime())
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  const allSessions = schedules.flatMap(sessionsOf)
  const daySessions = allSessions.filter((s) => s.date === date).sort((a, b) => a.startTime.localeCompare(b.startTime))
  const active = daySessions.filter(isActive)

  /* Header counters (cancelled sessions not counted) */
  const today = todayIso()
  const live = allSessions.filter(isActive)
  const counts = {
    today: live.filter((s) => s.date === today).length,
    month: live.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).length,
    year: live.filter((s) => s.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Stat cards */
  const shiftList = (key) => daySessions.filter((s) => s.shift === key)
  const countStatus = (list, key) => list.filter((s) => s.status === key).length
  const pending = { bed: active.filter((s) => !s.bed).length, machine: active.filter((s) => !s.machine).length }
  const statValue = (key) => (pending[key] ?? shiftList(key).length)
  const statHint = (s) => {
    if (s.key in pending) return fill(s.hint, { n: pending[s.key], t: active.length })
    const list = shiftList(s.key)
    return fill(s.hint, { s: countStatus(list, 'SCHEDULED'), p: countStatus(list, 'IN PROGRESS'), c: countStatus(list, 'COMPLETED') })
  }

  /* Alerts: active sessions missing bed, machine or nurse */
  const alerts = active.flatMap((s) => {
    const values = { name: patientByMr(s.mr).name || s.mr, shift: s.shift }
    return [
      !s.bed && fill(ALERTS.bed, values),
      !s.machine && fill(ALERTS.machine, values),
      !s.nurse && fill(ALERTS.nurse, values),
    ].filter(Boolean)
  })

  const coverage = {
    bed: percent(active.filter((s) => s.bed).length, active.length),
    machine: percent(active.filter((s) => s.machine).length, active.length),
    nurse: percent(active.filter((s) => s.nurse).length, active.length),
  }

  /* ---------- Actions ---------- */
  const refresh = () => {
    setSchedules(readSchedules())
    setLastRefresh(nowTime())
    showToast(MSG.refreshed)
  }

  /* Opens one of the dialysis pages for the selected day */
  const openPage = (path) => navigate(`${path}?date=${date}`)

  /* ---------- Print (PDF) ---------- */
  const print = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' })
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    try {
      doc.addImage(logo, 'PNG', 36, 30, 60, 24)
    } catch {
      /* logo could not be loaded: print without it */
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(22, 32, 46)
    doc.text(REPORT.company, 106, 46)
    doc.setFontSize(10.5)
    doc.text(REPORT.title, 106, 62)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(70)
    doc.text(`${REPORT.printed} ${nowText()}`, W - 36, 46, { align: 'right' })
    doc.setDrawColor(194, 65, 12)
    doc.setLineWidth(1.5)
    doc.line(36, 74, W - 36, 74)
    doc.setFontSize(8.5)
    doc.text(fill(REPORT.date, { date: dayText(date) }), 36, 92)
    doc.text(STATS.map((s) => `${s.label}: ${statValue(s.key)}`).join('   |   '), 36, 106)

    let y = 128
    SHIFTS.forEach((sh) => {
      const list = shiftList(sh.key)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(22, 32, 46)
      doc.text(`${sh.label}  ${sh.time}  ·  ${fill(TABLE.total, { n: list.length, word: list.length === 1 ? TABLE.one : TABLE.many })}`, 36, y)
      autoTable(doc, {
        startY: y + 6,
        head: [REPORT.columns],
        body: list.length
          ? list.map((s) => [
              `${time12(s.startTime)} - ${time12(endTime(s.startTime, s.duration))}`, s.mr, patientByMr(s.mr).name || '-', s.type, s.doctor,
              s.nurse || TABLE.notAssigned, s.bed || TABLE.notAllocated, s.machine || TABLE.notAllocated, s.priority, s.status,
            ])
          : [[{ content: sh.empty, colSpan: REPORT.columns.length, styles: { halign: 'center', textColor: 120 } }]],
        theme: 'grid',
        headStyles: { fillColor: [22, 32, 46], textColor: 255, fontStyle: 'bold', fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 4, lineColor: [227, 220, 208], lineWidth: 0.5 },
        margin: { left: 36, right: 36, bottom: 60 },
      })
      y = doc.lastAutoTable.finalY + 22
    })

    const total = doc.getNumberOfPages()
    for (let i = 1; i <= total; i += 1) {
      doc.setPage(i)
      doc.setDrawColor(227, 220, 208)
      doc.setLineWidth(0.8)
      doc.line(36, H - 46, W - 36, H - 46)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(90)
      doc.text(REPORT.footer, 36, H - 32)
      doc.text(fill(REPORT.page, { p: i, n: total }), W - 36, H - 32, { align: 'right' })
    }
    window.open(doc.output('bloburl'), '_blank')
  }

  const actions = {
    prev: () => goTo(addDays(date, -1)),
    today: () => goTo(todayIso()),
    next: () => goTo(addDays(date, 1)),
    refresh,
    print,
  }

  /* ---------- Session detail ---------- */
  const detail = daySessions.find((s) => s.key === detailKey)
  const dp = detail ? patientByMr(detail.mr) : {}
  const detailValues = detail
    ? {
        session: `${detail.id} / #${detail.no}`,
        mr: detail.mr,
        patient: dp.name || '-',
        source: dp.type || '-',
        opdIpd: `${dp.opd || '-'} / ${dp.ipd || '-'}`,
        type: detail.type,
        doctor: detail.doctor,
        dateShift: `${dayText(detail.date)} - ${detail.shift.toUpperCase()}`,
        planned: `${time12(detail.startTime)} - ${time12(endTime(detail.startTime, detail.duration))} (${minutesOf(detail.duration)} min)`,
        bed: detail.bed || TABLE.notAllocated,
        machine: detail.machine || TABLE.notAllocated,
        nurse: detail.nurse || TABLE.notAssigned,
        access: detail.access || '-',
        dryWeight: detail.dryWeight ? `${detail.dryWeight} Kg` : '-',
        priority: detail.priority.toUpperCase(),
        actualStart: '-',
        actualEnd: '-',
        notes: detail.notes || '-',
        remarks: '-',
      }
    : {}

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast}>
          {icon('checkCircle', styles.toastIcon)}
          {toast}
        </div>
      )}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={ECG} />
        </svg>

        <div className={styles.counters}>
          {COUNTERS.map((c) => (
            <div key={c.key} className={styles.counter}>
              <span className={styles.counterLabel}>{c.label}</span>
              <span className={styles.counterValue}>{counts[c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Subtitle + toolbar ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.toolbar}>
          {TOOLBAR.map((t) => (
            <button key={t.key} type="button" className={`${styles.btn} ${t.primary ? styles.btnPrimary : styles.btnGhost}`} onClick={actions[t.key]}>
              {!t.iconAfter && icon(t.icon, styles.iconSm)}
              {t.label}
              {t.iconAfter && icon(t.icon, styles.iconSm)}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Day switcher + live info ---------- */}
      <div className={styles.dayRow}>
        <div className={styles.dayBar}>
          <button type="button" className={styles.dayArrow} aria-label={DAYBAR.prev} onClick={actions.prev}>
            {icon('chevronLeft')}
          </button>
          <label className={styles.dayLabel}>
            {icon('calendar', styles.iconSm)}
            {dayText(date)}
            <input type="date" className={styles.dayPicker} value={date} onChange={(e) => isIso(e.target.value) && goTo(e.target.value)} aria-label={PAGE.title} />
          </label>
          <button type="button" className={styles.dayArrow} aria-label={DAYBAR.next} onClick={actions.next}>
            {icon('chevronRight')}
          </button>
        </div>
        <div className={styles.liveTags}>
          <span className={styles.liveTag}>
            {icon('broadcast', styles.iconSm)}
            {DAYBAR.live}
          </span>
          <span className={`${styles.liveTag} ${styles.liveGreen}`}>
            {icon('clock', styles.iconSm)}
            {fill(DAYBAR.refresh, { time: lastRefresh })}
          </span>
        </div>
      </div>

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
            <span className={styles.statIcon}>{icon(s.icon)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <strong className={styles.statValue}>{statValue(s.key)}</strong>
              <small className={styles.statHint}>{statHint(s)}</small>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.layout}>
        {/* ---------- Shift tables ---------- */}
        <div className={styles.mainCol}>
          {SHIFTS.map((sh) => {
            const list = shiftList(sh.key)
            return (
              <section key={sh.key} className={`${styles.card} ${styles.shiftCard} ${styles[`shift_${sh.tone}`]}`}>
                <div className={styles.shiftHead}>
                  <span className={styles.shiftName}>
                    {icon(sh.icon, styles.iconSm)}
                    {sh.label}
                  </span>
                  <span className={styles.shiftTime}>{sh.time}</span>
                  <span className={styles.shiftTotal}>
                    {fill(TABLE.total, { n: list.length, word: list.length === 1 ? TABLE.one : TABLE.many })}
                  </span>
                </div>

                {list.length === 0 ? (
                  <p className={styles.emptyShift}>{sh.empty}</p>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          {TABLE.columns.map((c) => (
                            <th key={c} className={styles.th}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {list.map((s) => {
                          const p = patientByMr(s.mr)
                          const st = statusOf(s.status)
                          return (
                            <tr key={s.key} className={styles.tr}>
                              <td className={styles.td}>
                                <span className={styles.timeCell}>
                                  <strong>{time12(s.startTime)}</strong>
                                  <small>{fill(TABLE.to, { time: time12(endTime(s.startTime, s.duration)) })}</small>
                                </span>
                              </td>
                              <td className={styles.td}>
                                <button type="button" className={styles.mrLink} onClick={() => setDetailKey(s.key)}>
                                  {s.mr}
                                </button>
                              </td>
                              <td className={styles.td}>
                                <span className={styles.patientCell}>
                                  <span className={styles.patientName}>
                                    <strong>{p.name || '-'}</strong>
                                    <span className={`${styles.priorityTag} ${styles[`prio_${s.priority}`]}`}>{s.priority.toUpperCase()}</span>
                                  </span>
                                  <small>{`${p.type || '-'} · ${p.type === 'OPD' ? p.opd : p.ipd || '-'}`}</small>
                                </span>
                              </td>
                              <td className={styles.td}>{s.type}</td>
                              <td className={styles.td}>{s.doctor}</td>
                              <td className={`${styles.td} ${s.nurse ? '' : styles.warnText}`}>{s.nurse || TABLE.notAssigned}</td>
                              <td className={`${styles.td} ${s.bed ? '' : styles.warnText}`}>{s.bed || TABLE.notAllocated}</td>
                              <td className={`${styles.td} ${s.machine ? '' : styles.warnText}`}>{s.machine || TABLE.notAllocated}</td>
                              <td className={styles.td}>
                                <span className={styles.statusPill} style={{ color: st.color, borderColor: st.color }}>{s.status}</span>
                              </td>
                              <td className={styles.td}>
                                <button type="button" className={styles.smallBtn} onClick={() => setDetailKey(s.key)}>
                                  {icon('eye', styles.iconXs)}
                                  {TABLE.view}
                                </button>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )
          })}
        </div>

        {/* ---------- Right panels ---------- */}
        <aside className={styles.sideCol}>
          <section className={styles.card}>
            <div className={styles.cardHead}>
              {icon('warning', styles.iconSm)}
              <h2 className={styles.cardTitle}>{ALERTS.title}</h2>
              <span className={styles.alertCount}>{fill(ALERTS.count, { n: alerts.length })}</span>
            </div>
            <div className={styles.cardBody}>
              {alerts.length === 0 ? (
                <p className={styles.okBox}>
                  {icon('checkCircle', styles.iconSm)}
                  {ALERTS.none}
                </p>
              ) : (
                alerts.map((a) => (
                  <p key={a} className={styles.alertItem}>
                    {icon('warning', styles.iconSm)}
                    {a}
                  </p>
                ))
              )}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              {icon('gauge', styles.iconSm)}
              <h2 className={styles.cardTitle}>{COVERAGE.title}</h2>
            </div>
            <div className={styles.cardBody}>
              {COVERAGE.rows.map((r) => (
                <div key={r.key} className={styles.coverRow}>
                  <div className={styles.coverText}>
                    <span>{r.label}</span>
                    <strong>{coverage[r.key]}%</strong>
                  </div>
                  <span className={styles.coverBar}>
                    <i style={{ width: `${coverage[r.key]}%` }} />
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              {icon('arrowRight', styles.iconSm)}
              <h2 className={styles.cardTitle}>{OPERATIONS.title}</h2>
            </div>
            <div className={styles.cardBody}>
              {OPERATIONS.links.map((l) => (
                <button key={l.key} type="button" className={styles.opLink} onClick={() => openPage(l.path)}>
                  {icon(l.icon, styles.iconSm)}
                  {l.label}
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* ---------- Legend ---------- */}
      <div className={styles.legend}>
        {STATUSES.map((s) => (
          <span key={s.key} className={styles.legendItem}>
            <i className={styles.dot} style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>

      {/* ---------- Session detail popup ---------- */}
      {detail && (
        <div className={styles.overlay} onClick={() => setDetailKey(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('calendarPlus')}</span>
                {DETAIL.title}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={DETAIL.close} onClick={() => setDetailKey(null)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.detailGrid}>
                {DETAIL.fields.map((f) => {
                  const missing = f.warn && !detail[f.key]
                  return (
                    <div key={f.key} className={`${styles.detailBox} ${f.wide ? styles.detailWide : ''}`}>
                      <span className={styles.detailLabel}>{f.label}</span>
                      {f.key === 'status' ? (
                        <span className={styles.statusPill} style={{ color: statusOf(detail.status).color, borderColor: statusOf(detail.status).color }}>
                          {detail.status}
                        </span>
                      ) : (
                        <strong className={`${styles.detailValue} ${missing ? styles.warnText : ''}`}>{detailValues[f.key]}</strong>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <div className={styles.modalFoot}>
              {[DETAIL.bedMachine, DETAIL.nursing].map((b) => (
                <button key={b.label} type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => openPage(b.path)}>
                  {icon(b.icon, styles.iconSm)}
                  {b.label}
                </button>
              ))}
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setDetailKey(null)}>
                {DETAIL.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DayByDayDialysisSchedule
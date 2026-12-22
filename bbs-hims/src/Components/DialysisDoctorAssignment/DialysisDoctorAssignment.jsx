import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './DialysisDoctorAssignment.module.css'
import { PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, STATS, SESSIONS_CARD, DIRECTORY, ASSIGN, MSG, REPORT, STORE, DOCTORS, SESSIONS, ICONS } from './DialysisDoctorAssignmentData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => isoOf(new Date())
const nowText = () => {
  const d = new Date()
  return `${todayIso()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
/* 2026-10-30 + 1 day -> 2026-10-31 */
const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number)
  return isoOf(new Date(y, m - 1, d + n))
}

const readOverrides = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

const writeOverrides = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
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

const shiftLabel = (key) => SHIFTS.find((s) => s.key === key).label

/* KISHOR KUMAR (NEPHRO) -> KK */
const initials = (name) =>
  name.replace(/\(.*\)/, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const defaultFilters = () => ({ date: todayIso(), shift: SHIFTS[0].key, search: '' })

/* Dialysis Doctor Assignment */
const DialysisDoctorAssignment = () => {
  const [filters, setFilters] = useState(defaultFilters)
  const [loaded, setLoaded] = useState(defaultFilters)
  const [overrides, setOverrides] = useState(readOverrides)
  const [assign, setAssign] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

    /* Date and Shift apply at once (like the old site); the search box waits for Load */
  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }))
    if (key === 'date' || key === 'shift') setLoaded((l) => ({ ...l, [key]: value }))
  }

  /* ---------- Sessions with their effective doctor ---------- */
  const withDoctor = (s) => {
    const date = s.date || todayIso()
    const key = `${date}|${s.id}`
    const saved = overrides[key]
    return { ...s, date, key, effective: saved ? saved.doctor : s.doctor, changed: Boolean(saved) }
  }
  const allSessions = SESSIONS.map(withDoctor)
  const shiftSessions = allSessions.filter((s) => s.date === loaded.date && s.shift === loaded.shift).sort((a, b) => a.time.localeCompare(b.time))

  const q = loaded.search.trim().toLowerCase()
  const shown = shiftSessions.filter((s) => !q || [s.mr, s.patient, s.doctor, s.effective].join(' ').toLowerCase().includes(q))
  const doctors = DOCTORS.filter((d) => !q || [d.name, d.spec].join(' ').toLowerCase().includes(q) || shown.some((s) => s.effective === d.name))

  const covered = shiftSessions.filter((s) => s.effective).length
  const stats = {
    master: DOCTORS.length,
    assigned: new Set(shiftSessions.map((s) => s.effective).filter(Boolean)).size,
    covered,
    pending: shiftSessions.length - covered,
  }
  const sessionsOf = (name) => shiftSessions.filter((s) => s.effective === name).length

  /* Header counters: sessions with an effective doctor */
  const today = todayIso()
  const doneDates = allSessions.filter((s) => s.effective).map((s) => s.date)
  const counts = {
    today: doneDates.filter((d) => d === today).length,
    month: doneDates.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: doneDates.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Filters / day buttons ---------- */
  const load = () => setLoaded(filters)
  const reset = () => {
    setFilters(defaultFilters())
    setLoaded(defaultFilters())
  }
  const goTo = (date) => {
    const next = { ...filters, date }
    setFilters(next)
    setLoaded(next)
  }

  const refresh = () => {
    setOverrides(readOverrides())
    setLoaded(filters)
    showToast(MSG.refreshed, 'info')
  }

  /* ---------- Assign doctor ---------- */
  const openAssign = (s) => setAssign({ session: s, doctor: s.effective, remarks: overrides[s.key]?.remarks || '' })

  const saveAssign = (clear) => {
    const s = assign.session
    if (!clear && !assign.doctor) {
      showToast(MSG.pickDoctor, 'warn')
      return
    }
    const next = { ...overrides }
    if (clear) delete next[s.key]
    else next[s.key] = { doctor: assign.doctor, remarks: assign.remarks.trim() }
    writeOverrides(next)
    setOverrides(next)
    setAssign(null)
    showToast(fill(clear ? MSG.cleared : MSG.saved, { name: s.patient }), clear ? 'info' : 'ok')
  }

  /* ---------- Print (PDF) ---------- */
  const print = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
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
    doc.text(fill(REPORT.filters, { date: loaded.date, shift: shiftLabel(loaded.shift) }), 36, 92)
    doc.text(STATS.map((s) => `${s.label}: ${stats[s.key]}`).join('   |   '), 36, 106)

    const table = (title, startY, head, body, empty) => {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(22, 32, 46)
      doc.text(title.toUpperCase(), 36, startY)
      autoTable(doc, {
        startY: startY + 6,
        head: [head],
        body: body.length ? body : [[{ content: empty, colSpan: head.length, styles: { halign: 'center', textColor: 120 } }]],
        theme: 'grid',
        headStyles: { fillColor: [22, 32, 46], textColor: 255, fontStyle: 'bold', fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 4, lineColor: [227, 220, 208], lineWidth: 0.5 },
        margin: { left: 36, right: 36, bottom: 60 },
      })
      return doc.lastAutoTable.finalY + 22
    }

    let y = table(
      `${REPORT.sessions} · ${fill(SESSIONS_CARD.shift, { shift: loaded.shift })}`,
      128,
      SESSIONS_CARD.columns.slice(0, -1),
      shown.map((s) => [s.time, s.mr, s.patient, s.dialysis, s.bed, s.machine, s.doctor || '-', s.effective || '-']),
      SESSIONS_CARD.empty,
    )
    y = table(REPORT.directory, y, REPORT.directoryCols, doctors.map((d) => [d.name, d.spec, d.phone, sessionsOf(d.name)]), DIRECTORY.empty)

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
    prev: () => goTo(addDays(filters.date || todayIso(), -1)),
    today: () => goTo(todayIso()),
    next: () => goTo(addDays(filters.date || todayIso(), 1)),
    refresh,
    print,
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ error: 'xCircle', warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
          {toast.msg}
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

      {/* ---------- Filters ---------- */}
      <section className={styles.filterCard}>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.date}</span>
          <input type="date" className={styles.input} value={filters.date} onChange={(e) => setFilter('date', e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.shift}</span>
          <select className={styles.input} value={filters.shift} onChange={(e) => setFilter('shift', e.target.value)}>
            {SHIFTS.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.search}</span>
          <input
            className={styles.input}
            placeholder={FILTERS.placeholder}
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
        </label>
        <div className={styles.filterBtns}>
          <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={load}>
            {icon('filter', styles.iconSm)}
            {FILTERS.load}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={reset}>
            {icon('reset', styles.iconSm)}
            {FILTERS.reset}
          </button>
        </div>
      </section>

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
            <span className={styles.statIcon}>{icon(s.icon)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{stats[s.key]}</span>
            </div>
            <span className={styles.statSub}>{fill(s.sub, { c: covered, n: shiftSessions.length })}</span>
          </div>
        ))}
      </div>

      <div className={styles.cols}>
        {/* ---------- Dialysis sessions ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('list', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>
              {SESSIONS_CARD.title}
              <span className={styles.cardShift}> · {fill(SESSIONS_CARD.shift, { shift: loaded.shift })}</span>
            </h2>
            <span className={styles.countTag}>{fill(SESSIONS_CARD.count, { n: shown.length })}</span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {SESSIONS_CARD.columns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 ? (
                  <tr>
                    <td colSpan={SESSIONS_CARD.columns.length} className={styles.emptyCell}>
                      <span className={styles.emptyIcon}>{icon('calendarX', styles.iconSm)}</span>
                      {SESSIONS_CARD.empty}
                    </td>
                  </tr>
                ) : (
                  shown.map((s) => (
                    <tr key={s.id} className={styles.tr}>
                      <td className={styles.td}>{s.time}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{s.mr}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{s.patient}</td>
                      <td className={styles.td}>{s.dialysis}</td>
                      <td className={styles.td}>{s.bed}</td>
                      <td className={styles.td}>{s.machine}</td>
                      <td className={styles.td}>{s.doctor || <span className={styles.pending}>-</span>}</td>
                      <td className={styles.td}>
                        {s.effective ? (
                          <span className={styles.effective}>
                            {s.effective}
                            {s.changed && <span className={styles.changedTag}>{SESSIONS_CARD.override}</span>}
                          </span>
                        ) : (
                          <span className={styles.pending}>-</span>
                        )}
                      </td>
                      <td className={styles.td}>
                        <button type="button" className={styles.smallBtn} onClick={() => openAssign(s)}>
                          {icon('userPlus', styles.iconXs)}
                          {SESSIONS_CARD.assign}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ---------- Nephrologists directory ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('book', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{DIRECTORY.title}</h2>
            <span className={styles.countTag}>{fill(doctors.length === 1 ? DIRECTORY.count : DIRECTORY.counts, { n: doctors.length })}</span>
          </div>
          <div className={styles.directory}>
            {doctors.length === 0 ? (
              <p className={styles.empty}>{DIRECTORY.empty}</p>
            ) : (
              doctors.map((d) => (
                <div key={d.id} className={styles.docCard}>
                  <div className={styles.docTop}>
                    <span className={styles.avatar}>{initials(d.name)}</span>
                    <div className={styles.docText}>
                      <strong className={styles.docName}>{d.name}</strong>
                      <span className={styles.docSpec}>{d.spec}</span>
                    </div>
                  </div>
                  <div className={styles.docFoot}>
                    <span>
                      {icon('phone', styles.iconXs)}
                      {d.phone}
                    </span>
                    <span>
                      {icon('calendarCheck', styles.iconXs)}
                      {fill(DIRECTORY.sessions, { n: sessionsOf(d.name) })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* ---------- Assign doctor popup ---------- */}
      {assign && (
        <div className={styles.overlay} onClick={() => setAssign(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <div className={styles.modalTitles}>
                <h2 className={styles.modalTitle}>
                  <span className={styles.modalIcon}>{icon('doctor')}</span>
                  {ASSIGN.title}
                </h2>
                <span className={styles.modalSub}>{ASSIGN.subtitle}</span>
              </div>
              <button type="button" className={styles.closeBtn} aria-label={ASSIGN.close} onClick={() => setAssign(null)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.allocInfo}>
                <span>{`${assign.session.time} · ${assign.session.mr} · ${assign.session.patient}`}</span>
                <span>{`${assign.session.dialysis} · ${assign.session.bed} · ${assign.session.machine}`}</span>
              </div>
              <div className={styles.grid2}>
                <label className={styles.field}>
                  <span className={styles.label}>{ASSIGN.schedule}</span>
                  <input className={styles.input} value={assign.session.doctor || '-'} readOnly />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ASSIGN.doctor}</span>
                  <select className={styles.input} value={assign.doctor} onChange={(e) => setAssign((a) => ({ ...a, doctor: e.target.value }))}>
                    <option value="">{ASSIGN.pick}</option>
                    {DOCTORS.map((d) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className={styles.field}>
                <span className={styles.label}>{ASSIGN.remarks}</span>
                <textarea
                  className={`${styles.input} ${styles.textarea}`}
                  placeholder={ASSIGN.remarksHint}
                  value={assign.remarks}
                  onChange={(e) => setAssign((a) => ({ ...a, remarks: e.target.value }))}
                />
              </label>
            </div>

            <div className={styles.modalFoot}>
              <span className={styles.footInfo}>
                {icon('shield', styles.iconXs)}
                {ASSIGN.info}
              </span>
              <div className={styles.footBtns}>
                {assign.session.changed && (
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => saveAssign(true)}>
                    {icon('undo', styles.iconSm)}
                    {ASSIGN.clear}
                  </button>
                )}
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setAssign(null)}>{ASSIGN.close}</button>
                <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => saveAssign(false)}>
                  {icon('save', styles.iconSm)}
                  {ASSIGN.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DialysisDoctorAssignment
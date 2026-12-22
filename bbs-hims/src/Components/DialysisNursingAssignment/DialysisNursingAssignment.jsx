import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './DialysisNursingAssignment.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, ASSIGNMENTS, STATS, SESSIONS_CARD, VITALS, BOARD, ASSIGN, MSG, REPORT, STORE, VITALS_STORE, NURSES, SESSIONS, ICONS,
} from './DialysisNursingAssignmentData'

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

const readStore = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

/* Nurse changes: { "date|sessionId": { nurse, remarks } } */
const readOverrides = () => readStore(STORE)
const writeOverrides = (value) => writeStore(STORE, value)

/* Vitals: { "date|sessionId": [reading, ...] } */
const readVitals = () => readStore(VITALS_STORE)
const writeVitals = (value) => writeStore(VITALS_STORE, value)

const blankVital = () => ({
  stage: VITALS.stages[0], bpSys: '', bpDia: '', pulse: '', temp: '', resp: '', spo2: '',
  weight: '', pain: '', bloodFlow: '', venous: '', ufRate: '',
})

/* Numbers only (one dot allowed) */
const numeric = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const shiftLabel = (key) => SHIFTS.find((s) => s.key === key).label
const nurseByName = (name) => NURSES.find((n) => n.name === name)

/* UZAIR KHAN -> UK */
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const defaultFilters = () => ({ date: todayIso(), shift: SHIFTS[0].key, assignment: '', search: '' })

/* Dialysis Nursing Assignment */
const DialysisNursingAssignment = () => {
  const [filters, setFilters] = useState(defaultFilters)
  const [loaded, setLoaded] = useState(defaultFilters)
  const [overrides, setOverrides] = useState(readOverrides)
  const [assign, setAssign] = useState(null)
  const [vitals, setVitals] = useState(readVitals)
  const [vitalModal, setVitalModal] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Date, Shift and Assignment apply at once; the search box waits for Load */
  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }))
    if (key !== 'search') setLoaded((l) => ({ ...l, [key]: value }))
  }

  /* ---------- Sessions with their nurse ---------- */
  const withNurse = (s) => {
    const date = s.date || todayIso()
    const key = `${date}|${s.id}`
    const saved = overrides[key]
    return { ...s, date, key, nurse: saved ? saved.nurse : s.nurse }
  }
  const allSessions = SESSIONS.map(withNurse)
  const shiftSessions = allSessions.filter((s) => s.date === loaded.date && s.shift === loaded.shift).sort((a, b) => a.time.localeCompare(b.time))

  const q = loaded.search.trim().toLowerCase()
  const shown = shiftSessions
    .filter((s) => !loaded.assignment || (loaded.assignment === 'assigned' ? s.nurse : !s.nurse))
    .filter((s) => !q || [s.mr, s.patient, s.doctor, s.nurse].join(' ').toLowerCase().includes(q))

  /* Nurse status for the loaded shift */
  const nurseStatus = (n) => {
    if (n.leave) return 'LEAVE'
    return n.shift === loaded.shift ? 'AVAILABLE' : 'MISMATCH'
  }
  const loadOf = (name) => shiftSessions.filter((s) => s.nurse === name).length
  const board = NURSES.filter(
    (n) => !q || [n.name, n.emp, n.designation, n.department].join(' ').toLowerCase().includes(q) || shown.some((s) => s.nurse === n.name),
  )

  const covered = shiftSessions.filter((s) => s.nurse).length
  const stats = {
    duty: NURSES.filter((n) => nurseStatus(n) === 'AVAILABLE').length,
    assigned: new Set(shiftSessions.map((s) => s.nurse).filter(Boolean)).size,
    pending: shiftSessions.length - covered,
    coverage: `${shiftSessions.length ? Math.round((covered / shiftSessions.length) * 100) : 0}%`,
  }
  const subValues = {
    active: NURSES.filter((n) => !n.leave).length,
    leave: NURSES.filter((n) => n.leave).length,
    c: covered,
    n: shiftSessions.length,
  }

  /* Header counters: sessions with a nurse */
  const today = todayIso()
  const doneDates = allSessions.filter((s) => s.nurse).map((s) => s.date)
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
    setVitals(readVitals())
    setLoaded(filters)
    showToast(MSG.refreshed, 'info')
  }

  /* ---------- Assign nurse ---------- */
  const openAssign = (s) => setAssign({ session: s, nurse: s.nurse, remarks: overrides[s.key]?.remarks || '' })

  const saveAssign = (remove) => {
    const s = assign.session
    if (!remove) {
      if (!assign.nurse) {
        showToast(MSG.pickNurse, 'warn')
        return
      }
      if (nurseByName(assign.nurse)?.leave) {
        showToast(MSG.onLeave, 'error')
        return
      }
    }
    const next = { ...overrides, [s.key]: { nurse: remove ? '' : assign.nurse, remarks: assign.remarks.trim() } }
    writeOverrides(next)
    setOverrides(next)
    setAssign(null)
    showToast(fill(remove ? MSG.removed : MSG.saved, { name: s.patient }), remove ? 'info' : 'ok')
  }

  /* ---------- Vitals ---------- */
  const openVitals = (s) => setVitalModal({ session: s, form: blankVital() })

  const setVital = (key, value) =>
    setVitalModal((m) => ({ ...m, form: { ...m.form, [key]: key === 'stage' ? value : numeric(value) } }))

  const saveVitals = () => {
    const { session: s, form } = vitalModal
    if (!form.bpSys || !form.bpDia || !form.pulse) {
      showToast(MSG.vitalsRequired, 'warn')
      return
    }
    const reading = { ...form, at: nowText(), by: s.nurse || '-' }
    const next = { ...vitals, [s.key]: [reading, ...(vitals[s.key] || [])] }
    writeVitals(next)
    setVitals(next)
    setVitalModal((m) => ({ ...m, form: blankVital() }))
    showToast(fill(MSG.vitalsSaved, { stage: form.stage, name: s.patient }))
  }

  /* ---------- Print roster (PDF) ---------- */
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
        headStyles: { fillColor: [22, 32, 46], textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
        styles: { fontSize: 7.5, cellPadding: 3.5, lineColor: [227, 220, 208], lineWidth: 0.5 },
        margin: { left: 36, right: 36, bottom: 60 },
      })
      return doc.lastAutoTable.finalY + 22
    }

    let y = table(
      `${REPORT.sessions} · ${fill(SESSIONS_CARD.shift, { shift: loaded.shift })}`,
      128,
      SESSIONS_CARD.printColumns,
      shown.map((s) => [s.time, s.mr, s.patient, s.dialysis, s.doctor, s.bed, s.machine, s.nurse || '-', s.nurse ? SESSIONS_CARD.assigned : SESSIONS_CARD.pending]),
      SESSIONS_CARD.empty,
    )
    y = table(
      REPORT.board,
      y,
      REPORT.boardCols,
      board.map((n) => [n.name, n.emp, n.designation, n.department, n.shift, n.phone, BOARD.status[nurseStatus(n)], loadOf(n.name)]),
      BOARD.empty,
    )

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
          <span className={styles.label}>{FILTERS.assignment}</span>
          <select className={styles.input} value={filters.assignment} onChange={(e) => setFilter('assignment', e.target.value)}>
            {ASSIGNMENTS.map((a) => (
              <option key={a.key} value={a.key}>{a.label}</option>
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
            <span className={styles.statSub}>{fill(s.sub, subValues)}</span>
          </div>
        ))}
      </div>

      <div className={styles.cols}>
        {/* ---------- Patient nursing coverage ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('bed', styles.iconSm)}</span>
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
                      <td className={styles.td}>{s.doctor}</td>
                      <td className={styles.td}>{s.bed}</td>
                      <td className={styles.td}>{s.machine}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{s.nurse || <span className={styles.pending}>-</span>}</td>
                      <td className={styles.td}>
                        <span className={`${styles.pill} ${s.nurse ? styles.pill_AVAILABLE : styles.pill_MISMATCH}`}>
                          {s.nurse ? SESSIONS_CARD.assigned : SESSIONS_CARD.pending}
                        </span>
                      </td>
                      <td className={styles.td}>
                        <button type="button" className={`${styles.smallBtn} ${styles.vitalsBtn}`} onClick={() => openVitals(s)}>
                          {icon('heart', styles.iconXs)}
                          {SESSIONS_CARD.vitals}
                          {vitals[s.key]?.length > 0 && <span className={styles.vitalsCount}>{vitals[s.key].length}</span>}
                        </button>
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

        {/* ---------- Nursing duty board ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('users', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{BOARD.title}</h2>
            <span className={styles.countTag}>{fill(BOARD.count, { n: board.length })}</span>
          </div>
          <div className={styles.directory}>
            {board.length === 0 ? (
              <p className={styles.empty}>{BOARD.empty}</p>
            ) : (
              board.map((n) => {
                const st = nurseStatus(n)
                return (
                  <div key={n.id} className={`${styles.nurseCard} ${styles[`nurse_${st}`]}`}>
                    <div className={styles.docTop}>
                      <span className={styles.avatar}>{initials(n.name)}</span>
                      <div className={styles.docText}>
                        <strong className={styles.docName}>{n.name}</strong>
                        <span className={styles.docSpec}>{`${n.emp} · ${n.designation}`}</span>
                      </div>
                    </div>
                    <div className={styles.nurseMid}>
                      <span className={`${styles.pill} ${styles[`pill_${st}`]}`}>{BOARD.status[st]}</span>
                      <span className={styles.load}>
                        {BOARD.load} <strong>{loadOf(n.name)}</strong>
                      </span>
                    </div>
                    <span className={styles.nurseFoot}>
                      {`${n.department} · ${fill(BOARD.shift, { shift: n.shift })} · ${n.phone}`}
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </section>
      </div>

      {/* ---------- Assign nurse popup ---------- */}
      {assign && (
        <div className={styles.overlay} onClick={() => setAssign(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <div className={styles.modalTitles}>
                <h2 className={styles.modalTitle}>
                  <span className={styles.modalIcon}>{icon('nurse')}</span>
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
                  <span className={styles.label}>{ASSIGN.doctor}</span>
                  <input className={styles.input} value={assign.session.doctor || '-'} readOnly />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ASSIGN.nurse}</span>
                  <select className={styles.input} value={assign.nurse} onChange={(e) => setAssign((a) => ({ ...a, nurse: e.target.value }))}>
                    <option value="">{ASSIGN.pick}</option>
                    {NURSES.map((n) => {
                      const st = nurseStatus(n)
                      const note = st === 'LEAVE' ? ` · ${ASSIGN.leave}` : st === 'MISMATCH' ? ` · ${ASSIGN.mismatch}` : ''
                      return (
                        <option key={n.id} value={n.name} disabled={st === 'LEAVE'}>
                          {`${n.name} (${n.emp})${note}`}
                        </option>
                      )
                    })}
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
                {assign.session.nurse && (
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => saveAssign(true)}>
                    {icon('unlink', styles.iconSm)}
                    {ASSIGN.remove}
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

      {/* ---------- Vitals popup ---------- */}
      {vitalModal && (
        <div className={styles.overlay} onClick={() => setVitalModal(null)}>
          <div className={`${styles.modal} ${styles.modalWide}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <div className={styles.modalTitles}>
                <h2 className={styles.modalTitle}>
                  <span className={styles.modalIcon}>{icon('heart')}</span>
                  {VITALS.title}
                </h2>
                <span className={styles.modalSub}>{VITALS.subtitle}</span>
              </div>
              <button type="button" className={styles.closeBtn} aria-label={VITALS.close} onClick={() => setVitalModal(null)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.allocInfo}>
                <span>{`${vitalModal.session.time} · ${vitalModal.session.mr} · ${vitalModal.session.patient}`}</span>
                <span>{`${vitalModal.session.bed} · ${vitalModal.session.machine} · ${vitalModal.session.nurse || '-'}`}</span>
              </div>

              <div className={styles.vitalsGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>{VITALS.stage}</span>
                  <select className={styles.input} value={vitalModal.form.stage} onChange={(e) => setVital('stage', e.target.value)}>
                    {VITALS.stages.map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </label>
                {VITALS.fields.map((f) => (
                  <label key={f.key} className={styles.field}>
                    <span className={styles.label}>{f.label}</span>
                    <input className={styles.input} inputMode="decimal" value={vitalModal.form[f.key]} onChange={(e) => setVital(f.key, e.target.value)} />
                  </label>
                ))}
              </div>

              <h3 className={styles.subHead}>{VITALS.listTitle}</h3>
              <div className={`${styles.tableWrap} ${styles.vitalsTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {VITALS.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(vitals[vitalModal.session.key] || []).length === 0 ? (
                      <tr>
                        <td colSpan={VITALS.columns.length} className={styles.emptyCell}>{VITALS.empty}</td>
                      </tr>
                    ) : (
                      vitals[vitalModal.session.key].map((v, i) => (
                        <tr key={i} className={styles.tr}>
                          <td className={styles.td}>{v.at}</td>
                          <td className={styles.td}>
                            <span className={`${styles.stage} ${styles[`stage_${v.stage}`]}`}>{v.stage}</span>
                          </td>
                          <td className={styles.td}>{`${v.bpSys}/${v.bpDia}`}</td>
                          {['pulse', 'temp', 'resp', 'spo2', 'weight', 'pain', 'bloodFlow', 'venous', 'ufRate'].map((k) => (
                            <td key={k} className={styles.td}>{v[k] || '-'}</td>
                          ))}
                          <td className={styles.td}>{v.by}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.modalFoot}>
              <span className={styles.footInfo}>
                {icon('shield', styles.iconXs)}
                {VITALS.info}
              </span>
              <div className={styles.footBtns}>
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setVitalModal(null)}>{VITALS.close}</button>
                <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={saveVitals}>
                  {icon('save', styles.iconSm)}
                  {VITALS.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DialysisNursingAssignment
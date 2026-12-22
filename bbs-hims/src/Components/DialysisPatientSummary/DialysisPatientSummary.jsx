import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './DialysisPatientSummary.module.css'
import {
  PAGE, COUNTERS, ECG, SEARCH, BANNER, STATS, SECTIONS, PROFILE_FIELDS, REMARKS_LABEL,
  SESSION_COLS, VITAL_COLS, MEDICINE_COLS, CONSUMABLE_COLS, LOOKUP, REPORT, MONTHS, PATIENTS, ICONS,
} from './DialysisPatientSummaryData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowText = () => {
  const d = new Date()
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/* 2026-09-21 -> 21 Sept 2026 */
const fmtDate = (iso) => {
  if (!iso || iso === '-') return '-'
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`
}
/* 2026-08-22 12:47 -> 22 Aug 2026, 12:47 */
const fmtDateTime = (v) => (v ? `${fmtDate(v)}, ${v.slice(11, 16)}` : '-')

const cellText = (col, row) => {
  if (col.date) return fmtDate(row[col.key])
  if (col.dateTime) return fmtDateTime(row[col.key])
  return row[col.key] || '-'
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const matches = (p, q) => {
  const s = q.trim().toLowerCase()
  return !s || [p.mr, p.name, p.reg, p.phone].some((v) => v.toLowerCase().includes(s))
}

const byName = [...PATIENTS].sort((a, b) => a.name.localeCompare(b.name))

/* All sessions of all patients (for the header counters) */
const ALL_SESSIONS = PATIENTS.flatMap((p) => p.sessions)

/* ---------- Printed summary (PDF) ---------- */
const NAVY = [22, 32, 46]
const CORAL = [194, 65, 12]
const LINE = [227, 220, 208]
const HEAD = { fillColor: NAVY, textColor: 255, fontStyle: 'bold', fontSize: 7.5 }
const BASE = { fontSize: 7.5, cellPadding: 3.5, textColor: [30, 30, 30], lineColor: LINE, lineWidth: 0.5 }

const printSummary = (p) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()

  /* Top: logo, company, report title */
  try {
    doc.addImage(logo, 'PNG', 36, 30, 60, 24)
  } catch {
    /* logo could not be loaded: print without it */
  }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.setTextColor(...NAVY)
  doc.text(REPORT.company, 106, 46)
  doc.setFontSize(10.5)
  doc.setTextColor(20)
  doc.text(REPORT.title, 106, 62)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(70)
  doc.text(`${REPORT.printed} ${nowText()}`, W - 36, 46, { align: 'right' })
  doc.setDrawColor(...CORAL)
  doc.setLineWidth(1.5)
  doc.line(36, 74, W - 36, 74)

  /* Patient line */
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...NAVY)
  doc.text(`${p.mr} · ${p.name}`, 36, 94)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(70)
  doc.text(`${p.gender} / ${p.age} · ${p.service} · ${BANNER.consultant} ${p.nephrologist}   |   ${p.reg} · ${p.modality} · ${p.status}`, 36, 108)

  let y = 120
  const section = (title, head, body, empty) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...NAVY)
    if (y > H - 110) {
      doc.addPage()
      y = 40
    }
    doc.text(title.toUpperCase(), 36, y + 12)
    autoTable(doc, {
      startY: y + 18,
      head: head ? [head] : undefined,
      body: body.length ? body : [[{ content: empty, colSpan: head ? head.length : 4, styles: { halign: 'center', textColor: 120 } }]],
      theme: 'grid',
      headStyles: HEAD,
      styles: BASE,
      margin: { left: 36, right: 36, bottom: 60 },
    })
    y = doc.lastAutoTable.finalY + 8
  }

  /* Registration profile: label / value, two per row */
  const pairs = PROFILE_FIELDS.map((f) => [f.label.toUpperCase(), f.date ? fmtDate(p[f.key]) : p[f.key] || '-'])
  const profileRows = []
  for (let i = 0; i < pairs.length; i += 2) profileRows.push([...pairs[i], ...(pairs[i + 1] || ['', ''])])
  profileRows.push([REMARKS_LABEL.toUpperCase(), { content: p.remarks || '-', colSpan: 3 }])
  section(SECTIONS.profile.title, null, profileRows.map((r) => r.map((c, i) => (i % 2 === 0 && typeof c === 'string' ? { content: c, styles: { fontStyle: 'bold', textColor: 90, fillColor: [248, 245, 239] } } : c))), '')

  const rows = (cols, list) => list.map((r) => cols.map((c) => cellText(c, r)))
  const noteRows = (list) => list.map((n) => [fmtDateTime(n.at), n.type, n.text, `${n.by} · ${n.role}`])
  const NOTE_HEAD = ['Date / Time', 'Type', 'Note', 'Entered By']

  section(SECTIONS.sessions.title, SESSION_COLS.map((c) => c.label), rows(SESSION_COLS, p.sessions), SECTIONS.sessions.empty)
  section(SECTIONS.vitals.title, VITAL_COLS.map((c) => c.label.replace('₂', '2')), rows(VITAL_COLS, p.vitals), SECTIONS.vitals.empty)
  section(SECTIONS.doctorNotes.title, NOTE_HEAD, noteRows(p.doctorNotes), SECTIONS.doctorNotes.empty)
  section(SECTIONS.nursingNotes.title, NOTE_HEAD, noteRows(p.nursingNotes), SECTIONS.nursingNotes.empty)
  section(SECTIONS.medicines.title, MEDICINE_COLS.map((c) => c.label), rows(MEDICINE_COLS, p.medicines), SECTIONS.medicines.empty)
  section(SECTIONS.consumables.title, CONSUMABLE_COLS.map((c) => c.label), rows(CONSUMABLE_COLS, p.consumables), SECTIONS.consumables.empty)
  section(SECTIONS.otherNotes.title, NOTE_HEAD, noteRows(p.otherNotes), SECTIONS.otherNotes.empty)

  /* Footer on every page */
  const total = doc.getNumberOfPages()
  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i)
    doc.setDrawColor(...LINE)
    doc.setLineWidth(0.8)
    doc.line(36, H - 46, W - 36, H - 46)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(90)
    doc.text(REPORT.footer.replace('©', '(c)'), 36, H - 32)
    doc.text(REPORT.page.replace('{p}', i).replace('{n}', total), W - 36, H - 32, { align: 'right' })
  }

  window.open(doc.output('bloburl'), '_blank')
}

/* Dialysis Patient Summary (Wards > Clinical & EMR > Dialysis Patient Summary) */
const DialysisPatientSummary = () => {
  const [query, setQuery] = useState('')
  const [patient, setPatient] = useState(null)
  const [lookup, setLookup] = useState(false)
  const [lookupQuery, setLookupQuery] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Header counters: dialysis sessions (all patients) */
  const today = todayIso()
  const counts = {
    today: ALL_SESSIONS.filter((s) => s.date === today).length,
    month: ALL_SESSIONS.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).length,
    year: ALL_SESSIONS.filter((s) => s.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const openLookup = () => {
    setLookupQuery(query)
    setLookup(true)
  }

  const load = (p) => {
    setPatient(p)
    setQuery(p.mr)
    setLookup(false)
    showToast(SEARCH.loaded)
  }

  /* Open EMR: exact MR No or Dialysis Registration, otherwise the lookup */
  const openEmr = () => {
    const q = query.trim().toLowerCase()
    if (!q) {
      openLookup()
      return
    }
    const found = PATIENTS.find((p) => p.mr.toLowerCase() === q || p.reg.toLowerCase() === q)
    if (found) load(found)
    else showToast(SEARCH.notFound, 'error')
  }

  const print = () => {
    if (!patient) {
      showToast(SEARCH.selectFirst, 'error')
      return
    }
    printSummary(patient)
  }

  const statValue = (key) => (patient ? patient[key].length : 0)

  const cardHead = (sec) => (
    <div className={styles.cardHead}>
      <span className={styles.cardIcon}>{icon(sec.icon, styles.iconSm)}</span>
      <h2 className={styles.cardTitle}>{sec.title}</h2>
    </div>
  )

  /* Table card body (sessions, vitals, medicines, consumables) */
  const table = (cols, list, empty, tall) => (
    <div className={`${styles.tableWrap} ${tall ? styles.tableTall : ''}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key} className={styles.th}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.length === 0 ? (
            <tr>
              <td colSpan={cols.length} className={styles.emptyCell}>{empty}</td>
            </tr>
          ) : (
            list.map((r, i) => (
              <tr key={i} className={styles.tr}>
                {cols.map((c) => (
                  <td key={c.key} className={styles.td}>
                    {c.pill ? <span className={`${styles.stage} ${styles[`stage_${r[c.key]}`]}`}>{r[c.key]}</span> : cellText(c, r)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )

  /* Notes card body (doctor, nursing, other) */
  const notes = (list, empty) =>
    list.length === 0 ? (
      <p className={styles.empty}>{empty}</p>
    ) : (
      <div className={styles.notes}>
        {list.map((n, i) => (
          <div key={i} className={styles.note}>
            <div className={styles.noteTop}>
              <span className={styles.noteType}>{n.type}</span>
              <span className={styles.noteDate}>{fmtDateTime(n.at)}</span>
            </div>
            <p className={styles.noteText}>{n.text}</p>
            <span className={styles.noteBy}>
              {icon('user', styles.iconXs)}
              {n.by} · {n.role}
            </span>
          </div>
        ))}
      </div>
    )

  const list = patient || {}
  const lookupRows = byName.filter((p) => matches(p, lookupQuery))

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'error' ? 'xCircle' : 'checkCircle', styles.toastIcon)}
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

      <p className={styles.subtitle}>{PAGE.subtitle}</p>

      {/* ---------- Search bar ---------- */}
      <section className={styles.searchCard}>
        <div className={styles.searchBox}>
          <input
            className={styles.searchInput}
            placeholder={SEARCH.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && openEmr()}
          />
          <button type="button" className={styles.searchBtn} aria-label={SEARCH.lookup} title={SEARCH.lookup} onClick={openLookup}>
            {icon('search', styles.iconSm)}
          </button>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openEmr}>
          {icon('folder', styles.iconSm)}
          {SEARCH.open}
        </button>
        <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={print}>
          {icon('printer', styles.iconSm)}
          {SEARCH.print}
        </button>
      </section>

      {/* ---------- Selected patient ---------- */}
      <section className={styles.banner}>
        <span className={styles.bannerIcon}>{icon('user')}</span>
        <div className={styles.bannerText}>
          <strong className={styles.bannerName}>{patient ? `${patient.mr} · ${patient.name}` : BANNER.emptyTitle}</strong>
          <span className={styles.bannerSub}>
            {patient ? `${patient.gender} / ${patient.age} · ${patient.service} · ${BANNER.consultant} ${patient.nephrologist}` : BANNER.emptySub}
          </span>
        </div>
        {patient && (
          <div className={styles.bannerPills}>
            <span className={styles.tag}>{patient.reg}</span>
            <span className={styles.tag}>{patient.modality}</span>
            <span className={`${styles.tag} ${styles.tagGreen}`}>{patient.status}</span>
          </div>
        )}
      </section>

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={styles.stat}>
            <span className={styles.statIcon}>{icon(s.icon)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{statValue(s.key)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- Registration profile + sessions ---------- */}
      <div className={styles.cols}>
        <section className={styles.card}>
          {cardHead(SECTIONS.profile)}
          {patient ? (
            <div className={styles.profile}>
              {PROFILE_FIELDS.map((f) => (
                <div key={f.key} className={styles.info}>
                  <span className={styles.infoLabel}>{f.label}</span>
                  <span className={styles.infoValue}>{f.date ? fmtDate(patient[f.key]) : patient[f.key] || '-'}</span>
                </div>
              ))}
              <div className={`${styles.info} ${styles.infoWide}`}>
                <span className={styles.infoLabel}>{REMARKS_LABEL}</span>
                <span className={styles.infoText}>{patient.remarks || '-'}</span>
              </div>
            </div>
          ) : (
            <p className={styles.empty}>{SECTIONS.profile.empty}</p>
          )}
        </section>

        <section className={styles.card}>
          {cardHead(SECTIONS.sessions)}
          {table(SESSION_COLS, list.sessions || [], SECTIONS.sessions.empty, true)}
        </section>
      </div>

      {/* ---------- Vitals ---------- */}
      <section className={styles.card}>
        {cardHead(SECTIONS.vitals)}
        {table(VITAL_COLS, list.vitals || [], SECTIONS.vitals.empty)}
      </section>

      {/* ---------- Doctor + nursing notes ---------- */}
      <div className={styles.cols}>
        <section className={styles.card}>
          {cardHead(SECTIONS.doctorNotes)}
          {notes(list.doctorNotes || [], SECTIONS.doctorNotes.empty)}
        </section>
        <section className={styles.card}>
          {cardHead(SECTIONS.nursingNotes)}
          {notes(list.nursingNotes || [], SECTIONS.nursingNotes.empty)}
        </section>
      </div>

      {/* ---------- Medicines + consumables ---------- */}
      <div className={styles.cols}>
        <section className={styles.card}>
          {cardHead(SECTIONS.medicines)}
          {table(MEDICINE_COLS, list.medicines || [], SECTIONS.medicines.empty)}
        </section>
        <section className={styles.card}>
          {cardHead(SECTIONS.consumables)}
          {table(CONSUMABLE_COLS, list.consumables || [], SECTIONS.consumables.empty)}
        </section>
      </div>

      {/* ---------- Other clinical notes ---------- */}
      <section className={styles.card}>
        {cardHead(SECTIONS.otherNotes)}
        {notes(list.otherNotes || [], SECTIONS.otherNotes.empty)}
      </section>

      {/* ---------- Patient lookup popup ---------- */}
      {lookup && (
        <div className={styles.overlay} onClick={() => setLookup(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <div className={styles.modalTitles}>
                <h2 className={styles.modalTitle}>
                  <span className={styles.modalIcon}>{icon('folder')}</span>
                  {LOOKUP.title}
                </h2>
                <span className={styles.modalSub}>{LOOKUP.subtitle}</span>
              </div>
              <button type="button" className={styles.closeBtn} aria-label={LOOKUP.close} onClick={() => setLookup(false)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.lookupBar}>
                <div className={styles.searchBox}>
                  <input
                    className={styles.searchInput}
                    placeholder={LOOKUP.placeholder}
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    autoFocus
                  />
                  <span className={styles.searchBtn}>{icon('search', styles.iconSm)}</span>
                </div>
                <span className={styles.countPill}>
                  {icon('users', styles.iconSm)}
                  {LOOKUP.count.replace('{n}', lookupRows.length)}
                </span>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {LOOKUP.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lookupRows.length === 0 ? (
                      <tr>
                        <td colSpan={LOOKUP.columns.length} className={styles.emptyCell}>{LOOKUP.empty}</td>
                      </tr>
                    ) : (
                      lookupRows.map((p) => (
                        <tr key={p.mr} className={`${styles.tr} ${styles.lookupRow} ${patient?.mr === p.mr ? styles.lookupActive : ''}`} onClick={() => load(p)}>
                          <td className={styles.td}>
                            <button type="button" className={styles.openBtn} aria-label={`${LOOKUP.columns[0]} ${p.name}`}>
                              {icon('folder', styles.iconSm)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.mr}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                          <td className={styles.td}>{`${p.gender} / ${p.age}`}</td>
                          <td className={styles.td}>{p.phone}</td>
                          <td className={styles.td}>{p.modality}</td>
                          <td className={styles.td}>{p.access}</td>
                          <td className={styles.td}>{p.reg}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.modalFoot}>
              <span className={styles.footInfo}>
                {icon('info', styles.iconXs)}
                {LOOKUP.info}
              </span>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setLookup(false)}>
                {LOOKUP.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DialysisPatientSummary
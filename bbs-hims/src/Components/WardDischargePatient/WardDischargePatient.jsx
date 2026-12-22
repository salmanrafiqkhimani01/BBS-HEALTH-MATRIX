import { useRef, useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './WardDischargePatient.module.css'
import { DISCHARGE, TYPES, CONDITIONS, NOTES, CLEARANCE, DOCTORS, STORE, SLIP, ICONS } from './WardDischargePatientData'

/* "2026-10-26T13:48" (local time) for the date/time box */
const localNow = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "2026-10-26T13:48" -> "26-Oct-2026 13:48" */
const showDate = (v) => {
  if (!v) return DISCHARGE.empty
  const [date, time = ''] = v.split('T')
  const [y, m, d] = date.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y} ${time.slice(0, 5)}`
}

/*
  bed         = the bed from Ward Management ({ id, ... })
  wardName    = name of the ward
  patient     = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  onDischarge = free the bed: onDischarge(bedRelease) (true = bed becomes available)
  onClose     = close the popup
  onToast     = show a message (msg, type)
*/
const WardDischargePatient = ({ bed, wardName, patient, onDischarge, onClose, onToast }) => {
  const [form, setForm] = useState(() => ({
    date: localNow(),
    type: TYPES[0],
    condition: CONDITIONS[0],
    ...Object.fromEntries(NOTES.map((n) => [n.key, ''])),
    approvedBy: DOCTORS.includes(patient.consultant) ? patient.consultant : '',
    preparedBy: '',
    terminal: '',
  }))
  const [checks, setChecks] = useState({})
  const [listening, setListening] = useState('')
  const recognition = useRef(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  /* ---------- Voice typing (one box at a time) ---------- */
  const stopMic = () => {
    if (recognition.current) recognition.current.stop()
  }

  const startMic = (key) => {
    stopMic()
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      onToast(DISCHARGE.micNotSupported, 'error')
      return
    }
    const rec = new Speech()
    rec.lang = DISCHARGE.micLang
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      const said = Array.from(e.results)
        .slice(e.resultIndex)
        .map((x) => x[0].transcript)
        .join(' ')
        .trim()
      if (said) {
        setForm((s) => {
          const now = s[key].trimEnd()
          return { ...s, [key]: now ? `${now} ${said}` : said }
        })
      }
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') onToast(DISCHARGE.micBlocked, 'error')
    }
    rec.onend = () => {
      setListening('')
      recognition.current = null
    }
    recognition.current = rec
    rec.start()
    setListening(key)
    onToast(DISCHARGE.micOn)
  }

  const close = () => {
    stopMic()
    onClose()
  }

  /* ---------- Save ---------- */
  const save = () => {
    const missing = CLEARANCE.find((c) => c.required && !checks[c.key])
    if (missing) {
      onToast(missing.required, 'error')
      return
    }
    if (!form.approvedBy) {
      onToast(DISCHARGE.approvalRequired, 'error')
      return
    }
    try {
      const old = JSON.parse(localStorage.getItem(STORE))
      const list = Array.isArray(old) ? old : []
      localStorage.setItem(STORE, JSON.stringify([...list, { ...form, checks, ipdNo: patient.ipdNo, bedId: bed.id }]))
    } catch {
      /* storage blocked: the discharge still happens */
    }
    stopMic()
    onToast(DISCHARGE.saved)
    onDischarge(!!checks.bedRelease)
  }

  /* ---------- Print Preview (PDF discharge slip) ---------- */
  const printSlip = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    doc.setProperties({ title: SLIP.file })
    const W = doc.internal.pageSize.getWidth()
    const M = 36
    const navy = [22, 32, 46]
    const coral = [194, 65, 12]
    const head = { fillColor: navy, textColor: 255, fontStyle: 'bold', fontSize: 8.5 }
    const base = { fontSize: 8.5, cellPadding: 4, textColor: [30, 30, 30], lineColor: [227, 220, 208], lineWidth: 0.5 }

    try {
      doc.addImage(logo, 'PNG', M, 34, 60, 30)
    } catch {
      /* logo could not be loaded: print without it */
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(...navy)
    doc.text(SLIP.company, M + 72, 52)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(90)
    doc.text(SLIP.city, M + 72, 68)
    doc.setFillColor(...navy)
    doc.rect(W - M - 170, 36, 170, 28, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(255)
    doc.text(SLIP.heading, W - M - 85, 54, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(60)
    doc.text(`${SLIP.printed} ${showDate(localNow())}`, W - M, 78, { align: 'right' })
    doc.setDrawColor(...coral)
    doc.setLineWidth(1.5)
    doc.line(M, 88, W - M, 88)

    const half = (W - 2 * M - 14) / 2
    autoTable(doc, {
      startY: 100,
      margin: { left: M },
      tableWidth: half,
      head: [[SLIP.patientInfo]],
      body: [
        `${SLIP.patient}: ${patient.name}`,
        `${SLIP.mrNo}: ${patient.mrNo}`,
        `${SLIP.ipdNo}: ${patient.ipdNo}`,
        `${SLIP.wardBed}: ${wardName} / ${bed.id}`,
        `${SLIP.consultant}: ${patient.consultant || DISCHARGE.empty}`,
      ].map((r) => [r]),
      theme: 'grid',
      headStyles: head,
      styles: base,
    })
    const leftEnd = doc.lastAutoTable.finalY
    autoTable(doc, {
      startY: 100,
      margin: { left: M + half + 14 },
      tableWidth: half,
      head: [[SLIP.dischargeInfo]],
      body: [
        `${DISCHARGE.date}: ${showDate(form.date)}`,
        `${DISCHARGE.type}: ${form.type}`,
        `${DISCHARGE.condition}: ${form.condition}`,
        `${DISCHARGE.approvedBy}: ${form.approvedBy || DISCHARGE.empty}`,
        `${DISCHARGE.preparedBy}: ${form.preparedBy || DISCHARGE.empty}`,
      ].map((r) => [r]),
      theme: 'grid',
      headStyles: head,
      styles: base,
    })

    autoTable(doc, {
      startY: Math.max(leftEnd, doc.lastAutoTable.finalY) + 14,
      margin: { left: M, right: M },
      head: [[{ content: SLIP.clinical, colSpan: 2 }]],
      body: NOTES.map((n) => [n.label, form[n.key] || DISCHARGE.empty]),
      theme: 'grid',
      headStyles: head,
      styles: base,
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 160 } },
    })

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 14,
      margin: { left: M, right: M },
      head: [[{ content: SLIP.clearance, colSpan: 2 }]],
      body: CLEARANCE.map((c) => [c.title, checks[c.key] ? SLIP.done : SLIP.pending]),
      theme: 'grid',
      headStyles: head,
      styles: base,
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 160 } },
    })

    doc.setFontSize(9)
    doc.setTextColor(60)
    doc.text(SLIP.signature, W - M, doc.lastAutoTable.finalY + 50, { align: 'right' })
    window.open(doc.output('bloburl'), '_blank')
  }

  /* ---------- Small pieces ---------- */
  const card = (iconName, title, body) => (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon(iconName)}</span>
        <h4 className={styles.cardTitle}>{title}</h4>
      </div>
      <div className={styles.cardBody}>{body}</div>
    </section>
  )

  const field = (label, control, cls = '') => (
    <label className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  const select = (key, options) => (
    <select className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  const noteBox = (n) => {
    const on = listening === n.key
    return (
      <div key={n.key} className={`${styles.field} ${n.wide ? styles.spanAll : ''}`}>
        <span className={styles.label}>{n.label}</span>
        <div className={styles.micWrap}>
          <textarea className={`${styles.input} ${styles.textarea}`} value={form[n.key]} placeholder={n.ph} onChange={(e) => set(n.key, e.target.value)} />
          <button
            type="button"
            className={`${styles.micBtn} ${on ? styles.micOn : ''}`}
            aria-label={on ? DISCHARGE.micStop : DISCHARGE.micStart}
            title={on ? DISCHARGE.micStop : DISCHARGE.micStart}
            onClick={() => (on ? stopMic() : startMic(n.key))}
          >
            {on ? <span className={styles.stopSquare} /> : icon('mic')}
          </button>
        </div>
      </div>
    )
  }

  const chips = [
    [DISCHARGE.chips.ipd, patient.ipdNo],
    [DISCHARGE.chips.mr, patient.mrNo],
    [DISCHARGE.chips.bed, bed.id],
    [DISCHARGE.chips.consultant, patient.consultant],
  ]

  return (
    <div className={styles.overlay} onClick={close}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('walk')}</span>
          <h3 className={styles.headTitle}>{DISCHARGE.title}</h3>
          <button type="button" className={styles.closeBtn} aria-label={DISCHARGE.close} onClick={close}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.scroll}>
          {/* ---------- Patient strip ---------- */}
          <div className={styles.strip}>
            <span className={styles.stripIcon}>{icon('userPlus', styles.iconLg)}</span>
            <div className={styles.stripText}>
              <strong className={styles.stripName}>{patient.name.toUpperCase()}</strong>
              <div className={styles.chips}>
                {chips.map(([label, value]) => (
                  <span key={label} className={styles.chip}>
                    {`${label} `}
                    <b>{value || DISCHARGE.empty}</b>
                  </span>
                ))}
              </div>
            </div>
            <span className={styles.activePill}>
              {icon('checkCircle', styles.iconSm)}
              {DISCHARGE.active}
            </span>
          </div>

          <div className={styles.body}>
            {/* ---------- Left: discharge details ---------- */}
            {card(
              'clipboard',
              DISCHARGE.detailsCard,
              <div className={styles.grid}>
                <div className={`${styles.grid3} ${styles.spanAll}`}>
                  {field(DISCHARGE.date, <input type="datetime-local" className={styles.input} value={form.date} onChange={(e) => set('date', e.target.value)} />)}
                  {field(DISCHARGE.type, select('type', TYPES))}
                  {field(DISCHARGE.condition, select('condition', CONDITIONS))}
                </div>
                {NOTES.map(noteBox)}
              </div>,
            )}

            {/* ---------- Right: clearance + approval ---------- */}
            <div className={styles.side}>
              {card(
                'list',
                DISCHARGE.clearanceCard,
                <div className={styles.checkList}>
                  {CLEARANCE.map((c) => {
                    const on = !!checks[c.key]
                    return (
                      <button
                        key={c.key}
                        type="button"
                        className={`${styles.checkTile} ${on ? styles.checkOn : ''}`}
                        onClick={() => setChecks((s) => ({ ...s, [c.key]: !s[c.key] }))}
                      >
                        <span className={styles.checkBox}>{on && icon('check', styles.iconSm)}</span>
                        <span className={styles.checkText}>
                          <strong>{c.title}</strong>
                          <span>{c.sub}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>,
              )}

              {card(
                'doctor',
                DISCHARGE.approvalCard,
                <div className={styles.stack}>
                  {field(
                    DISCHARGE.approvedBy,
                    <select className={styles.input} value={form.approvedBy} onChange={(e) => set('approvedBy', e.target.value)}>
                      <option value="">{DISCHARGE.approvedPh}</option>
                      {DOCTORS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>,
                  )}
                  {field(DISCHARGE.preparedBy, <input className={`${styles.input} ${styles.readOnly}`} value={form.preparedBy} readOnly />)}
                  {field(DISCHARGE.terminal, <input className={`${styles.input} ${styles.readOnly}`} value={form.terminal} readOnly />)}
                </div>,
              )}
            </div>
          </div>
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={close}>
            {icon('close')}
            {DISCHARGE.cancel}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={printSlip}>
            {icon('printer')}
            {DISCHARGE.print}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
            {icon('save')}
            {DISCHARGE.save}
          </button>
        </div>
        <div className={styles.brand}>{DISCHARGE.brand}</div>
      </div>
    </div>
  )
}

export default WardDischargePatient
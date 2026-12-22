import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './AnesthesiaRecord.module.css'
import { PAGE, COUNTERS, ECG, FORM, SECTIONS, PRINT, STORE, PATIENTS, ICONS } from './AnesthesiaRecordData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Every field starts with the first option (selects) or empty */
const blankForm = () => {
  const form = { caseNo: FORM.caseNo, mrNo: '' }
  SECTIONS.forEach((s) =>
    s.fields.forEach((f) => {
      form[f.key] = f.options ? f.options[0] : ''
    }),
  )
  return form
}

/* Finalized records kept in the browser */
const readList = () => {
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

/* Anesthesia Record Form (Wards > O.T Services > Anesthesia Record) */
const AnesthesiaRecord = () => {
  const [form, setForm] = useState(blankForm)
  const [list, setList] = useState(readList)
  const [toast, setToast] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Header counters: finalized records (by save date) */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* The patient whose MR Number was typed (name and age/sex fill in) */
  const patient = PATIENTS.find((p) => p.mrNo === form.mrNo.trim())

  const valueOf = (f) => {
    if (f.key === 'patientName') return patient ? patient.name : ''
    if (f.key === 'ageSex') return patient ? patient.ageSex : ''
    return form[f.key]
  }

  const finalize = () => {
    if (!patient) {
      showToast(FORM.noPatient, 'error')
      return
    }
    const next = [...readList().filter((r) => r.caseNo !== form.caseNo), { ...form, date: today }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    showToast(FORM.saved)
  }

  const discard = () => {
    setForm(blankForm())
    showToast(FORM.discarded, 'info')
  }

  /* ---------- Print record (PDF) ---------- */
  const printRecord = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    doc.setProperties({ title: PRINT.file })
    const W = doc.internal.pageSize.getWidth()
    try {
      doc.addImage(logo, 'PNG', 36, 30, 60, 24)
    } catch {
      /* logo could not be loaded: print without it */
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(22, 32, 46)
    doc.text(PRINT.company, 106, 46)
    doc.setFontSize(11)
    doc.text(PRINT.heading, 106, 64)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(`${FORM.caseLabel} ${form.caseNo}`, W - 36, 46, { align: 'right' })
    doc.setDrawColor(194, 65, 12)
    doc.setLineWidth(1.5)
    doc.line(36, 78, W - 36, 78)

    let y = 90
    SECTIONS.forEach((s) => {
      autoTable(doc, {
        startY: y,
        margin: { left: 36, right: 36 },
        head: [[{ content: s.title, colSpan: 2 }]],
        body: [...(s.mr ? [[FORM.mr, form.mrNo || PRINT.dash]] : []), ...s.fields.map((f) => [f.label, valueOf(f) || PRINT.dash])],
        theme: 'grid',
        headStyles: { fillColor: [22, 32, 46], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
        styles: { fontSize: 8.5, cellPadding: 3.5, lineColor: [227, 220, 208], lineWidth: 0.5 },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 170 } },
      })
      y = doc.lastAutoTable.finalY + 10
    })
    window.open(doc.output('bloburl'), '_blank')
  }

  const control = (f) => {
    const value = valueOf(f)
    if (f.readOnly) return <input className={`${styles.input} ${styles.readOnly}`} value={value} readOnly />
    if (f.options) {
      return (
        <select className={styles.input} value={value} onChange={(e) => set(f.key, e.target.value)}>
          {f.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )
    }
    return <input className={styles.input} type={f.type || 'text'} value={value} placeholder={f.ph} onChange={(e) => set(f.key, e.target.value)} />
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'error' ? 'x' : 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Anesthesia record form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('file')}</span>
          <h2 className={styles.cardTitle}>{FORM.title}</h2>
          <label className={styles.caseNo}>
            {FORM.caseLabel}
            <input className={`${styles.input} ${styles.caseInput}`} value={form.caseNo} onChange={(e) => set('caseNo', e.target.value)} />
          </label>
        </div>

        <div className={styles.cardBody}>
          {SECTIONS.map((s) => (
            <div key={s.title} className={styles.section}>
              <h3 className={styles.sectionHead}>
                {icon(s.icon, styles.iconSm)}
                {s.title}
              </h3>
              <div className={styles.grid}>
                {s.mr && (
                  <label className={`${styles.field} ${styles.span1}`}>
                    <span className={styles.label}>{FORM.mr}</span>
                    <input className={styles.input} value={form.mrNo} placeholder={FORM.mrPh} list="anesthesia-mr" onChange={(e) => set('mrNo', e.target.value)} />
                    <datalist id="anesthesia-mr">
                      {PATIENTS.map((p) => (
                        <option key={p.mrNo} value={p.mrNo}>{p.name}</option>
                      ))}
                    </datalist>
                  </label>
                )}
                {s.fields.map((f) => (
                  <label key={f.key} className={`${styles.field} ${styles[`span${f.span}`]}`}>
                    <span className={styles.label}>{f.label}</span>
                    {control(f)}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={discard}>
            {icon('close')}
            {FORM.discard}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={printRecord}>
            {icon('print')}
            {FORM.print}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={finalize}>
            {icon('save')}
            {FORM.finalize}
          </button>
        </div>
      </section>
    </div>
  )
}

export default AnesthesiaRecord
import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './RefundReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, TYPES, FIELDS, BUTTONS, REPORT, PDF, CURRENCY, TOAST, RECORDS, ICONS } from './RefundReportData'

const RefundReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [toast, setToast] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  /* dd-mm-yyyy like the old report */
  const formatDate = (iso) => iso.split('-').reverse().join('-')
  const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const typeRecords = RECORDS.filter((r) => type === 'all' || r.type === type)
  const sum = (list) => list.reduce((s, r) => s + r.amount, 0)

  const today = todayIso()
  const counts = {
    today: sum(typeRecords.filter((r) => r.date === today)),
    month: sum(typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7))),
    year: sum(typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4))),
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const reset = () => {
    setType(TYPES[0].key)
    setForm({ fromDate: todayIso(), toDate: todayIso() })
    showToast(TOAST.reset)
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's REFUND_REPORT) */
  const preview = () => {
    const rows = typeRecords.filter((r) => r.date >= form.fromDate && r.date <= form.toDate)

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header: logo, company, title, range */
    doc.setDrawColor(...colors.coral)
    doc.setLineWidth(1.5)
    doc.roundedRect(margin, margin, 62, 30, 4, 4)
    doc.setTextColor(...colors.navy)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.logo)
    doc.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })
    const tx = margin + 76
    doc.setFontSize(sizes.company)
    doc.text(REPORT.company, tx, margin + 18)
    doc.setFontSize(sizes.title)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.title, tx, margin + 36)
    doc.setFontSize(sizes.info)
    doc.setTextColor(...colors.navy)
    doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)}     ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 54)

    /* Refunds table with GRAND TOTAL row */
    const cols = REPORT.columns
    const amountCol = cols.findIndex((c) => c.money)
    const cell = (c, r, i) => {
      if (c.key === 'sNo') return String(i + 1)
      if (c.key === 'date') return formatDate(r.date)
      if (c.key === 'doctor') return r.doctor ? `${REPORT.doctorPrefix} ${r.doctor}` : ''
      if (c.money) return money(r.amount)
      return r[c.key]
    }

    autoTable(doc, {
      startY: margin + 64,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body: rows.length ? rows.map((r, i) => cols.map((c) => cell(c, r, i))) : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]],
      foot: rows.length ? [cols.map((c, i) => (i === amountCol - 1 ? REPORT.grandTotal : i === amountCol ? money(sum(rows)) : ''))] : [],
      showFoot: 'lastPage',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'top' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream, halign: 'center', valign: 'middle' },
      footStyles: { fillColor: colors.tint, textColor: colors.navy, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.line, halign: 'right', minCellHeight: 20, valign: 'middle' },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.money ? 'right' : c.align || 'left', cellWidth: c.width || 'auto' }])),
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin },
    })

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData)
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>

        <div className={styles.counters}>
          {COUNTERS.map((c) => (
            <div key={c.key} className={styles.counter}>
              <span className={styles.counterLabel}>{c.label}</span>
              <span className={styles.counterValue}>{`${CURRENCY} ${counts[c.key].toLocaleString()}`}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Refund Report Filters ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('refund', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.innerBox}>
            <div className={styles.types}>
              {TYPES.map((t) => (
                <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                  {icon(t.icon)}
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`${styles.innerBox} ${styles.formGrid}`}>
            {FIELDS.map((f) => (
              <label key={f.name} className={styles.field}>
                <span className={styles.label}>{f.label}</span>
                <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={form[f.name]} onChange={handleForm} />
              </label>
            ))}
          </div>

          <div className={styles.btnRow}>
            <button type="button" className={styles.resetBtn} onClick={reset}>
              {icon('reset')}
              {BUTTONS.reset}
            </button>
            <button type="button" className={styles.previewBtn} onClick={preview}>
              {icon('eye')}
              {BUTTONS.preview}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default RefundReport
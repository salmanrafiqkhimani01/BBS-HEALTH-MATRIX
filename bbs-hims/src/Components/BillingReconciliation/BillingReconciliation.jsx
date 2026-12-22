import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './BillingReconciliation.module.css'
import { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, PATIENT_TYPES, FIELDS, BUTTONS, REPORT, PDF, CURRENCY, TOAST, MONTHS, RECORDS, ICONS } from './BillingReconciliationData'

const BillingReconciliation = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [patientType, setPatientType] = useState(PATIENT_TYPES[0].key)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [toast, setToast] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const num = (n) => n.toLocaleString()
  const money = (n) => (n < 0 ? `(${CURRENCY} ${num(-n)})` : `${CURRENCY} ${num(n)}`)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const netOf = (r) => r.netBilling - r.advance + r.refund
  const sum = (list, key) => list.reduce((s, r) => s + r[key], 0)

  const today = todayIso()
  const counts = {
    today: sum(RECORDS.filter((r) => r.date === today), 'netBilling'),
    month: sum(RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)), 'netBilling'),
    year: sum(RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)), 'netBilling'),
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's BILLING_RECONCILIATION) */
  const generate = () => {
    const match = PATIENT_TYPES.find((p) => p.key === patientType).match
    const rows = RECORDS.filter((r) => match.includes(r.type) && r.date >= form.fromDate && r.date <= form.toDate).map((r, i) => ({ ...r, sNo: i + 1, net: netOf(r) }))
    const totals = Object.fromEntries(['bill', 'discount', 'netBilling', 'advance', 'refund', 'net'].map((k) => [k, sum(rows, k)]))
    const summary = {
      refunded: totals.refund,
      extra: rows.filter((r) => r.net > 0).reduce((s, r) => s + r.net, 0),
      final: totals.net,
    }

    const dashDate = (iso) => {
      const [y, m, d] = iso.split('-')
      return `${d}-${MONTHS[Number(m) - 1]}-${y}`
    }
    const slashDate = (iso) => {
      const [y, m, d] = iso.split('-')
      return `${m}/${d}/${y}`
    }
    const bracket = (n) => (n ? `(${num(n)})` : '0')
    const cell = (c, r) => {
      if (c.date) return slashDate(r[c.key])
      if (c.bracket) return bracket(r[c.key])
      if (c.signed) return r[c.key].toFixed(2)
      if (c.money) return num(r[c.key])
      return String(r[c.key])
    }
    const now = new Date()

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page): logo, company, title, range | date, time */
    doc.setDrawColor(...colors.coral)
    doc.setLineWidth(1.5)
    doc.roundedRect(margin, margin, 62, 30, 4, 4)
    doc.setTextColor(...colors.navy)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.logo)
    doc.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })
    const tx = margin + 76
    doc.setFontSize(sizes.company)
    doc.text(REPORT.company, tx, margin + 16)
    doc.setFontSize(sizes.title)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.title, tx, margin + 34)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.info)
    doc.setTextColor(...colors.navy)
    doc.text(`${REPORT.fromLabel}${dashDate(form.fromDate)} ${REPORT.toLabel} ${dashDate(form.toDate)}`, tx, margin + 50)

    const rx = pageW - margin - PDF.rightBlock
    doc.text(`${REPORT.dateLabel}  ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, rx, margin + 18)
    doc.text(`${REPORT.timeLabel}  ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`, rx, margin + 34)

    /* Bills table with Grand Total row */
    const cols = REPORT.columns
    const nameIndex = cols.findIndex((c) => c.key === 'name')
    autoTable(doc, {
      startY: margin + 58,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body: rows.length ? rows.map((r) => cols.map((c) => cell(c, r))) : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]],
      foot: rows.length
        ? [cols.map((c, i) => {
            if (i === nameIndex) return REPORT.grandTotal
            return c.money ? cell(c, totals) : ''
          })]
        : [],
      showFoot: 'lastPage',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream, valign: 'middle' },
      footStyles: { fillColor: colors.tint, textColor: colors.navy, fontStyle: 'bold', fontSize: sizes.table, lineColor: colors.line },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.money ? 'right' : 'left', cellWidth: c.width || 'auto' }])),
      didParseCell: (data) => {
        if (data.section === 'head' && cols[data.column.index].money) data.cell.styles.halign = 'right'
        if (data.section === 'foot' && cols[data.column.index].money) data.cell.styles.halign = 'right'
      },
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin + 20 },
    })

    /* Summary box under the table */
    let y = doc.lastAutoTable.finalY + 18
    if (y + PDF.summaryHeight > pageH - margin - PDF.signSpace) {
      doc.addPage()
      y = margin + 10
    }
    const boxX = margin + PDF.summaryLeft
    const boxW = PDF.summaryWidth
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.block)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.summaryTitle, boxX + boxW / 2, y, { align: 'center' })
    autoTable(doc, {
      startY: y + 6,
      theme: 'plain',
      tableWidth: boxW,
      margin: { left: boxX },
      body: [
        ...REPORT.summary.map((s) => [s.label, s.bracket ? bracket(summary[s.key]) : num(summary[s.key])]),
        ['', ''],
        [{ content: REPORT.finalLabel, styles: { fillColor: colors.navy, textColor: colors.cream } }, { content: num(summary.final), styles: { fillColor: colors.navy, textColor: colors.cream } }],
      ],
      styles: { font, fontSize: sizes.table, fontStyle: 'bold', cellPadding: 5, textColor: colors.navy, lineColor: colors.line },
      columnStyles: { 1: { halign: 'right', cellWidth: 90 } },
      tableLineColor: colors.navy,
      tableLineWidth: 0.8,
    })

    /* Signatures at the bottom of the last page */
    doc.setPage(doc.getNumberOfPages())
    const signY = pageH - margin - 18
    const slot = (pageW - margin * 2) / REPORT.signatures.length
    REPORT.signatures.forEach((s, i) => {
      const cx = margin + slot * i + slot / 2
      doc.setDrawColor(...colors.navy)
      doc.setLineWidth(0.8)
      doc.line(cx - PDF.signWidth / 2, signY, cx + PDF.signWidth / 2, signY)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.sign)
      doc.setTextColor(...colors.navy)
      doc.text(s, cx, signY + 12, { align: 'center' })
    })

    /* Page number on every page (top right, under the time) */
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, rx, margin + 50)
    }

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
              <span className={styles.counterValue}>{money(counts[c.key])}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Daily Billing Reconciliation Statement form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('scale', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.innerBox}>
            <div className={styles.switchBox}>
              <span className={styles.label}>{TYPE_LABEL}</span>
              <div className={styles.types}>
                {PATIENT_TYPES.map((t) => (
                  <button key={t.key} type="button" className={`${styles.typeBtn} ${patientType === t.key ? styles.typeActive : ''}`} onClick={() => setPatientType(t.key)}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formGrid}>
              {FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <button type="button" className={styles.generateBtn} onClick={generate}>
                {icon('report')}
                {BUTTONS.generate}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default BillingReconciliation
import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './OpdWardReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, RANGE, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './OpdWardReportData'

const OpdWardReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [toast, setToast] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.date === today).length,
    month: RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* Builds the PDF report and opens it in a new tab */
  const preview = () => {
    const rows = RECORDS.filter((r) => (!form.fromDate || r.date >= form.fromDate) && (!form.toDate || r.date <= form.toDate))
      .sort((x, y) => `${x.date}${x.time}`.localeCompare(`${y.date}${y.time}`))
      .map((r, i) => ({ ...r, sNo: i + 1 }))
    const totals = {
      patients: rows.length,
      male: rows.filter((r) => r.gender === 'Male').length,
      female: rows.filter((r) => r.gender === 'Female').length,
    }

    const cols = REPORT.columns
    const time12 = (t) => {
      const [h, m] = t.split(':').map(Number)
      return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
    }
    const cell = (c, r) => (c.dateTime ? `${formatDate(r.date)} ${time12(r.time)}` : String(r[c.key] ?? ''))
    const now = new Date()
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    const printDate = `${fullMonths[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`
    const printTime = time12(`${now.getHours()}:${now.getMinutes()}`)

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    autoTable(doc, {
      startY: PDF.tableTop,
      margin: { top: PDF.tableTop, left: margin, right: margin, bottom: margin + 16 },
      head: [cols.map((c) => c.label)],
      body: rows.length ? rows.map((r) => cols.map((c) => cell(c, r))) : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center', textColor: colors.muted } }]],
      theme: 'grid',
      rowPageBreak: 'avoid',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.navy },
      alternateRowStyles: { fillColor: colors.stripe },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.align || 'left', cellWidth: c.width || 'wrap' }])),
      didParseCell: (data) => {
        if (data.section === 'head') data.cell.styles.halign = cols[data.column.index].align || 'left'
      },
      didDrawCell: (data) => {
        if (data.section === 'head') {
          doc.setDrawColor(...colors.coral)
          doc.setLineWidth(1.5)
          doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height)
        }
      },
    })

    /* Totals box (bottom right) */
    if (rows.length) {
      let y = doc.lastAutoTable.finalY + 12
      if (y + REPORT.totals.length * 18 > pageH - margin - 16) {
        doc.addPage()
        y = PDF.tableTop
      }
      autoTable(doc, {
        startY: y,
        margin: { top: PDF.tableTop, left: pageW - margin - PDF.totalsWidth, right: margin },
        tableWidth: PDF.totalsWidth,
        body: REPORT.totals.map((t) => [t.label, String(totals[t.key])]),
        theme: 'grid',
        styles: { font, fontSize: sizes.table + 0.5, fontStyle: 'bold', cellPadding: 5, textColor: colors.navy, fillColor: colors.tint, lineColor: colors.line, lineWidth: 0.5 },
        columnStyles: { 0: { fillColor: colors.navy, textColor: colors.cream }, 1: { halign: 'right' } },
      })
    }

    /* Header on every page */
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setDrawColor(...colors.coral)
      doc.setLineWidth(1.5)
      doc.roundedRect(margin, margin, 62, 30, 4, 4)
      doc.setTextColor(...colors.navy)
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.logo)
      doc.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })

      const tx = margin + 76
      doc.setFontSize(sizes.company)
      doc.text(REPORT.company, tx, margin + 12)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.city)
      doc.text(REPORT.city, tx, margin + 25)
      doc.setFont(font, 'bold')
      doc.setTextColor(...colors.coral)
      doc.setFontSize(sizes.title)
      doc.text(REPORT.title, tx, margin + 40)
      doc.setTextColor(...colors.navy)
      doc.setFontSize(sizes.range)
      doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)}     ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 54)

      const lx = pageW - margin - 120
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      ;[`${REPORT.dateLabel} ${printDate}`, `${REPORT.timeLabel}  ${printTime}`, `${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`].forEach((t, i) => doc.text(t, lx, margin + 8 + i * 12))

      doc.setDrawColor(...colors.navy)
      doc.setLineWidth(0.8)
      doc.line(margin, margin + 62, pageW - margin, margin + 62)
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
              <span className={styles.counterValue}>{counts[c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- O.P.D/WARD Detail form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('bed', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.rangeGrid}>
            {RANGE.map((r) => (
              <div key={r.name} className={styles.rangeBox}>
                <span className={styles.rangeTitle}>
                  {icon(r.icon, styles.rangeIcon)}
                  {r.title}
                </span>
                <label className={styles.field}>
                  <span className={styles.label}>{r.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name={r.name} value={form[r.name]} onChange={handleForm} />
                </label>
              </div>
            ))}
          </div>

          <button type="button" className={styles.previewBtn} onClick={preview}>
            {icon('eye')}
            {BUTTONS.preview}
          </button>
        </div>
      </section>
    </div>
  )
}

export default OpdWardReport
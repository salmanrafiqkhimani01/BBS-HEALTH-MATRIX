import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './RadiologySummary.module.css'
import { PAGE, COUNTERS, FORM_TITLE, HEAD, DATE_FIELDS, BUTTONS, DIALOG_TEXT, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './RadiologySummaryData'

const RadiologySummary = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [head, setHead] = useState('')
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [dropOpen, setDropOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(false)
  const [toast, setToast] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  /* 21-Jun-2026 (heading) and 17 Jul 2026 (table) like the old site */
  const formatDate = (iso, sep = '-') => {
    const [y, m, d] = iso.split('-')
    return [d, MONTHS[Number(m) - 1], y].join(sep)
  }

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.date === today).length,
    month: RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const handleForm = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  /* ---------- Radiology Head dropdown ---------- */
  const dropOptions = HEAD.options.filter((o) => o.name.toLowerCase().includes(query.trim().toLowerCase()))

  const pickHead = (name) => {
    setHead(name)
    setDropOpen(false)
    setQuery('')
  }

  const clearHead = (e) => {
    e.stopPropagation()
    setHead('')
  }

  /* ---------- PDF ---------- */
  const preview = () => {
    if (!head) {
      setDialog(true)
      return
    }
    const headInfo = HEAD.options.find((o) => o.name === head)

    /* One row per date + doctor */
    const groups = {}
    RECORDS.filter((r) => r.head === head && r.date >= form.fromDate && r.date <= form.toDate).forEach((r) => {
      const key = `${r.date}|${r.doctor}`
      if (!groups[key]) groups[key] = { date: r.date, doctor: r.doctor, opd: 0, total: 0 }
      groups[key].opd += r.opd
      groups[key].total += 1
    })
    const rows = Object.values(groups).sort((a, b) => a.date.localeCompare(b.date) || a.doctor.localeCompare(b.doctor))
    const totals = rows.reduce((t, r) => ({ opd: t.opd + r.opd, total: t.total + r.total }), { opd: 0, total: 0 })

    const { colors, sizes, margin, font } = PDF
    const cols = REPORT.columns
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header: logo, company, title, head and dates */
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
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.small)
    doc.setTextColor(...colors.muted)
    doc.text(REPORT.city, tx, margin + 30)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.title)
    doc.setTextColor(...colors.navy)
    doc.text(REPORT.title, tx, margin + 50)
    doc.setFontSize(sizes.head)
    doc.setTextColor(...colors.coral)
    doc.text(`${REPORT.headLabel} ${headInfo.name} (${headInfo.code})`, tx, margin + 66)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.info)
    doc.setTextColor(...colors.navy)
    doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)}   ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 81)

    const body = rows.length
      ? rows.map((r) => [formatDate(r.date, ' '), r.doctor, String(r.opd), String(r.total)])
      : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center', textColor: colors.coral } }]]

    autoTable(doc, {
      startY: margin + 96,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body,
      foot: rows.length ? [[{ content: REPORT.grandTotal, colSpan: 2, styles: { halign: 'right' } }, String(totals.opd), String(totals.total)]] : [],
      showFoot: 'lastPage',
      styles: { font, fontSize: sizes.table, cellPadding: 6, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.tableHead, lineColor: colors.cream },
      footStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.tableHead, lineColor: colors.cream, halign: 'center' },
      alternateRowStyles: { fillColor: colors.stripe },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.align, cellWidth: c.width || 'auto' }])),
      didParseCell: (data) => {
        const col = cols[data.column.index]
        if (data.section === 'head') data.cell.styles.halign = col.align
        if (data.section === 'body' && rows.length && (col.key === 'doctor' || col.key === 'total')) data.cell.styles.fontStyle = 'bold'
      },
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
              <span className={styles.counterValue}>{counts[c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Statement form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('summary', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.formGrid}>
            <div className={styles.field}>
              <span className={styles.label}>{HEAD.label}</span>
              <div className={styles.drop}>
                <button type="button" className={`${styles.input} ${styles.dropBtn} ${dropOpen ? styles.dropBtnOpen : ''}`} onClick={() => setDropOpen((o) => !o)}>
                  {head && (
                    <span className={styles.clearBtn} role="button" tabIndex={0} aria-label={HEAD.clear} onClick={clearHead}>
                      {icon('close', styles.clearIcon)}
                    </span>
                  )}
                  <span className={`${styles.dropValue} ${head ? '' : styles.placeholder}`}>{head || HEAD.placeholder}</span>
                  {icon('chevDown', `${styles.btnIcon} ${dropOpen ? styles.chevUp : ''}`)}
                </button>

                {dropOpen && (
                  <div className={styles.dropMenu}>
                    <div className={styles.dropSearch}>
                      {icon('search')}
                      <input className={styles.dropInput} type="text" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
                    </div>
                    <div className={styles.dropList}>
                      {dropOptions.length === 0 ? (
                        <span className={styles.dropEmpty}>{HEAD.noMatch}</span>
                      ) : (
                        dropOptions.map((o) => (
                          <button key={o.name} type="button" className={`${styles.dropItem} ${o.name === head ? styles.dropItemActive : ''}`} onClick={() => pickHead(o.name)}>
                            {o.name}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {DATE_FIELDS.map((f) => (
              <label key={f.name} className={styles.field}>
                <span className={styles.label}>{f.label}</span>
                <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={form[f.name]} onChange={handleForm} />
              </label>
            ))}
          </div>

          <button type="button" className={styles.previewBtn} onClick={preview}>
            {icon('pdf')}
            {BUTTONS.preview}
          </button>
        </div>
      </section>

      {/* ---------- Head Required dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.dialogIcon}>!</div>
            <h3 className={styles.dialogTitle}>{DIALOG_TEXT.title}</h3>
            <p className={styles.dialogText}>{DIALOG_TEXT.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(false)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RadiologySummary
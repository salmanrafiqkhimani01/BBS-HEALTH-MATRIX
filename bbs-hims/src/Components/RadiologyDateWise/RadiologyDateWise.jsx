import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './RadiologyDateWise.module.css'
import { PAGE, COUNTERS, FORM_TITLE, HEAD, DATE_FIELDS, BUTTONS, DIALOG_TEXT, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './RadiologyDateWiseData'

const RadiologyDateWise = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [head, setHead] = useState('')
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [dropOpen, setDropOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null)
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

  /* 21-Jun-2026 (heading) and 21-Jun (table column) like the old site */
  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }
  const dayLabel = (iso) => formatDate(iso).slice(0, 6)

  /* Every date from 'from' to 'to' (yyyy-mm-dd) */
  const datesBetween = (from, to) => {
    const list = []
    const [y, m, d] = from.split('-').map(Number)
    const day = new Date(Date.UTC(y, m - 1, d))
    while (day.toISOString().slice(0, 10) <= to) {
      list.push(day.toISOString().slice(0, 10))
      day.setUTCDate(day.getUTCDate() + 1)
    }
    return list
  }

  const opdRecords = RECORDS.filter((r) => r.opd)
  const today = todayIso()
  const counts = {
    today: opdRecords.filter((r) => r.date === today).length,
    month: opdRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: opdRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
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

  /* ---------- PDF (consultants down the side, one column per date) ---------- */
  const preview = () => {
    if (!head) {
      setDialog({ kind: 'warn', title: DIALOG_TEXT.headTitle, msg: DIALOG_TEXT.headMsg })
      return
    }
    const headInfo = HEAD.options.find((o) => o.name === head)
    const { fromDate, toDate } = form
    const work = opdRecords.filter((r) => r.head === head && r.date >= fromDate && r.date <= toDate)

    if (!work.length || fromDate > toDate) {
      const msg = DIALOG_TEXT.errorMsg.replace('{code}', headInfo.code).replace('{from}', formatDate(fromDate)).replace('{to}', formatDate(toDate))
      setDialog({ kind: 'error', title: DIALOG_TEXT.errorTitle, msg })
      return
    }

    const doctors = [...new Set(work.map((r) => r.doctor))].sort((a, b) => a.localeCompare(b))
    const countOf = (doctor, date) => work.filter((r) => r.doctor === doctor && r.date === date).length
    const dates = datesBetween(fromDate, toDate)
    const chunks = []
    for (let i = 0; i < dates.length; i += REPORT.daysPerPage) chunks.push(dates.slice(i, i + REPORT.daysPerPage))

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header: logo, company, title, head and dates (on every page) */
    const drawHeader = () => {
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
      doc.setFontSize(sizes.info)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.fromLabel} ${formatDate(fromDate)}     ${REPORT.toLabel} ${formatDate(toDate)}`, tx, margin + 81)
    }

    chunks.forEach((chunk, index) => {
      if (index > 0) doc.addPage()
      drawHeader()

      const body = doctors.map((doc_) => [doc_, ...chunk.map((d) => String(countOf(doc_, d)))])
      const foot = [REPORT.grandTotal, ...chunk.map((d) => String(doctors.reduce((t, doc_) => t + countOf(doc_, d), 0)))]
      const dayWidth = (pageW - margin * 2 - PDF.consultantWidth) / REPORT.daysPerPage

      autoTable(doc, {
        startY: margin + 96,
        theme: 'grid',
        head: [[REPORT.consultant, ...chunk.map(dayLabel)]],
        body,
        foot: [foot],
        showFoot: 'lastPage',
        styles: { font, fontSize: sizes.table, cellPadding: 6, halign: 'center', valign: 'middle', textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5 },
        headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.tableHead, lineColor: colors.cream },
        footStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.tableHead, lineColor: colors.cream },
        columnStyles: {
          0: { halign: 'left', fontStyle: 'bold', fillColor: colors.tint, cellWidth: PDF.consultantWidth },
          ...Object.fromEntries(chunk.map((d, i) => [i + 1, { cellWidth: dayWidth }])),
        },
        didParseCell: (data) => {
          if (data.section === 'head' && data.column.index === 0) data.cell.styles.halign = 'left'
          if (data.section === 'body' && data.column.index > 0 && data.cell.raw !== '0') {
            data.cell.styles.fontStyle = 'bold'
            data.cell.styles.textColor = colors.coral
          }
        },
        margin: { left: margin, right: margin, bottom: margin },
      })
    })

    /* Page number on every page (bottom right) */
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.small)
      doc.setTextColor(...colors.muted)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, pageW - margin, pageH - 20, { align: 'right' })
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    showToast(tab ? TOAST.ready : REPORT.popupBlocked)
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
          {icon('calendar', styles.barIcon)}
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

      {/* ---------- Head Required / Report Error dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${styles[`dialog_${dialog.kind}`]}`}>
              {dialog.kind === 'error' ? icon('close', styles.dialogX) : '!'}
            </div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RadiologyDateWise
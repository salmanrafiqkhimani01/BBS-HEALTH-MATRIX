import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './OpdCashCollection.module.css'
import { PAGE, COUNTERS, FORM_TITLE, TYPES, FIELDS, FROM_TIME, FILTER, SUMMARY_LABEL, BUTTONS, REPORT, PDF, CURRENCY, TOAST, MONTHS, RECORDS, ICONS } from './OpdCashCollectionData'

const OpdCashCollection = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }
  const nowTime = () => {
    const d = new Date()
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso(), fromTime: FROM_TIME, toTime: nowTime() })
  const [filterName, setFilterName] = useState(FILTER.all)
  const [dropOpen, setDropOpen] = useState(false)
  const [dropQuery, setDropQuery] = useState('')
  const [summaryOnly, setSummaryOnly] = useState(false)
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

  const money = (n) => `${CURRENCY} ${n.toLocaleString()}`

  const showToast = (msg, kind = 'ok') => {
    setToast({ msg, kind })
    setTimeout(() => setToast(null), 2500)
  }

  const typeRecords = RECORDS.filter((r) => type === 'all' || r.type === type)
  const sumNet = (list) => list.reduce((s, r) => s + r.amount, 0)

  const today = todayIso()
  const counts = {
    today: sumNet(typeRecords.filter((r) => r.date === today)),
    month: sumNet(typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7))),
    year: sumNet(typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4))),
  }

  const dropOptions = FILTER.options.filter((o) => o.toLowerCase().includes(dropQuery.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickFilter = (option) => {
    setFilterName(option)
    setDropOpen(false)
    setDropQuery('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's OPD_CASH_DETAIL_REPORT) */
  const preview = () => {
    const start = `${form.fromDate || '0000-01-01'}T${form.fromTime || '00:00'}`
    const end = `${form.toDate || '9999-12-31'}T${form.toTime || '23:59'}`
    const rows = typeRecords
      .filter((r) => {
        const at = `${r.date}T${r.time}`
        if (at < start || at > end) return false
        return filterName === FILTER.all || r.head === filterName
      })
      .map((r, i) => ({ ...r, sNo: i + 1, visitDate: r.date }))

    const heads = [...new Set(rows.map((r) => r.head))]
    const summary = heads.map((h, i) => {
      const list = rows.filter((r) => r.head === h)
      return { sNo: i + 1, head: h, count: list.length, amount: sumNet(list) }
    })

    const cols = summaryOnly ? REPORT.summaryColumns : REPORT.detailColumns
    const list = summaryOnly ? summary : rows
    const cell = (c, r) => {
      if (c.date) return r[c.key] ? formatDate(r[c.key]) : ''
      if (c.money) return Number(r[c.key]).toLocaleString()
      return String(r[c.key])
    }
    const align = (c) => (c.money ? 'right' : c.center ? 'center' : 'left')
    const now = new Date()
    const nowText = `${pad(now.getHours() % 12 || 12)}:${pad(now.getMinutes())} ${now.getHours() < 12 ? 'AM' : 'PM'}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Main table */
    const body = list.length
      ? list.map((r) => cols.map((c) => cell(c, r)))
      : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center', textColor: colors.muted } }]]

    autoTable(doc, {
      startY: PDF.tableTop,
      margin: { top: PDF.tableTop, left: margin, right: margin, bottom: margin },
      head: [cols.map((c) => c.label)],
      body,
      theme: 'grid',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5 },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.navy },
      alternateRowStyles: { fillColor: colors.stripe },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: align(c) }])),
      didParseCell: (data) => {
        if (data.section === 'head') data.cell.styles.halign = align(cols[data.column.index])
        if (data.section === 'body' && cols[data.column.index]?.key === 'status' && data.cell.raw === 'Refund') {
          data.cell.styles.textColor = colors.coral
          data.cell.styles.fontStyle = 'bold'
        }
      },
      didDrawCell: (data) => {
        if (data.section === 'head') {
          doc.setDrawColor(...colors.coral)
          doc.setLineWidth(1.5)
          doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height)
        }
      },
    })

    /* Grand Total box (bottom right) */
    let y = doc.lastAutoTable.finalY + 12
    if (y + PDF.signGap + 60 > pageH - margin) {
      doc.addPage()
      y = PDF.tableTop
    }
    autoTable(doc, {
      startY: y,
      margin: { top: PDF.tableTop, left: pageW - margin - PDF.totalWidth, right: margin },
      tableWidth: PDF.totalWidth,
      head: [[{ content: REPORT.grandTotal, colSpan: 2, styles: { halign: 'center' } }]],
      body: [[REPORT.totalAmount, sumNet(rows).toLocaleString()]],
      theme: 'grid',
      styles: { font, fontSize: sizes.table, fontStyle: 'bold', cellPadding: 5, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5 },
      headStyles: { fillColor: colors.navy, textColor: colors.cream },
      columnStyles: { 0: { fillColor: colors.navy, textColor: colors.cream }, 1: { halign: 'right' } },
    })

    /* Signature lines */
    const signY = doc.lastAutoTable.finalY + PDF.signGap
    const signW = (pageW - margin * 2 - 60) / REPORT.signatures.length
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.sign)
    doc.setDrawColor(...colors.navy)
    doc.setLineWidth(0.8)
    REPORT.signatures.forEach((s, i) => {
      const x = margin + i * (signW + 30)
      doc.line(x, signY, x + signW, signY)
      doc.text(s, x + signW / 2, signY + 14, { align: 'center' })
    })

    /* Header on every page (logo, company, title, range, Date / Time / Page) */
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
      doc.text(REPORT.company, tx, margin + 10)
      doc.setTextColor(...colors.coral)
      doc.setFontSize(sizes.title)
      doc.text(REPORT.titles[type], tx, margin + 27)
      doc.setTextColor(...colors.navy)
      doc.setFontSize(sizes.range)
      doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)} ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 42)

      const lx = pageW - margin - 120
      const vx = lx + 42
      doc.setFontSize(sizes.info)
      ;[
        [REPORT.dateLabel, formatDate(todayIso())],
        [REPORT.timeLabel, nowText],
        [REPORT.pageLabel, `${p} ${REPORT.pageOf} ${pages}`],
      ].forEach(([label, value], i) => {
        doc.text(label, lx, margin + 10 + i * 14)
        doc.text(value, vx, margin + 10 + i * 14)
      })
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked, 'warn')
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData, rows.length ? 'ok' : 'warn')
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={`${styles.toast} ${toast.kind === 'warn' ? styles.toastWarn : ''}`}>{toast.msg}</div>}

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

      <div className={styles.layout}>
        {/* ---------- Cash Collection Summaries form ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('list', styles.barIcon)}
            <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.types}>
              {TYPES.map((t) => (
                <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                  {icon(t.icon)}
                  {t.label}
                </button>
              ))}
            </div>

            <div className={styles.formGrid}>
              {FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type={f.type} name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <div className={styles.field}>
                <span className={styles.label}>{FILTER.label}</span>
                <div className={styles.drop}>
                  <button type="button" className={`${styles.input} ${styles.dropBtn} ${dropOpen ? styles.dropBtnOpen : ''}`} onClick={() => setDropOpen((o) => !o)}>
                    <span>{filterName}</span>
                    {icon('chevDown', `${styles.btnIcon} ${dropOpen ? styles.chevUp : ''}`)}
                  </button>

                  {dropOpen && (
                    <div className={styles.dropMenu}>
                      <div className={styles.dropSearch}>
                        {icon('search')}
                        <input className={styles.dropInput} type="text" value={dropQuery} onChange={(e) => setDropQuery(e.target.value)} autoFocus />
                      </div>
                      <div className={styles.dropList}>
                        {dropOptions.length === 0 ? (
                          <span className={styles.dropEmpty}>{FILTER.noMatch}</span>
                        ) : (
                          dropOptions.map((o) => (
                            <button key={o} type="button" className={`${styles.dropItem} ${o === filterName ? styles.dropItemActive : ''}`} onClick={() => pickFilter(o)}>
                              {o}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <label className={styles.checkRow}>
                <input className={styles.checkInput} type="checkbox" checked={summaryOnly} onChange={(e) => setSummaryOnly(e.target.checked)} />
                <span className={`${styles.checkBox} ${summaryOnly ? styles.checkBoxOn : ''}`}>{summaryOnly && icon('check', styles.checkIcon)}</span>
                <span className={styles.checkText}>{SUMMARY_LABEL}</span>
              </label>
            </div>

            <button type="button" className={styles.previewBtn} onClick={preview}>
              {icon('eye')}
              {BUTTONS.preview}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default OpdCashCollection
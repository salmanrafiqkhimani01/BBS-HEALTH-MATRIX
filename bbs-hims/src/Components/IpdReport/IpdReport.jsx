import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './IpdReport.module.css'
import { PAGE, COUNTERS, TYPES, FILTER_TITLE, FIELDS, DEFAULT_TIMES, SEARCH_LABEL, BUTTONS, TABLE, REPORT, PDF, MONTHS, RECORDS, ICONS } from './IpdReportData'

const IpdReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [filters, setFilters] = useState({ ...DEFAULT_TIMES, fromDate: todayIso(), toDate: todayIso(), search: '' })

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

  const cellText = (col, row) => {
    if (col.dateTime) return `${formatDate(row.date)} ${row.time}`
    if (col.date) return row[col.key] ? formatDate(row[col.key]) : '-'
    return row[col.key] || '-'
  }

  const typeRecords = RECORDS.filter((r) => type === 'all' || r.type === type)

  const today = todayIso()
  const counts = {
    today: typeRecords.filter((r) => r.date === today).length,
    month: typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const start = `${filters.fromDate || '0000-01-01'}T${filters.fromTime || '00:00'}`
  const end = `${filters.toDate || '9999-12-31'}T${filters.toTime || '23:59'}`

  const rows = typeRecords.filter((r) => {
    const at = `${r.date}T${r.time}`
    if (at < start || at > end) return false
    const q = filters.search.trim().toLowerCase()
    if (!q) return true
    return [r.ipdNo, r.mrNo, r.name, r.phone, r.address, r.ward].some((v) => v.toLowerCase().includes(q))
  })

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const downloadExcel = () => {
    const quote = (v) => `"${String(v).replace(/"/g, '""')}"`
    const lines = [
      TABLE.columns.map((c) => quote(c.label)).join(','),
      ...rows.map((r) => TABLE.columns.map((c) => quote(cellText(c, r))).join(',')),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${BUTTONS.fileName}-${type}-${filters.fromDate}-to-${filters.toDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's IPDReport) */
  const openPdf = () => {
    const time12 = (t) => {
      const [h, m] = (t || '00:00').split(':').map(Number)
      return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
    }
    const pdfCell = (col, row) => {
      if (col.dateTime) return `${formatDate(row.date)} ${time12(row.time)}`
      if (col.date) return row[col.key] ? formatDate(row[col.key]) : ''
      return row[col.key] || ''
    }
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const typeName = TYPES.find((t) => t.key === type).label
    const search = filters.search.trim() || REPORT.all

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page): logo, company, range, search + records */
    doc.setDrawColor(...colors.coral)
    doc.setLineWidth(1.5)
    doc.roundedRect(margin, margin, 62, 30, 4, 4)
    doc.setTextColor(...colors.navy)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.logo)
    doc.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })
    const tx = margin + 76
    doc.setFontSize(sizes.company)
    doc.text(REPORT.company, tx, margin + 20)
    doc.setFontSize(sizes.info)
    doc.text(
      `${REPORT.fromLabel} ${formatDate(filters.fromDate)} ${time12(filters.fromTime)}     ${REPORT.toLabel} ${formatDate(filters.toDate)} ${time12(filters.toTime)}     ${REPORT.typeLabel} ${typeName}`,
      tx,
      margin + 42,
    )
    doc.setFont(font, 'normal')
    doc.text(`${REPORT.searchLabel} ${search}     ${REPORT.recordsLabel} ${rows.length}`, tx, margin + 58)

    /* Records table */
    autoTable(doc, {
      startY: margin + 74,
      theme: 'grid',
      head: [TABLE.columns.map((c) => c.label)],
      body: rows.length ? rows.map((r) => TABLE.columns.map((c) => pdfCell(c, r))) : [[{ content: TABLE.empty, colSpan: TABLE.columns.length, styles: { halign: 'center' } }]],
      styles: { font, fontSize: sizes.table, cellPadding: 3, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream },
      columnStyles: Object.fromEntries(TABLE.columns.map((c, i) => [i, { halign: c.key === 'age' ? 'right' : 'left', cellWidth: PDF.widths[c.key] || 'auto' }])),
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin + 20 },
    })

    /* Footer on every page: printed date/time (left) and page number (right) */
    const printed = `${REPORT.printedLabel} ${formatDate(nowIso)} ${pad(now.getHours())}:${pad(now.getMinutes())} ${now.getHours() < 12 ? 'AM' : 'PM'}`
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.footer)
      doc.setTextColor(...colors.muted)
      doc.text(printed, margin, pageH - margin)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, pageW - margin, pageH - margin, { align: 'right' })
    }

    /* If the browser blocks the new tab, download the PDF instead */
    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) doc.save(`${REPORT.tabTitle}.pdf`)
  }

  /* ---------- Render helpers ---------- */
  const cellClass = (col) => {
    if (col.mono || col.dateTime || col.date) return `${styles.td} ${styles.mono}`
    if (col.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  return (
    <div className={styles.page}>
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

      {/* ---------- Filters ---------- */}
      <section className={styles.card}>
        <div className={styles.typeRow}>
          <span className={styles.label}>{FILTER_TITLE}</span>
          <div className={styles.types}>
            {TYPES.map((t) => (
              <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                {icon(t.icon)}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.filterRow}>
          {FIELDS.map((f) => (
            <label key={f.name} className={styles.field}>
              <span className={styles.label}>{f.label}</span>
              <input className={`${styles.input} ${styles.inputMono}`} type={f.type} step={f.type === 'time' ? 1 : undefined} name={f.name} value={filters[f.name]} onChange={handleFilter} />
            </label>
          ))}
          <label className={styles.field}>
            <span className={styles.label}>{SEARCH_LABEL}</span>
            <input className={styles.input} type="text" name="search" value={filters.search} onChange={handleFilter} />
          </label>

          <div className={styles.btnGroup}>
            <button type="button" className={styles.printBtn} onClick={openPdf}>
              {icon('pdf')}
              {BUTTONS.pdf}
            </button>
            <button type="button" className={styles.excelBtn} onClick={downloadExcel}>
              {icon('excel')}
              {BUTTONS.excel}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Records table ---------- */}
      <section className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c.key} className={styles.th}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.empty}>{TABLE.empty}</td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={styles.row}>
                    {TABLE.columns.map((c) => (
                      <td key={c.key} className={cellClass(c)}>{cellText(c, r)}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default IpdReport
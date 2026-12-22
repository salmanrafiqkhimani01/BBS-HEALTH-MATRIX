import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './OpdCorporateReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, AREA_LABEL, AREAS, TYPE_LABEL, TYPES, FIELDS, TEXT_FIELDS, PANEL, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS } from './OpdCorporateReportData'

const OpdCorporateReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }
  const emptyForm = () => ({ fromDate: todayIso(), toDate: todayIso(), mrNo: '', letterNo: '' })

  const [area, setArea] = useState(AREAS[0].key)
  const [type, setType] = useState(TYPES[AREAS[0].key][0].key)
  const [form, setForm] = useState(emptyForm())
  const [panel, setPanel] = useState(PANEL.all)
  const [dropOpen, setDropOpen] = useState(false)
  const [dropQuery, setDropQuery] = useState('')
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const money = (n) => `${CURRENCY} ${n.toLocaleString()}`

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const payable = (r) => r.bill - r.discount
  const sumPayable = (list) => list.reduce((s, r) => s + payable(r), 0)

  const areaRecords = RECORDS.filter((r) => r.area === area)

  const today = todayIso()
  const counts = {
    today: sumPayable(areaRecords.filter((r) => r.date === today)),
    month: sumPayable(areaRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7))),
    year: sumPayable(areaRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4))),
  }

  const dropOptions = PANEL.options.filter((o) => o.toLowerCase().includes(dropQuery.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const pickArea = (key) => {
    setArea(key)
    setType(TYPES[key][0].key)
  }

  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickPanel = (option) => {
    setPanel(option)
    setDropOpen(false)
    setDropQuery('')
  }

  const clearPanel = (e) => {
    e.stopPropagation()
    setPanel('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's CORPORATE_REPORT) */
  const generate = () => {
    if (!panel) {
      setDialog({ kind: 'alert' })
      return
    }

    const mr = form.mrNo.trim().toLowerCase()
    const letter = form.letterNo.trim().toLowerCase()
    const rows = areaRecords
      .filter((r) => {
        if (r.type !== type) return false
        if (form.fromDate && r.date < form.fromDate) return false
        if (form.toDate && r.date > form.toDate) return false
        if (panel !== PANEL.all && r.panel !== panel) return false
        if (mr && !r.mrNo.toLowerCase().includes(mr)) return false
        return !letter || r.letterNo.toLowerCase().includes(letter)
      })
      .map((r) => ({ ...r, amount: payable(r) }))
            .sort((x, y) => x.date.localeCompare(y.date))

    const cols = REPORT.columns
    const shortDate = (iso) => {
      const [y, m, dd] = iso.split('-')
      return `${Number(dd)}-${MONTHS[Number(m) - 1]}-${y.slice(2)}`
    }
    const cell = (c, r) => {
      if (c.date) return shortDate(r[c.key])
      if (c.money) return Number(r[c.key]).toLocaleString()
      return String(r[c.key] ?? '')
    }
    const now = new Date()
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    const printDate = `${fullMonths[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`
    const printTime = `${now.getHours() % 12 || 12}:${pad(now.getMinutes())} ${now.getHours() < 12 ? 'am' : 'pm'}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

        /* Body: one list for the picked panel (All = every panel together), then its total */
    const body = []
    const totalRows = []
    if (rows.length) {
      const heading = panel === PANEL.all ? REPORT.allHeading : panel
      body.push([{ content: heading, colSpan: 5, styles: { halign: 'left', fontStyle: 'bold', lineWidth: { bottom: 1.2 }, lineColor: colors.navy } }, { content: '', colSpan: cols.length - 5 }])
      rows.forEach((r, i) => body.push(cols.map((c) => (c.key === 'sNo' ? String(i + 1) : cell(c, r)))))
      const bold = { fontStyle: 'bold', valign: 'top' }
      totalRows.push(body.length)
      body.push([
        { content: '', colSpan: 5 },
        { content: `${REPORT.groupTotal}    ${heading}`, colSpan: 3, styles: bold },
        { content: `${REPORT.patientsLabel}\n${rows.length}`, colSpan: 2, styles: { ...bold, halign: 'right' } },
        { content: `${REPORT.amountLabel}\n${rows.reduce((s, r) => s + r.amount, 0).toLocaleString()}`, styles: { ...bold, halign: 'right' } },
      ])
    }
    if (!body.length) body.push([{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center', textColor: colors.muted } }])

    autoTable(doc, {
      startY: PDF.tableTop,
      margin: { top: PDF.tableTop, left: margin, right: margin, bottom: PDF.bottomSpace + 10 },
      head: [cols.map((c) => c.label)],
      body,
      theme: 'plain',
      rowPageBreak: 'avoid',
      styles: { font, fontSize: sizes.table, cellPadding: { top: 3, bottom: 3, left: 3, right: 3 }, textColor: colors.navy, valign: 'middle' },
      headStyles: { fontStyle: 'bold', fontSize: sizes.head, lineWidth: { bottom: 1.2 }, lineColor: colors.coral },
            columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.align || 'left', cellWidth: 'wrap' }])),
      didParseCell: (data) => {
        if (data.section === 'head') data.cell.styles.halign = cols[data.column.index].align || 'left'
      },
      /* Panel total row: thin line on top (from "Total" to the right edge), thick line under the whole row */
      didDrawCell: (data) => {
        if (data.section !== 'body' || data.column.index !== 0 || !totalRows.includes(data.row.index)) return
        const left = data.cell.x + data.cell.width
        const right = pageW - margin
        const top = data.cell.y
        const bottom = data.cell.y + data.row.height
        doc.setDrawColor(...colors.navy)
        doc.setLineWidth(0.6)
        doc.line(left, top, right, top)
        doc.setLineWidth(1.5)
        doc.line(margin, bottom, right, bottom)
      },
    })

    /* Grand Total (double underline) */
    if (rows.length) {
      let y = doc.lastAutoTable.finalY + 26
      if (y > pageH - PDF.bottomSpace - 10) {
        doc.addPage()
        y = PDF.tableTop + 10
      }
      const total = rows.reduce((s, r) => s + r.amount, 0).toLocaleString()
      const right = pageW - margin
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.head)
      doc.setTextColor(...colors.navy)
      doc.text(REPORT.grandTotal, right - 120, y, { align: 'right' })
      doc.text(total, right, y, { align: 'right' })
      doc.setDrawColor(...colors.navy)
      doc.setLineWidth(0.8)
      doc.line(right - 100, y - 11, right, y - 11)
      doc.line(right - 100, y + 5, right, y + 5)
      doc.line(right - 100, y + 7.5, right, y + 7.5)
    }

    /* Header and footer on every page */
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
      doc.text(REPORT.titles[area], tx, margin + 40)

      const lx = pageW - margin - 120
      doc.setTextColor(...colors.navy)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      ;[`${REPORT.dateLabel} ${printDate}`, `${REPORT.timeLabel}  ${printTime}`, `${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`].forEach((t, i) => doc.text(t, lx, margin + 8 + i * 12))

      doc.setDrawColor(...colors.navy)
      doc.setLineWidth(0.8)
      doc.line(margin, margin + 56, pageW - margin, margin + 56)

      const fy = pageH - margin - 6
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.footer)
      doc.text(REPORT.footer[0], margin + 8, fy)
      doc.text(REPORT.footer[1], pageW / 2, fy, { align: 'center' })
      doc.text(REPORT.footer[2], pageW - margin - 8, fy, { align: 'right' })
      doc.setLineWidth(0.6)
      doc.line(margin + 8, fy + 5, margin + 8 + doc.getTextWidth(REPORT.footer[0]) + 30, fy + 5)
      doc.line(pageW - margin - 8 - doc.getTextWidth(REPORT.footer[2]), fy + 5, pageW - margin - 8, fy + 5)
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData)
  }

  const clearForm = () => {
    setArea(AREAS[0].key)
    setType(TYPES[AREAS[0].key][0].key)
    setForm(emptyForm())
    setPanel(PANEL.all)
    setDropOpen(false)
    showToast(TOAST.cleared)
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

      <div className={styles.layout}>
        {/* ---------- Corporate Statement form ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('building', styles.barIcon)}
            <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.typeRow}>
              <div className={styles.field}>
                <span className={styles.label}>{AREA_LABEL}</span>
                <div className={`${styles.types} ${styles.types2}`}>
                  {AREAS.map((a) => (
                    <button key={a.key} type="button" className={`${styles.typeBtn} ${area === a.key ? styles.typeActive : ''}`} onClick={() => pickArea(a.key)}>
                      {icon(a.icon)}
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.field}>
                <span className={styles.label}>{TYPE_LABEL}</span>
                <div className={`${styles.types} ${styles.types3}`}>
                  {TYPES[area].map((t) => (
                    <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                      {icon(t.icon)}
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.formGrid}>
              {FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type={f.type} name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <div className={`${styles.field} ${styles.fullRow}`}>
                <span className={styles.label}>{PANEL.label}</span>
                <div className={styles.drop}>
                  <div className={`${styles.input} ${styles.dropBtn} ${dropOpen ? styles.dropBtnOpen : ''}`} role="button" tabIndex={0} onClick={() => setDropOpen((o) => !o)}>
                    {panel && (
                      <button type="button" className={styles.clearX} onClick={clearPanel} aria-label={PANEL.clear}>
                        {icon('close')}
                      </button>
                    )}
                    <span className={`${styles.dropValue} ${panel ? '' : styles.placeholder}`}>{panel || PANEL.placeholder}</span>
                    {icon('chevDown', `${styles.btnIcon} ${dropOpen ? styles.chevUp : ''}`)}
                  </div>

                  {dropOpen && (
                    <div className={styles.dropMenu}>
                      <div className={styles.dropSearch}>
                        {icon('search')}
                        <input className={styles.dropInput} type="text" value={dropQuery} onChange={(e) => setDropQuery(e.target.value)} autoFocus />
                      </div>
                      <div className={styles.dropList}>
                        {dropOptions.length === 0 ? (
                          <span className={styles.dropEmpty}>{PANEL.noMatch}</span>
                        ) : (
                          dropOptions.map((o) => (
                            <button key={o} type="button" className={`${styles.dropItem} ${o === panel ? styles.dropItemActive : ''}`} onClick={() => pickPanel(o)}>
                              {o}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {TEXT_FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="text" name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}
            </div>

            <div className={styles.btnRow}>
              <button type="button" className={styles.generateBtn} onClick={generate}>
                {icon('report')}
                {BUTTONS.generate}
              </button>
              <button type="button" className={styles.clearBtn} onClick={clearForm}>
                {icon('refresh')}
                {BUTTONS.clear}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertBig}>!</div>
            <h3 className={styles.dialogTitle}>{DIALOG_TEXT.title}</h3>
            <p className={styles.dialogText}>{DIALOG_TEXT.noPanel}</p>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdCorporateReport
import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './OpdCorporate.module.css'
import { PAGE, COUNTERS, CARD_TITLE, FIELDS, PANEL, ALL_PANELS, MODES, BUTTONS, TABLE, SD_OPTIONS, DIALOG_TEXT, TOAST, REPORT, PDF, MONTHS, RECORDS, ICONS } from './OpdCorporateData'

const OpdCorporate = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [records, setRecords] = useState(RECORDS)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [panel, setPanel] = useState(PANEL.all)
  const [mode, setMode] = useState(MODES[0].key)
  const [dropOpen, setDropOpen] = useState(false)
  const [dropQuery, setDropQuery] = useState('')
  const [changed, setChanged] = useState([])
  const [dialog, setDialog] = useState(null) // { kind: 'alert' | 'save' }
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

  const cellText = (col, row) => (col.dateTime ? `${formatDate(row.date)} ${row.time}` : row[col.key] || '-')

  const modeRecords = records.filter((r) => r.mode === mode)

  const today = todayIso()
  const counts = {
    today: modeRecords.filter((r) => r.date === today).length,
    month: modeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: modeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Table follows the filters straight away; Preview opens the PDF report */
  const rows = modeRecords.filter((r) => {
    if (form.fromDate && r.date < form.fromDate) return false
    if (form.toDate && r.date > form.toDate) return false
    return ALL_PANELS.includes(panel) || r.panel === panel
  })

  const dropOptions = PANEL.options.filter((o) => o.toLowerCase().includes(dropQuery.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickPanel = (option) => {
    setPanel(option)
    setDropOpen(false)
    setDropQuery('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's OPD_PANEL_REPORT) */
  const preview = () => {
    const cols = REPORT.columns.map((c) => ({ ...c, label: typeof c.label === 'string' ? c.label : c.label[mode] }))
    const list = rows.map((r, i) => ({ ...r, sNo: i + 1 }))
    const cell = (c, r) => {
      if (c.date) return r[c.key] ? formatDate(r[c.key]) : ''
      if (c.money) return Number(r[c.key]).toLocaleString()
      return String(r[c.key] ?? '')
    }
    const now = new Date()
    const nowText = `${pad(now.getHours() % 12 || 12)}:${pad(now.getMinutes())} ${now.getHours() < 12 ? 'AM' : 'PM'}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle[mode] })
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
      styles: { font, fontSize: sizes.table, cellPadding: 3, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.navy },
      alternateRowStyles: { fillColor: colors.stripe },
      didDrawCell: (data) => {
        if (data.section === 'head') {
          doc.setDrawColor(...colors.coral)
          doc.setLineWidth(1.5)
          doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height)
        }
      },
    })

    /* Signature line at the bottom of the last page */
    if (doc.lastAutoTable.finalY + PDF.signSpace > pageH - margin) doc.addPage()
    const signY = pageH - margin - 14
    doc.setDrawColor(...colors.navy)
    doc.setLineWidth(0.8)
    doc.line(margin, signY - 12, pageW - margin, signY - 12)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.sign)
    doc.setTextColor(...colors.navy)
    doc.text(REPORT.signatures[0], margin + 12, signY)
    doc.text(REPORT.signatures[1], pageW / 2, signY, { align: 'center' })
    doc.text(REPORT.signatures[2], pageW - margin - 12, signY, { align: 'right' })

    /* Header on every page (logo, company, title, range, Print Date / Time / Page) */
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
      doc.setTextColor(...colors.coral)
      doc.setFontSize(sizes.title)
      doc.text(REPORT.titles[mode], tx, margin + 29)
      doc.setTextColor(...colors.navy)
      doc.setFontSize(sizes.range)
      doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)} ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 45)

      const lx = pageW - margin - 150
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      ;[
        `${REPORT.dateLabel} ${formatDate(todayIso())}`,
        `${REPORT.timeLabel} ${nowText}`,
        `${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`,
      ].forEach((t, i) => doc.text(t, lx, margin + 10 + i * 14))

      doc.setDrawColor(...colors.navy)
      doc.setLineWidth(0.8)
      doc.line(margin, margin + 58, pageW - margin, margin + 58)
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData)
  }

  const editCell = (id, key, value) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)))
    setChanged((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const askUpdate = () => setDialog({ kind: changed.length ? 'save' : 'alert' })

  const confirmUpdate = () => {
    setChanged([])
    setDialog(null)
    showToast(TOAST.updated)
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
    link.download = `${BUTTONS.fileName}-${mode}-${form.fromDate}-to-${form.toDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  /* ---------- Render helpers ---------- */
  const cellClass = (col) => {
    if (col.mono || col.dateTime) return `${styles.td} ${styles.mono}`
    if (col.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  const editor = (col, row) => {
    if (col.edit === 'select') {
      return (
        <select className={`${styles.cellInput} ${styles.cellSelect}`} value={row[col.key]} onChange={(e) => editCell(row.id, col.key, e.target.value)}>
          {SD_OPTIONS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }
    return (
      <input
        className={`${styles.cellInput} ${col.small ? styles.cellSmall : ''}`}
        type={col.edit}
        min={col.edit === 'number' ? 0 : undefined}
        max={col.edit === 'number' ? 100 : undefined}
        value={row[col.key]}
        onChange={(e) => editCell(row.id, col.key, e.target.value)}
      />
    )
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

      {/* ---------- Corporate Panel Update Record ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('building', styles.barIcon)}
          <h2 className={styles.cardTitle}>{CARD_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.filterRow}>
            {FIELDS.map((f) => (
              <label key={f.name} className={styles.field}>
                <span className={styles.label}>{f.label}</span>
                <input className={`${styles.input} ${styles.inputMono}`} type={f.type} name={f.name} value={form[f.name]} onChange={handleForm} />
              </label>
            ))}

            <div className={`${styles.field} ${styles.panelField}`}>
              <span className={styles.label}>{PANEL.label}</span>
              <div className={styles.drop}>
                <button type="button" className={`${styles.input} ${styles.dropBtn} ${dropOpen ? styles.dropBtnOpen : ''}`} onClick={() => setDropOpen((o) => !o)}>
                  <span className={styles.dropValue}>{panel}</span>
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

            <div className={styles.modes}>
              {MODES.map((m) => (
                <button key={m.key} type="button" className={`${styles.modeBtn} ${mode === m.key ? styles.modeActive : ''}`} onClick={() => setMode(m.key)}>
                  {icon(m.icon)}
                  {m.label}
                </button>
              ))}
            </div>

            <div className={styles.btnGroup}>
              <button type="button" className={styles.previewBtn} onClick={preview}>
                {icon('eye')}
                {BUTTONS.preview}
              </button>
              <button type="button" className={styles.excelBtn} onClick={downloadExcel}>
                {icon('excel')}
                {BUTTONS.excel}
              </button>
            </div>
          </div>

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
                    <td colSpan={TABLE.columns.length} className={styles.empty}>{TABLE.empty[mode]}</td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id} className={`${styles.row} ${changed.includes(r.id) ? styles.rowChanged : ''}`}>
                      {TABLE.columns.map((c) => (
                        <td key={c.key} className={cellClass(c)}>
                          {c.edit ? editor(c, r) : cellText(c, r)}
                          {c.strong && <span className={styles.panelTag}>{`${TABLE.panelTag}: ${r.panel}`}</span>}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <button type="button" className={styles.updateBtn} onClick={askUpdate}>
            {icon('save')}
            {BUTTONS.update}
            {changed.length > 0 && <span className={styles.badge}>{changed.length}</span>}
          </button>
        </div>
      </section>

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertBig}>{dialog.kind === 'save' ? '?' : '!'}</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'save' ? DIALOG_TEXT.saveTitle : DIALOG_TEXT.alertTitle}</h3>
            <p className={styles.dialogText}>{dialog.kind === 'save' ? DIALOG_TEXT.saveMsg : DIALOG_TEXT.noChanges}</p>

            {dialog.kind === 'save' && (
              <div className={styles.dialogName}>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                <span className={styles.dialogNameValue}>{panel}</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              {dialog.kind === 'save' ? (
                <>
                  <button type="button" className={styles.yesBtn} onClick={confirmUpdate}>{DIALOG_TEXT.yes}</button>
                  <button type="button" className={styles.noBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.no}</button>
                </>
              ) : (
                <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdCorporate
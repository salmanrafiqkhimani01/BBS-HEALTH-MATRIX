import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './PanelBilling.module.css'
import { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, TYPES, DATE_FIELDS, PANEL, SUMMARY_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './PanelBillingData'

const PanelBilling = () => {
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
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso(), fromTime: '00:00', toTime: nowTime() })
  const [panel, setPanel] = useState(PANEL.all)
  const [dropOpen, setDropOpen] = useState(false)
  const [query, setQuery] = useState('')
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

  const formatTime = (t) => {
    const [h, m] = t.split(':').map(Number)
    return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const typeRecords = RECORDS.filter((r) => r.type === type).map((r) => ({ ...r, net: r.amount - r.discount }))

  const today = todayIso()
  const counts = {
    today: typeRecords.filter((r) => r.date === today).length,
    month: typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const dropOptions = PANEL.options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

  const sums = (list) => ({
    count: list.length,
    amount: list.reduce((s, r) => s + r.amount, 0),
    discount: list.reduce((s, r) => s + r.discount, 0),
    net: list.reduce((s, r) => s + r.net, 0),
  })

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickPanel = (option) => {
    setPanel(option)
    setDropOpen(false)
    setQuery('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's panel billing report) */
  const preview = () => {
    const from = `${form.fromDate} ${form.fromTime}`
    const to = `${form.toDate} ${form.toTime}`
    const rows = typeRecords
      .filter((r) => `${r.date} ${r.time}` >= from && `${r.date} ${r.time}` <= to && (panel === PANEL.all || r.panel === panel))
      .sort((x, y) => `${x.date} ${x.time}`.localeCompare(`${y.date} ${y.time}`))
    const names = [...new Set(rows.map((r) => r.panel))].sort((x, y) => x.localeCompare(y))
    const totals = sums(rows)

    const kind = summaryOnly ? 'summary' : 'detail'
    const amount = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const nowTime12 = formatTime(`${now.getHours()}:${now.getMinutes()}`)

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle[kind] })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page): logo, company, title, filters | print date, time */
    doc.setDrawColor(...colors.coral)
    doc.setLineWidth(1.5)
    doc.roundedRect(margin, margin, 62, 30, 4, 4)
    doc.setTextColor(...colors.navy)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.logo)
    doc.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })
    const tx = margin + 76
    doc.setFontSize(sizes.company)
    doc.text(REPORT.company, tx, margin + 14)
    doc.setFontSize(sizes.title)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.titles[kind], tx, margin + 30)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.info)
    doc.setTextColor(...colors.navy)
    doc.text(
      `${REPORT.fromLabel} ${formatDate(form.fromDate)} ${formatTime(form.fromTime)}     ${REPORT.toLabel} ${formatDate(form.toDate)} ${formatTime(form.toTime)}`,
      tx,
      margin + 45,
    )
    doc.text(`${REPORT.typeLabel} ${TYPES.find((t) => t.key === type).label}     ${REPORT.panelLabel} ${panel}`, tx, margin + 58)

    const rx = pageW - margin - PDF.rightBlock
    doc.text(`${REPORT.printDateLabel} ${formatDate(nowIso)}`, rx, margin + 14)
    doc.text(`${REPORT.printTimeLabel} ${nowTime12}`, rx, margin + 29)

    doc.setDrawColor(...colors.line)
    doc.setLineWidth(1)
    doc.line(margin, margin + 66, pageW - margin, margin + 66)

    const groupStyle = { fillColor: colors.tint, fontStyle: 'bold', textColor: colors.navy, halign: 'left' }
    const subStyle = { fillColor: colors.stripe, fontStyle: 'bold' }
    const cols = kind === 'detail' ? REPORT.detailColumns : REPORT.summaryColumns
    const firstNum = cols.findIndex((c) => c.money || c.key === 'count')
    const numCells = (t, style) => cols.slice(firstNum).map((c) => ({ content: c.money ? amount(t[c.key]) : String(t.count), styles: { ...style, halign: c.money ? 'right' : 'center' } }))

    let body
    if (!rows.length) {
      body = [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]]
    } else if (kind === 'detail') {
      /* Detail: one heading row per panel, its bills, then the panel subtotal */
      body = names.flatMap((n) => {
        const list = rows.filter((r) => r.panel === n)
        return [
          [{ content: n, colSpan: cols.length, styles: groupStyle }],
          ...list.map((r, i) =>
            cols.map((c) => {
              if (c.key === 'sNo') return String(i + 1)
              if (c.dateTime) return `${formatDate(r.date)} ${formatTime(r.time)}`
              if (c.money) return amount(r[c.key])
              return r[c.key]
            }),
          ),
          [{ content: `${n} ${REPORT.subTotal} (${list.length})`, colSpan: firstNum, styles: { ...subStyle, halign: 'left' } }, ...numCells(sums(list), subStyle)],
        ]
      })
    } else {
      /* Summary: one row per panel */
      body = names.map((n) => {
        const t = sums(rows.filter((r) => r.panel === n))
        return cols.map((c) => (c.key === 'panel' ? n : c.money ? amount(t[c.key]) : String(t.count)))
      })
    }

    autoTable(doc, {
      startY: margin + 76,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body,
      foot: rows.length ? [[{ content: REPORT.grandTotal, colSpan: firstNum, styles: { halign: 'left' } }, ...numCells(totals, {})]] : [],
      showFoot: 'lastPage',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream },
      footStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.money ? 'right' : c.center ? 'center' : 'left', cellWidth: c.width || 'auto' }])),
      didParseCell: (data) => {
        const col = cols[data.column.index]
        if (data.section === 'head' && col.money) data.cell.styles.halign = 'right'
        if (data.section === 'head' && col.key === 'count') data.cell.styles.halign = 'center'
      },
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin + 10 },
    })

    /* Signatures at the bottom of the last page */
    if (doc.lastAutoTable.finalY > pageH - margin - PDF.signSpace) doc.addPage()
    doc.setPage(doc.getNumberOfPages())
    const signY = pageH - margin - 18
    const slot = (pageW - margin * 2) / REPORT.signatures.length
    REPORT.signatures.forEach((s, i) => {
      const cx = margin + slot * i + slot / 2
      doc.setDrawColor(...colors.navy)
      doc.setLineWidth(0.8)
      doc.line(cx - PDF.signWidth / 2, signY, cx + PDF.signWidth / 2, signY)
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.sign)
      doc.setTextColor(...colors.navy)
      doc.text(s, cx, signY + 12, { align: 'center' })
    })

    /* Page number on every page (top right, under the print time) */
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, rx, margin + 44)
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

      {/* ---------- Panel form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('panel', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.innerBox}>
            <div className={styles.switchBox}>
              <span className={styles.label}>{TYPE_LABEL}</span>
              <div className={styles.types}>
                {TYPES.map((t) => (
                  <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formGrid}>
              {DATE_FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type={f.type} name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <div className={styles.field}>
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
                        <input className={styles.dropInput} type="text" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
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
        </div>
      </section>
    </div>
  )
}

export default PanelBilling
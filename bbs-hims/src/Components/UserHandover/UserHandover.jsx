import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './UserHandover.module.css'
import { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, TYPES, FIELDS, USER, SUMMARY_LABEL, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS } from './UserHandoverData'

const UserHandover = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [user, setUser] = useState('')
  const [dropOpen, setDropOpen] = useState(false)
  const [dropQuery, setDropQuery] = useState('')
  const [summary, setSummary] = useState(false)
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

  const sum = (list, key) => list.reduce((s, r) => s + r[key], 0)

  const typeRecords = RECORDS.filter((r) => r.type === type)
  /* Cash in hand = cash + card received - refund - doctor share - hand over */
  const netOf = (list) => sum(list, 'cash') + sum(list, 'card') - sum(list, 'refund') - sum(list, 'drShare') - sum(list, 'handover')

  const today = todayIso()
  const counts = {
    today: netOf(typeRecords.filter((r) => r.date === today)),
    month: netOf(typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7))),
    year: netOf(typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4))),
  }

  const dropOptions = USER.options.filter((o) => o.toLowerCase().includes(dropQuery.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickUser = (option) => {
    setUser(option)
    setDropOpen(false)
    setDropQuery('')
  }

  const clearUser = (e) => {
    e.stopPropagation()
    setUser('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's AdminHandoverDetailReport) */
  const generate = () => {
    if (!user) {
      setDialog({ kind: 'alert' })
      return
    }

    const rows = typeRecords
      .filter((r) => {
        if (form.fromDate && r.date < form.fromDate) return false
        if (form.toDate && r.date > form.toDate) return false
        return user === USER.all || r.user === user
      })
      .sort((x, y) => `${x.date}${x.time}`.localeCompare(`${y.date}${y.time}`))

    const inHand = REPORT.openingBalance + netOf(rows)
    const detail = rows.map((r, i) => ({ ...r, sNo: i + 1, cashInHand: inHand }))
    const byUser = [...new Set(rows.map((r) => r.user))].map((u, i) => {
      const list = rows.filter((r) => r.user === u)
      return {
        sNo: i + 1,
        user: u,
        count: list.length,
        ...Object.fromEntries(['cash', 'card', 'refund', 'drShare', 'compOpd', 'handover'].map((k) => [k, sum(list, k)])),
      }
    })

    const cols = summary ? REPORT.summaryColumns : REPORT.detailColumns
    const list = summary ? byUser : detail
    const shortDate = (iso) => {
      const [y, m, dd] = iso.split('-')
      return `${dd}-${MONTHS[Number(m) - 1]}-${y.slice(2)}`
    }
    const time12 = (t) => {
      const [h, m] = t.split(':').map(Number)
      return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
    }
    const cell = (c, r) => {
      if (c.date) return shortDate(r[c.key])
      if (c.time) return time12(r[c.key])
      if (c.money) return Number(r[c.key]).toLocaleString()
      return String(r[c.key])
    }
    const align = (c) => (c.money ? 'right' : c.center ? 'center' : 'left')
    const now = new Date()
    const nowDate = `${MONTHS[now.getMonth()]} ${pad(now.getDate())}, ${now.getFullYear()}`
    const nowTime = time12(`${now.getHours()}:${now.getMinutes()}`)
    const typeCode = TYPES.find((t) => t.key === type).code

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Main table with Grand Total row */
    const body = list.length
      ? list.map((r) => cols.map((c) => cell(c, r)))
      : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center', textColor: colors.muted } }]]
    const firstMoney = cols.findIndex((c) => c.money)
    const foot = list.length
      ? [[
          { content: REPORT.grandTotal, colSpan: firstMoney },
          ...cols.slice(firstMoney).map((c) => ({ content: c.money && !c.noTotal ? sum(list, c.key).toLocaleString() : '', styles: { halign: align(c) } })),
        ]]
      : undefined

    autoTable(doc, {
      startY: PDF.tableTop,
      margin: { top: PDF.tableTop, left: margin, right: margin, bottom: margin + 14 },
      head: [cols.map((c) => c.label)],
      body,
      foot,
      showFoot: 'lastPage',
      rowPageBreak: 'avoid',
      theme: 'grid',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.navy },
      footStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', lineColor: colors.navy },
      alternateRowStyles: { fillColor: colors.stripe },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: align(c), cellWidth: c.wide ? 'auto' : 'wrap' }])),
      didParseCell: (data) => {
        if (data.section === 'head') data.cell.styles.halign = align(cols[data.column.index])
      },
      didDrawCell: (data) => {
        if (data.section === 'head' || data.section === 'foot') {
          doc.setDrawColor(...colors.coral)
          doc.setLineWidth(1.5)
          const y = data.section === 'head' ? data.cell.y + data.cell.height : data.cell.y
          doc.line(data.cell.x, y, data.cell.x + data.cell.width, y)
        }
      },
    })

    /* Balance box (bottom right) */
    if (list.length) {
      const balance = {
        opening: REPORT.openingBalance,
        received: sum(rows, 'cash') + sum(rows, 'card'),
        inflow: REPORT.openingBalance + sum(rows, 'cash') + sum(rows, 'card'),
        refund: sum(rows, 'refund'),
        drShare: sum(rows, 'drShare'),
        inHand,
      }
      let y = doc.lastAutoTable.finalY + 12
      if (y + REPORT.balance.length * 17 > pageH - margin - 14) {
        doc.addPage()
        y = PDF.tableTop
      }
      autoTable(doc, {
        startY: y,
        margin: { top: PDF.tableTop, left: pageW - margin - PDF.balanceWidth, right: margin },
        tableWidth: PDF.balanceWidth,
        body: REPORT.balance.map((b) => [b.label, balance[b.key].toLocaleString()]),
        theme: 'plain',
        styles: { font, fontSize: sizes.table + 0.5, cellPadding: 5, textColor: colors.navy, fillColor: colors.stripe, lineColor: colors.line, lineWidth: 0 },
        columnStyles: { 1: { halign: 'right' } },
        didParseCell: (data) => {
          const b = REPORT.balance[data.row.index]
          if (b.strong) {
            data.cell.styles.fontStyle = 'bold'
            data.cell.styles.lineWidth = 0.5
            data.cell.styles.fillColor = colors.tint
          }
          if (b.dark) {
            data.cell.styles.fillColor = colors.navy
            data.cell.styles.textColor = colors.cream
          }
        },
      })
    }

    /* Header and page number on every page */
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
      doc.text(summary ? REPORT.summaryTitle : REPORT.title, tx, margin + 29)
      doc.setTextColor(...colors.navy)
      doc.setFontSize(sizes.range)
      doc.text(`${REPORT.fromLabel} ${shortDate(form.fromDate)} | ${REPORT.toLabel} ${shortDate(form.toDate)} | ${REPORT.typeLabel} ${typeCode}`, tx, margin + 45)

      const lx = pageW - margin - 130
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      doc.text(`${REPORT.dateLabel}  ${nowDate}`, lx, margin + 12)
      doc.text(`${REPORT.timeLabel}  ${nowTime}`, lx, margin + 27)

      doc.setFontSize(sizes.page)
      doc.setTextColor(...colors.muted)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, pageW / 2, pageH - margin + 6, { align: 'center' })
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData)
  }

  const clearForm = () => {
    setType(TYPES[0].key)
    setForm({ fromDate: todayIso(), toDate: todayIso() })
    setUser('')
    setSummary(false)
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
        {/* ---------- Daily Cash Statement form ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('wallet', styles.barIcon)}
            <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.field}>
              <span className={styles.label}>{TYPE_LABEL}</span>
              <div className={styles.types}>
                {TYPES.map((t) => (
                  <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                    {icon(t.icon)}
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formGrid}>
              {FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type={f.type} name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <div className={styles.field}>
                <span className={styles.label}>{USER.label}</span>
                <div className={styles.drop}>
                  <div className={`${styles.input} ${styles.dropBtn} ${dropOpen ? styles.dropBtnOpen : ''}`} role="button" tabIndex={0} onClick={() => setDropOpen((o) => !o)}>
                    {user && (
                      <button type="button" className={styles.clearX} onClick={clearUser} aria-label={USER.clear}>
                        {icon('close')}
                      </button>
                    )}
                    <span className={`${styles.dropValue} ${user ? '' : styles.placeholder}`}>{user || USER.placeholder}</span>
                    {icon('chevDown', `${styles.btnIcon} ${dropOpen ? styles.chevUp : ''}`)}
                  </div>

                  {dropOpen && (
                    <div className={styles.dropMenu}>
                      <div className={styles.dropSearch}>
                        {icon('search')}
                        <input className={styles.dropInput} type="text" value={dropQuery} onChange={(e) => setDropQuery(e.target.value)} autoFocus />
                      </div>
                      <div className={styles.dropList}>
                        <span className={styles.dropDisabled}>{USER.placeholder}</span>
                        {dropOptions.length === 0 ? (
                          <span className={styles.dropEmpty}>{USER.noMatch}</span>
                        ) : (
                          dropOptions.map((o) => (
                            <button key={o} type="button" className={`${styles.dropItem} ${o === user ? styles.dropItemActive : ''}`} onClick={() => pickUser(o)}>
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
                <input className={styles.checkInput} type="checkbox" checked={summary} onChange={(e) => setSummary(e.target.checked)} />
                <span className={`${styles.checkBox} ${summary ? styles.checkBoxOn : ''}`}>{summary && icon('check', styles.checkIcon)}</span>
                <span className={styles.checkText}>{SUMMARY_LABEL}</span>
              </label>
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
            <p className={styles.dialogText}>{DIALOG_TEXT.noUser}</p>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserHandover
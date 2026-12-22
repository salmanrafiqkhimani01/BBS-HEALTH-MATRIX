import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './UserCashReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, FIELDS, FROM_TIME, USERS, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS } from './UserCashReportData'

const UserCashReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }
  const nowTime = () => {
    const d = new Date()
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }
  const emptyForm = () => ({ fromDate: todayIso(), toDate: todayIso(), fromTime: FROM_TIME, toTime: nowTime() })

  const [form, setForm] = useState(emptyForm())
  const [users, setUsers] = useState([USERS.all])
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

  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const money = (n) => `${CURRENCY} ${n.toLocaleString()}`

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const sum = (list, key) => list.reduce((s, r) => s + r[key], 0)
  const netOf = (list) => sum(list, 'inflow') - sum(list, 'outflow')

  const today = todayIso()
  const counts = {
    today: netOf(RECORDS.filter((r) => r.date === today)),
    month: netOf(RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7))),
    year: netOf(RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4))),
  }

  const dropOptions = USERS.options.filter((o) => !users.includes(o) && o.toLowerCase().includes(query.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const addUser = (option) => {
    setUsers((prev) => (option === USERS.all ? [USERS.all] : [...prev.filter((u) => u !== USERS.all), option]))
    setQuery('')
    setDropOpen(false)
  }

  const removeUser = (e, option) => {
    e.stopPropagation()
    setUsers((prev) => prev.filter((u) => u !== option))
  }

  /* Builds the PDF report and opens it in a new tab */
  const printReport = () => {
    if (users.length === 0) {
      setDialog({ kind: 'alert' })
      return
    }

    const start = `${form.fromDate}T${form.fromTime || '00:00:00'}`
    const end = `${form.toDate}T${form.toTime || '23:59:59'}`
    const all = users.includes(USERS.all)
    const rows = RECORDS.filter((r) => {
      const at = `${r.date}T${r.time}`
      if (at < start || at > end) return false
      return all || users.includes(r.user)
    })
      .sort((x, y) => `${x.date}${x.time}`.localeCompare(`${y.date}${y.time}`))
      .map((r, i) => ({ ...r, sNo: i + 1 }))

    const byUser = [...new Set(rows.map((r) => r.user))].map((u, i) => {
      const list = rows.filter((r) => r.user === u)
      return { sNo: i + 1, user: u, count: list.length, inflow: sum(list, 'inflow'), outflow: sum(list, 'outflow'), net: netOf(list) }
    })
    const totals = { count: rows.length, inflow: sum(rows, 'inflow'), outflow: sum(rows, 'outflow'), net: netOf(rows) }

    const time12 = (t) => {
      const [h, m, s] = t.split(':').map(Number)
      return `${pad(h % 12 || 12)}:${pad(m)}${s === undefined ? '' : `:${pad(s)}`} ${h < 12 ? 'AM' : 'PM'}`
    }
    const cell = (c, r) => {
      if (c.dateTime) return `${formatDate(r.date)} ${time12(r.time)}`
      if (c.money) return r[c.key] ? Number(r[c.key]).toLocaleString() : '-'
      return String(r[c.key] ?? '')
    }
    const align = (c) => (c.money ? 'right' : c.align || 'left')
    const now = new Date()
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    const printDate = `${fullMonths[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`
    const printTime = time12(`${now.getHours()}:${now.getMinutes()}`)

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* One table (title above it, TOTAL row at the bottom) */
    const table = (title, cols, list, startY) => {
      let y = startY
      if (y + 60 > pageH - margin) {
        doc.addPage()
        y = PDF.tableTop
      }
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.block)
      doc.setTextColor(...colors.navy)
      doc.text(title, margin, y)
      const firstMoney = cols.findIndex((c) => c.money)
      autoTable(doc, {
        startY: y + 6,
        margin: { top: PDF.tableTop, left: margin, right: margin, bottom: margin },
        head: [cols.map((c) => c.label)],
        body: list.length ? list.map((r) => cols.map((c) => cell(c, r))) : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center', textColor: colors.muted } }]],
        foot: list.length
          ? [[{ content: REPORT.total, colSpan: firstMoney }, ...cols.slice(firstMoney).map((c) => ({ content: c.money ? Number(totals[c.key]).toLocaleString() : '', styles: { halign: align(c) } }))]]
          : undefined,
        showFoot: 'lastPage',
        theme: 'grid',
        rowPageBreak: 'avoid',
        styles: { font, fontSize: sizes.table, cellPadding: 5, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
        headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.navy },
        footStyles: { fillColor: colors.tint, textColor: colors.coral, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: colors.stripe },
        columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: align(c) }])),
        didParseCell: (data) => {
          if (data.section === 'head') data.cell.styles.halign = align(cols[data.column.index])
          if (data.section === 'body' && cols[data.column.index]?.key === 'outflow' && data.cell.text.join('') !== '-') data.cell.styles.textColor = colors.coral
        },
        didDrawCell: (data) => {
          if (data.section === 'head' || data.section === 'foot') {
            doc.setDrawColor(...colors.coral)
            doc.setLineWidth(1.5)
            const lineY = data.section === 'head' ? data.cell.y + data.cell.height : data.cell.y
            doc.line(data.cell.x, lineY, data.cell.x + data.cell.width, lineY)
          }
        },
      })
      return doc.lastAutoTable.finalY
    }

    let y = table(REPORT.summaryTitle, REPORT.summaryColumns, byUser, PDF.tableTop + 12)
    y = table(REPORT.detailTitle, REPORT.detailColumns, rows, y + 26)

    /* Cash in hand box (bottom right) */
    if (rows.length) {
      y += 12
      if (y + REPORT.balance.length * 18 > pageH - margin) {
        doc.addPage()
        y = PDF.tableTop
      }
      autoTable(doc, {
        startY: y,
        margin: { top: PDF.tableTop, left: pageW - margin - PDF.balanceWidth, right: margin },
        tableWidth: PDF.balanceWidth,
        body: REPORT.balance.map((b) => [b.label, `${CURRENCY} ${totals[b.key].toLocaleString()}`]),
        theme: 'grid',
        styles: { font, fontSize: sizes.table + 0.5, fontStyle: 'bold', cellPadding: 5, textColor: colors.navy, fillColor: colors.stripe, lineColor: colors.line, lineWidth: 0.5 },
        columnStyles: { 1: { halign: 'right' } },
        didParseCell: (data) => {
          if (REPORT.balance[data.row.index].dark) {
            data.cell.styles.fillColor = colors.navy
            data.cell.styles.textColor = colors.cream
          }
        },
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
      doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)} ${time12(form.fromTime || '00:00:00')}   ${REPORT.toLabel} ${formatDate(form.toDate)} ${time12(form.toTime || '23:59:59')}   ${REPORT.usersLabel} ${users.join(', ')}`, tx, margin + 54)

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

  const clearForm = () => {
    setForm(emptyForm())
    setUsers([USERS.all])
    setQuery('')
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
            <div className={styles.formGrid}>
              {FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type={f.type} step={f.type === 'time' ? 1 : undefined} name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <div className={styles.field}>
                <span className={styles.label}>{USERS.label}</span>
                <div className={styles.drop}>
                  <div className={`${styles.tagBox} ${dropOpen ? styles.tagBoxOpen : ''}`} onClick={() => setDropOpen(true)}>
                    {users.map((u) => (
                      <span key={u} className={styles.tag}>
                        <button type="button" className={styles.tagX} onClick={(e) => removeUser(e, u)} aria-label={`${USERS.remove} ${u}`}>
                          {icon('close')}
                        </button>
                        {u}
                      </span>
                    ))}
                    <input
                      className={styles.tagInput}
                      type="text"
                      value={query}
                      placeholder={users.length ? '' : USERS.placeholder}
                      onChange={(e) => {
                        setQuery(e.target.value)
                        setDropOpen(true)
                      }}
                      onFocus={() => setDropOpen(true)}
                      onBlur={() => setTimeout(() => setDropOpen(false), 150)}
                    />
                  </div>

                  {dropOpen && (
                    <div className={styles.dropMenu}>
                      <div className={styles.dropList}>
                        {dropOptions.length === 0 ? (
                          <span className={styles.dropEmpty}>{USERS.noMatch}</span>
                        ) : (
                          dropOptions.map((o) => (
                            <button key={o} type="button" className={styles.dropItem} onMouseDown={(e) => e.preventDefault()} onClick={() => addUser(o)}>
                              {o}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.btnRow}>
              <button type="button" className={styles.generateBtn} onClick={printReport}>
                {icon('eye')}
                {BUTTONS.print}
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

export default UserCashReport
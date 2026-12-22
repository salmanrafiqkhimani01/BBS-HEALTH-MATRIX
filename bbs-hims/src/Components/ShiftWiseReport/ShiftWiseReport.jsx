import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './ShiftWiseReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, DATE_FIELDS, TIME_FIELDS, FROM_TIME, TIME_NOTE, USERS, SELECTS, SHIFT_ALL, SHIFT_NONE, COMPANY_ALL, SHIFT_HOURS, NO_MATCH, BUTTONS, REPORT, PDF, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS } from './ShiftWiseReportData'

const ShiftWiseReport = () => {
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
  const emptySelects = () => Object.fromEntries(SELECTS.map((s) => [s.key, s.default]))

  const [form, setForm] = useState(emptyForm())
  const [users, setUsers] = useState([USERS.all])
  const [picks, setPicks] = useState(emptySelects())
  const [openDrop, setOpenDrop] = useState('')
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

  const net = (r) => r.amount - r.discount
  const sum = (list, key) => list.reduce((s, r) => s + (key === 'net' ? net(r) : r[key]), 0)
  const shiftOf = (time) => Object.keys(SHIFT_HOURS).find((k) => time >= SHIFT_HOURS[k].from && time < SHIFT_HOURS[k].to)

  const today = todayIso()
  const counts = {
    today: sum(RECORDS.filter((r) => r.date === today), 'net'),
    month: sum(RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)), 'net'),
    year: sum(RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)), 'net'),
  }

  const userOptions = USERS.options.filter((o) => !users.includes(o) && o.toLowerCase().includes(query.trim().toLowerCase()))
  const selectOptions = (s) => s.options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleDrop = (key) => {
    setOpenDrop((prev) => (prev === key ? '' : key))
    setQuery('')
  }

  const addUser = (option) => {
    setUsers((prev) => (option === USERS.all ? [USERS.all] : [...prev.filter((u) => u !== USERS.all), option]))
    setQuery('')
    setOpenDrop('')
  }

  const removeUser = (e, option) => {
    e.stopPropagation()
    setUsers((prev) => prev.filter((u) => u !== option))
  }

  const pickOption = (key, option) => {
    setPicks((prev) => ({ ...prev, [key]: option }))
    setOpenDrop('')
    setQuery('')
  }

  /* Builds one PDF with both reports and opens it in a new tab (like the old site's shift report) */
  const preview = () => {
    if (users.length === 0) {
      setDialog({ title: DIALOG_TEXT.userTitle, msg: DIALOG_TEXT.userMsg })
      return
    }
    if (!picks.category) {
      setDialog({ title: DIALOG_TEXT.categoryTitle, msg: DIALOG_TEXT.categoryMsg })
      return
    }

    const allUsers = users.includes(USERS.all)
    const rows = RECORDS.filter((r) => {
      if (picks.shift === SHIFT_NONE) {
        const at = `${r.date}T${r.time}`
        if (at < `${form.fromDate}T${form.fromTime}` || at >= `${form.toDate}T${form.toTime}`) return false
      } else {
        if (r.date < form.fromDate || r.date > form.toDate) return false
        if (picks.shift !== SHIFT_ALL && shiftOf(r.time) !== picks.shift) return false
      }
      if (!allUsers && !users.includes(r.user)) return false
      if (picks.company !== COMPANY_ALL && r.company !== picks.company) return false
      return true
    }).sort((x, y) => `${x.date}T${x.time}`.localeCompare(`${y.date}T${y.time}`))

    const catRows = rows.filter((r) => r.category === picks.category)
    const groups = [...new Set(rows.map((r) => `${shiftOf(r.time)}|${r.user}`))].sort()
    const byShift = groups.map((g) => {
      const [shift, user] = g.split('|')
      const list = rows.filter((r) => shiftOf(r.time) === shift && r.user === user)
      return { shift, user, count: list.length, amount: sum(list, 'amount'), discount: sum(list, 'discount'), net: sum(list, 'net') }
    })
    const totalsOf = (list) => ({ count: list.length, amount: sum(list, 'amount'), discount: sum(list, 'discount'), net: sum(list, 'net') })
    const shiftTotals = totalsOf(rows)
    const catTotals = totalsOf(catRows)

    const amount = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    const time12 = (t) => {
      const [h, m] = t.split(':').map(Number)
      return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
    }
    const cell = (c, r, i) => {
      if (c.key === 'sNo') return String(i + 1)
      if (c.dateTime) return `${formatDate(r.date)} ${time12(r.time)}`
      if (c.key === 'net' && r.net === undefined) return amount(net(r))
      if (c.money) return amount(r[c.key])
      return String(r[c.key])
    }
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const nowTime12 = time12(`${now.getHours()}:${now.getMinutes()}`)
    const range =
      picks.shift === SHIFT_NONE
        ? `${formatDate(form.fromDate)} ${time12(form.fromTime)} ${REPORT.toLabel} ${formatDate(form.toDate)} ${time12(form.toTime)}`
        : `${formatDate(form.fromDate)} ${REPORT.toLabel} ${formatDate(form.toDate)}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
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
    doc.text(REPORT.title, tx, margin + 30)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.info)
    doc.setTextColor(...colors.navy)
    doc.text(`${REPORT.periodLabel} ${range}     ${REPORT.shiftLabel} ${picks.shift}`, tx, margin + 45)
    doc.text(`${REPORT.usersLabel} ${users.join(', ')}     ${REPORT.categoryLabel} ${picks.category}     ${REPORT.companyLabel} ${picks.company}`, tx, margin + 58)

    const rx = pageW - margin - PDF.rightBlock
    doc.text(`${REPORT.printDateLabel} ${formatDate(nowIso)}`, rx, margin + 14)
    doc.text(`${REPORT.printTimeLabel} ${nowTime12}`, rx, margin + 29)

    doc.setDrawColor(...colors.line)
    doc.setLineWidth(1)
    doc.line(margin, margin + 66, pageW - margin, margin + 66)

    const tableStyles = {
      theme: 'grid',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream },
      footStyles: { fillColor: colors.tint, textColor: colors.navy, fontStyle: 'bold', fontSize: sizes.table, lineColor: colors.line },
      showFoot: 'lastPage',
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin + 10 },
    }

    /* One report block: title, table and TOTAL row */
    const block = (title, cols, list, totals, startY) => {
      const firstNum = cols.findIndex((c) => c.money || c.key === 'count')
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.block)
      doc.setTextColor(...colors.coral)
      doc.text(title, margin, startY)
      autoTable(doc, {
        ...tableStyles,
        startY: startY + 6,
        head: [cols.map((c) => c.label)],
        body: list.length ? list.map((r, i) => cols.map((c) => cell(c, r, i))) : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]],
        foot: list.length ? [[{ content: REPORT.total, colSpan: firstNum }, ...cols.slice(firstNum).map((c) => (c.money ? amount(totals[c.key]) : c.key === 'count' ? String(totals.count) : ''))]] : [],
        columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.money ? 'right' : c.center ? 'center' : 'left', cellWidth: c.width || 'auto' }])),
        didParseCell: (data) => {
          const col = cols[data.column.index]
          if (data.section === 'head' && col.money) data.cell.styles.halign = 'right'
          if (data.section === 'foot' && data.column.index >= firstNum) data.cell.styles.halign = col.money ? 'right' : 'center'
        },
      })
      return doc.lastAutoTable.finalY
    }

    let y = block(REPORT.shiftTitle, REPORT.shiftColumns, byShift, shiftTotals, margin + 84)
    y += 28
    if (y + 60 > pageH - margin) {
      doc.addPage()
      y = margin + 10
    }
    block(`${REPORT.detailTitle} (${picks.category})`, REPORT.detailColumns, catRows, catTotals, y)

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

  const clearForm = () => {
    setForm(emptyForm())
    setUsers([USERS.all])
    setPicks(emptySelects())
    setOpenDrop('')
    setQuery('')
    showToast(TOAST.cleared)
  }

  /* ---------- Render helpers ---------- */
  const selectBox = (s) => (
    <div key={s.key} className={styles.field}>
      <span className={styles.label}>{s.label}</span>
      <div className={styles.drop}>
        <button type="button" className={`${styles.input} ${styles.dropBtn} ${openDrop === s.key ? styles.dropBtnOpen : ''}`} onClick={() => toggleDrop(s.key)}>
          <span className={`${styles.dropValue} ${picks[s.key] ? '' : styles.placeholder}`}>{picks[s.key] || s.placeholder}</span>
          {icon('chevDown', `${styles.btnIcon} ${openDrop === s.key ? styles.chevUp : ''}`)}
        </button>

        {openDrop === s.key && (
          <div className={`${styles.dropMenu} ${s.up ? styles.dropUp : styles.dropDown}`}>
            <div className={styles.dropSearch}>
              {icon('search')}
              <input className={styles.dropInput} type="text" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
            </div>
            <div className={styles.dropList}>
              {selectOptions(s).length === 0 ? (
                <span className={styles.dropEmpty}>{NO_MATCH}</span>
              ) : (
                selectOptions(s).map((o) => (
                  <button key={o} type="button" className={`${styles.dropItem} ${o === picks[s.key] ? styles.dropItemActive : ''}`} onClick={() => pickOption(s.key, o)}>
                    {o}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )

  const [shiftSelect, ...otherSelects] = SELECTS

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
        {/* ---------- Daily Shift Statement form ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('clock', styles.barIcon)}
            <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.formGrid}>
              {DATE_FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <div className={styles.field}>
                <span className={styles.label}>{USERS.label}</span>
                <div className={styles.drop}>
                  <div className={`${styles.tagBox} ${openDrop === 'users' ? styles.tagBoxOpen : ''}`} onClick={() => setOpenDrop('users')}>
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
                      value={openDrop === 'users' ? query : ''}
                      placeholder={users.length ? '' : USERS.placeholder}
                      onChange={(e) => {
                        setQuery(e.target.value)
                        setOpenDrop('users')
                      }}
                      onFocus={() => setOpenDrop('users')}
                      onBlur={() => setTimeout(() => setOpenDrop((prev) => (prev === 'users' ? '' : prev)), 150)}
                    />
                  </div>

                  {openDrop === 'users' && (
                    <div className={`${styles.dropMenu} ${styles.dropDown}`}>
                      <div className={styles.dropList}>
                        {userOptions.length === 0 ? (
                          <span className={styles.dropEmpty}>{NO_MATCH}</span>
                        ) : (
                          userOptions.map((o) => (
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

              {selectBox(shiftSelect)}

              {picks.shift === SHIFT_NONE && (
                <>
                  {TIME_FIELDS.map((f) => (
                    <label key={f.name} className={styles.field}>
                      <span className={styles.label}>{f.label}</span>
                      <input className={`${styles.input} ${styles.inputMono}`} type="time" step="1" name={f.name} value={form[f.name]} onChange={handleForm} />
                    </label>
                  ))}
                  <p className={styles.note}>{TIME_NOTE}</p>
                </>
              )}

              {otherSelects.map((s) => selectBox(s))}
            </div>

            <div className={styles.btnRow}>
              <button type="button" className={styles.generateBtn} onClick={preview}>
                {icon('eye')}
                {BUTTONS.preview}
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
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ShiftWiseReport
import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './IpdAdvancedDetail.module.css'
import { PAGE, COUNTERS, FORM_TITLE, PATIENT_LABEL, PATIENT_TYPES, BILL_LABEL, BILL_ALL, BILL_TYPES, USER, RANGE, RANGE_LABELS, FROM_TIME, BUTTONS, REPORT, PDF, OUTSTANDING_TYPES, CURRENCY, DIALOG_TEXT, TOAST, MONTHS, RECORDS, ICONS } from './IpdAdvancedDetailData'

const IpdAdvancedDetail = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }
  const nowTime = () => {
    const d = new Date()
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  const [patientType, setPatientType] = useState(PATIENT_TYPES[0].key)
  const [billType, setBillType] = useState(BILL_ALL)
  const [user, setUser] = useState('')
  const [dropOpen, setDropOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ fromDate: todayIso(), fromTime: FROM_TIME, toDate: todayIso(), toTime: nowTime() })
  const [dialog, setDialog] = useState(false)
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

  const received = (list) => list.filter((r) => !OUTSTANDING_TYPES.includes(r.billType)).reduce((s, r) => s + r.amount, 0)

  const typeRecords = RECORDS.filter((r) => r.patientType === patientType)

  const today = todayIso()
  const counts = {
    today: received(typeRecords.filter((r) => r.date === today)),
    month: received(typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7))),
    year: received(typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4))),
  }

  const dropOptions = USER.options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const pickPatientType = (key) => {
    setPatientType(key)
    setBillType(BILL_ALL)
  }

  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickUser = (option) => {
    setUser(option)
    setDropOpen(false)
    setQuery('')
  }

  const clearUser = (e) => {
    e.stopPropagation()
    setUser('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's ADVANCED_BILLING_REPORT) */
  const preview = () => {
    if (!user) {
      setDialog(true)
      return
    }

    const start = `${form.fromDate}T${form.fromTime || '00:00'}`
    const end = `${form.toDate}T${form.toTime || '23:59'}`
    const rows = typeRecords
      .filter((r) => {
        const at = `${r.date}T${r.time}`
        if (at < start || at > end) return false
        if (billType !== BILL_ALL && r.billType !== billType) return false
        return user === USER.all || r.user === user
      })
      .sort((x, y) => `${x.date}T${x.time}`.localeCompare(`${y.date}T${y.time}`))

    const dashDate = (iso) => {
      const [y, m, d] = iso.split('-')
      return `${d}-${MONTHS[Number(m) - 1]}-${y}`
    }
    const spaceDate = (iso) => dashDate(iso).replaceAll('-', ' ')
    const time12 = (t) => {
      const [h, m] = (t || '00:00').split(':').map(Number)
      return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
    }
    const amount = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const printed = `${dashDate(nowIso)} ${time12(`${now.getHours()}:${now.getMinutes()}`)}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page): logo, company, city, title, range, payment type + printed */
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
    doc.setFontSize(sizes.city)
    doc.text(REPORT.city, tx, margin + 32)

    doc.setFontSize(sizes.title)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.title, margin, margin + 62)

    doc.setFontSize(sizes.info)
    doc.setTextColor(...colors.navy)
    doc.text(`${REPORT.fromLabel} ${dashDate(form.fromDate)} ${time12(form.fromTime)}     ${REPORT.toLabel} ${dashDate(form.toDate)} ${time12(form.toTime)}`, margin, margin + 82)
    doc.setFont(font, 'normal')
    doc.text(`${REPORT.paymentTypeLabel} ${REPORT.paymentNames[billType]}     ${REPORT.printedLabel} ${printed}`, pageW - margin, margin + 82, { align: 'right' })

    /* Payments table with Grand Total row */
    const cols = REPORT.columns
    const amountIndex = cols.findIndex((c) => c.money)
    const cell = (c, r, i) => {
      if (c.key === 'sNo') return String(i + 1)
      if (c.date) return spaceDate(r.date)
      if (c.money) return amount(r.amount)
      if (c.key === 'billType') return REPORT.paymentNames[r.billType]
      return r[c.key] || ''
    }
    autoTable(doc, {
      startY: margin + 90,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body: rows.length ? rows.map((r, i) => cols.map((c) => cell(c, r, i))) : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]],
      foot: [cols.map((c, i) => {
        if (i === amountIndex - 1) return { content: REPORT.grandTotal, styles: { halign: 'right' } }
        if (i === amountIndex) return { content: amount(rows.reduce((s, r) => s + r.amount, 0)), styles: { halign: 'right' } }
        return ''
      })],
      showFoot: 'lastPage',
      styles: { font, fontSize: sizes.table, cellPadding: 3, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, halign: 'center', lineColor: colors.cream },
      footStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.align || 'center', cellWidth: c.width || 'auto' }])),
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin + 20 },
    })

    /* Signatures at the bottom of the last page */
    if (doc.lastAutoTable.finalY > pageH - margin - PDF.signSpace) doc.addPage()
    doc.setPage(doc.getNumberOfPages())
    const signY = pageH - margin - 26
    const slot = (pageW - margin * 2) / REPORT.signatures.length
    REPORT.signatures.forEach((s, i) => {
      const cx = margin + slot * i + slot / 2
      doc.setDrawColor(...colors.navy)
      doc.setLineWidth(1.5)
      doc.line(cx - PDF.signWidth / 2, signY, cx + PDF.signWidth / 2, signY)
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.sign)
      doc.setTextColor(...colors.navy)
      doc.text(s, cx, signY + 14, { align: 'center' })
    })

    /* Page number on every page (bottom right) */
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.page)
      doc.setTextColor(...colors.muted)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, pageW - margin, pageH - 14, { align: 'right' })
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData)
  }

  const switchBox = (title, list, value, onPick) => (
    <div className={styles.switchBox}>
      <span className={styles.label}>{title}</span>
      <div className={styles.types}>
        {list.map((t) => (
          <button key={t.key} type="button" className={`${styles.typeBtn} ${value === t.key ? styles.typeActive : ''}`} onClick={() => onPick(t.key)}>
            {icon(t.icon)}
            {t.label}
          </button>
        ))}
      </div>
    </div>
  )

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

      {/* ---------- Advanced Detail form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('wallet', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.topGrid}>
            <div className={styles.leftCol}>
              {switchBox(PATIENT_LABEL, PATIENT_TYPES, patientType, pickPatientType)}
              {switchBox(BILL_LABEL, BILL_TYPES[patientType], billType, setBillType)}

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
                        <input className={styles.dropInput} type="text" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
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
            </div>
          </div>

          <div className={styles.rangeGrid}>
            {RANGE.map((r) => (
              <div key={r.title} className={styles.rangeBox}>
                <span className={styles.rangeTitle}>
                  {icon(r.icon, styles.rangeIcon)}
                  {r.title}
                </span>
                <label className={styles.field}>
                  <span className={styles.label}>{RANGE_LABELS.date}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name={r.date} value={form[r.date]} onChange={handleForm} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{RANGE_LABELS.time}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="time" name={r.time} value={form[r.time]} onChange={handleForm} />
                </label>
              </div>
            ))}
          </div>

          <button type="button" className={styles.previewBtn} onClick={preview}>
            {icon('eye')}
            {BUTTONS.preview}
          </button>
        </div>
      </section>

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertBig}>!</div>
            <h3 className={styles.dialogTitle}>{DIALOG_TEXT.title}</h3>
            <p className={styles.dialogText}>{DIALOG_TEXT.noUser}</p>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={() => setDialog(false)}>{DIALOG_TEXT.ok}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default IpdAdvancedDetail
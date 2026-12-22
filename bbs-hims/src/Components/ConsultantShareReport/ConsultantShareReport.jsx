import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './ConsultantShareReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, STATUS_LABEL, STATUSES, TYPE_LABELS, TYPES, FIELDS, ALL, SERVICES, SELECTS, NO_MATCH, SUMMARY_LABEL, BUTTONS, REPORT, PDF, CURRENCY, TOAST, MONTHS, RECORDS, ICONS } from './ConsultantShareReportData'

const ConsultantShareReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [status, setStatus] = useState(STATUSES[0].key)
  const [type, setType] = useState(TYPES[STATUSES[0].key][0].key)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [picks, setPicks] = useState({ head: ALL, service: ALL, consultant: ALL })
  const [openDrop, setOpenDrop] = useState('')
  const [query, setQuery] = useState('')
  const [summary, setSummary] = useState(false)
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

  const statusRecords = RECORDS.filter((r) => r.status === status)
  const sumOf = (list, key) => list.reduce((s, r) => s + r[key], 0)

  const today = todayIso()
  const counts = {
    today: sumOf(statusRecords.filter((r) => r.date === today), 'drShare'),
    month: sumOf(statusRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)), 'drShare'),
    year: sumOf(statusRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)), 'drShare'),
  }

  /* Service Name list follows the Service Head */
  const optionsOf = (s) => (s.key === 'service' ? (picks.head === ALL ? [ALL] : [ALL, ...SERVICES[picks.head]]) : s.options)
  const shownOptions = (s) => optionsOf(s).filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const pickStatus = (key) => {
    setStatus(key)
    setType(TYPES[key][0].key)
  }

  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleDrop = (key) => {
    setOpenDrop((prev) => (prev === key ? '' : key))
    setQuery('')
  }

  const pickOption = (key, option) => {
    setPicks((prev) => (key === 'head' ? { ...prev, head: option, service: ALL } : { ...prev, [key]: option }))
    setOpenDrop('')
    setQuery('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's consultant share reports) */
  const preview = () => {
    const typeInfo = TYPES[status].find((t) => t.key === type)
    const doctor = (name) => `${REPORT.doctorPrefix} ${name.replace(/^\./, '')}`
    const rows = statusRecords
      .filter((r) => {
        if (r.date < form.fromDate || r.date > form.toDate) return false
        if (!typeInfo.match.includes(r.type)) return false
        if (picks.head !== ALL && r.head !== picks.head) return false
        if (picks.service !== ALL && r.service !== picks.service) return false
        return picks.consultant === ALL || r.consultant === picks.consultant
      })
      .map((r) => ({ ...r, doctor: doctor(r.consultant), net: r.gross - r.discount, hospital: r.gross - r.discount - r.drShare - r.material }))
      .sort((x, y) => x.doctor.toLowerCase().localeCompare(y.doctor.toLowerCase()) || `${x.date}${x.time}`.localeCompare(`${y.date}${y.time}`))

    const kind = summary ? 'summary' : 'detail'
    const fixed = (n) => n.toFixed(2)
    const typeText = `${REPORT.statusNames[status]} - ${typeInfo.label}`
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const time12 = (h, m, s) => `${h % 12 || 12}:${pad(m)}${s === undefined ? '' : `:${pad(s)}`} ${h < 12 ? 'AM' : 'PM'}`
    /* Date like the old report: 10/1/2026 12:53:00 PM */
    const stamp = (r) => {
      const [y, m, d] = r.date.split('-').map(Number)
      const [h, mi] = r.time.split(':').map(Number)
      return `${m}/${d}/${y}\n${time12(h, mi, 0)}`
    }

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    doc.setProperties({ title: REPORT.tabTitle[kind] })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page): logo, company, title, range */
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

    const cols = kind === 'detail' ? REPORT.detailColumns : REPORT.summaryColumns
    const totalStyle = { fillColor: colors.tint, textColor: colors.navy, fontStyle: 'bold' }
    let body
    let foot = []

    if (kind === 'detail') {
      /* Detail: one line per service with its share split */
      doc.text(REPORT.detailTitle, tx, margin + 32)
      doc.setFontSize(sizes.info)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)}     ${REPORT.toLabel} ${formatDate(form.toDate)}     ${REPORT.typeLabel} ${typeText}`, tx, margin + 48)

      body = rows.map((r, i) =>
        cols.map((c) => {
          if (c.key === 'sNo') return String(i + 1)
          if (c.key === 'consultant') return r.doctor
          if (c.key === 'date') return stamp(r)
          if (c.money) return fixed(r[c.key])
          return r[c.key]
        }),
      )
      const labelCol = cols.findIndex((c) => c.key === 'date')
      if (rows.length) foot = [cols.map((c, i) => (i === labelCol ? REPORT.grandTotal : c.money ? fixed(sumOf(rows, c.key)) : ''))]
    } else {
      /* Summary: one line per consultant */
      doc.text(`${REPORT.summaryTitle} - ${typeText}`, tx, margin + 30)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.fromLabel.replace(':', '')} ${formatDate(form.fromDate)} ${REPORT.toLabel.replace(':', '')} ${formatDate(form.toDate)}`, tx, margin + 44)
      const rx = pageW - margin - PDF.rightBlock
      doc.text(`${REPORT.dateLabel}  ${formatDate(nowIso)}`, rx, margin + 28)
      doc.text(`${REPORT.timeLabel}  ${time12(now.getHours(), now.getMinutes())}`, rx, margin + 41)

      const names = [...new Set(rows.map((r) => r.doctor))]
      const lineOf = (list) => ({ count: list.length, gross: sumOf(list, 'gross'), discount: sumOf(list, 'discount'), drShare: sumOf(list, 'drShare'), material: sumOf(list, 'material'), hospital: sumOf(list, 'hospital') })
      body = names.map((n, i) => {
        const t = lineOf(rows.filter((r) => r.doctor === n))
        return cols.map((c) => (c.key === 'sNo' ? String(i + 1) : c.key === 'consultant' ? n : fixed(t[c.key])))
      })
      const all = lineOf(rows)
      if (rows.length) foot = [cols.map((c) => (c.key === 'sNo' ? '' : c.key === 'consultant' ? REPORT.grandTotal : fixed(all[c.key])))]
    }

    if (!rows.length) body = [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]]

    autoTable(doc, {
      startY: margin + 60,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body,
      foot,
      showFoot: 'lastPage',
      styles: { font, fontSize: sizes.table, cellPadding: 3, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream, valign: 'middle' },
      footStyles: { ...totalStyle, fontSize: sizes.head, lineColor: colors.line },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.money ? 'right' : c.align || 'left', cellWidth: c.width || 'auto' }])),
      didParseCell: (data) => {
        const col = cols[data.column.index]
        if (data.section === 'head' && col.money) data.cell.styles.halign = 'right'
        if (data.section === 'foot' && col.money) data.cell.styles.halign = 'right'
        if (data.section === 'foot' && kind === 'detail' && col.key === 'date') data.cell.styles.halign = 'center'
      },
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin },
    })

    /* Summary shows "Page x of y" under the time (as on the old site) */
    if (kind === 'summary') {
      const pages = doc.getNumberOfPages()
      for (let p = 1; p <= pages; p += 1) {
        doc.setPage(p)
        doc.setFont(font, 'normal')
        doc.setFontSize(sizes.info)
        doc.setTextColor(...colors.navy)
        doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, pageW - margin - PDF.rightBlock, margin + 54)
      }
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData)
  }

  /* ---------- Render helpers ---------- */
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

  const selectBox = (s) => (
    <div key={s.key} className={`${styles.field} ${styles.fullRow}`}>
      <span className={styles.label}>{s.label}</span>
      <div className={styles.drop}>
        <button type="button" className={`${styles.input} ${styles.dropBtn} ${openDrop === s.key ? styles.dropBtnOpen : ''}`} onClick={() => toggleDrop(s.key)}>
          <span className={styles.dropValue}>{picks[s.key]}</span>
          {icon('chevDown', `${styles.btnIcon} ${openDrop === s.key ? styles.chevUp : ''}`)}
        </button>

        {openDrop === s.key && (
          <div className={`${styles.dropMenu} ${s.up ? styles.dropUp : styles.dropDown}`}>
            <div className={styles.dropSearch}>
              {icon('search')}
              <input className={styles.dropInput} type="text" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
            </div>
            <div className={styles.dropList}>
              {shownOptions(s).length === 0 ? (
                <span className={styles.dropEmpty}>{NO_MATCH}</span>
              ) : (
                shownOptions(s).map((o) => (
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
              <span className={styles.counterValue}>{`${CURRENCY} ${counts[c.key].toLocaleString()}`}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Consultant Share Report form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('share', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.innerBox}>
            <div className={styles.switchRow}>
              {switchBox(STATUS_LABEL, STATUSES, status, pickStatus)}
              {switchBox(TYPE_LABELS[status], TYPES[status], type, setType)}
            </div>

            <div className={styles.formGrid}>
              {FIELDS.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              {SELECTS.map((s) => selectBox(s))}

              <label className={styles.checkRow}>
                <input className={styles.checkInput} type="checkbox" checked={summary} onChange={(e) => setSummary(e.target.checked)} />
                <span className={`${styles.checkBox} ${summary ? styles.checkBoxOn : ''}`}>{summary && icon('check', styles.checkIcon)}</span>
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

export default ConsultantShareReport
import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './ServiceWiseReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, STATUS_LABEL, STATUSES, CATEGORY_LABEL, CATEGORIES, FIELDS, ALL, SERVICES, SELECTS, NO_MATCH, SUMMARY_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './ServiceWiseReportData'

const ServiceWiseReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [status, setStatus] = useState(STATUSES[0].key)
  const [category, setCategory] = useState(CATEGORIES[STATUSES[0].key][0].key)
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

  const today = todayIso()
  const counts = {
    today: statusRecords.filter((r) => r.date === today).length,
    month: statusRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: statusRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Service Name list follows the Service Head */
  const optionsOf = (s) => (s.key === 'service' ? (picks.head === ALL ? [ALL] : [ALL, ...SERVICES[picks.head]]) : s.options)
  const shownOptions = (s) => optionsOf(s).filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const pickStatus = (key) => {
    setStatus(key)
    setCategory(CATEGORIES[key][0].key)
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

  /* Builds the PDF report and opens it in a new tab (like the old site's SERVICE_WISE_PATIENT report) */
  const preview = () => {
    const rows = statusRecords
      .filter((r) => {
        if (r.date < form.fromDate || r.date > form.toDate) return false
        if (category !== 'all' && r.category !== category) return false
        if (picks.head !== ALL && r.head !== picks.head) return false
        if (picks.service !== ALL && r.service !== picks.service) return false
        return picks.consultant === ALL || r.consultant === picks.consultant
      })
      .map((r) => ({ ...r, hospital: r.amount - r.discount - r.drShare }))
      .sort((x, y) => x.date.localeCompare(y.date))
    const services = [...new Set(rows.map((r) => r.service))].sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase()))

    const kind = summary ? 'summary' : 'detail'
    const fixed = (n) => n.toFixed(2)
    const sumOf = (list) => ({
      count: list.length,
      amount: list.reduce((s, r) => s + r.amount, 0),
      discount: list.reduce((s, r) => s + r.discount, 0),
      hospital: list.reduce((s, r) => s + r.hospital, 0),
      drShare: list.reduce((s, r) => s + r.drShare, 0),
    })
    const grand = sumOf(rows)

    const catName = category === 'main' ? REPORT.categoryNames.main[status] : REPORT.categoryNames[category]
    const title = `${REPORT.titleStart} ${REPORT.statusNames[status]} Patients - ${catName} Patients ${REPORT.kindNames[kind]} ${REPORT.titleEnd}`
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const nowTime = `${pad(now.getHours() % 12 || 12)}:${pad(now.getMinutes())} ${now.getHours() < 12 ? 'AM' : 'PM'}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    doc.setProperties({ title: REPORT.tabTitle[kind] })
    doc.viewerPreferences({ DisplayDocTitle: true })

    const cols = kind === 'detail' ? REPORT.detailColumns : REPORT.summaryColumns
    const at = (key) => cols.findIndex((c) => c.key === key)
    const totalStyle = { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold' }
    const groupStyle = { fillColor: colors.tint, textColor: colors.navy, fontStyle: 'bold', halign: 'left', fontSize: sizes.head }

    /* Money cells of a total row (Amount, Discount, Hospital Share, Dr Share) placed under their columns */
    const totalRow = (label, labelCol, t, countCol) =>
      cols.map((c, i) => {
        if (i === labelCol) return { content: label, styles: { ...totalStyle, halign: 'left' } }
        if (i === countCol) return { content: String(t.count), styles: { ...totalStyle, halign: c.align || 'right' } }
        if (c.money) return { content: fixed(t[c.key]), styles: { ...totalStyle, halign: 'right' } }
        return { content: '', styles: totalStyle }
      })

    let body
    if (!rows.length) {
      body = [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]]
    } else if (kind === 'detail') {
      /* Detail: heading row per service, its patients, then the Service Total row */
      body = services.flatMap((s) => {
        const list = rows.filter((r) => r.service === s)
        return [
          [{ content: s, colSpan: cols.length, styles: groupStyle }],
          ...list.map((r, i) =>
            cols.map((c) => {
              if (c.key === 'sNo') return String(i + 1)
              if (c.key === 'date') return formatDate(r.date)
              if (c.key === 'consultant') return `${REPORT.doctorPrefix} ${r.consultant.replace(/^\./, '')}`
              if (c.key === 'status') return r.statusText
              if (c.money) return fixed(r[c.key])
              return r[c.key]
            }),
          ),
          totalRow(REPORT.serviceTotal, at('name'), sumOf(list), at('invoiceNo')),
        ]
      })
    } else {
      /* Summary: one row per service */
      body = services.map((s, i) => {
        const t = sumOf(rows.filter((r) => r.service === s))
        return cols.map((c) => {
          if (c.key === 'sNo') return String(i + 1)
          if (c.key === 'service') return s
          if (c.key === 'count') return String(t.count)
          return fixed(t[c.key])
        })
      })
    }

    if (rows.length) {
      /* Detail: label covers the columns before Amount. Summary: label stops before No. of Patients */
      const countCol = kind === 'summary' ? at('count') : -1
      const startCol = kind === 'summary' ? countCol : cols.findIndex((c) => c.money)
      const grandCells = totalRow('', -1, grand, countCol).slice(startCol)
      body.push([{ content: REPORT.grandTotal, colSpan: startCol, styles: { ...totalStyle, halign: 'left', fontSize: sizes.head } }, ...grandCells])
      body.push([{ content: `${REPORT.patientCount} ${rows.length}`, colSpan: cols.length, styles: { ...groupStyle, fontSize: sizes.info } }])
    }

    autoTable(doc, {
      startY: margin + PDF.headerHeight,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body,
      styles: { font, fontSize: sizes.table, cellPadding: 3, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream, halign: 'center' },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.money ? 'right' : c.align || 'left', cellWidth: c.width || 'auto' }])),
      rowPageBreak: 'avoid',
      margin: { top: margin + PDF.headerHeight, left: margin, right: margin, bottom: margin },
    })

    /* Header on every page: logo, company, title, range, filters | date, time, page */
    const pages = doc.getNumberOfPages()
    const rx = pageW - margin - PDF.rightBlock
    const tx = margin + 76
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setDrawColor(...colors.coral)
      doc.setLineWidth(1.5)
      doc.roundedRect(margin, margin, 62, 30, 4, 4)
      doc.setTextColor(...colors.navy)
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.logo)
      doc.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })
      doc.setFontSize(sizes.company)
      doc.text(REPORT.company, tx, margin + 12)
      doc.setFontSize(sizes.title)
      doc.setTextColor(...colors.coral)
      doc.text(title, tx, margin + 27)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.info)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)} ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 40)
      doc.text(`${REPORT.headLabel} ${picks.head}    ${REPORT.serviceLabel} ${picks.service}    ${REPORT.consultantLabel} ${picks.consultant}`, tx, margin + 52)
      doc.text(`${REPORT.dateLabel}  ${formatDate(nowIso)}`, rx, margin + 12)
      doc.text(`${REPORT.timeLabel}  ${nowTime}`, rx, margin + 25)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, rx, margin + 38)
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
              <span className={styles.counterValue}>{counts[c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Service Wise Report form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('service', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.innerBox}>
            <div className={styles.switchRow}>
              {switchBox(STATUS_LABEL, STATUSES, status, pickStatus)}
              {switchBox(CATEGORY_LABEL, CATEGORIES[status], category, setCategory)}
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

export default ServiceWiseReport
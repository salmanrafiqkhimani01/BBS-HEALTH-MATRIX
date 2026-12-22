import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './OpdPatientMonthly.module.css'
import { PAGE, COUNTERS, FORM_TITLE, CATEGORY_LABEL, CATEGORIES, FIELDS, CONSULTANT, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './OpdPatientMonthlyData'

const OpdPatientMonthly = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [category, setCategory] = useState(CATEGORIES[0].key)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [consultant, setConsultant] = useState(CONSULTANT.default)
  const [dropOpen, setDropOpen] = useState(false)
  const [dropQuery, setDropQuery] = useState('')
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

  const catRecords = RECORDS.filter((r) => r.category === category)

  const today = todayIso()
  const counts = {
    today: catRecords.filter((r) => r.date === today).length,
    month: catRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: catRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const dropOptions = CONSULTANT.options.filter((o) => o.toLowerCase().includes(dropQuery.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickConsultant = (option) => {
    setConsultant(option)
    setDropOpen(false)
    setDropQuery('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's MONTHLY_PATIENT) */
  const preview = () => {
    const rows = catRecords.filter(
      (r) => (consultant === CONSULTANT.all || r.consultant === consultant) && (!form.fromDate || r.date >= form.fromDate) && (!form.toDate || r.date <= form.toDate),
    )

    /* One line per doctor with a count for each patient group */
    const doctors = [...new Set(rows.map((r) => r.consultant))].sort()
    const lines = doctors.map((doc, i) => {
      const list = rows.filter((r) => r.consultant === doc)
      const counts = REPORT.groups.map((g) => list.filter((r) => r.group === g.key).length)
      return [String(i + 1), doc, ...counts.map(String), String(list.length)]
    })
    const groupTotals = REPORT.groups.map((g) => rows.filter((r) => r.group === g.key).length)

    const { colors, sizes, margin, font } = PDF
    const pdf = new jsPDF({ unit: 'pt', format: PDF.format })
    const pageW = pdf.internal.pageSize.getWidth()
    const pageH = pdf.internal.pageSize.getHeight()
    const lastCol = REPORT.groups.length + 2
    pdf.setProperties({ title: REPORT.tabTitle })
    pdf.viewerPreferences({ DisplayDocTitle: true })

    autoTable(pdf, {
      startY: PDF.tableTop,
      margin: { top: PDF.tableTop, left: margin, right: margin, bottom: margin + 14 },
      head: [[REPORT.sNoLabel, REPORT.doctorLabel, ...REPORT.groups.map((g) => g.label), REPORT.totalLabel]],
      body: lines.length ? lines : [[{ content: REPORT.empty, colSpan: lastCol + 1, styles: { halign: 'center', textColor: colors.muted } }]],
      foot: lines.length ? [['', REPORT.grandTotal, ...groupTotals.map(String), String(rows.length)]] : undefined,
      showFoot: 'lastPage',
      theme: 'grid',
      styles: { font, fontSize: sizes.table, cellPadding: 6, halign: 'center', valign: 'middle', textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5 },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.navy },
      footStyles: { fillColor: colors.tint, textColor: colors.navy, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: colors.stripe },
      columnStyles: { 1: { halign: 'left', cellWidth: 'auto' }, [lastCol]: { fontStyle: 'bold', fillColor: colors.tint } },
      didParseCell: (data) => {
        if (data.section === 'head' && data.column.index === 1) data.cell.styles.halign = 'left'
        if (data.section === 'foot' && data.column.index === 1) data.cell.styles.halign = 'right'
        if (data.section === 'foot' && data.column.index === lastCol) {
          data.cell.styles.fillColor = colors.navy
          data.cell.styles.textColor = colors.cream
        }
      },
      didDrawCell: (data) => {
        if (data.section === 'head') {
          pdf.setDrawColor(...colors.coral)
          pdf.setLineWidth(1.5)
          pdf.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height)
        }
      },
    })

    /* Header and page number on every page */
    const pages = pdf.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      pdf.setPage(p)
      pdf.setDrawColor(...colors.coral)
      pdf.setLineWidth(1.5)
      pdf.roundedRect(margin, margin, 62, 30, 4, 4)
      pdf.setTextColor(...colors.navy)
      pdf.setFont(font, 'bold')
      pdf.setFontSize(sizes.logo)
      pdf.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })

      const tx = margin + 76
      pdf.setFontSize(sizes.company)
      pdf.text(REPORT.company, tx, margin + 13)
      pdf.setTextColor(...colors.coral)
      pdf.setFontSize(sizes.title)
      pdf.text(REPORT.titles[category], tx, margin + 31)
      pdf.setTextColor(...colors.navy)
      pdf.setFontSize(sizes.range)
      pdf.text(`${REPORT.fromLabel} ${formatDate(form.fromDate)}     ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 48)

      if (pages > 1) {
        pdf.setFont(font, 'normal')
        pdf.setFontSize(sizes.page)
        pdf.setTextColor(...colors.muted)
        pdf.text(`${p} / ${pages}`, pageW / 2, pageH - margin + 6, { align: 'center' })
      }
    }

    const tab = window.open(pdf.output('bloburl'), '_blank')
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

      {/* ---------- O.P.D Monthly Patient Report form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('calendar', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.categoryBox}>
            <span className={styles.label}>{CATEGORY_LABEL}</span>
            <div className={styles.types}>
              {CATEGORIES.map((c) => (
                <button key={c.key} type="button" className={`${styles.typeBtn} ${category === c.key ? styles.typeActive : ''}`} onClick={() => setCategory(c.key)}>
                  {icon(c.icon)}
                  {c.label}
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

            <div className={`${styles.field} ${styles.fullRow}`}>
              <span className={styles.label}>{CONSULTANT.label}</span>
              <div className={styles.drop}>
                <button type="button" className={`${styles.input} ${styles.dropBtn} ${dropOpen ? styles.dropBtnOpen : ''}`} onClick={() => setDropOpen((o) => !o)}>
                  <span className={styles.dropValue}>{consultant}</span>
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
                        <span className={styles.dropEmpty}>{CONSULTANT.noMatch}</span>
                      ) : (
                        dropOptions.map((o) => (
                          <button key={o} type="button" className={`${styles.dropItem} ${o === consultant ? styles.dropItemActive : ''}`} onClick={() => pickConsultant(o)}>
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

          <button type="button" className={styles.previewBtn} onClick={preview}>
            {icon('eye')}
            {BUTTONS.preview}
          </button>
        </div>
      </section>
    </div>
  )
}

export default OpdPatientMonthly
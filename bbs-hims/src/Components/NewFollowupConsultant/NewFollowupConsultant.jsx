import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './NewFollowupConsultant.module.css'
import { PAGE, COUNTERS, FORM_TITLE, TYPE_LABEL, TYPES, FIELDS, CONSULTANT, SUMMARY_LABEL, BUTTONS, VISIT, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './NewFollowupConsultantData'

const NewFollowupConsultant = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [consultant, setConsultant] = useState(CONSULTANT.all)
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

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const typeRecords = RECORDS.filter((r) => type === 'all' || r.type === type)

  const today = todayIso()
  const counts = {
    today: typeRecords.filter((r) => r.date === today).length,
    month: typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const dropOptions = CONSULTANT.options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

  /* A = new, B = follow-up, C = cancelled, D = panel. Total = A + B + D - C */
  const stats = (list) => {
    const a = list.filter((r) => r.visit === 'new' && !r.panel).length
    const b = list.filter((r) => r.visit === 'followup').length
    const c = list.filter((r) => r.cancelled).length
    const d = list.filter((r) => r.panel).length
    return { a, b, c, d, total: a + b + d - c }
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickConsultant = (option) => {
    setConsultant(option)
    setDropOpen(false)
    setQuery('')
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's CONSULTANT_PATIENT_HISTORY report) */
  const preview = () => {
    const rows = typeRecords
      .filter((r) => r.date >= form.fromDate && r.date <= form.toDate && (consultant === CONSULTANT.all || r.consultant === consultant))
      .sort((x, y) => `${x.date}T${x.time}`.localeCompare(`${y.date}T${y.time}`))
    const names = [...new Set(rows.map((r) => r.consultant))].sort((x, y) => x.localeCompare(y))

    const kind = summaryOnly ? 'summary' : 'detail'
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const time12 = `${pad(now.getHours() % 12 || 12)}:${pad(now.getMinutes())} ${now.getHours() < 12 ? 'AM' : 'PM'}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle[kind] })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page): logo, company, title, period | print date, time */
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
    doc.text(`${REPORT.periodLabel[kind]}${formatDate(form.fromDate)} ${REPORT.toLabel} ${formatDate(form.toDate)}`, tx, margin + 45)

    const rx = pageW - margin - PDF.rightBlock
    doc.text(`${REPORT.printDateLabel} ${formatDate(nowIso)}`, rx, margin + 14)
    doc.text(`${REPORT.printTimeLabel} ${time12}`, rx, margin + 29)

    doc.setDrawColor(...colors.line)
    doc.setLineWidth(1)
    doc.line(margin, margin + 54, pageW - margin, margin + 54)

    const base = {
      startY: margin + 64,
      theme: 'grid',
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream, valign: 'middle' },
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin + 10 },
    }

    if (kind === 'detail') {
      /* Detail: one heading row per consultant, its patients, then its New / Followup / Cancel counts */
      const cols = REPORT.detailColumns
      const groupStyle = { fillColor: colors.tint, fontStyle: 'bold', textColor: colors.navy }
      const countStyle = { fillColor: colors.stripe, fontStyle: 'bold' }
      const followText = (r) => (r.cancelled ? VISIT.cancel : VISIT[r.visit])
      const body = names.length
        ? names.flatMap((n) => {
            const list = rows.filter((r) => r.consultant === n)
            const s = stats(list)
            return [
              [{ content: n, colSpan: cols.length + 1, styles: groupStyle }],
              ...list.map((r, i) => [String(i + 1), r.visitNo, r.name, formatDate(r.date), r.time.replace(':', ''), r.consultant, r.contact, followText(r)]),
              [
                `${n} | ${list.length}`,
                '',
                REPORT.newPanelLabel,
                String(s.a + s.d - s.c),
                REPORT.followLabel,
                String(s.b),
                REPORT.cancelLabel,
                String(s.c),
              ].map((v) => ({ content: v, styles: countStyle })),
            ]
          })
        : [[{ content: REPORT.empty, colSpan: cols.length + 1, styles: { halign: 'center' } }]]

      autoTable(doc, {
        ...base,
        head: [cols.map((c) => (c.key === 'dateTime' ? { content: c.label, colSpan: 2 } : c.label))],
        body,
        columnStyles: { 0: { halign: 'center', cellWidth: 70 }, 1: { cellWidth: 66 }, 2: { cellWidth: 'auto' }, 3: { cellWidth: 58 }, 4: { cellWidth: 46 }, 5: { cellWidth: 110 }, 6: { cellWidth: 62 }, 7: { cellWidth: 50 } },
      })
    } else {
      /* Summary: one row per consultant with A / B / C / D counts and a grand total */
      const cols = REPORT.summaryColumns
      const all = stats(rows)
      autoTable(doc, {
        ...base,
        head: [cols.map((c) => c.label)],
        body: names.length
          ? names.map((n) => {
              const s = stats(rows.filter((r) => r.consultant === n))
              return cols.map((c) => (c.key === 'name' ? n : String(s[c.key])))
            })
          : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]],
        foot: [cols.map((c) => (c.key === 'name' ? REPORT.grandTotal : String(all[c.key])))],
        showFoot: 'lastPage',
        footStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head },
        columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.key === 'name' ? 'left' : 'right', cellWidth: c.width || 'auto' }])),
        didParseCell: (data) => {
          if (data.section === 'head' && data.column.index > 0) data.cell.styles.halign = 'center'
          if (data.section === 'foot' && data.column.index > 0) data.cell.styles.halign = 'right'
          if (data.section === 'body' && cols[data.column.index].key === 'total' && names.length) data.cell.styles.fillColor = colors.tint
        },
      })
    }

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

      {/* ---------- Consultant Report form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('stethoscope', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.innerBox}>
            <div className={styles.switchBox}>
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
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={form[f.name]} onChange={handleForm} />
                </label>
              ))}

              <div className={styles.field}>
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
                        <input className={styles.dropInput} type="text" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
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

export default NewFollowupConsultant
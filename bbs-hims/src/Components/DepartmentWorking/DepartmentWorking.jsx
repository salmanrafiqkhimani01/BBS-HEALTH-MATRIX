import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './DepartmentWorking.module.css'
import { PAGE, COUNTERS, FORM_TITLE, PERIOD_LABEL, PERIODS, CATEGORY_LABEL, CATEGORIES, FIELDS, DEPARTMENT, SUMMARY_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './DepartmentWorkingData'

const DepartmentWorking = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }
  const monthStartIso = () => `${todayIso().slice(0, 8)}01`

  const [period, setPeriod] = useState(PERIODS[0].key)
  const [category, setCategory] = useState(CATEGORIES[0].key)
  const [form, setForm] = useState({ fromDate: monthStartIso(), toDate: todayIso() })
  const [depts, setDepts] = useState([])
  const [dropOpen, setDropOpen] = useState(false)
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

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const deptName = (id) => DEPARTMENT.options.find((o) => o.id === id).name

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.date === today).length,
    month: RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const dropOptions = DEPARTMENT.options.filter((o) => !depts.includes(o.id) && o.name.toLowerCase().includes(query.trim().toLowerCase()))

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const addDept = (id) => {
    setDepts((prev) => [...prev, id])
    setQuery('')
  }

  const removeDept = (e, id) => {
    e.stopPropagation()
    setDepts((prev) => prev.filter((d) => d !== id))
  }

  const clearDepts = (e) => {
    e.stopPropagation()
    setDepts([])
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's Department_Work report) */
  const preview = () => {
    const rows = RECORDS.filter((r) => {
      if (form.fromDate && r.date < form.fromDate) return false
      if (form.toDate && r.date > form.toDate) return false
      if (category !== 'all' && r.category !== category) return false
      return depts.length === 0 || depts.includes(r.deptId)
    }).sort((x, y) => x.date.localeCompare(y.date))

    /* Columns = every month (Monthly) or every year (Yearly) between From and To */
    const periodOf = (iso) => (period === 'monthly' ? `${MONTHS[Number(iso.slice(5, 7)) - 1]}-${iso.slice(0, 4)}` : iso.slice(0, 4))
    const periods = []
    for (let d = new Date(`${form.fromDate.slice(0, 7)}-01T00:00:00`); d <= new Date(`${form.toDate}T00:00:00`); d.setMonth(d.getMonth() + 1)) {
      const key = periodOf(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`)
      if (!periods.includes(key)) periods.push(key)
    }

    /* Rows = picked departments (or all), same names joined, A to Z */
    const ids = depts.length ? depts : DEPARTMENT.options.map((o) => o.id)
    const names = [...new Set(ids.map(deptName))].sort((x, y) => x.localeCompare(y))
    const ofName = (n) => rows.filter((r) => deptName(r.deptId) === n)
    const amount = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    const pair = (list) => [amount(list.reduce((s, r) => s + r.fee, 0)), String(list.length)]

    const longDate = (iso) => {
      const [y, m, dd] = iso.split('-')
      return `${dd} ${MONTHS[Number(m) - 1]} ${y}`
    }

    const kind = summary ? 'summary' : 'detail'
    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: periods.length > PDF.landscapeAfter ? 'landscape' : 'portrait' })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: `${REPORT.fileName[kind]}_${form.fromDate.replaceAll('-', '')}_${form.toDate.replaceAll('-', '')}.pdf` })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page) */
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
    doc.setFontSize(sizes.branch)
    doc.text(REPORT.branch, tx, margin + 30)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.city)
    doc.text(REPORT.city, tx, margin + 44)

    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.title)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.titles[kind], margin, margin + 70)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.info)
    doc.setTextColor(...colors.navy)
    const periodName = PERIODS.find((p) => p.key === period).label
    const deptText = depts.length ? `${REPORT.selectedDepartments} (${depts.length})` : REPORT.allDepartments
    doc.text(`${REPORT.periodLabel} ${periodName}   |   ${longDate(form.fromDate)} ${REPORT.toLabel} ${longDate(form.toDate)}`, margin, margin + 86)
    doc.text(`${REPORT.deptLabel} ${deptText}   |   ${REPORT.categoryLabel} ${REPORT.categoryNames[category]}`, margin, margin + 100)

    const tableStyles = {
      theme: 'grid',
      styles: { font, fontSize: sizes.table, cellPadding: 5, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream, halign: 'center' },
      margin: { left: margin, right: margin, bottom: margin + 16 },
    }
    const grand = { fillColor: colors.tint, fontStyle: 'bold' }

    /* Table 1: department x period (amount + patients) with grand total */
    autoTable(doc, {
      ...tableStyles,
      startY: margin + 112,
      tableWidth: 'wrap',
      head: [
        [{ content: REPORT.departmentHead, styles: { halign: 'left' } }, ...periods.map((p) => ({ content: p, colSpan: 2 })), { content: REPORT.grandTotal, colSpan: 2 }],
        ['', ...[...periods, REPORT.grandTotal].flatMap(() => [REPORT.amountHead, REPORT.patientsHead])],
      ],
      body: [
        ...names.map((n) => [n, ...periods.flatMap((p) => pair(ofName(n).filter((r) => periodOf(r.date) === p))), ...pair(ofName(n))]),
        [{ content: REPORT.grandTotal, styles: grand }, ...[...periods.flatMap((p) => pair(rows.filter((r) => periodOf(r.date) === p))), ...pair(rows)].map((v) => ({ content: v, styles: grand }))],
      ],
      columnStyles: { 0: { cellWidth: 130 } },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index > 0) data.cell.styles.halign = 'right'
      },
    })

    /* Table 2 (detail only): every visit */
    if (kind === 'detail') {
      let y = doc.lastAutoTable.finalY + 30
      if (y + 60 > pageH - margin) {
        doc.addPage()
        y = margin + 10
      }
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.block)
      doc.setTextColor(...colors.navy)
      doc.text(REPORT.visitTitle, margin, y)
      const cols = REPORT.visitColumns
      const firstNum = cols.findIndex((c) => c.key === 'patients')
      autoTable(doc, {
        ...tableStyles,
        startY: y + 8,
        head: [cols.map((c) => c.label)],
        body: [
          ...rows.map((r) => cols.map((c) => {
            if (c.key === 'department') return deptName(r.deptId)
            if (c.key === 'period') return periodOf(r.date)
            if (c.date) return longDate(r.date)
            if (c.key === 'patients') return '1'
            if (c.money) return amount(r.fee)
            return r[c.key]
          })),
          [{ content: REPORT.grandTotal, styles: grand }, ...cols.slice(1).map((c, i) => ({ content: i + 1 === firstNum ? String(rows.length) : c.money ? amount(rows.reduce((s, r) => s + r.fee, 0)) : '', styles: grand }))],
        ],
        rowPageBreak: 'avoid',
        columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.align || 'left' }])),
      })
    }

    /* Page number on every page (bottom right) */
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.page)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, pageW - margin, pageH - margin + 6, { align: 'right' })
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    showToast(rows.length ? TOAST.ready : TOAST.noData)
  }

  const switchBox = (title, list, value, onPick, cls) => (
    <div className={styles.switchBox}>
      <span className={styles.label}>{title}</span>
      <div className={`${styles.types} ${cls}`}>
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
              <span className={styles.counterValue}>{counts[c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Department Working Report form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('building', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.switchRow}>
            {switchBox(PERIOD_LABEL, PERIODS, period, setPeriod, styles.types2)}
            {switchBox(CATEGORY_LABEL, CATEGORIES, category, setCategory, styles.types5)}
          </div>

          <div className={styles.formGrid}>
            {FIELDS.map((f) => (
              <label key={f.name} className={styles.field}>
                <span className={styles.label}>{f.label}</span>
                <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={form[f.name]} onChange={handleForm} />
              </label>
            ))}

            <div className={`${styles.field} ${styles.fullRow}`}>
              <span className={styles.label}>{DEPARTMENT.label}</span>
              <div className={styles.drop}>
                <div className={`${styles.tagBox} ${dropOpen ? styles.tagBoxOpen : ''}`} onClick={() => setDropOpen(true)}>
                  {depts.map((id) => (
                    <span key={id} className={styles.tag}>
                      <button type="button" className={styles.tagX} onClick={(e) => removeDept(e, id)} aria-label={`${DEPARTMENT.remove} ${deptName(id)}`}>
                        {icon('close')}
                      </button>
                      {deptName(id)}
                    </span>
                  ))}
                  <input
                    className={styles.tagInput}
                    type="text"
                    value={query}
                    placeholder={depts.length ? '' : DEPARTMENT.placeholder}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setDropOpen(true)
                    }}
                    onFocus={() => setDropOpen(true)}
                    onBlur={() => setTimeout(() => setDropOpen(false), 150)}
                  />
                  {depts.length > 0 && (
                    <button type="button" className={styles.clearAll} onMouseDown={(e) => e.preventDefault()} onClick={clearDepts} aria-label={DEPARTMENT.clearAll}>
                      {icon('close')}
                    </button>
                  )}
                </div>

                {dropOpen && (
                  <div className={styles.dropMenu}>
                    <div className={styles.dropList}>
                      {dropOptions.length === 0 ? (
                        <span className={styles.dropEmpty}>{DEPARTMENT.noMatch}</span>
                      ) : (
                        dropOptions.map((o) => (
                          <button key={o.id} type="button" className={styles.dropItem} onMouseDown={(e) => e.preventDefault()} onClick={() => addDept(o.id)}>
                            {o.name}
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

          <button type="button" className={styles.previewBtn} onClick={preview}>
            {icon('eye')}
            {BUTTONS.preview}
          </button>
        </div>
      </section>
    </div>
  )
}

export default DepartmentWorking
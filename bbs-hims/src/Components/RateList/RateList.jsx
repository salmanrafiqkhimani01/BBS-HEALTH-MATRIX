import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './RateList.module.css'
import { PAGE, COUNTERS, FORM_TITLE, SELECTS, ALL_SERVICES, RATE_TYPES, DEPARTMENTS, RATE_RULES, TABLE, DIALOG_TEXT, BUTTONS, REPORT, PDF, TOAST, MONTHS, ICONS } from './RateListData'

const RateList = () => {
  const [department, setDepartment] = useState('')
  const [service, setService] = useState('')
  const [rateType, setRateType] = useState('')
  const [dialog, setDialog] = useState(false)
  const [toast, setToast] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const counts = {
    departments: DEPARTMENTS.length,
    services: DEPARTMENTS.reduce((s, d) => s + d.services.length, 0),
    rateTypes: RATE_TYPES.length,
  }

  const dept = DEPARTMENTS.find((d) => d.name === department)
  const noServices = dept && dept.services.length === 0

  /* Rows: chosen service (or all), for the chosen rate type (or all rate types) */
  const rows = []
  if (dept && service) {
    const services = service === ALL_SERVICES ? dept.services : dept.services.filter(([n]) => n === service)
    const types = rateType ? [rateType] : RATE_TYPES
    services.forEach(([name, price]) =>
      types.forEach((t) => {
        const rule = RATE_RULES[t]
        rows.push({ service: name, rateType: t, charges: price, doctor: Math.round(price * rule.doctor), panel: Math.round(price * rule.panel) })
      }),
    )
  }

  let message = TABLE.pickDepartment
  if (noServices) message = TABLE.noServices
  else if (dept) message = TABLE.pickService

  /* ---------- Handlers ---------- */
  const pickDepartment = (e) => {
    const value = e.target.value
    setDepartment(value)
    setService('')
    setRateType('')
    const found = DEPARTMENTS.find((d) => d.name === value)
    if (found && found.services.length === 0) setDialog(true)
  }

  /* Opens the rate list as a PDF in a new tab */
  const print = () => {
    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    const now = new Date()
    const printDate = `${String(now.getDate()).padStart(2, '0')}-${MONTHS[now.getMonth()]}-${now.getFullYear()}`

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
    doc.text(`${REPORT.departmentLabel} ${department}     ${REPORT.rateTypeLabel} ${rateType || REPORT.allRateTypes}`, tx, margin + 45)
    doc.text(`${REPORT.dateLabel} ${printDate}`, pageW - margin, margin + 14, { align: 'right' })

    const cols = TABLE.columns
    autoTable(doc, {
      startY: margin + 58,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body: rows.map((r, i) => cols.map((c) => (c.key === 'sNo' ? String(i + 1) : c.money ? money(r[c.key]) : r[c.key]))),
      styles: { font, fontSize: sizes.table, cellPadding: 4, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5 },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream },
      alternateRowStyles: { fillColor: colors.stripe },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.money ? 'right' : c.center ? 'center' : 'left', cellWidth: PDF.widths[c.key] || 'auto' }])),
      didParseCell: (data) => {
        const col = cols[data.column.index]
        if (data.section === 'head') data.cell.styles.halign = col.money ? 'right' : col.center ? 'center' : 'left'
      },
      margin: { left: margin, right: margin, bottom: margin + 10 },
    })

    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFontSize(sizes.info)
      doc.setTextColor(...colors.navy)
      doc.text(`${REPORT.pageLabel} ${p} ${REPORT.pageOf} ${pages}`, pageW - margin, pageH - 16, { align: 'right' })
    }

    const tab = window.open(doc.output('bloburl'), '_blank')
    showToast(tab ? TOAST.ready : REPORT.popupBlocked)
  }

  const select = (label, value, onChange, options, disabled) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <span className={styles.selectWrap}>
        <select className={styles.select} value={value} onChange={onChange} disabled={disabled}>
          {options}
        </select>
        {icon('chevDown', styles.chev)}
      </span>
    </label>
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

      {/* ---------- Rate List ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('list', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.filterRow}>
          {select(SELECTS.department.label, department, pickDepartment, [
            <option key="" value="">{SELECTS.department.placeholder}</option>,
            ...DEPARTMENTS.map((d) => <option key={d.name} value={d.name}>{d.name}</option>),
          ])}

          {select(
            SELECTS.service.label,
            service,
            (e) => setService(e.target.value),
            noServices
              ? []
              : [
                  <option key="" value="">{SELECTS.service.placeholder}</option>,
                  ...(dept ? [<option key={ALL_SERVICES} value={ALL_SERVICES}>{SELECTS.service.all}</option>, ...dept.services.map(([n]) => <option key={n} value={n}>{n}</option>)] : []),
                ],
            noServices,
          )}

          {select(SELECTS.rateType.label, rateType, (e) => setRateType(e.target.value), [
            <option key="" value="">{SELECTS.rateType.placeholder}</option>,
            ...RATE_TYPES.map((t) => <option key={t} value={t}>{t}</option>),
          ])}

          <button type="button" className={styles.printBtn} onClick={print} disabled={rows.length === 0}>
            {icon('print')}
            {BUTTONS.print}
          </button>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c.key} className={`${styles.th} ${c.money ? styles.right : ''} ${c.center ? styles.center : ''}`}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.empty}>{message}</td>
                </tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={`${r.service}-${r.rateType}`} className={styles.row}>
                    {TABLE.columns.map((c) => (
                      <td key={c.key} className={`${styles.td} ${c.money ? `${styles.right} ${styles.mono}` : ''} ${c.center ? styles.center : ''}`}>
                        {c.key === 'sNo' ? i + 1 : c.money ? money(r[c.key]) : r[c.key]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- No Services Found dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.infoBig}>i</div>
            <h3 className={styles.dialogTitle}>{DIALOG_TEXT.title}</h3>
            <p className={styles.dialogText}>{DIALOG_TEXT.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(false)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RateList
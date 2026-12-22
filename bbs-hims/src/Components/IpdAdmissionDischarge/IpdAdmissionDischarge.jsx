import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './IpdAdmissionDischarge.module.css'
import { PAGE, COUNTERS, FORM_TITLE, PATIENT_LABEL, PATIENT_TYPES, REPORT_LABEL, REPORT_TYPES, PANEL, DISCHARGE_TYPE, RANGE, DATE_LABEL, DATE_WISE_LABEL, BUTTONS, REPORT, PDF, TOAST, MONTHS, RECORDS, ICONS } from './IpdAdmissionDischargeData'

const IpdAdmissionDischarge = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [patientType, setPatientType] = useState(PATIENT_TYPES[0].key)
  const [reportType, setReportType] = useState(REPORT_TYPES[0].key)
  const [panel, setPanel] = useState(PANEL.all)
  const [dischargeType, setDischargeType] = useState('')
  const [form, setForm] = useState({ fromDate: todayIso(), toDate: todayIso() })
  const [dateWise, setDateWise] = useState(true)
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

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.admitDate === today).length,
    month: RECORDS.filter((r) => r.admitDate.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.admitDate.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* Builds the PDF report and opens it in a new tab (like the old site's DISCHARGE_DETAILS) */
  const preview = () => {
    const match = PATIENT_TYPES.find((p) => p.key === patientType).match
    const inRange = (iso) => !dateWise || (iso && iso >= form.fromDate && iso <= form.toDate)

    const base = RECORDS.filter((r) => match.includes(r.type) && (panel === PANEL.all || r.panel === panel))
    const typeFilter = reportType === 'dischargeType' && dischargeType
    const discharged = base.filter((r) => r.dischargeDate && inRange(r.dischargeDate) && (!typeFilter || r.dischargeType === dischargeType))

    let rows = []
    if (reportType === 'admission') rows = base.filter((r) => inRange(r.admitDate))
    else if (reportType === 'discharge' || reportType === 'dischargeType') rows = discharged
    else rows = base.filter((r) => inRange(r.admitDate) || (r.dischargeDate && inRange(r.dischargeDate)))
    rows = [...rows].sort((x, y) => x.ipdNo.localeCompare(y.ipdNo))

    const dashDate = (iso) => {
      const [y, m, d] = iso.split('-')
      return `${d}-${MONTHS[Number(m) - 1]}-${y}`
    }
    const spaceDate = (iso) => (iso ? dashDate(iso).replaceAll('-', ' ') : '')
    const now = new Date()
    const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const printed = `${dashDate(nowIso)} ${pad(now.getHours() % 12 || 12)}:${pad(now.getMinutes())} ${now.getHours() < 12 ? 'AM' : 'PM'}`

    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    /* Header (first page): logo, company, city, range, filters */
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
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.city)
    doc.text(REPORT.city, tx, margin + 32)

    const rangeText = dateWise ? `${REPORT.fromLabel} ${dashDate(form.fromDate)}     ${REPORT.toLabel} ${dashDate(form.toDate)}` : REPORT.allDates
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.range)
    doc.text(rangeText, margin, margin + 60)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.info)
    doc.text(`${REPORT.printedLabel} ${printed}`, pageW - margin, margin + 60, { align: 'right' })
    doc.text(
      `${REPORT.patientTypeLabel} ${REPORT.patientNames[patientType]}     ${REPORT.reportLabel} ${REPORT.reportNames[reportType]}     ${REPORT.panelLabel} ${panel}`,
      margin,
      margin + 76,
    )
    doc.text(`${REPORT.dischargeTypeLabel} ${typeFilter ? dischargeType : ''}`, pageW - margin, margin + 76, { align: 'right' })

    /* Table: one heading row per panel, then its patients */
    const cols = REPORT.columns
    const cell = (c, r) => {
      if (c.date) return spaceDate(r[c.key])
      return r[c.key] || ''
    }
    const panels = [...new Set(rows.map((r) => r.panel))]
    const groupStyle = { fillColor: colors.tint, fontStyle: 'bold', halign: 'left', textColor: colors.navy }
    const body = rows.length
      ? panels.flatMap((p) => [
          [{ content: p, colSpan: cols.length, styles: groupStyle }],
          ...rows.filter((r) => r.panel === p).map((r) => cols.map((c) => cell(c, r))),
        ])
      : [[{ content: REPORT.empty, colSpan: cols.length, styles: { halign: 'center' } }]]

    autoTable(doc, {
      startY: margin + 86,
      theme: 'grid',
      head: [cols.map((c) => c.label)],
      body,
      foot: [[
        { content: REPORT.totalPatients, colSpan: cols.length - 1, styles: { halign: 'left' } },
        { content: String(rows.length), styles: { halign: 'center' } },
      ]],
      showFoot: 'lastPage',
      styles: { font, fontSize: sizes.table, cellPadding: 3.5, textColor: colors.navy, lineColor: colors.line, lineWidth: 0.5, valign: 'middle' },
      headStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, halign: 'center', lineColor: colors.cream },
      footStyles: { fillColor: colors.navy, textColor: colors.cream, fontStyle: 'bold', fontSize: sizes.head, lineColor: colors.cream },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.align || 'left', cellWidth: c.width || 'auto' }])),
      rowPageBreak: 'avoid',
      margin: { left: margin, right: margin, bottom: margin + 10 },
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
              <span className={styles.counterValue}>{counts[c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Report Filters form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('filter', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          {switchBox(PATIENT_LABEL, PATIENT_TYPES, patientType, setPatientType)}
          {switchBox(REPORT_LABEL, REPORT_TYPES, reportType, setReportType)}

          <div className={styles.panelRow}>
            <div className={styles.box}>
              <label className={styles.field}>
                <span className={styles.label}>{PANEL.label}</span>
                <select className={`${styles.input} ${styles.select}`} value={panel} onChange={(e) => setPanel(e.target.value)}>
                  {PANEL.options.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </label>
            </div>

            {reportType === 'dischargeType' && (
              <div className={styles.box}>
                <label className={styles.field}>
                  <span className={styles.label}>{DISCHARGE_TYPE.label}</span>
                  <select className={`${styles.input} ${styles.select}`} value={dischargeType} onChange={(e) => setDischargeType(e.target.value)}>
                    <option value="">{DISCHARGE_TYPE.all}</option>
                    {DISCHARGE_TYPE.options.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          <div className={styles.rangeGrid}>
            {RANGE.map((r) => (
              <div key={r.name} className={`${styles.rangeBox} ${dateWise ? '' : styles.rangeOff}`}>
                <span className={styles.rangeTitle}>
                  {icon(r.icon, styles.rangeIcon)}
                  {r.title}
                </span>
                <label className={styles.field}>
                  <span className={styles.label}>{DATE_LABEL}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name={r.name} value={form[r.name]} onChange={handleForm} disabled={!dateWise} />
                </label>
              </div>
            ))}
          </div>

          <div className={styles.box}>
            <label className={styles.toggleRow}>
              <input className={styles.toggleInput} type="checkbox" checked={dateWise} onChange={(e) => setDateWise(e.target.checked)} />
              <span className={`${styles.toggle} ${dateWise ? styles.toggleOn : ''}`}>
                <span className={styles.knob} />
              </span>
              <span className={styles.toggleText}>{DATE_WISE_LABEL}</span>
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

export default IpdAdmissionDischarge
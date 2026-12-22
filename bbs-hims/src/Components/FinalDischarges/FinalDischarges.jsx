import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './FinalDischarges.module.css'
import { PAGE, COUNTERS, ECG, FILTERS, TYPES, TABLE, REPORT, SUMMARY, BILL, MONTHS, PATIENTS, ICONS } from './FinalDischargesData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* "2026-10-01" -> "01-Oct-2026" */
const showDate = (iso) => {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}

/* "2026-10-01 15:07" -> "01-Oct-2026 03:07 PM" */
const showDateTime = (value) => {
  if (!value) return ''
  const [h, min] = value.slice(11, 16).split(':').map(Number)
  return `${showDate(value)} ${pad(h % 12 || 12)}:${pad(min)} ${h < 12 ? 'AM' : 'PM'}`
}

/* "2026-10-01 15:07" -> "01-Oct-2026 15:07" (used in the PDFs) */
const pdfDateTime = (value) => `${showDate(value)} ${value.slice(11, 16)}`

/* Current time for "Printed:" */
const nowText = () => {
  const d = new Date()
  return `${pad(d.getDate())}-${MONTHS[d.getMonth()]}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const money = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/* Whole days between admission and discharge */
const stayDays = (p) => Math.max(1, Math.round((new Date(p.discharge.slice(0, 10)) - new Date(p.admission.slice(0, 10))) / 86400000))

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const NAVY = [22, 32, 46]
const CORAL = [194, 65, 12]
const LINE = [227, 220, 208]
const HEAD = { fillColor: NAVY, textColor: 255, fontStyle: 'bold', fontSize: 8.5 }
const BASE = { fontSize: 8.5, cellPadding: 4, textColor: [30, 30, 30], lineColor: LINE, lineWidth: 0.5 }

/* Logo + company name at the top of every report */
const reportTop = (doc, title, withBox) => {
  const W = doc.internal.pageSize.getWidth()
  try {
    doc.addImage(logo, 'PNG', 36, 30, 60, 24)
  } catch {
    /* logo could not be loaded: print without it */
  }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.setTextColor(...NAVY)
  doc.text(REPORT.company, 106, 48)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(70)
  if (withBox) {
    doc.text(REPORT.city, 106, 64)
    doc.setFillColor(...NAVY)
    doc.rect(W - 196, 30, 160, 30, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(255)
    doc.text(title, W - 116, 50, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(60)
    doc.text(`${REPORT.printed} ${nowText()}`, W - 36, 74, { align: 'right' })
  } else {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(20)
    doc.text(title, 106, 70)
  }
  doc.setDrawColor(...CORAL)
  doc.setLineWidth(1.5)
  doc.line(36, 84, W - 36, 84)
}

/* Footer line with page number */
const reportFoot = (doc, left) => {
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  doc.setDrawColor(...LINE)
  doc.setLineWidth(0.8)
  doc.line(36, H - 60, W - 36, H - 60)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(80)
  doc.text(left, 36, H - 46)
  doc.text(REPORT.page, W - 36, H - 46, { align: 'right' })
}

/* ---------- Discharge summary PDF ---------- */
const printSummary = (p) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  doc.setProperties({ title: SUMMARY.file })
  reportTop(doc, SUMMARY.heading, false)

  const sep = '    |    '
  autoTable(doc, {
    startY: 96,
    margin: { left: 36, right: 36 },
    body: [
      [`${SUMMARY.patient}: ${p.patient}${sep}${SUMMARY.age}: ${p.age.toUpperCase()}${sep}${SUMMARY.gender}: ${p.gender}`],
      [`${SUMMARY.ipd}: ${p.ipdNo}${sep}${SUMMARY.mr}: ${p.mrNo}${sep}${SUMMARY.contact}: ${p.phone || REPORT.dash}`],
    ],
    theme: 'plain',
    styles: { ...BASE, fontStyle: 'bold', fillColor: [243, 239, 232], cellPadding: 3 },
  })
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY,
    margin: { left: 36, right: 36 },
    body: [
      [`${SUMMARY.admission}: ${pdfDateTime(p.admission)}${sep}${SUMMARY.discharge}: ${pdfDateTime(p.discharge)}${sep}${SUMMARY.consultant}: ${p.consultant}`],
      [`${SUMMARY.department}: ${REPORT.dash}${sep}${SUMMARY.bed}: ${p.bed}${sep}${SUMMARY.room}: ${p.ward}`],
      [`${SUMMARY.address}: ${p.address || REPORT.dash}`],
    ],
    theme: 'plain',
    styles: { ...BASE, cellPadding: 2 },
  })

  SUMMARY.sections.forEach((s) => {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 2,
      margin: { left: 36, right: 36 },
      head: [[s.label]],
      body: [[(p.summary && p.summary[s.key]) || REPORT.dash]],
      theme: 'grid',
      headStyles: HEAD,
      styles: BASE,
      bodyStyles: { minCellHeight: s.tall ? 30 : 20 },
    })
  })

  reportFoot(doc, `${REPORT.printed} ${nowText()}`)
  window.open(doc.output('bloburl'), '_blank')
}

/* Bill lines: detail = every service, summary = grouped by service type */
const billLines = (p, grouped) => {
  if (!grouped) return p.items.map((it) => [it.name, it.qty, money(it.rate), money(0), money(it.qty * it.rate)])
  const groups = []
  p.items.forEach((it) => {
    const key = it.group || it.name
    const g = groups.find((x) => x.name === key)
    if (g) {
      g.qty += it.qty
      g.amount += it.qty * it.rate
    } else {
      groups.push({ name: key, qty: it.qty, amount: it.qty * it.rate })
    }
  })
  return groups.map((g) => [g.name, g.qty, money(g.amount / g.qty), money(0), money(g.amount)])
}

/* ---------- Final bill PDF (detail or summary) ---------- */
const printBill = (p, grouped) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  doc.setProperties({ title: grouped ? BILL.summaryFile : BILL.detailFile })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  reportTop(doc, grouped ? BILL.summaryHeading : BILL.detailHeading, true)

  const total = p.items.reduce((s, it) => s + it.qty * it.rate, 0)
  const paid = p.payments.reduce((s, x) => s + x.amount, 0)
  const half = (W - 72 - 14) / 2

  autoTable(doc, {
    startY: 96,
    margin: { left: 36 },
    tableWidth: half,
    head: [[BILL.patientInfo]],
    body: [
      `${BILL.patient}: ${p.printName}`,
      `${BILL.mr}: ${p.mrNo}`,
      `${BILL.ageSex}: ${p.age.split(' ')[0]} / ${p.gender}`,
      `${BILL.phone}: ${p.phone}`,
      `${BILL.wardBed}: ${p.ward} / ${p.bed}`,
      `${BILL.consultant}: ${p.consultant}`,
    ].map((r) => [r]),
    theme: 'grid',
    headStyles: HEAD,
    styles: BASE,
  })
  const leftEnd = doc.lastAutoTable.finalY
  autoTable(doc, {
    startY: 96,
    margin: { left: 36 + half + 14 },
    tableWidth: half,
    head: [[BILL.billInfo]],
    body: [
      `${BILL.billNo}: ${p.billNo}`,
      `${BILL.billDate}: ${pdfDateTime(p.discharge)}`,
      `${BILL.ipd}: ${p.ipdNo}`,
      `${BILL.admitted}: ${pdfDateTime(p.admission)}`,
      `${BILL.discharged}: ${pdfDateTime(p.discharge)}`,
      `${BILL.stay}: ${stayDays(p)} ${BILL.days}    |    ${BILL.panel}: ${p.panel}`,
    ].map((r) => [r]),
    theme: 'grid',
    headStyles: HEAD,
    styles: BASE,
  })

  const numCols = { 1: { halign: 'right', cellWidth: 50 }, 2: { halign: 'right', cellWidth: 80 }, 3: { halign: 'right', cellWidth: 80 }, 4: { halign: 'right', cellWidth: 90 } }
  autoTable(doc, {
    startY: Math.max(leftEnd, doc.lastAutoTable.finalY) + 12,
    margin: { left: 36, right: 36 },
    head: [[{ content: BILL.details, colSpan: 5 }], BILL.detailCols],
    body: billLines(p, grouped),
    theme: 'grid',
    headStyles: HEAD,
    styles: BASE,
    columnStyles: numCols,
  })

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 12,
    margin: { left: 36, right: 36 },
    head: [[{ content: BILL.visits, colSpan: 3 }], BILL.visitCols],
    body: [
      ...p.visits.map((v) => [v.consultant, showDate(v.date), v.visits]),
      [{ content: BILL.totalVisits, styles: { fontStyle: 'bold' } }, '', { content: p.visits.reduce((s, v) => s + v.visits, 0), styles: { fontStyle: 'bold' } }],
    ],
    theme: 'grid',
    headStyles: HEAD,
    styles: BASE,
    columnStyles: { 1: { cellWidth: 110 }, 2: { halign: 'right', cellWidth: 90 } },
  })

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 16,
    margin: { left: 36, right: 36 },
    head: [[{ content: BILL.payments, colSpan: 7 }], BILL.paymentCols],
    body: p.payments.map((x) => [x.slipNo, showDate(x.date), x.time, x.status, x.user, money(0), money(x.amount)]),
    theme: 'grid',
    headStyles: HEAD,
    styles: BASE,
    columnStyles: { 5: { halign: 'right' }, 6: { halign: 'right' } },
  })

  const y = doc.lastAutoTable.finalY + 14
  autoTable(doc, {
    startY: y,
    margin: { left: 36 },
    tableWidth: half,
    head: [[{ content: BILL.status, colSpan: 2 }]],
    body: [
      [BILL.type, p.dischargeType],
      [BILL.condition, p.condition],
      [BILL.approvedBy, p.approvedBy],
      [BILL.preparedBy, p.preparedBy],
      [BILL.statusLabel, ''],
      [{ content: BILL.note, colSpan: 2, styles: { fontSize: 7.5, textColor: 110 } }],
    ],
    theme: 'plain',
    headStyles: HEAD,
    styles: { ...BASE, lineWidth: 0 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 100 } },
    tableLineColor: LINE,
    tableLineWidth: 0.8,
  })
  autoTable(doc, {
    startY: y,
    margin: { left: 36 + half + 14 },
    tableWidth: half,
    head: [[{ content: BILL.summary, colSpan: 2 }]],
    body: [
      [BILL.services, money(total)],
      [BILL.discount, `${money(0)} (0.00%)`],
      [BILL.netBill, money(total)],
      [BILL.advance, money(paid)],
      [BILL.received, money(paid)],
      [BILL.refundable, money(0)],
      [BILL.payable, money(total - paid)],
    ],
    theme: 'plain',
    headStyles: HEAD,
    styles: { ...BASE, lineWidth: 0, fontStyle: 'bold' },
    columnStyles: { 1: { halign: 'right', textColor: CORAL } },
    tableLineColor: LINE,
    tableLineWidth: 0.8,
  })

  reportFoot(doc, `${BILL.ipd}: ${p.ipdNo}   |   ${BILL.mr}: ${p.mrNo}`)
  doc.text(`${BILL.signature} ____________________`, W - 36, H - 28, { align: 'right' })
  window.open(doc.output('bloburl'), '_blank')
}

/* Duplicate Final Bill Printing (Wards > I.P.D Services > Final Discharges) */
const FinalDischarges = () => {
  const today = todayIso()
  const [type, setType] = useState('all')
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(null)

  /* Header counters: patients discharged (by discharge date) */
  const counts = {
    today: PATIENTS.filter((p) => p.discharge.slice(0, 10) === today).length,
    month: PATIENTS.filter((p) => p.discharge.slice(0, 7) === today.slice(0, 7)).length,
    year: PATIENTS.filter((p) => p.discharge.slice(0, 4) === today.slice(0, 4)).length,
  }

  const q = query.trim().toLowerCase()
  const rows = PATIENTS.filter((p) => {
    const day = p.discharge.slice(0, 10)
    if (type !== 'all' && p.type !== type) return false
    if (from && day < from) return false
    if (to && day > to) return false
    return !q || [p.mrNo, p.ipdNo, p.billNo, p.patient].some((v) => v.toLowerCase().includes(q))
  })

  /* A row button that prints without selecting the row again */
  const rowBtn = (cls, label, onClick, iconName) => (
    <button
      type="button"
      className={cls}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
    >
      {iconName && icon(iconName, styles.iconSm)}
      {label}
    </button>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={ECG} />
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

      {/* ---------- Search filters ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('filter')}</span>
          <h2 className={styles.cardTitle}>{FILTERS.title}</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.field}>
            <span className={styles.label}>{FILTERS.type}</span>
            <div className={styles.segment}>
              {TYPES.map((t) => (
                <button key={t.key} type="button" className={`${styles.segBtn} ${type === t.key ? styles.segOn : ''}`} onClick={() => setType(t.key)}>
                  {icon(t.icon, styles.iconSm)}
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.filterGrid}>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.from}</span>
              <input type="date" className={styles.input} value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.to}</span>
              <input type="date" className={styles.input} value={to} onChange={(e) => setTo(e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.search}</span>
              <input className={styles.input} value={query} placeholder={FILTERS.searchPh} onChange={(e) => setQuery(e.target.value)} />
            </label>
          </div>
        </div>
      </section>

      {/* ---------- Discharged patients ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('list')}</span>
          <h2 className={styles.cardTitle}>{TABLE.title}</h2>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.emptyCell}>{TABLE.empty}</td>
                </tr>
              ) : (
                rows.map((p) => (
                  <tr key={p.id} className={`${styles.tr} ${picked === p.id ? styles.trOn : ''}`} onClick={() => setPicked(p.id)}>
                    <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{p.ipdNo}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{p.billNo}</td>
                    <td className={styles.td}>{showDateTime(p.admission)}</td>
                    <td className={styles.td}>{showDateTime(p.discharge)}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{p.patient}</td>
                    <td className={styles.td}>{`${p.relation} ${p.relative}`}</td>
                    <td className={styles.td}>{p.ward}</td>
                    <td className={styles.td}>{p.floor}</td>
                    <td className={styles.td}>{p.subWard}</td>
                    <td className={styles.td}>{p.panel}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{p.bed}</td>
                    <td className={styles.td}>{rowBtn(styles.pillBtn, TABLE.disSummary, () => printSummary(p))}</td>
                    <td className={styles.td}>{rowBtn(styles.reportBtn, TABLE.detailReport, () => printBill(p, false), 'print')}</td>
                    <td className={styles.td}>{rowBtn(styles.reportBtn, TABLE.summaryReport, () => printBill(p, true), 'print')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default FinalDischarges
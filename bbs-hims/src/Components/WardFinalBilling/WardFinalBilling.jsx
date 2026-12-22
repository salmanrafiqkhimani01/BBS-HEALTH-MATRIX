import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './WardFinalBilling.module.css'
import { FINAL, STEPS, CARDS, SUMMARY_ROWS, PAY_MODES, STORE, SLIP_START, SAMPLE, PRINT, ICONS } from './WardFinalBillingData'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "2026-10-24T12:31" -> "24 Oct 2026 12:31" (sep = "-" gives "24-Oct-2026") */
const showDate = (v, withTime = true, sep = ' ') => {
  if (!v) return FINAL.none
  const [date, time = ''] = v.split('T')
  const [y, m, d] = date.split('-')
  return `${d}${sep}${MONTHS[Number(m) - 1]}${sep}${y}${withTime && time ? ` ${time.slice(0, 5)}` : ''}`
}

/* 19000 -> "19,000.00" */
const money = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/* "2026-10-26T13:45" (local time) */
const localNow = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

/* "Mr. UZAIR KHAN" -> "UZAIR KHAN" (the old site shows the name without the title) */
const plainName = (name) => name.replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, '')

/* Payments saved from this popup (empty list if missing or blocked) */
const readPayments = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

/*
  bed      = the bed from Ward Management ({ id, ... })
  wardName = name of the ward
  patient  = the patient on the bed ({ name, ipdNo, mrNo, consultant, admitted })
  onClose  = close the popup
  onToast  = show a message (msg, type)
*/
const WardFinalBilling = ({ bed, wardName, patient, onClose, onToast }) => {
  const [remarks, setRemarks] = useState('')
  const [pay, setPay] = useState({ mode: PAY_MODES[0], amount: '', reference: '', at: localNow() })
  const [saved, setSaved] = useState(readPayments)

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  /* ---------- Bill data ---------- */
  const info = SAMPLE[patient.ipdNo] || {
    age: '',
    gender: '',
    phone: '',
    admitted: patient.admitted,
    panel: FINAL.defaultPanel,
    relation: '',
    billNo: '',
    billDate: '',
    discharged: '',
    discharge: { type: '', condition: '' },
    advance: 0,
    paid: 0,
    refund: 0,
    slips: [],
    lines: [],
  }
  const lines = info.lines.map((l) => {
    const amount = l.qty * l.rate
    return { ...l, amount, net: amount - l.discount }
  })
  const myPayments = saved.filter((p) => p.ipdNo === patient.ipdNo)
  const slips = [...info.slips, ...myPayments]

  const sum = (list, key) => list.reduce((s, l) => s + l[key], 0)
  const gross = sum(lines, 'amount')
  const discount = sum(lines, 'discount')
  const net = gross - discount
  const paid = info.paid + sum(myPayments, 'amount')
  const summary = { gross, discount, net, advance: info.advance, paid, balance: net - paid, refund: info.refund }

  const byCategory = (key) => (key === 'total' ? net : sum(lines.filter((l) => l.category === key), 'net'))
  const ageGender = `${info.age || FINAL.none} / ${info.gender || FINAL.none}`
  const consultant = patient.consultant || FINAL.none

  /* Days from admission till today (at least 1) */
  const stayDays = () => {
    if (!info.admitted) return 1
    const ms = new Date(localNow()) - new Date(info.admitted)
    return Math.max(1, Math.ceil(ms / 86400000))
  }

  const goTo = (key) => {
    const el = document.getElementById(`final-bill-${key}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  /* ---------- Save payment ---------- */
  const savePayment = () => {
    const amount = Number(pay.amount)
    if (!amount) {
      onToast(FINAL.amountRequired, 'error')
      return
    }
    const all = readPayments()
    const entry = {
      ipdNo: patient.ipdNo,
      slipNo: String(SLIP_START + all.length + 1),
      mode: pay.mode,
      reference: pay.reference,
      at: pay.at,
      user: PRINT.preparedName,
      discount: 0,
      amount,
    }
    const next = [...all, entry]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setSaved(next)
    setPay({ mode: PAY_MODES[0], amount: '', reference: '', at: localNow() })
    onToast(FINAL.paymentSaved)
  }

  /* ---------- PDF bill (summary = lines of the same group joined, detail = every line) ---------- */
  const printBill = (mode) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    doc.setProperties({ title: PRINT.file })
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    const M = 36
    const navy = [22, 32, 46]
    const coral = [194, 65, 12]
    const head = { fillColor: navy, textColor: 255, fontStyle: 'bold', fontSize: 8.5 }
    const base = { fontSize: 8.5, cellPadding: 4, textColor: [30, 30, 30], lineColor: [227, 220, 208], lineWidth: 0.5 }

    try {
      doc.addImage(logo, 'PNG', M, 34, 60, 30)
    } catch {
      /* logo could not be loaded: print without it */
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(...navy)
    doc.text(PRINT.company, M + 72, 52)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(90)
    doc.text(PRINT.city, M + 72, 68)

    doc.setFillColor(...navy)
    doc.rect(W - M - 170, 36, 170, 28, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(255)
    doc.text(PRINT.title, W - M - 85, 54, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(60)
    doc.text(`${PRINT.printed} ${showDate(localNow(), true, '-')}`, W - M, 78, { align: 'right' })
    doc.setDrawColor(...coral)
    doc.setLineWidth(1.5)
    doc.line(M, 88, W - M, 88)

    const half = (W - 2 * M - 14) / 2
    const nameLine = info.relation ? `${plainName(patient.name)} (${info.relation})` : plainName(patient.name)
    autoTable(doc, {
      startY: 100,
      margin: { left: M },
      tableWidth: half,
      head: [[PRINT.patientInfo]],
      body: [
        `${PRINT.patient}: ${nameLine}`,
        `${PRINT.mrNo}: ${patient.mrNo}`,
        `${PRINT.ageSex}: ${ageGender}`,
        `${PRINT.phone}: ${info.phone || FINAL.none}`,
        `${PRINT.wardBed}: ${wardName} / ${bed.id}`,
        `${PRINT.consultant}: ${consultant}`,
      ].map((r) => [r]),
      theme: 'grid',
      headStyles: head,
      styles: base,
    })
    const leftEnd = doc.lastAutoTable.finalY
    autoTable(doc, {
      startY: 100,
      margin: { left: M + half + 14 },
      tableWidth: half,
      head: [[PRINT.admissionInfo]],
      body: [
        `${PRINT.billNo}: ${info.billNo || FINAL.none}`,
        `${PRINT.billDate}: ${showDate(info.billDate)}`,
        `${PRINT.ipdNo}: ${patient.ipdNo}`,
        `${PRINT.admitted}: ${showDate(info.admitted)}`,
        `${PRINT.discharged}: ${showDate(info.discharged)}`,
        `${PRINT.stay}: ${stayDays()} ${PRINT.days}  |  ${PRINT.panel}: ${info.panel}`,
      ].map((r) => [r]),
      theme: 'grid',
      headStyles: head,
      styles: base,
    })
    let y = Math.max(leftEnd, doc.lastAutoTable.finalY) + 14

    /* Summary bill joins lines of the same group (e.g. all X-Rays = one "X-RAY" line) */
    let billRows
    if (mode === 'summary') {
      const groups = []
      lines.forEach((l) => {
        const g = groups.find((x) => x.name === l.group)
        if (g) {
          g.qty += l.qty
          g.amount += l.net
          g.discount += l.discount
        } else {
          groups.push({ name: l.group, qty: l.qty, amount: l.net, discount: l.discount })
        }
      })
      billRows = groups.map((g) => [g.name, g.qty, money(g.amount / g.qty), money(g.discount), money(g.amount)])
    } else {
      billRows = lines.map((l) => [l.name, l.qty, money(l.rate), money(l.discount), money(l.net)])
    }
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M },
      head: [[{ content: PRINT.billDetails, colSpan: 5 }], PRINT.billColumns],
      body: billRows.length ? billRows : [[{ content: FINAL.empty, colSpan: 5, styles: { halign: 'center' } }]],
      theme: 'grid',
      headStyles: head,
      styles: base,
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' } },
    })
    y = doc.lastAutoTable.finalY + 12

    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M },
      head: [[{ content: PRINT.visits, colSpan: 3 }], PRINT.visitColumns],
      body: [[{ content: PRINT.grandVisits, styles: { fontStyle: 'bold' } }, '', { content: '0', styles: { fontStyle: 'bold', halign: 'right' } }]],
      theme: 'grid',
      headStyles: head,
      styles: base,
    })
    y = doc.lastAutoTable.finalY + 12

    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M },
      head: [[{ content: PRINT.payments, colSpan: 7 }], PRINT.paymentColumns],
      body: slips.length
        ? slips.map((p) => [p.slipNo, showDate(p.at, false), (p.at.split('T')[1] || '').slice(0, 8), PRINT.paymentStatus, p.user, money(p.discount), money(p.amount)])
        : [[{ content: PRINT.noPayments, colSpan: 7, styles: { halign: 'center' } }]],
      theme: 'grid',
      headStyles: head,
      styles: base,
      columnStyles: { 5: { halign: 'right' }, 6: { halign: 'right' } },
    })
    y = doc.lastAutoTable.finalY + 14

    autoTable(doc, {
      startY: y,
      margin: { left: M },
      tableWidth: half,
      head: [[{ content: PRINT.dischargeStatus, colSpan: 2 }]],
      body: [
        [PRINT.type, info.discharge.type || FINAL.none],
        [PRINT.condition, info.discharge.condition || FINAL.none],
        [PRINT.approvedBy, consultant],
        [PRINT.preparedBy, PRINT.preparedName],
        [PRINT.status, ''],
        [{ content: PRINT.note, colSpan: 2, styles: { fontSize: 7.5, textColor: [110, 110, 110] } }],
      ],
      theme: 'plain',
      headStyles: head,
      styles: base,
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 90 } },
    })
    const statusEnd = doc.lastAutoTable.finalY
    const pct = gross ? ((discount / gross) * 100).toFixed(2) : '0.00'
    autoTable(doc, {
      startY: y,
      margin: { left: M + half + 14 },
      tableWidth: half,
      head: [[{ content: PRINT.billSummary, colSpan: 2 }]],
      body: [
        [PRINT.servicesAmount, money(gross)],
        [PRINT.discount, `${money(discount)} (${pct}%)`],
        [PRINT.netBill, money(net)],
        [PRINT.advance, money(summary.advance)],
        [PRINT.received, money(summary.paid)],
        [PRINT.refundable, money(summary.refund)],
        [PRINT.payable, money(summary.balance)],
      ],
      theme: 'plain',
      headStyles: head,
      styles: base,
      columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'right', fontStyle: 'bold', textColor: coral } },
    })
    y = Math.max(statusEnd, doc.lastAutoTable.finalY) + 14

    if (remarks.trim()) {
      doc.setFontSize(8.5)
      doc.setTextColor(40)
      doc.text(`${PRINT.remarks}: ${remarks}`, M, y + 8, { maxWidth: W - 2 * M })
    }

    const pages = doc.getNumberOfPages()
    for (let i = 1; i <= pages; i += 1) {
      doc.setPage(i)
      doc.setDrawColor(200)
      doc.setLineWidth(0.5)
      doc.line(M, H - 54, W - M, H - 54)
      doc.setFontSize(8)
      doc.setTextColor(80)
      doc.text(`${PRINT.ipd}: ${patient.ipdNo}  |  ${PRINT.mr}: ${patient.mrNo}`, M, H - 40)
      doc.text(`${PRINT.page} ${i} ${PRINT.of} ${pages}`, W - M, H - 40, { align: 'right' })
      doc.text(PRINT.signature, W - M, H - 20, { align: 'right' })
    }
    window.open(doc.output('bloburl'), '_blank')
  }

  /* ---------- Small pieces ---------- */
  const infoRow = (label, value) => (
    <div className={styles.infoRow}>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  )

  const barCard = (key, iconName, title, body, cls = '') => (
    <section id={`final-bill-${key}`} className={`${styles.card} ${cls}`}>
      <div className={styles.barHead}>
        {icon(iconName)}
        {title}
      </div>
      {body}
    </section>
  )

  const field = (label, control) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('bill')}</span>
          <div className={styles.headText}>
            <h3 className={styles.headTitle}>{FINAL.title}</h3>
            <span className={styles.headSub}>{FINAL.subtitle}</span>
          </div>
          <button type="button" className={styles.closeBtn} aria-label={FINAL.close} onClick={onClose}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.layout}>
          {/* ---------- Left steps menu ---------- */}
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <li key={s.key}>
                <button type="button" className={styles.step} onClick={() => goTo(s.key)}>
                  <span className={styles.stepNo}>{i + 1}</span>
                  <span className={styles.stepText}>
                    <strong>{s.title}</strong>
                    <span>{s.sub}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className={styles.main}>
            {/* ---------- 1. Patient info ---------- */}
            <section id="final-bill-patient" className={styles.patientCard}>
              <span className={styles.avatar}>{icon('user', styles.iconLg)}</span>
              <div className={styles.infoCol}>
                <h4 className={styles.patientName}>{plainName(patient.name)}</h4>
                {infoRow(FINAL.mrNo, patient.mrNo)}
                {infoRow(FINAL.ageGender, ageGender)}
                {infoRow(FINAL.phone, info.phone || FINAL.none)}
              </div>
              <div className={styles.infoCol}>
                {infoRow(FINAL.ipdNo, patient.ipdNo)}
                {infoRow(FINAL.admitted, showDate(info.admitted))}
                {infoRow(FINAL.discharged, FINAL.none)}
                {infoRow(FINAL.wardBed, `${wardName} / ${bed.id}`)}
              </div>
              <div className={styles.infoCol}>
                {infoRow(FINAL.consultant, consultant)}
                {infoRow(FINAL.panel, info.panel)}
                <div className={styles.infoRow}>
                  <span>{FINAL.billStatus}</span>
                  <span className={styles.statusPill}>{FINAL.draft}</span>
                </div>
              </div>
            </section>

            {/* ---------- 2. Summary cards ---------- */}
            <section id="final-bill-cards" className={styles.cards}>
              {CARDS.map((c, i) => (
                <div key={c.key} className={`${styles.chargeCard} ${styles[`tone_${c.tone}`]} ${i === 0 ? styles.chargeFirst : ''}`}>
                  <span className={styles.chargeIcon}>{icon(c.icon)}</span>
                  <span className={styles.chargeLabel}>{c.label}</span>
                  <strong className={styles.chargeValue}>{money(byCategory(c.key))}</strong>
                </div>
              ))}
            </section>

            <div className={styles.content}>
              {/* ---------- 3. Bill details ---------- */}
              {barCard(
                'details',
                'list',
                FINAL.detailsCard,
                <div className={styles.cardBody}>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          {FINAL.columns.map((c, i) => (
                            <th key={c} className={`${styles.th} ${i >= 2 ? styles.num : ''}`}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {lines.length === 0 ? (
                          <tr>
                            <td colSpan={FINAL.columns.length} className={styles.emptyCell}>{FINAL.empty}</td>
                          </tr>
                        ) : (
                          lines.map((l, i) => (
                            <tr key={i}>
                              <td className={styles.td}>{showDate(l.date, false)}</td>
                              <td className={styles.td}>
                                <strong className={styles.itemName}>{l.name}</strong>
                                {l.req && <span className={styles.itemSub}>{`${FINAL.req} ${l.req}`}</span>}
                              </td>
                              <td className={`${styles.td} ${styles.num}`}>{money(l.qty)}</td>
                              <td className={`${styles.td} ${styles.num}`}>{money(l.rate)}</td>
                              <td className={`${styles.td} ${styles.num}`}>{money(l.amount)}</td>
                              <td className={`${styles.td} ${styles.num}`}>{money(l.discount)}</td>
                              <td className={`${styles.td} ${styles.num} ${styles.strong}`}>{money(l.net)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  {field(
                    FINAL.remarks,
                    <textarea className={`${styles.input} ${styles.textarea}`} value={remarks} placeholder={FINAL.remarksPh} onChange={(e) => setRemarks(e.target.value)} />,
                  )}
                </div>,
                styles.detailsCard,
              )}

              <div className={styles.side}>
                {/* ---------- 4. Bill summary ---------- */}
                {barCard(
                  'summary',
                  'calc',
                  FINAL.summaryCard,
                  <div className={styles.summaryRows}>
                    {SUMMARY_ROWS.map((r) => (
                      <div key={r.key} className={`${styles.summaryRow} ${r.tone ? styles[`text_${r.tone}`] : ''} ${r.line ? styles.rowLine : ''}`}>
                        <span>{r.label}</span>
                        <span>{money(summary[r.key])}</span>
                      </div>
                    ))}
                  </div>,
                )}

                {/* ---------- 5. Payment section ---------- */}
                {barCard(
                  'payment',
                  'money',
                  FINAL.paymentCard,
                  <div className={styles.cardBody}>
                    {field(
                      FINAL.mode,
                      <select className={styles.input} value={pay.mode} onChange={(e) => setPay((p) => ({ ...p, mode: e.target.value }))}>
                        {PAY_MODES.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>,
                    )}
                    {field(
                      FINAL.amount,
                      <input
                        className={`${styles.input} ${styles.num}`}
                        inputMode="decimal"
                        placeholder="0.00"
                        value={pay.amount}
                        onChange={(e) => setPay((p) => ({ ...p, amount: e.target.value.replace(/[^\d.]/g, '') }))}
                      />,
                    )}
                    {field(
                      FINAL.reference,
                      <input className={styles.input} value={pay.reference} placeholder={FINAL.referencePh} onChange={(e) => setPay((p) => ({ ...p, reference: e.target.value }))} />,
                    )}
                    {field(
                      FINAL.payDate,
                      <input type="datetime-local" className={styles.input} value={pay.at} onChange={(e) => setPay((p) => ({ ...p, at: e.target.value }))} />,
                    )}
                    <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnCenter}`} onClick={savePayment}>
                      {icon('save')}
                      {FINAL.savePayment}
                    </button>
                  </div>,
                )}

                {/* ---------- 6. Action buttons ---------- */}
                <section id="final-bill-actions" className={`${styles.card} ${styles.actions}`}>
                  <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => printBill('summary')}>
                    {icon('printer')}
                    {FINAL.printSummary}
                  </button>
                  <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => printBill('detail')}>
                    {icon('printer')}
                    {FINAL.printDetail}
                  </button>
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={onClose}>
                    {icon('close')}
                    {FINAL.close}
                  </button>
                </section>
              </div>
            </div>

            <div className={styles.brand}>{FINAL.brand}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WardFinalBilling
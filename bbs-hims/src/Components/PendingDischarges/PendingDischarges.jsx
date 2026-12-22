import { useState } from 'react'
import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import logo from '../../assets/bbs-logo.png'
import styles from './PendingDischarges.module.css'
import { PAGE, COUNTERS, ECG, FILTERS, TYPES, TABLE, DIALOG, CARD, BAND, MONTHS, STORE, PATIENTS, ICONS } from './PendingDischargesData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* "2026-10-01" -> "01-Oct-2026" */
const showDate = (iso) => {
  if (!iso) return ''
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}

/* "2026-10-01 15:07" -> "01-Oct-2026 03:07 PM" */
const showDateTime = (value) => {
  if (!value) return ''
  const [h, min] = value.slice(11, 16).split(':').map(Number)
  return `${showDate(value)} ${pad(h % 12 || 12)}:${pad(min)} ${h < 12 ? 'AM' : 'PM'}`
}

/* "2026-10-01" -> "01/10/2026" (used on the printed card) */
const slashDate = (iso) => iso.slice(0, 10).split('-').reverse().join('/')

/* Printed-on time, e.g. "28/10/2026 11:28 AM" */
const printedOn = () => {
  const d = new Date()
  const h = d.getHours()
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`
}

/* "MR. RAFEY" -> "RAFEY" */
const plainName = (name) => name.replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, '')

/* IPD numbers already discharged from this page (kept in the browser) */
const readDischarged = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const NAVY = [22, 32, 46]
const CORAL = [194, 65, 12]

/* ---------- Admission card (Form Print) ---------- */
const printCard = (p) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  doc.setProperties({ title: CARD.file })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 28
  const L = 58
  const R = W - 58

  doc.setDrawColor(60)
  doc.setLineWidth(0.8)
  doc.rect(M, M, W - 2 * M, H - 2 * M)

  try {
    doc.addImage(logo, 'PNG', M + 18, M + 14, 80, 30)
  } catch {
    /* logo could not be loaded: print without it */
  }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...NAVY)
  doc.text(CARD.company, W / 2, M + 30, { align: 'center' })
  doc.setFontSize(8.5)
  doc.setTextColor(70)
  doc.text(CARD.city, W / 2, M + 46, { align: 'center' })
  doc.setDrawColor(40)
  doc.rect(W / 2 - 110, M + 54, 220, 26)
  doc.setFontSize(14)
  doc.setTextColor(20)
  doc.text(CARD.heading, W / 2, M + 72, { align: 'center' })

  /* IPD / Date / MR boxes */
  let y = M + 98
  const boxW = (R - L - 16) / 3
  ;[`${CARD.ipd} ${p.ipdNo}`, `${CARD.date} ${slashDate(p.admission)}`, `${CARD.mr} ${p.mrNo}`].forEach((t, i) => {
    const x = L + i * (boxW + 8)
    doc.setFillColor(242, 239, 233)
    doc.rect(x, y, boxW, 24, 'FD')
    doc.setFont('times', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(20)
    doc.text(t, x + 8, y + 16)
  })
  y += 40

  const bar = (title) => {
    doc.setFillColor(...NAVY)
    doc.rect(L, y, R - L, 22, 'F')
    doc.setFont('times', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(255)
    doc.text(title, W / 2, y + 15, { align: 'center' })
    y += 34
  }

  /* One label + value box; x = where the value box starts */
  const box = (label, value, x, w, h = 20) => {
    doc.setFont('times', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(20)
    doc.text(label, x - 8, y + 13, { align: 'right' })
    doc.setDrawColor(40)
    doc.rect(x, y, w, h)
    doc.setFont('times', 'normal')
    doc.text(doc.splitTextToSize(String(value || ''), w - 10), x + 5, y + 13)
  }

  /* Left column: value boxes start at col1; right column at col2 */
  const col1 = L + 112
  const col2 = R - 150
  const w1 = 165
  const w2 = 150
  const full = R - col1

  bar(CARD.patientInfo)
  box(CARD.name, plainName(p.patient).toLowerCase(), col1, w1)
  box(CARD.relation, p.relative.toLowerCase(), col2, w2)
  y += 30
  box(CARD.gender, p.gender, col1, 56)
  box(CARD.age, p.age, col1 + 95, w1 - 95)
  box(CARD.mobile, p.mobile, col2, w2)
  y += 30
  box(CARD.address, p.address, col1, full, 34)
  y += 44
  box(CARD.cnic, p.cnic, col1, w1)
  box(CARD.status, CARD.admitted, col2, w2)
  y += 30
  box(CARD.consultant, p.consultant, col1, w1)
  box(CARD.wardBed, `${p.ward} / ${p.bedNo}`, col2, w2)
  y += 30
  box(CARD.panel, p.panel, col1, w1)
  y += 34

  bar(CARD.acknowledgement)
  y -= 4
  doc.setDrawColor(40)
  doc.rect(L, y, R - L, 82)
  doc.setFont('times', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(20)
  let ty = y + 22
  CARD.points.forEach((t) => {
    const lines = doc.splitTextToSize(t, R - L - 40)
    doc.text(lines, L + 20, ty)
    ty += lines.length * 10 + 2
  })
  y += 98

  bar(CARD.attendant)
  box(CARD.authPerson, p.kin.name, col1, w1)
  box(CARD.cnic, p.kin.cnic, col2, w2)
  y += 30
  box(CARD.address, p.kin.address, col1, full, 34)
  y += 44
  box(CARD.telephone, p.kin.phone, col1, w1)
  box(CARD.relation, p.kin.relation, col2, w2)
  y += 40

  doc.rect(L, y, R - L, 24)
  doc.setFont('times', 'normal')
  doc.setFontSize(8.5)
  /* Each check item gets a small tick drawn with lines (the PDF fonts have no tick sign) */
  let cx = L + 10
  CARD.checks.forEach((c) => {
    doc.setLineWidth(0.9)
    doc.line(cx, y + 12, cx + 2.5, y + 15)
    doc.line(cx + 2.5, y + 15, cx + 7, y + 8)
    doc.text(c, cx + 10, y + 15)
    cx += doc.getTextWidth(c) + 26
  })
  y += 100

  doc.line(R - 160, y, R - 50, y)
  doc.setFont('times', 'bold')
  doc.text(CARD.officer, R - 105, y + 16, { align: 'center' })
  y += 50
  doc.setFont('times', 'normal')
  doc.setFontSize(8)
  doc.text(`${CARD.printedOn} ${printedOn()}     ${CARD.printedBy} ${CARD.user}`, R, y, { align: 'right' })

  window.open(doc.output('bloburl'), '_blank')
}

/* ---------- Wrist band ---------- */
const printBand = async (p) => {
  const doc = new jsPDF({ unit: 'pt', format: [400, 128], orientation: 'landscape' })
  doc.setProperties({ title: BAND.file })
  const qr = await QRCode.toDataURL(`${p.ipdNo} | ${p.mrNo} | ${p.patient}`, { margin: 0, width: 200 })

  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(...NAVY)
  doc.setLineWidth(1.4)
  doc.rect(4, 4, 392, 120, 'FD')
  doc.setFillColor(...CORAL)
  doc.rect(4, 4, 5, 120, 'F')

  /* Logo box + "PATIENT" */
  doc.setDrawColor(...NAVY)
  doc.setLineWidth(1.2)
  doc.rect(18, 16, 58, 58)
  try {
    doc.addImage(logo, 'PNG', 21, 34, 52, 20)
  } catch {
    /* logo could not be loaded: print without it */
  }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.setTextColor(...NAVY)
  doc.text(BAND.patient, 47, 112, { align: 'center' })

  /* Name bar */
  doc.setFillColor(...NAVY)
  doc.rect(88, 10, 228, 24, 'F')
  doc.setFontSize(13)
  doc.setTextColor(255)
  doc.text(p.patient.toUpperCase(), 96, 27)

  /* Details */
  const label = (t, x, y) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.setTextColor(...CORAL)
    doc.text(t, x, y)
  }
  const value = (t, x, y, size = 9) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(size)
    doc.setTextColor(...NAVY)
    doc.text(t, x, y)
  }
  doc.setFillColor(243, 239, 232)
  doc.rect(88, 39, 162, 16, 'F')
  label(BAND.mr, 94, 50)
  value(p.mrNo, 112, 50)
  value(p.branch, 94, 66, 7)
  label(BAND.sex, 94, 82)
  value(p.gender.toUpperCase(), 114, 82, 8.5)
  label(BAND.dob, 152, 82)
  value(showDate(p.dob), 172, 82, 8)
  label(BAND.age, 94, 97)
  value(p.age.toUpperCase(), 114, 97, 8.5)
  label(BAND.ipd, 94, 112)
  value(p.ipdNo, 114, 112, 9)

  /* QR code */
  doc.setDrawColor(...CORAL)
  doc.setLineWidth(1.4)
  doc.rect(258, 40, 58, 74)
  doc.addImage(qr, 'PNG', 264, 54, 46, 46)

  /* Right strip with a small bar pattern */
  doc.setFillColor(232, 240, 240)
  doc.rect(326, 8, 66, 112, 'F')
  doc.setFillColor(...NAVY)
  let x = 340
  ;`${p.ipdNo}${p.mrNo}`.split('').forEach((c) => {
    const w = (c.charCodeAt(0) % 3) * 0.5 + 0.6
    if (x + w < 384) doc.rect(x, 12, w, 9, 'F')
    x += w + 0.9
  })

  window.open(doc.output('bloburl'), '_blank')
}

/* Patient Pending I.P.D Billing (Wards > I.P.D Services > Pending Discharges) */
const PendingDischarges = () => {
  const today = todayIso()
  const [type, setType] = useState('all')
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState(readDischarged)
  const [dialog, setDialog] = useState(null)

  const pending = PATIENTS.filter((p) => !done.includes(p.id))

  /* Header counters: pending patients by admission date */
  const counts = {
    today: pending.filter((p) => p.admission.slice(0, 10) === today).length,
    month: pending.filter((p) => p.admission.slice(0, 7) === today.slice(0, 7)).length,
    year: pending.filter((p) => p.admission.slice(0, 4) === today.slice(0, 4)).length,
  }

  const q = query.trim().toLowerCase()
  const rows = pending.filter((p) => {
    const day = p.admission.slice(0, 10)
    if (type !== 'all' && p.type !== type) return false
    if (from && day < from) return false
    if (to && day > to) return false
    return !q || [p.mrNo, p.ipdNo, p.billNo, p.patient].some((v) => v && v.toLowerCase().includes(q))
  })

  /* A patient can only leave once the final bill is cleared */
  const discharge = (p) => {
    if (!p.billCleared) {
      setDialog(DIALOG.error)
      return
    }
    const next = [...done, p.id]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setDone(next)
    setDialog(DIALOG.success)
  }

  const band = (p) => {
    printBand(p).catch(() => setDialog(DIALOG.printError))
  }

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

      {/* ---------- Pending patients ---------- */}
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
                    <td className={styles.td}>{showDateTime(p.admission)}</td>
                    <td className={styles.td}>{showDateTime(p.discharge)}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{p.patient}</td>
                    <td className={styles.td}>{`${p.relation} ${p.relative}`}</td>
                    <td className={styles.td}>{p.ward}</td>
                    <td className={styles.td}>{p.floor}</td>
                    <td className={styles.td}>{p.subWard}</td>
                    <td className={styles.td}>{p.panel}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{p.bed}</td>
                    <td className={styles.td}>
                      <button
                        type="button"
                        className={styles.formBtn}
                        onClick={(e) => {
                          e.stopPropagation()
                          printCard(p)
                        }}
                      >
                        {icon('print', styles.iconSm)}
                        {TABLE.formPrint}
                      </button>
                    </td>
                    <td className={styles.td}>
                      <button
                        type="button"
                        className={styles.bandBtn}
                        onClick={(e) => {
                          e.stopPropagation()
                          band(p)
                        }}
                      >
                        {icon('tag', styles.iconSm)}
                        {TABLE.wristBand}
                      </button>
                    </td>
                    <td className={styles.td}>
                      <button
                        type="button"
                        className={styles.dischargeBtn}
                        onClick={(e) => {
                          e.stopPropagation()
                          discharge(p)
                        }}
                      >
                        {icon('exit', styles.iconSm)}
                        {TABLE.discharge}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Message dialog (discharge error / success) ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.dialogIcon} ${dialog.ok ? styles.dialogOk : ''}`}>{icon(dialog.ok ? 'check' : 'close', styles.dialogSvg)}</span>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.text}</p>
            <button type="button" className={styles.okBtn} autoFocus onClick={() => setDialog(null)}>
              {DIALOG.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PendingDischarges
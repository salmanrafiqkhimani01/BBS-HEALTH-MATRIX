import { useEffect, useRef, useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './ProcedureOtRequests.module.css'
import { PAGE, COUNTERS, ECG, FORM, TABS, CONSENT_CHECKS, BILLING, PRINT, STORE, ICONS } from './ProcedureOtRequestsData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const money = (n) => Number(n || 0).toLocaleString('en-US')

/* Every field starts with the first option (selects) or empty; checks start unticked */
const blankForm = () => {
  const form = { checks: {}, qty: BILLING.rows.map((r) => String(r.qty)) }
  TABS.forEach((t) =>
    (t.fields || []).forEach((f) => {
      form[f.key] = f.options ? f.options[0] : ''
    }),
  )
  return form
}

/* Booked OT requests kept in the browser */
const readList = () => {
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

/* Procedure & OT Requests (Wards > O.T Services > Procedure O.T Requests) */
const ProcedureOtRequests = () => {
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(blankForm)
  const [list, setList] = useState(readList)
  const [toast, setToast] = useState(null)
  const confirmRef = useRef(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Header counters: booked OT requests (by booking date) */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- OT billing totals ---------- */
  const lineTotal = (i) => (Number(form.qty[i]) || 0) * BILLING.rows[i].rate
  const surgeryTotal = BILLING.rows.reduce((s, _, i) => s + lineTotal(i), 0)
  const grandTotal = surgeryTotal + BILLING.anesthesiaFee

  const setQty = (i, value) => setForm((f) => ({ ...f, qty: f.qty.map((q, idx) => (idx === i ? value.replace(/\D/g, '') : q)) }))

  /* ---------- Confirm & book (button or F10) ---------- */
  const confirm = () => {
    if (!form.procedure.trim() || form.surgeon === FORM.surgeonPh) {
      setTab(TABS[0].key)
      showToast(FORM.required, 'error')
      return
    }
    const next = [...readList(), { ...form, total: grandTotal, date: today }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    setForm(blankForm())
    setTab(TABS[0].key)
    showToast(FORM.saved)
  }

  /* F10 calls the latest confirm (kept in a ref so the key listener is added once) */
  useEffect(() => {
    confirmRef.current = confirm
  })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F10') {
        e.preventDefault()
        confirmRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const cancel = () => {
    setForm(blankForm())
    showToast(FORM.cancelled, 'info')
  }

  /* ---------- Print slip (PDF) ---------- */
  const printSlip = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    doc.setProperties({ title: PRINT.file })
    const W = doc.internal.pageSize.getWidth()
    try {
      doc.addImage(logo, 'PNG', 36, 30, 60, 24)
    } catch {
      /* logo could not be loaded: print without it */
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(22, 32, 46)
    doc.text(PRINT.company, 106, 46)
    doc.setFontSize(11)
    doc.text(PRINT.heading, 106, 64)
    doc.setDrawColor(194, 65, 12)
    doc.setLineWidth(1.5)
    doc.line(36, 78, W - 36, 78)

    const head = { fillColor: [22, 32, 46], textColor: 255, fontStyle: 'bold', fontSize: 8.5 }
    const base = { fontSize: 8.5, cellPadding: 3.5, lineColor: [227, 220, 208], lineWidth: 0.5 }
    let y = 90
    TABS.filter((t) => t.fields).forEach((t) => {
      const body = t.fields.map((f) => [f.label, form[f.key] || PRINT.dash])
      if (t.checks) CONSENT_CHECKS.forEach((c) => body.push([c.label, form.checks[c.key] ? PRINT.yes : PRINT.no]))
      autoTable(doc, {
        startY: y,
        margin: { left: 36, right: 36 },
        head: [[{ content: t.section, colSpan: 2 }]],
        body,
        theme: 'grid',
        headStyles: head,
        styles: base,
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 190 } },
      })
      y = doc.lastAutoTable.finalY + 10
    })
    autoTable(doc, {
      startY: y,
      margin: { left: 36, right: 36 },
      head: [BILLING.columns],
      body: [
        ...BILLING.rows.map((r, i) => [r.label, form.qty[i] || 0, money(r.rate), money(lineTotal(i))]),
        [{ content: BILLING.surgery, colSpan: 3 }, money(surgeryTotal)],
        [{ content: BILLING.anesthesia, colSpan: 3 }, money(BILLING.anesthesiaFee)],
        [{ content: BILLING.grand, colSpan: 3, styles: { fontStyle: 'bold' } }, { content: `${BILLING.currency} ${money(grandTotal)}`, styles: { fontStyle: 'bold' } }],
      ],
      theme: 'grid',
      headStyles: head,
      styles: base,
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
    })
    window.open(doc.output('bloburl'), '_blank')
  }

  const control = (f) => {
    const value = form[f.key]
    if (f.area) return <textarea className={`${styles.input} ${styles.area}`} rows={4} value={value} placeholder={f.ph} onChange={(e) => set(f.key, e.target.value)} />
    if (f.options) {
      return (
        <select className={`${styles.input} ${f.alert ? styles.alert : ''}`} value={value} onChange={(e) => set(f.key, e.target.value)}>
          {f.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )
    }
    return <input className={styles.input} type={f.type || 'text'} value={value} placeholder={f.ph} onChange={(e) => set(f.key, e.target.value)} />
  }

  const current = TABS.find((t) => t.key === tab)

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'error' ? 'x' : 'checkCircle', styles.toastIcon)}
          {toast.msg}
        </div>
      )}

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

      {/* ---------- Procedure & OT requests form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('bed')}</span>
          <h2 className={styles.cardTitle}>{FORM.title}</h2>
          <span className={styles.unitChip}>
            <span className={styles.unitDot} />
            {FORM.unit}
          </span>
        </div>

        <div className={styles.tabRow}>
          {TABS.map((t) => (
            <button key={t.key} type="button" className={`${styles.tabBtn} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => setTab(t.key)}>
              {icon(t.icon, styles.iconSm)}
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.cardBody}>
          <div className={styles.section}>
            <h3 className={styles.sectionHead}>
              {icon(current.icon, styles.iconSm)}
              {current.section}
            </h3>

            {current.fields && (
              <div className={styles.grid}>
                {current.fields.map((f) => (
                  <label key={f.key} className={`${styles.field} ${styles[`span${f.span}`]}`}>
                    <span className={styles.label}>{f.label}</span>
                    {control(f)}
                  </label>
                ))}
              </div>
            )}

            {current.checks && (
              <div className={styles.checkBox}>
                <span className={styles.checkTitle}>{FORM.compliance}</span>
                <div className={styles.checks}>
                  {CONSENT_CHECKS.map((c) => (
                    <label key={c.key} className={styles.check}>
                      <input
                        type="checkbox"
                        checked={!!form.checks[c.key]}
                        onChange={(e) => setForm((f) => ({ ...f, checks: { ...f.checks, [c.key]: e.target.checked } }))}
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {current.billing && (
              <div className={styles.billing}>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        {BILLING.columns.map((c, i) => (
                          <th key={c} className={`${styles.th} ${i > 0 ? styles.num : ''}`}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {BILLING.rows.map((r, i) => (
                        <tr key={r.label}>
                          <td className={styles.td}>{r.label}</td>
                          <td className={`${styles.td} ${styles.num}`}>
                            {r.editable ? (
                              <input className={`${styles.input} ${styles.qtyInput}`} inputMode="numeric" value={form.qty[i]} onChange={(e) => setQty(i, e.target.value)} />
                            ) : (
                              form.qty[i]
                            )}
                          </td>
                          <td className={`${styles.td} ${styles.num}`}>{money(r.rate)}</td>
                          <td className={`${styles.td} ${styles.num}`}>{money(lineTotal(i))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className={styles.totals}>
                  <div className={styles.totalRow}>
                    <span>{BILLING.surgery}</span>
                    <b>{`${BILLING.currency} ${money(surgeryTotal)}`}</b>
                  </div>
                  <div className={styles.totalRow}>
                    <span>{BILLING.anesthesia}</span>
                    <b>{`${BILLING.currency} ${money(BILLING.anesthesiaFee)}`}</b>
                  </div>
                  <div className={`${styles.totalRow} ${styles.grand}`}>
                    <span>{BILLING.grand}</span>
                    <b>{`${BILLING.currency} ${money(grandTotal)}`}</b>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={cancel}>
            {icon('close')}
            {FORM.cancel}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={printSlip}>
            {icon('print')}
            {FORM.print}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={confirm}>
            {icon('save')}
            {FORM.confirm}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ProcedureOtRequests
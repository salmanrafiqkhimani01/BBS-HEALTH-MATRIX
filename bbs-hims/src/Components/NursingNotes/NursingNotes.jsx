import { useEffect, useRef, useState } from 'react'
import styles from './NursingNotes.module.css'
import { PAGE, PATIENT, PATIENT_LABELS, COUNTERS, ECG, TABS, NOTES, SHIFTS, VITALS, IO, MAR, REVIEW, ACTIONS, STORE, ICONS } from './NursingNotesData'

const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/* id of the Nurse In-Charge box (focused after the validation message) */
const NURSE_BOX = 'nursing-notes-nurse'

const blankForm = () => ({
  summary: '',
  shift: SHIFTS[0],
  nurse: '',
  ...Object.fromEntries(VITALS.fields.map((f) => [f.key, ''])),
  intake: '',
  output: '',
  ioRemarks: '',
  doctorOrders: '',
})
const blankMar = () => MAR.rows.map((r) => ({ ...r, time: '', given: false }))

/* Saved logs from the browser (empty list if missing or blocked) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const NursingNotes = () => {
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(blankForm)
  const [mar, setMar] = useState(blankMar)
  const [list, setList] = useState(readList)
  const [dialog, setDialog] = useState(false)
  const [toast, setToast] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const setRow = (i, key, value) => setMar((rows) => rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)))

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2600)
  }

  /* ---------- Save ---------- */
  const save = () => {
    if (!form.nurse.trim()) {
      setTab('notes')
      setDialog(true)
      return
    }
    const next = [...readList(), { ...form, mar, patient: PATIENT.mrNo, date: todayIso(), time: nowTime() }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    setForm(blankForm())
    setMar(blankMar())
    showToast(ACTIONS.saved)
  }

  /* F10 = Save Clinical Log (like the old site) */
  const saveRef = useRef(save)
  useEffect(() => {
    saveRef.current = save
  })
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F10') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const closeDialog = () => {
    setDialog(false)
    const box = document.getElementById(NURSE_BOX)
    if (box) box.focus()
  }

  /* ---------- Header counters ---------- */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const balance = (Number(form.intake) || 0) - (Number(form.output) || 0)

  /* ---------- Small pieces ---------- */
  const field = (label, control, cls = '') => (
    <label className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  const input = (key, extra = {}) => <input className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)} {...extra} />
  const number = (key) => input(key, { inputMode: 'decimal', onChange: (e) => set(key, e.target.value.replace(/[^\d.]/g, '')) })

  const bar = (text) => <div className={styles.sectionBar}>{text}</div>

  /* ---------- Tabs ---------- */
  const TAB_BODY = {
    notes: () => (
      <>
        {bar(NOTES.bar)}
        <div className={`${styles.grid} ${styles.grid2}`}>
          {field(
            NOTES.summary,
            <textarea className={`${styles.input} ${styles.textarea}`} value={form.summary} placeholder={NOTES.summaryPh} onChange={(e) => set('summary', e.target.value)} />,
            styles.spanAll,
          )}
          {field(
            NOTES.shift,
            <select className={styles.input} value={form.shift} onChange={(e) => set('shift', e.target.value)}>
              {SHIFTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>,
          )}
          {field(NOTES.nurse, input('nurse', { id: NURSE_BOX, placeholder: NOTES.nursePh }))}
        </div>
      </>
    ),
    vitals: () => (
      <>
        {bar(VITALS.bar)}
        <div className={`${styles.grid} ${styles.grid5}`}>{VITALS.fields.map((f) => field(f.label, input(f.key, { key: f.key, placeholder: f.ph })))}</div>
      </>
    ),
    io: () => (
      <>
        {bar(IO.bar)}
        <div className={`${styles.grid} ${styles.grid2}`}>
          {field(IO.intake, number('intake'))}
          {field(IO.output, number('output'))}
          {field(IO.remarks, input('ioRemarks'), styles.spanAll)}
          <div className={`${styles.balance} ${balance < 0 ? styles.balanceNeg : ''} ${styles.spanAll}`}>
            <span>{IO.balance}</span>
            <strong>{`${balance} ${IO.ml}`}</strong>
          </div>
        </div>
      </>
    ),
    mar: () => (
      <>
        {bar(MAR.bar)}
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {MAR.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mar.map((r, i) => (
                <tr key={i} className={styles.tr}>
                  {['medicine', 'dose', 'route'].map((k) => (
                    <td key={k} className={styles.td}>
                      <input className={`${styles.input} ${styles.cellInput}`} value={r[k]} onChange={(e) => setRow(i, k, e.target.value)} />
                    </td>
                  ))}
                  <td className={styles.td}>
                    <input type="time" className={`${styles.input} ${styles.cellInput}`} value={r.time} onChange={(e) => setRow(i, 'time', e.target.value)} />
                  </td>
                  <td className={styles.td}>
                    <button
                      type="button"
                      className={`${styles.givenBtn} ${r.given ? styles.givenOn : ''}`}
                      onClick={() => {
                        setMar((rows) => rows.map((x, idx) => (idx === i ? { ...x, given: true, time: x.time || nowTime() } : x)))
                        showToast(`${r.medicine} ${MAR.givenToast}`)
                      }}
                    >
                      {r.given && icon('check', styles.iconSm)}
                      {r.given ? MAR.givenDone : MAR.given}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    ),
    review: () => (
      <>
        {bar(REVIEW.bar)}
        <div className={styles.reviewBox}>
          {field(REVIEW.vitals, <span className={`${styles.input} ${styles.readOnly} ${styles.alertValue}`}>{REVIEW.vitalsValue}</span>)}
          {field(REVIEW.trends, <span className={`${styles.input} ${styles.readOnly}`}>{REVIEW.trendsValue}</span>)}
          {field(
            REVIEW.orders,
            <textarea className={`${styles.input} ${styles.textarea}`} value={form.doctorOrders} placeholder={REVIEW.ordersPh} onChange={(e) => set('doctorOrders', e.target.value)} />,
            styles.spanAll,
          )}
        </div>
      </>
    ),
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast}>
          {icon('checkCircle', styles.toastIcon)}
          {toast}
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

            {/* ---------- Patient strip ---------- */}
      <div className={styles.strip}>
        {['name', 'bed', 'mrNo'].map((k) => (
          <span key={k} className={styles.chip}>
            {PATIENT_LABELS[k]}
            <b>{PATIENT[k]}</b>
          </span>
        ))}
      </div>

      {/* ---------- Tabs + form ---------- */}
      <div className={styles.workspace}>
        <div className={styles.tabRow}>
          {TABS.map((t) => (
            <button key={t.key} type="button" className={`${styles.tabBtn} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => setTab(t.key)}>
              {icon(t.icon)}
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.tabBody}>{TAB_BODY[tab]()}</div>

        <div className={styles.footer}>
          <span />
          <div className={styles.footRight}>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => window.print()}>
              {icon('printer')}
              {ACTIONS.print}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
              {icon('checkCircle')}
              {ACTIONS.save}
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Validation dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={closeDialog}>
          <div className={styles.alertBox} onClick={(e) => e.stopPropagation()}>
            {icon('warn', `${styles.alertIcon} ${styles.toneAmber}`)}
            <h4 className={styles.alertTitle}>{ACTIONS.validationTitle}</h4>
            <p className={styles.alertText}>{ACTIONS.nurseRequired}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={closeDialog}>
              {ACTIONS.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default NursingNotes
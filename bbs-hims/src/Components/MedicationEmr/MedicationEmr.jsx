import { useEffect, useRef, useState } from 'react'
import styles from './MedicationEmr.module.css'
import {
  PAGE, COUNTERS, ECG, TABS, ORDERS, ROUTES, SCHEDULE, NURSE, ACTION_STATUS, MISSED, PHARMACY, PENDING_ORDERS, DECISIONS, ACTIONS, HISTORY, STORE, ICONS,
} from './MedicationEmrData'

const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const blankForm = () => ({
  barcode: '',
  name: '',
  route: ROUTES[0],
  frequency: '',
  instructions: '',
  bedsideCode: '',
  time: nowTime(),
  status: ACTION_STATUS[0],
  nurseId: '',
  review: PENDING_ORDERS[0],
  decision: DECISIONS[0],
  pharmacistNotes: '',
})

/* Saved MAR records from the browser (empty list if missing or blocked) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const MedicationEmr = () => {
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(blankForm)
  const [list, setList] = useState(readList)
  const [alerts, setAlerts] = useState(MISSED.rows)
  const [dialog, setDialog] = useState(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const nameBox = useRef(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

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

  /* ---------- Barcode buttons ---------- */
  const scan = (key, code) => {
    set(key, code)
    setDialog({ type: 'ok', title: ACTIONS.scannedTitle, text: `${ACTIONS.scannedText} ${code}` })
    setTimeout(() => setDialog((d) => (d && d.type === 'ok' ? null : d)), 1500)
  }

  /* ---------- Save ---------- */
  const save = () => {
    if (!form.name.trim()) {
      setTab('orders')
      setDialog({ type: 'warn', title: ACTIONS.validationTitle, text: ACTIONS.nameRequired })
      return
    }
    const next = [...readList(), { ...form, date: todayIso(), savedTime: nowTime() }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    setForm(blankForm())
    showToast(ACTIONS.saved)
  }

  /* F10 = Save MAR Record (like the old site) */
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
    const wasValidation = dialog && dialog.type === 'warn'
    setDialog(null)
    if (wasValidation && nameBox.current) nameBox.current.focus()
  }

  /* ---------- Header counters ---------- */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Small pieces ---------- */
  const field = (label, control, cls = '') => (
    <label className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  const select = (key, options) => (
    <select className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  const scanBox = (key, placeholder, btnLabel, code) => (
    <div className={styles.scanBox}>
      {icon('qr', styles.scanIcon)}
      <input className={styles.scanInput} value={form[key]} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} />
      <button type="button" className={`${styles.btn} ${styles.btnNavy} ${styles.scanBtn}`} onClick={() => scan(key, code)}>
        {btnLabel}
      </button>
    </div>
  )

  const table = (columns, body) => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} className={styles.th}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{body}</tbody>
      </table>
    </div>
  )

  /* ---------- Tabs ---------- */
  const TAB_BODY = {
    orders: () => (
      <div className={styles.grid}>
        {field(ORDERS.barcode, scanBox('barcode', ORDERS.scanCode, ORDERS.scan, ORDERS.scanCode), styles.spanAll)}
        {field(ORDERS.name, <input ref={nameBox} className={styles.input} value={form.name} placeholder={ORDERS.namePh} onChange={(e) => set('name', e.target.value)} />, styles.span2)}
        {field(ORDERS.route, select('route', ROUTES))}
        {field(ORDERS.frequency, <input className={styles.input} value={form.frequency} placeholder={ORDERS.frequencyPh} onChange={(e) => set('frequency', e.target.value)} />)}
        {field(
          ORDERS.instructions,
          <textarea className={`${styles.input} ${styles.textarea}`} value={form.instructions} placeholder={ORDERS.instructionsPh} onChange={(e) => set('instructions', e.target.value)} />,
          styles.spanAll,
        )}
      </div>
    ),
    schedule: () =>
      table(
        SCHEDULE.columns,
        SCHEDULE.rows.map((r) => (
          <tr key={r.medication} className={styles.tr}>
            <td className={`${styles.td} ${styles.strong}`}>{r.medication}</td>
            <td className={styles.td}>{r.route}</td>
            <td className={styles.td}>{r.frequency}</td>
            <td className={`${styles.td} ${styles.mono}`}>{r.times}</td>
            <td className={styles.td}>{r.lastGiven}</td>
          </tr>
        )),
      ),
    nurse: () => (
      <div className={styles.stack}>
        <div className={styles.verifyCard}>
          <span className={styles.label}>
            {icon('fingerprint', styles.iconSm)}
            {NURSE.card}
          </span>
          {scanBox('bedsideCode', NURSE.barcodePh, NURSE.verify, NURSE.verifyCode)}
        </div>
        <div className={`${styles.grid} ${styles.grid3}`}>
          {field(NURSE.time, <input type="time" className={styles.input} value={form.time} onChange={(e) => set('time', e.target.value)} />)}
          {field(NURSE.status, select('status', ACTION_STATUS))}
          {field(NURSE.signature, <input className={styles.input} value={form.nurseId} placeholder={NURSE.signaturePh} onChange={(e) => set('nurseId', e.target.value)} />)}
        </div>
      </div>
    ),
    missed: () =>
      table(
        MISSED.columns,
        alerts.length === 0 ? (
          <tr>
            <td colSpan={MISSED.columns.length} className={styles.emptyCell}>{MISSED.empty}</td>
          </tr>
        ) : (
          alerts.map((r) => (
            <tr key={r.id} className={styles.tr}>
              <td className={styles.td}>
                <span className={`${styles.pill} ${styles[`pill_${r.type}`]}`}>{r.label}</span>
              </td>
              <td className={`${styles.td} ${styles.strong}`}>{r.medication}</td>
              <td className={styles.td}>{r.slot}</td>
              <td className={`${styles.td} ${r.type === 'overdue' ? styles.late : ''}`}>{r.delay}</td>
              <td className={styles.td}>
                {r.type === 'overdue' ? (
                  <button
                    type="button"
                    className={`${styles.miniBtn} ${styles.mini_overdue}`}
                    onClick={() => {
                      setAlerts((a) => a.filter((x) => x.id !== r.id))
                      showToast(MISSED.dismissed)
                    }}
                  >
                    {MISSED.dismiss}
                  </button>
                ) : (
                  <button type="button" className={`${styles.miniBtn} ${styles.mini_pending}`} onClick={() => showToast(`${MISSED.tracking} ${r.medication}`)}>
                    {MISSED.track}
                  </button>
                )}
              </td>
            </tr>
          ))
        ),
      ),
    pharmacy: () => (
      <div className={`${styles.grid} ${styles.grid2}`}>
        {field(PHARMACY.review, select('review', PENDING_ORDERS))}
        {field(PHARMACY.decision, select('decision', DECISIONS))}
        {field(
          PHARMACY.notes,
          <textarea className={`${styles.input} ${styles.textarea}`} value={form.pharmacistNotes} placeholder={PHARMACY.notesPh} onChange={(e) => set('pharmacistNotes', e.target.value)} />,
          styles.spanAll,
        )}
      </div>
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
          <span className={styles.subtitle}>{PAGE.sub}</span>
        </div>

        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={ECG} />
        </svg>

        <div className={styles.headRight}>
          <span className={styles.badge}>
            {icon('barcode', styles.iconSm)}
            {PAGE.badge}
          </span>
          <div className={styles.counters}>
            {COUNTERS.map((c) => (
              <div key={c.key} className={styles.counter}>
                <span className={styles.counterLabel}>{c.label}</span>
                <span className={styles.counterValue}>{counts[c.key]}</span>
              </div>
            ))}
          </div>
        </div>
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
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setHistoryOpen(true)}>
            {icon('history')}
            {ACTIONS.history}
          </button>
          <div className={styles.footRight}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnGhost}`}
              onClick={() => {
                setForm(blankForm())
                showToast(ACTIONS.cleared)
              }}
            >
              {ACTIONS.cancel}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
              {icon('checkCircle')}
              {ACTIONS.save}
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Message dialog (barcode scanned / validation) ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={closeDialog}>
          <div className={styles.alertBox} onClick={(e) => e.stopPropagation()}>
            {icon(dialog.type === 'ok' ? 'checkCircle' : 'warn', `${styles.alertIcon} ${dialog.type === 'ok' ? styles.toneGreen : styles.toneAmber}`)}
            <h4 className={styles.alertTitle}>{dialog.title}</h4>
            <p className={styles.alertText}>{dialog.text}</p>
            {dialog.type === 'warn' && (
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={closeDialog}>
                {ACTIONS.ok}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ---------- Administration History popup ---------- */}
      {historyOpen && (
        <div className={styles.overlay} onClick={() => setHistoryOpen(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>{HISTORY.title}</h3>
              <button type="button" className={styles.closeBtn} aria-label="Close" onClick={() => setHistoryOpen(false)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              {table(
                HISTORY.columns,
                list.length === 0 ? (
                  <tr>
                    <td colSpan={HISTORY.columns.length} className={styles.emptyCell}>{HISTORY.empty}</td>
                  </tr>
                ) : (
                  list
                    .slice()
                    .reverse()
                    .map((r, i) => (
                      <tr key={i} className={styles.tr}>
                        <td className={`${styles.td} ${styles.mono}`}>{`${r.date} ${r.savedTime}`}</td>
                        <td className={`${styles.td} ${styles.strong}`}>{r.name}</td>
                        <td className={styles.td}>{r.route}</td>
                        <td className={styles.td}>{r.frequency || '—'}</td>
                        <td className={styles.td}>{r.status}</td>
                        <td className={styles.td}>{r.nurseId || '—'}</td>
                        <td className={styles.td}>{r.decision}</td>
                      </tr>
                    ))
                ),
              )}
            </div>
            <div className={styles.modalFoot}>{HISTORY.footer}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MedicationEmr
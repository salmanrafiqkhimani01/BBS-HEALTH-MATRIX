import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import styles from './MachineResultReview.module.css'
import { PAGE, COUNTERS, ECG, INBOX_PAGE, PATIENT, MACHINE, MAPPING, QC, DECISION, MSG, INBOX_STORE, RECEIVING_STORE, HIMS_PARAMS, RESULTS, ICONS } from './MachineResultReviewData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => toIso(new Date())
const daysAgoIso = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toIso(d)
}

/* 2026-11-05 + 10:15 → 05/11/2026 10:15 */
const showDate = (date, time) => `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)} ${time}`

const readJson = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

const writeStore = (value) => {
  try {
    localStorage.setItem(INBOX_STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const paramBy = (value) => HIMS_PARAMS.find((p) => p.value === value)

/* Machine Result Review / Processing */
const MachineResultReview = () => {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const id = params.get('id')
  const result = RESULTS.find((r) => String(r.id) === id)

  const [store, setStore] = useState(() => readJson(INBOX_STORE))
  const [received, setReceived] = useState(() => readJson(RECEIVING_STORE))
  const [map, setMap] = useState(() => readJson(INBOX_STORE)[id]?.map || result?.map || '')
  const [remarks, setRemarks] = useState('')
  /* Opened without a result: show the same message as the old site */
  const [toast, setToast] = useState(() => (!id ? { msg: MSG.openFromInbox, type: 'warn' } : !result ? { msg: fill(MSG.notFound, { id }), type: 'warn' } : null))

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  /* Hide the first message after a moment */
  useEffect(() => {
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [])

  const saved = store[id] || {}
  const status = saved.status || result?.status || 'RECEIVED'
  const locked = status === 'PROCESSED' || status === 'REJECT'
  const mapped = paramBy(map)

  /* QC gate is checked only after a mapping is selected */
  const c = result?.control
  const qcKey = !mapped || !c ? 'none' : c.expired ? 'EXPIRED' : c.qc
  const qcValues = mapped && c ? { status: c.qc, level: c.level, lot: c.lot, range: c.range, last: c.last } : {}
  const sampleReceived = !!result && (received[result.sid]?.status === 'Received' || result.received)

  /* Header counters: decisions made (saved "at" date) */
  const today = todayIso()
  const done = Object.values(store).filter((s) => s && s.at)
  const counts = {
    today: done.filter((s) => s.at.slice(0, 10) === today).length,
    month: done.filter((s) => s.at.slice(0, 7) === today.slice(0, 7)).length,
    year: done.filter((s) => s.at.slice(0, 4) === today.slice(0, 4)).length,
  }

  const info = result
    ? { lab: result.lab, sid: result.sid, mr: result.mr, patient: result.patient, analyzer: result.analyzer, received: showDate(daysAgoIso(result.daysAgo), result.time) }
    : {}

  /* ---------- Actions ---------- */
  const save = (next, msg, type) => {
    const all = { ...store, [id]: { ...saved, ...next, map, remarks: remarks.trim(), at: new Date().toISOString() } }
    writeStore(all)
    setStore(all)
    showToast(msg, type)
  }

  /* Common checks before any decision */
  const ready = () => {
    if (!result) {
      showToast(MSG.openFromInbox, 'warn')
      return false
    }
    if (locked) {
      showToast(fill(MSG.locked, { status }), 'warn')
      return false
    }
    return true
  }

  const accept = () => {
    if (!mapped) return showToast(MSG.noMapping, 'warn')
    if (!ready()) return
    if (c.expired) return showToast(MSG.expired, 'warn')
    if (c.qc !== 'PASS') return showToast(MSG.qcFail, 'warn')
    if (!sampleReceived) return showToast(MSG.notReceived, 'warn')
    save({ status: 'PROCESSED' }, MSG.accepted)
  }

  const hold = () => {
    if (!remarks.trim()) return showToast(MSG.holdRemarks, 'warn')
    if (!ready()) return
    save({ status: 'HOLD' }, MSG.held, 'info')
  }

  const reject = () => {
    if (!remarks.trim()) return showToast(MSG.rejectRemarks, 'warn')
    if (!ready()) return
    save({ status: 'REJECT' }, MSG.rejected, 'info')
  }

  const reload = () => {
    const s = readJson(INBOX_STORE)
    setStore(s)
    setReceived(readJson(RECEIVING_STORE))
    setMap(s[id]?.map || result?.map || '')
    setRemarks('')
    showToast(result ? MSG.reloaded : MSG.openFromInbox, result ? 'info' : 'warn')
  }

  const readField = (label, value) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input className={`${styles.input} ${styles.readOnly}`} value={value || ''} readOnly />
    </label>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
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
          {COUNTERS.map((k) => (
            <div key={k.key} className={styles.counter}>
              <span className={styles.counterLabel}>{k.label}</span>
              <span className={styles.counterValue}>{counts[k.key]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Subtitle + Inbox / Reload ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.toolbar}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => navigate(INBOX_PAGE)}>
            {icon('back', styles.iconSm)}
            {PAGE.inbox}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={reload}>
            {icon('refresh', styles.iconSm)}
            {PAGE.reload}
          </button>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.mainCol}>
          {/* ---------- Result hero + patient / sample / analyzer ---------- */}
          <section className={`${styles.card} ${styles.heroCard}`}>
            <div className={styles.hero}>
              <span className={styles.heroLabel}>{MACHINE.result}</span>
              <strong className={styles.heroValue}>{result?.result || '-'}</strong>
              <span className={styles.heroUnit}>{result?.unit || ''}</span>
              <div className={styles.chips}>
                <span className={styles.chip}>{`${MACHINE.testChip} ${result?.testCode || '-'}`}</span>
                <span className={styles.chip}>{`${MACHINE.paramChip} ${result?.code || '-'}`}</span>
              </div>
            </div>
            <div className={styles.patient}>
              <div className={styles.patientHead}>
                <h2 className={styles.cardTitle}>{PATIENT.title}</h2>
                {result && <span className={`${styles.pill} ${styles[`ps_${status}`]}`}>{fill(DECISION.status, { status })}</span>}
              </div>
              <div className={styles.kvGrid}>
                {PATIENT.fields.map((f) => (
                  <div key={f.key} className={styles.kv}>
                    <span>{f.label}</span>
                    <strong>{info[f.key] || '-'}</strong>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ---------- Machine result (read only) ---------- */}
          <section className={`${styles.card} ${styles.cardPad}`}>
            <h2 className={styles.cardTitle}>{MACHINE.cardTitle}</h2>
            <div className={styles.grid4}>
              {readField(MACHINE.testCode, result?.testCode)}
              {readField(MACHINE.paramCode, result?.code)}
              {readField(MACHINE.result, result?.result)}
              {readField(MACHINE.unit, result?.unit)}
            </div>
          </section>

          {/* ---------- Processing decision ---------- */}
          <section className={`${styles.card} ${styles.cardPad}`}>
            <h2 className={styles.cardTitle}>{DECISION.title}</h2>
            <label className={styles.field}>
              <span className={styles.label}>{DECISION.remarks}</span>
              <textarea className={`${styles.input} ${styles.textarea}`} value={remarks} placeholder={DECISION.remarksHint} onChange={(e) => setRemarks(e.target.value)} />
            </label>
            <div className={styles.decision}>
              <button type="button" className={`${styles.btn} ${styles.btnGreen}`} onClick={accept}>
                {icon('check', styles.iconSm)}
                {DECISION.accept}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnAmber}`} onClick={hold}>
                {icon('pause', styles.iconSm)}
                {DECISION.hold}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnRed}`} onClick={reject}>
                {icon('x', styles.iconSm)}
                {DECISION.reject}
              </button>
            </div>
            <p className={`${styles.note} ${styles.noteRow}`}>
              <strong>{DECISION.ruleLabel}</strong> {DECISION.rule}
            </p>
          </section>
        </div>

        {/* ---------- HIMS mapping + QC gate (dark panel) ---------- */}
        <aside className={styles.panel}>
          <h2 className={styles.panelHead}>
            {icon('link', styles.icon)}
            {MAPPING.title}
          </h2>
          <div className={styles.panelPart}>
            <label className={styles.field}>
              <span className={styles.labelDark}>{MAPPING.label}</span>
              <select className={`${styles.input} ${styles.inputDark}`} value={map} disabled={!result || locked} onChange={(e) => setMap(e.target.value)}>
                <option value="">{MAPPING.pick}</option>
                {HIMS_PARAMS.map((p) => (
                  <option key={p.value} value={p.value}>{`${p.test} → ${p.param} (${p.unit})`}</option>
                ))}
              </select>
            </label>
            <p className={`${styles.darkNote} ${mapped ? styles.darkNoteOk : ''}`}>
              {mapped ? fill(MAPPING.done, { code: result.code, param: mapped.param, test: mapped.test, unit: mapped.unit }) : MAPPING.empty}
              {mapped && map === result.map && <small>{MAPPING.auto}</small>}
            </p>
          </div>

          <div className={`${styles.panelPart} ${styles.qcPart}`}>
            <div className={styles.qcHead}>
              <h3 className={styles.qcTitle}>
                {icon('shield', styles.iconSm)}
                {QC.title}
              </h3>
              <span className={`${styles.pill} ${styles[`qc_${qcKey}`]}`}>{QC.badges[qcKey]}</span>
            </div>
            <div className={styles.qcList}>
              {QC.fields.map((f) => (
                <div key={f.key} className={styles.qcRow}>
                  <span>{f.label}</span>
                  <strong>{qcValues[f.key] || '-'}</strong>
                </div>
              ))}
            </div>
            <p className={`${styles.darkNote} ${styles[`dark_${qcKey}`] || ''}`}>{qcKey === 'none' ? QC.empty : fill(QC.notes[qcKey], { lot: c.lot })}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default MachineResultReview
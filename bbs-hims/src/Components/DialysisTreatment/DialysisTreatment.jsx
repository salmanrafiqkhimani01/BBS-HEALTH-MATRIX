import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './DialysisTreatment.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, BANNER, DETAILS, MONITOR, TIMELINE, NOTES, MEDICINES, ITEMS, COMPLETE, MSG, STORE, SESSIONS, ICONS,
} from './DialysisTreatmentData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowLocal = () => {
  const d = new Date()
  return `${todayIso()}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
/* 2026-10-30T11:51 -> 2026-10-30 11:51 */
const showTime = (v) => (v ? v.replace('T', ' ') : '-')

/* Time since the actual start ("1 h 25 m") */
const elapsedText = (date, start, endIso) => {
  if (!start || start === '-') return '-'
  const from = new Date(`${date}T${start}`)
  const to = endIso ? new Date(endIso) : new Date()
  const mins = Math.max(0, Math.round((to - from) / 60000))
  return `${Math.floor(mins / 60)} h ${mins % 60} m`
}

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

const writeStore = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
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

/* Numbers only (one dot allowed) */
const numeric = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')

const blankReading = () => ({
  stage: MONITOR.stages[1], time: nowLocal(),
  ...Object.fromEntries(MONITOR.fields.map((f) => [f.key, ''])),
})
const blankLine = () => ({ code: '', name: '', qty: '', unit: '' })
const emptyRecord = { readings: [], notes: [], medicines: [], items: [], completed: null }

/* On Dialysis Monitoring & Services */
const DialysisTreatment = () => {
  const navigate = useNavigate()
  const [date, setDate] = useState(todayIso)
  const [shift, setShift] = useState(SHIFTS[0])
  const [pickId, setPickId] = useState('')
  const [activeKey, setActiveKey] = useState(null)
  const [records, setRecords] = useState(readStore)
  const [reading, setReading] = useState(blankReading)
  const [note, setNote] = useState('')
  const [medicine, setMedicine] = useState(blankLine)
  const [item, setItem] = useState(blankLine)
  const [remarks, setRemarks] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Active sessions of the selected date / shift */
  const allSessions = SESSIONS.map((s) => {
    const d = s.date || todayIso()
    return { ...s, date: d, key: `${d}|${s.id}` }
  })
  const options = allSessions.filter((s) => s.date === date && s.shift === shift).sort((a, b) => a.time.localeCompare(b.time))
  const session = allSessions.find((s) => s.key === activeKey) || null
  const record = (session && records[session.key]) || emptyRecord
  const done = Boolean(record.completed)
  const locked = !session || done

  /* Header counters: completed sessions */
  const today = todayIso()
  const doneDates = Object.entries(records).filter(([, r]) => r.completed).map(([k]) => k.split('|')[0])
  const counts = {
    today: doneDates.filter((d) => d === today).length,
    month: doneDates.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: doneDates.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Date / Shift change: clear the loaded session */
  const changeDate = (v) => {
    setDate(v)
    setPickId('')
    setActiveKey(null)
  }
  const changeShift = (v) => {
    setShift(v)
    setPickId('')
    setActiveKey(null)
  }

  const load = () => {
    const s = options.find((o) => o.key === pickId)
    if (!s) {
      showToast(MSG.selectFirst, 'warn')
      return
    }
    setActiveKey(s.key)
    setReading(blankReading())
    setNote('')
    setMedicine(blankLine())
    setItem(blankLine())
    setRemarks('')
    showToast(fill(MSG.loaded, { name: s.patient }), 'info')
  }

  const refresh = () => {
    setRecords(readStore())
    showToast(MSG.refreshed, 'info')
  }

  /* Save a change to the loaded session's record */
  const update = (change) => {
    const next = { ...records, [session.key]: { ...record, ...change } }
    writeStore(next)
    setRecords(next)
  }

  /* Every action needs a loaded, not completed session */
  const guard = () => {
    if (!session) {
      showToast(MSG.selectFirst, 'warn')
      return false
    }
    if (done) {
      showToast(MSG.locked, 'error')
      return false
    }
    return true
  }

  const saveReading = () => {
    if (!guard()) return
    if (!reading.bpSys || !reading.bpDia || !reading.pulse) {
      showToast(MSG.vitalsRequired, 'warn')
      return
    }
    update({ readings: [{ ...reading, by: session.nurse }, ...record.readings] })
    setReading(blankReading())
    showToast(MSG.readingSaved)
  }

  const saveNote = () => {
    if (!guard()) return
    if (!note.trim()) {
      showToast(MSG.noteRequired, 'warn')
      return
    }
    update({ notes: [{ text: note.trim(), at: nowLocal(), by: session.nurse }, ...record.notes] })
    setNote('')
    showToast(MSG.noteSaved)
  }

  const addLine = (listKey, line, reset, msg) => {
    if (!guard()) return
    if (!line.name.trim() || !line.qty) {
      showToast(MSG.nameRequired, 'warn')
      return
    }
    update({ [listKey]: [...record[listKey], { ...line, name: line.name.trim(), at: nowLocal() }] })
    reset(blankLine())
    showToast(msg)
  }

  const removeLine = (listKey, index) => {
    if (!guard()) return
    update({ [listKey]: record[listKey].filter((_, i) => i !== index) })
    showToast(MSG.removed, 'info')
  }

  const complete = () => {
    if (!guard()) return
    if (!window.confirm(fill(COMPLETE.confirm, { name: session.patient }))) return
    update({ completed: { at: nowLocal(), remarks: remarks.trim() } })
    showToast(fill(MSG.completed, { name: session.patient }))
  }

  const detailValue = (key) => {
    if (!session) return '-'
    if (key === 'elapsed') return elapsedText(session.date, session.start, record.completed?.at)
    return session[key] || '-'
  }

  const completeHint = () => {
    if (!session) return COMPLETE.hintEmpty
    if (done) return fill(COMPLETE.hintDone, { at: showTime(record.completed.at) })
    return COMPLETE.hintActive
  }

  const actions = { refresh }

  /* Medicine / item card body */
  const lineCard = (cfg, listKey, line, setLine, msg) => (
    <div className={styles.cardBody}>
      <div className={styles.lineForm}>
        <input className={styles.input} placeholder={cfg.code} value={line.code} disabled={locked} onChange={(e) => setLine((l) => ({ ...l, code: e.target.value }))} />
        <input className={styles.input} placeholder={cfg.name} value={line.name} disabled={locked} onChange={(e) => setLine((l) => ({ ...l, name: e.target.value }))} />
        <div className={styles.lineRow}>
          <input className={styles.input} placeholder={cfg.qty} inputMode="decimal" value={line.qty} disabled={locked} onChange={(e) => setLine((l) => ({ ...l, qty: numeric(e.target.value) }))} />
          <input className={styles.input} placeholder={cfg.unit} value={line.unit} disabled={locked} onChange={(e) => setLine((l) => ({ ...l, unit: e.target.value }))} />
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnNavy} ${styles.btnFull}`} onClick={() => addLine(listKey, line, setLine, msg)}>
          {icon('plus', styles.iconSm)}
          {cfg.add}
        </button>
      </div>
      {record[listKey].length === 0 ? (
        <p className={styles.emptyText}>{cfg.empty}</p>
      ) : (
        <ul className={styles.lineList}>
          {record[listKey].map((l, i) => (
            <li key={i} className={styles.lineItem}>
              <div className={styles.lineText}>
                <strong>{l.name}</strong>
                <span>{`${l.code ? `${l.code} · ` : ''}${l.qty} ${l.unit}`.trim()}</span>
              </div>
              {!done && (
                <button type="button" className={styles.iconBtn} aria-label={MSG.remove} title={MSG.remove} onClick={() => removeLine(listKey, i)}>
                  {icon('trash', styles.iconSm)}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )

  const cardHead = (iconName, title, extra) => (
    <div className={styles.cardHead}>
      <span className={styles.cardIcon}>{icon(iconName, styles.iconSm)}</span>
      <h2 className={styles.cardTitle}>{title}</h2>
      {extra}
    </div>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ error: 'xCircle', warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Subtitle + toolbar (page links) ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.toolbar}>
          {TOOLBAR.map((t) => (
            <button key={t.key} type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => (t.path ? navigate(t.path) : actions[t.key]())}>
              {icon(t.icon, styles.iconSm)}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Filters ---------- */}
      <section className={styles.filterCard}>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.date}</span>
          <input type="date" className={styles.input} value={date} onChange={(e) => changeDate(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.shift}</span>
          <select className={styles.input} value={shift} onChange={(e) => changeShift(e.target.value)}>
            {SHIFTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.session}</span>
          <select className={styles.input} value={pickId} onChange={(e) => setPickId(e.target.value)}>
            <option value="">{FILTERS.pick}</option>
            {options.map((s) => (
              <option key={s.key} value={s.key}>{`${s.time} · ${s.mr} · ${s.patient} · ${s.bed}`}</option>
            ))}
          </select>
        </label>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={load}>
          {icon('play', styles.iconSm)}
          {FILTERS.load}
        </button>
      </section>

      {/* ---------- Patient strip ---------- */}
      <section className={styles.banner}>
        <span className={styles.bannerIcon}>{icon('user')}</span>
        <div className={styles.bannerText}>
          <strong className={styles.bannerName}>{session ? `${session.mr} · ${session.patient}` : BANNER.emptyTitle}</strong>
          <span className={styles.bannerSub}>{session ? `${session.gender} / ${session.age} · ${session.dialysis} · ${session.shift}` : '-'}</span>
        </div>
        <div className={styles.tags}>
          {BANNER.tags.map((t) => (
            <span key={t.key} className={styles.tag}>{`${t.label}: ${session ? session[t.key] : '-'}`}</span>
          ))}
          <span className={`${styles.statusTag} ${session ? styles[`status_${done ? 'COMPLETED' : 'ACTIVE'}`] : ''}`}>
            {session ? BANNER.status[done ? 'COMPLETED' : 'ACTIVE'] : '-'}
          </span>
        </div>
      </section>

      {/* ---------- Treatment details ---------- */}
      <div className={styles.details}>
        {DETAILS.map((d) => (
          <div key={d.key} className={styles.detail}>
            <span className={styles.detailLabel}>{d.label}</span>
            <span className={styles.detailValue}>{detailValue(d.key)}</span>
          </div>
        ))}
      </div>

      <div className={styles.cols}>
        {/* ---------- Left column ---------- */}
        <div className={styles.col}>
          <section className={styles.card}>
            {cardHead('heart', MONITOR.title, <span className={styles.countTag}>{fill(MONITOR.readings, { n: record.readings.length })}</span>)}
            <div className={styles.cardBody}>
              <div className={styles.monitorGrid}>
                <label className={styles.box}>
                  <span className={styles.boxLabel}>{MONITOR.stage}</span>
                  <select className={styles.input} value={reading.stage} disabled={locked} onChange={(e) => setReading((r) => ({ ...r, stage: e.target.value }))}>
                    {MONITOR.stages.map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </label>
                <label className={styles.box}>
                  <span className={styles.boxLabel}>{MONITOR.time}</span>
                  <input type="datetime-local" className={styles.input} value={reading.time} disabled={locked} onChange={(e) => setReading((r) => ({ ...r, time: e.target.value }))} />
                </label>
                {MONITOR.fields.map((f) => (
                  <label key={f.key} className={`${styles.box} ${f.tone ? styles[`tone_${f.tone}`] : ''}`}>
                    <span className={styles.boxLabel}>{f.label}</span>
                    <input
                      className={styles.input}
                      inputMode="decimal"
                      value={reading[f.key]}
                      disabled={locked}
                      onChange={(e) => setReading((r) => ({ ...r, [f.key]: numeric(e.target.value) }))}
                    />
                  </label>
                ))}
              </div>
              <div className={styles.rightBtn}>
                <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={saveReading}>
                  {icon('save', styles.iconSm)}
                  {MONITOR.save}
                </button>
              </div>
            </div>
          </section>

          <section className={styles.card}>
            {cardHead('history', TIMELINE.title)}
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {TIMELINE.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {record.readings.length === 0 ? (
                    <tr>
                      <td colSpan={TIMELINE.columns.length} className={styles.emptyCell}>{TIMELINE.empty}</td>
                    </tr>
                  ) : (
                    record.readings.map((r, i) => (
                      <tr key={i} className={styles.tr}>
                        <td className={styles.td}>{showTime(r.time)}</td>
                        <td className={styles.td}>
                          <span className={`${styles.stage} ${styles[`stage_${MONITOR.stages.indexOf(r.stage)}`]}`}>{r.stage}</span>
                        </td>
                        <td className={styles.td}>{`${r.bpSys}/${r.bpDia}`}</td>
                        {['pulse', 'temp', 'spo2', 'weight', 'bloodFlow', 'venous', 'ufRate'].map((k) => (
                          <td key={k} className={styles.td}>{r[k] || '-'}</td>
                        ))}
                        <td className={styles.td}>{r.by}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className={styles.card}>
            {cardHead('note', NOTES.title)}
            <div className={styles.cardBody}>
              <div className={styles.noteForm}>
                <textarea className={`${styles.input} ${styles.textarea}`} placeholder={NOTES.placeholder} value={note} disabled={locked} onChange={(e) => setNote(e.target.value)} />
                <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={saveNote}>
                  {icon('note', styles.iconSm)}
                  {NOTES.save}
                </button>
              </div>
              {record.notes.length === 0 ? (
                <p className={styles.emptyText}>{NOTES.empty}</p>
              ) : (
                <div className={styles.notes}>
                  {record.notes.map((n, i) => (
                    <div key={i} className={styles.note}>
                      <p className={styles.noteText}>{n.text}</p>
                      <span className={styles.noteBy}>{`${showTime(n.at)} · ${n.by}`}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ---------- Right column ---------- */}
        <div className={styles.col}>
          <section className={styles.card}>
            {cardHead('pill', MEDICINES.title)}
            {lineCard(MEDICINES, 'medicines', medicine, setMedicine, MSG.medicineAdded)}
          </section>

          <section className={styles.card}>
            {cardHead('box', ITEMS.title)}
            {lineCard(ITEMS, 'items', item, setItem, MSG.itemAdded)}
          </section>

          <section className={styles.card}>
            {cardHead('circleCheck', COMPLETE.title)}
            <div className={styles.cardBody}>
              <p className={`${styles.hint} ${done ? styles.hintDone : ''}`}>{completeHint()}</p>
              <textarea
                className={`${styles.input} ${styles.textarea}`}
                placeholder={COMPLETE.placeholder}
                value={done ? record.completed.remarks : remarks}
                disabled={locked}
                onChange={(e) => setRemarks(e.target.value)}
              />
              <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnFull}`} onClick={complete}>
                {icon('circleCheck', styles.iconSm)}
                {COMPLETE.button}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default DialysisTreatment
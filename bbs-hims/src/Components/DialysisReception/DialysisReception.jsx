import { useState } from 'react'
import styles from './DialysisReception.module.css'
import { PAGE, COUNTERS, ECG, FILTERS, SHIFTS, INFO, QUEUE, ASSESS, STATUS, MSG, LOOKUP, STORE, SESSIONS, ICONS } from './DialysisReceptionData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
/* Current time for the datetime-local input */
const nowLocal = () => {
  const d = new Date()
  return `${todayIso()}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const blankForm = () => ({
  received: nowLocal(), dialyzer: '', reuse: '', targetWeight: '', ufTarget: '',
  bpSys: '', bpDia: '', pulse: '', temp: '', resp: '', spo2: '', weight: '', pain: '', remarks: '',
})

/* Saved reception records: { "date|sessionId": { status, date, form } } */
const readRecords = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

const writeRecords = (value) => {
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

const recordKey = (s) => `${s.date}|${s.id}`

/* Numbers only (one dot allowed) */
const numeric = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')

/* Reception / Pre-Dialysis (Wards > Dialysis Daily Operations > Dialysis Reception) */
const DialysisReception = () => {
  const [date, setDate] = useState(todayIso)
  const [shift, setShift] = useState(SHIFTS[0])
  const [loaded, setLoaded] = useState(() => ({ date: todayIso(), shift: SHIFTS[0] }))
  const [query, setQuery] = useState('')
  const [records, setRecords] = useState(readRecords)
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [lookup, setLookup] = useState(false)
  const [lookupQuery, setLookupQuery] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  /* Sessions of the loaded date / shift that are still waiting (not started) */
  const statusOf = (s) => records[recordKey(s)]?.status || 'SCHEDULED'
  const queue = SESSIONS.map((s) => ({ ...s, date: s.date || todayIso() }))
    .filter((s) => s.date === loaded.date && s.shift === loaded.shift)
    .filter((s) => statusOf(s) !== 'STARTED')
    .sort((a, b) => a.time.localeCompare(b.time))
  const selected = queue.find((s) => s.id === selectedId) || null

  /* Header counters: patients received */
  const today = todayIso()
  const dates = Object.values(records).map((r) => r.date)
  const counts = {
    today: dates.filter((d) => d === today).length,
    month: dates.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: dates.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  const msgValues = { date: loaded.date, shift: loaded.shift.toUpperCase(), n: queue.length }

  const loadQueue = () => {
    setLoaded({ date, shift })
    setSelectedId(null)
    setForm(blankForm())
  }

  const refresh = () => {
    setRecords(readRecords())
    loadQueue()
    showToast(FILTERS.refreshed, 'info')
  }

  const select = (s) => {
    setSelectedId(s.id)
    setForm(records[recordKey(s)]?.form || blankForm())
    setQuery(s.mr)
    setLookup(false)
    showToast(fill(MSG.selected, { name: s.patient }), 'info')
  }

  const matches = (s, q) => {
    const t = q.trim().toLowerCase()
    return !t || [s.mr, s.patient, s.reg].some((v) => v.toLowerCase().includes(t))
  }

  const openLookup = () => {
    setLookupQuery(query)
    setLookup(true)
  }

  /* Enter in the search box: select the only match, otherwise open the lookup */
  const searchEnter = () => {
    const found = queue.filter((s) => matches(s, query))
    if (query.trim() && found.length === 1) select(found[0])
    else openLookup()
  }

  const savePre = () => {
    if (!selected) {
      showToast(MSG.selectFirst, 'warn')
      return
    }
    if (!form.bpSys || !form.bpDia || !form.pulse || !form.weight) {
      showToast(MSG.vitalsRequired, 'error')
      return
    }
    const next = { ...records, [recordKey(selected)]: { status: 'RECEIVED', date: selected.date, form } }
    writeRecords(next)
    setRecords(next)
    showToast(fill(MSG.saved, { name: selected.patient }))
  }

  /* Start: PRE saved + bed, machine, doctor and nurse assigned */
  const start = () => {
    if (!selected) {
      showToast(MSG.selectFirst, 'warn')
      return
    }
    if (statusOf(selected) !== 'RECEIVED') {
      showToast(MSG.notReceived, 'error')
      return
    }
    const missing = ASSESS.boxes.filter((b) => b.key !== 'area' && (!selected[b.key] || selected[b.key] === '-')).map((b) => b.label)
    if (missing.length) {
      showToast(fill(MSG.notReady, { missing: missing.join(', ') }), 'error')
      return
    }
    const key = recordKey(selected)
    const next = { ...records, [key]: { ...records[key], status: 'STARTED' } }
    writeRecords(next)
    setRecords(next)
    showToast(fill(MSG.started, { name: selected.patient }))
    setSelectedId(null)
    setForm(blankForm())
    setQuery('')
  }

  const status = selected ? statusOf(selected) : null
  const lookupRows = queue.filter((s) => matches(s, lookupQuery))

  const field = (key, label, extra = {}) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input className={styles.input} value={form[key]} onChange={(e) => set(key, extra.numeric ? numeric(e.target.value) : e.target.value)} placeholder={extra.placeholder} inputMode={extra.numeric ? 'decimal' : undefined} />
    </label>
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

      <p className={styles.subtitle}>{PAGE.subtitle}</p>

      {/* ---------- Filters ---------- */}
      <section className={styles.filterCard}>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.date}</span>
          <input type="date" className={styles.input} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.shift}</span>
          <select className={styles.input} value={shift} onChange={(e) => setShift(e.target.value)}>
            {SHIFTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className={`${styles.field} ${styles.fieldGrow}`}>
          <span className={styles.label}>{FILTERS.search}</span>
          <span className={styles.searchBox}>
            <input
              className={`${styles.input} ${styles.searchInput}`}
              placeholder={FILTERS.placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchEnter()}
            />
            <button type="button" className={styles.searchBtn} aria-label={FILTERS.lookup} title={FILTERS.lookup} onClick={openLookup}>
              {icon('search', styles.iconSm)}
            </button>
          </span>
        </label>
        <div className={styles.filterBtns}>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={loadQueue}>
            {icon('list', styles.iconSm)}
            {FILTERS.load}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={refresh}>
            {icon('refresh', styles.iconSm)}
            {FILTERS.refresh}
          </button>
        </div>
      </section>

      {/* ---------- Info row ---------- */}
      <div className={styles.infoRow}>
        <div className={styles.mini}>
          <span className={styles.miniIcon}>{icon('users')}</span>
          <div className={styles.miniText}>
            <span className={styles.miniLabel}>{INFO.eligible}</span>
            <strong className={styles.miniValue}>{queue.length}</strong>
          </div>
        </div>
        <div className={styles.mini}>
          <span className={styles.miniIcon}>{icon('userCheck')}</span>
          <div className={styles.miniText}>
            <span className={styles.miniLabel}>{INFO.selected}</span>
            <strong className={styles.miniValue}>{selected ? selected.patient : INFO.none}</strong>
          </div>
        </div>
        <div className={styles.notice}>{fill(queue.length ? INFO.found : INFO.noneFound, msgValues)}</div>
      </div>

      <div className={styles.cols}>
        {/* ---------- Scheduled queue ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('list', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{QUEUE.title}</h2>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {QUEUE.columns.map((c) => (
                    <th key={c.key} className={styles.th}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {queue.length === 0 ? (
                  <tr>
                    <td colSpan={QUEUE.columns.length} className={styles.emptyCell}>{QUEUE.empty}</td>
                  </tr>
                ) : (
                  queue.map((s) => (
                    <tr key={s.id} className={`${styles.tr} ${styles.clickRow} ${s.id === selectedId ? styles.activeRow : ''}`} onClick={() => select(s)}>
                      {QUEUE.columns.map((c) => (
                        <td key={c.key} className={`${styles.td} ${c.key === 'patient' || c.key === 'mr' ? styles.strong : ''}`}>{s[c.key]}</td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ---------- Selected patient / pre assessment ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('heartPulse', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{ASSESS.title}</h2>
            <span className={`${styles.statusPill} ${status ? styles[`status_${status}`] : ''}`}>{status ? STATUS[status] : ASSESS.notSelected}</span>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.banner}>
              <span className={styles.bannerIcon}>{icon('user')}</span>
              <div className={styles.bannerText}>
                <strong className={styles.bannerName}>{selected ? `${selected.mr} · ${selected.patient}` : ASSESS.emptyTitle}</strong>
                <span className={styles.bannerSub}>{selected ? `${selected.reg} · ${selected.dialysis} · ${selected.access} · ${selected.time}` : ASSESS.emptySub}</span>
              </div>
            </div>

            <div className={styles.boxes}>
              {ASSESS.boxes.map((b) => (
                <div key={b.key} className={styles.box}>
                  <span className={styles.boxLabel}>{b.label}</span>
                  <span className={styles.boxValue}>{selected ? selected[b.key] : '-'}</span>
                </div>
              ))}
            </div>

            <div className={styles.grid2}>
              <label className={styles.field}>
                <span className={styles.label}>{ASSESS.received}</span>
                <input type="datetime-local" className={styles.input} value={form.received} onChange={(e) => set('received', e.target.value)} />
              </label>
              {field('dialyzer', ASSESS.dialyzer, { placeholder: ASSESS.dialyzerHint })}
              {field('reuse', ASSESS.reuse, { numeric: true })}
              {field('targetWeight', ASSESS.targetWeight, { numeric: true })}
              {field('ufTarget', ASSESS.ufTarget, { numeric: true })}
            </div>

            <h3 className={styles.subHead}>
              {icon('stethoscope', styles.iconSm)}
              {ASSESS.vitalsTitle}
            </h3>
            <div className={styles.grid4}>
              {ASSESS.vitals.map((v) => (
                <label key={v.key} className={styles.field}>
                  <span className={styles.label}>{v.label}</span>
                  <input className={`${styles.input} ${styles.vitalInput}`} inputMode="decimal" value={form[v.key]} onChange={(e) => set(v.key, numeric(e.target.value))} />
                </label>
              ))}
            </div>

            <label className={styles.field}>
              <span className={styles.label}>{ASSESS.remarks}</span>
              <textarea className={`${styles.input} ${styles.textarea}`} value={form.remarks} onChange={(e) => set('remarks', e.target.value)} />
            </label>

            <div className={styles.btnRow}>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={savePre}>
                {icon('save', styles.iconSm)}
                {ASSESS.save}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGreen}`} onClick={start}>
                {icon('play', styles.iconSm)}
                {ASSESS.start}
              </button>
            </div>
            <p className={styles.hint}>{selected ? ASSESS.hintSelected : ASSESS.hint}</p>
          </div>
        </section>
      </div>

      {/* ---------- Session lookup popup ---------- */}
      {lookup && (
        <div className={styles.overlay} onClick={() => setLookup(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <div className={styles.modalTitles}>
                <h2 className={styles.modalTitle}>
                  <span className={styles.modalIcon}>{icon('clipboard')}</span>
                  {LOOKUP.title}
                </h2>
                <span className={styles.modalSub}>{LOOKUP.subtitle}</span>
              </div>
              <button type="button" className={styles.closeBtn} aria-label={LOOKUP.close} onClick={() => setLookup(false)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.lookupBar}>
                <label className={`${styles.field} ${styles.fieldGrow}`}>
                  <span className={styles.label}>{LOOKUP.search}</span>
                  <span className={styles.searchBox}>
                    <input
                      className={`${styles.input} ${styles.searchInput}`}
                      placeholder={LOOKUP.placeholder}
                      value={lookupQuery}
                      onChange={(e) => setLookupQuery(e.target.value)}
                      autoFocus
                    />
                    <span className={styles.searchBtn}>{icon('search', styles.iconSm)}</span>
                  </span>
                </label>
                <div className={styles.dateShift}>
                  <span className={styles.boxLabel}>{LOOKUP.dateShift}</span>
                  <strong className={styles.dateShiftValue}>{`${loaded.date} · ${loaded.shift.toUpperCase()}`}</strong>
                </div>
                <span className={styles.countPill}>
                  {icon('users', styles.iconSm)}
                  {fill(LOOKUP.count, { n: lookupRows.length })}
                </span>
              </div>

              <div className={`${styles.tableWrap} ${styles.lookupTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {LOOKUP.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lookupRows.length === 0 ? (
                      <tr>
                        <td colSpan={LOOKUP.columns.length} className={styles.emptyCell}>
                          <span className={styles.emptyIcon}>{icon('folder', styles.iconSm)}</span>
                          {LOOKUP.empty}
                        </td>
                      </tr>
                    ) : (
                      lookupRows.map((s) => (
                        <tr key={s.id} className={`${styles.tr} ${styles.clickRow} ${s.id === selectedId ? styles.activeRow : ''}`} onClick={() => select(s)}>
                          <td className={styles.td}>
                            <button type="button" className={styles.openBtn} aria-label={`${LOOKUP.columns[0]} ${s.patient}`}>
                              {icon('userCheck', styles.iconSm)}
                            </button>
                          </td>
                          <td className={styles.td}>{s.time}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{s.mr}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{s.patient}</td>
                          <td className={styles.td}>{s.dialysis}</td>
                          <td className={styles.td}>{s.access}</td>
                          <td className={styles.td}>{s.bed}</td>
                          <td className={styles.td}>{s.machine}</td>
                          <td className={styles.td}>{s.doctor}</td>
                          <td className={styles.td}>{s.nurse}</td>
                          <td className={styles.td}>
                            <span className={`${styles.statusPill} ${styles[`status_${statusOf(s)}`]}`}>{STATUS[statusOf(s)]}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.modalFoot}>
              <span className={styles.footInfo}>
                {icon('info', styles.iconXs)}
                {LOOKUP.info}
              </span>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setLookup(false)}>
                {LOOKUP.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DialysisReception
import { useState } from 'react'
import styles from './DepartmentReceiving.module.css'
import { PAGE, COUNTERS, ECG, STATS, FILTER, DEPARTMENTS, GRID, VERIFY, CURRENT_USER, DEFAULTS, LOOKUP, ALERT, MSG, STORE, SENDING_STORE, ACCESSIONS, ICONS } from './DepartmentReceivingData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => toIso(new Date())
const daysAgoIso = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toIso(d)
}
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-05 → 05-Nov-2026 */
const showDay = (v) => `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)}`
/* 2026-11-05 + 10:15 → 05/11/2026 10:15 */
const showSent = (date, time) => `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)} ${time}`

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
    localStorage.setItem(STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

/* All samples sent to departments.
   A sample sent on Sample Sending with the "Direct Department" route takes that send date;
   a sample sent there with the "Rider Handover" route does not come to this page. */
const sentSamples = () => {
  const sending = readJson(SENDING_STORE)
  return ACCESSIONS.flatMap((a) =>
    a.tests.map((t, i) => {
      const sid = `${a.lab.replace(/-/g, '')}${pad(i + 1)}`
      const s = sending[sid]
      return { ...t, sid, lab: a.lab, mr: a.mr, opd: a.opd, name: a.name, gender: a.gender, age: a.age, route: s?.route || 'direct', date: s?.date || daysAgoIso(a.sentAgo), time: s ? '' : a.sentAt }
    }),
  ).filter((s) => s.route === 'direct')
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const freshForm = () => ({ ...DEFAULTS, date: todayIso(), time: nowTime() })

/* Department Receiving */
const DepartmentReceiving = () => {
  const [store, setStore] = useState(() => readJson(STORE))
  const [samples, setSamples] = useState(sentSamples)
  const [filter, setFilter] = useState(() => ({ from: todayIso(), to: todayIso(), dept: '', q: '' }))
  const [grid, setGrid] = useState([])
  const [searched, setSearched] = useState(false)
  const [picked, setPicked] = useState({})
  const [form, setForm] = useState(freshForm)
  const [lookup, setLookup] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const setF = (key, value) => setFilter((f) => ({ ...f, [key]: value }))
  const popup = (m) => setAlert(m)

  /* Waiting = not received / rejected yet (samples on hold stay waiting) */
  const waiting = samples.filter((s) => !store[s.sid] || store[s.sid].status === 'Hold')
  const rows = grid.map((sid) => waiting.find((s) => s.sid === sid)).filter(Boolean)
  const chosen = rows.filter((s) => picked[s.sid])
  const chosenDepts = [...new Set(chosen.map((s) => s.dept))]

  /* Main-screen date + department filter */
  const inFilter = (s) => s.date >= filter.from && s.date <= filter.to && (!filter.dept || s.dept === filter.dept)
  const matches = (s, q) => [s.lab, s.mr, s.opd, s.name].join(' ').toLowerCase().includes(q)

  /* Header counters and stat cards */
  const today = todayIso()
  const done = Object.values(store)
  const counts = {
    today: done.filter((r) => r.date === today && r.status === 'Received').length,
    month: done.filter((r) => r.date.slice(0, 7) === today.slice(0, 7) && r.status === 'Received').length,
    year: done.filter((r) => r.date.slice(0, 4) === today.slice(0, 4) && r.status === 'Received').length,
  }
  const stats = {
    pending: waiting.length,
    received: counts.today,
    rejected: done.filter((r) => r.date === today && r.status === 'Rejected').length,
    selected: chosen.length,
  }

  /* ---------- Actions ---------- */
  const loadRows = (list) => {
    setGrid((g) => [...g, ...list.filter((s) => !g.includes(s.sid)).map((s) => s.sid)])
    setPicked((p) => ({ ...p, ...Object.fromEntries(list.map((s) => [s.sid, true])) }))
  }

  const runSearch = () => {
    const q = filter.q.trim().toLowerCase()
    if (!q) return popup(MSG.searchRequired)
    const list = waiting.filter((s) => inFilter(s) && matches(s, q))
    setGrid([])
    setPicked({})
    setSearched(true)
    loadRows(list)
    showToast(fill(MSG.found, { n: list.length }), list.length ? 'ok' : 'info')
  }

  const clearGrid = () => {
    setGrid([])
    setPicked({})
    setSearched(false)
    showToast(MSG.cleared, 'info')
  }

  /* Save the selected samples with a status */
  const saveAs = (status) => {
    const info = {
      status,
      dept: chosenDepts.join(', '),
      by: form.by.trim() || CURRENT_USER,
      date: form.date || today,
      time: form.time,
      seal: form.seal,
      volume: form.volume,
      leakage: form.leakage,
      temp: form.temp,
      reason: status === 'Rejected' ? form.reason : '',
      remarks: form.remarks.trim(),
    }
    const next = { ...store, ...Object.fromEntries(chosen.map((s) => [s.sid, info])) }
    writeStore(next)
    setStore(next)
    if (status !== 'Hold') setGrid((g) => g.filter((sid) => !chosen.some((s) => s.sid === sid)))
    setPicked({})
    setForm(freshForm())
    showToast(fill({ Received: MSG.received, Hold: MSG.held, Rejected: MSG.rejected }[status], { n: chosen.length }), status === 'Received' ? 'ok' : 'info')
  }

  const receive = () => {
    if (chosen.length === 0) return popup(MSG.noSample)
    if (form.status === 'Rejected') return reject()
    if (form.status === 'Received' && (!form.seal || !form.volume || !form.leakage)) return popup(MSG.integrity)
    saveAs(form.status)
  }

  const reject = () => {
    if (chosen.length === 0) return popup(MSG.noSample)
    if (!form.reason) return popup(MSG.noReason)
    saveAs('Rejected')
  }

    /* Lookup popup: Lab Nos waiting in the main date + department filter.
     Opening it reloads the latest samples; the list changes while the user types */
  const openLookup = () => {
    setSamples(sentSamples())
    setStore(readJson(STORE))
    setLookup({ q: '' })
  }
  const lq = lookup?.q.trim().toLowerCase() || ''
  const labs = lookup
    ? [...new Set(waiting.filter((s) => inFilter(s) && (!lq || matches(s, lq))).map((s) => s.lab))].map((lab) => {
        const list = waiting.filter((s) => s.lab === lab && inFilter(s))
        return { lab, first: list[0], list, depts: [...new Set(list.map((s) => s.dept))] }
      })
    : []

  const allOn = rows.length > 0 && chosen.length === rows.length
  const deptText = chosenDepts.length === 0 ? '' : chosenDepts.length === 1 ? chosenDepts[0] : fill(VERIFY.deptMany, { n: chosenDepts.length })

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'info' ? 'info' : 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Subtitle + date / badge ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.badges}>
          <span className={styles.dateTag}>
            {icon('calendar', styles.iconSm)}
            {showDay(today)}
          </span>
          <span className={styles.onlineTag}>{PAGE.badge}</span>
        </div>
      </div>

      {/* ---------- Stat cards (slim) ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]} ${s.key === 'selected' ? styles.statDark : ''}`}>
            <span className={styles.statBar} />
            <div className={styles.statText}>
              <strong className={styles.statValue}>{stats[s.key]}</strong>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          {/* ---------- Filter bar (black) ---------- */}
          <section className={styles.filterBar}>
            <div className={styles.filterRow}>
              <label className={styles.field}>
                <span className={styles.labelDark}>{FILTER.from}</span>
                <input type="date" className={`${styles.input} ${styles.inputDark}`} value={filter.from} onChange={(e) => setF('from', e.target.value)} />
              </label>
              <label className={styles.field}>
                <span className={styles.labelDark}>{FILTER.to}</span>
                <input type="date" className={`${styles.input} ${styles.inputDark}`} value={filter.to} onChange={(e) => setF('to', e.target.value)} />
              </label>
              <label className={styles.field}>
                <span className={styles.labelDark}>{FILTER.dept}</span>
                <select className={`${styles.input} ${styles.inputDark}`} value={filter.dept} onChange={(e) => setF('dept', e.target.value)}>
                  <option value="">{FILTER.allDepts}</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* White search box: Enter = Search, icon = Lookup */}
            <label className={styles.scanField}>
              <input
                className={styles.scanInput}
                value={filter.q}
                placeholder={FILTER.searchHint}
                aria-label={FILTER.search}
                onChange={(e) => setF('q', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    runSearch()
                  }
                }}
              />
              <button type="button" className={styles.searchBtn} title={FILTER.lookup} aria-label={FILTER.lookup} onClick={openLookup}>
                {icon('search', styles.searchIcon)}
              </button>
            </label>
          </section>

          {/* ---------- Pending department receiving ---------- */}
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div className={styles.headText}>
                <h2 className={styles.cardTitle}>{GRID.title}</h2>
                <small>{GRID.sub}</small>
              </div>
              <button type="button" className={`${styles.btn} ${styles.btnGhost} ${styles.btnSm}`} onClick={clearGrid}>
                {icon('undo', styles.iconSm)}
                {GRID.clear}
              </button>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={`${styles.th} ${styles.thCheck}`}>
                      <input
                        type="checkbox"
                        className={styles.box}
                        checked={allOn}
                        disabled={rows.length === 0}
                        onChange={(e) => setPicked(Object.fromEntries(rows.map((s) => [s.sid, e.target.checked])))}
                        aria-label="Select all samples"
                      />
                    </th>
                    {GRID.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={GRID.columns.length + 1} className={styles.emptyCell}>
                        <span className={styles.empty}>
                          {icon('barcode', styles.emptyIcon)}
                          {searched ? GRID.noResult : GRID.empty}
                        </span>
                      </td>
                    </tr>
                  ) : (
                    rows.map((s) => {
                      const hold = store[s.sid]?.status === 'Hold'
                      return (
                        <tr key={s.sid} className={`${styles.tr} ${picked[s.sid] ? styles.on : ''}`}>
                          <td className={styles.td}>
                            <input type="checkbox" className={styles.box} checked={!!picked[s.sid]} onChange={(e) => setPicked((p) => ({ ...p, [s.sid]: e.target.checked }))} aria-label={s.sid} />
                          </td>
                          <td className={styles.td}>
                            <span className={styles.stack}>
                              <strong className={styles.mono}>{s.lab}</strong>
                              <small>{s.sid}</small>
                            </span>
                          </td>
                          <td className={styles.td}>{s.opd}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{s.mr}</td>
                          <td className={styles.td}>
                            <span className={styles.stack}>
                              <strong>{s.name}</strong>
                              <small>{`${s.gender} / ${s.age ? `${s.age} ` : ''}Yrs`}</small>
                            </span>
                          </td>
                          <td className={styles.td}>{s.test}</td>
                          <td className={styles.td}>{s.dept}</td>
                          <td className={styles.td}>{showSent(s.date, s.time)}</td>
                          <td className={styles.td}>
                            <span className={`${styles.pill} ${hold ? styles.pillHold : styles.pillSent}`}>{hold ? GRID.hold : GRID.sent}</span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
            <p className={styles.gridFoot}>
              {icon('info', styles.iconSm)}
              {GRID.foot}
            </p>
          </section>
        </div>

        {/* ---------- Receiving verification (dark panel) ---------- */}
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{VERIFY.title}</h2>
            <small>{VERIFY.sub}</small>
          </div>

          <div className={styles.panelBody}>
            {/* Receive status as a 3-button switch */}
            <div className={`${styles.field} ${styles.wide}`}>
              <span className={styles.labelDark}>{VERIFY.status}</span>
              <div className={styles.segment} role="radiogroup" aria-label={VERIFY.status}>
                {VERIFY.statuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={form.status === s}
                    className={`${styles.segBtn} ${form.status === s ? styles[`seg_${s}`] : ''}`}
                    onClick={() => set('status', s)}
                  >
                    {form.status === s && icon('checkCircle', styles.iconSm)}
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <label className={`${styles.field} ${styles.wide}`}>
              <span className={styles.labelDark}>{VERIFY.dept}</span>
              <input className={`${styles.input} ${styles.inputDark} ${styles.readOnly}`} value={deptText} placeholder={VERIFY.deptEmpty} readOnly />
            </label>
            <label className={`${styles.field} ${styles.wide}`}>
              <span className={styles.labelDark}>{VERIFY.by}</span>
              <input className={`${styles.input} ${styles.inputDark}`} value={form.by} placeholder={VERIFY.byHint} onChange={(e) => set('by', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.labelDark}>{VERIFY.date}</span>
              <input type="date" className={`${styles.input} ${styles.inputDark}`} value={form.date} onChange={(e) => set('date', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.labelDark}>{VERIFY.time}</span>
              <input type="time" className={`${styles.input} ${styles.inputDark}`} value={form.time} onChange={(e) => set('time', e.target.value)} />
            </label>

            {/* Integrity checks as chips (real checkboxes) */}
            <div className={`${styles.field} ${styles.wide}`}>
              <span className={styles.labelDark}>{VERIFY.integrity}</span>
              <div className={styles.chipRow}>
                {VERIFY.checks.map((c) => (
                  <label key={c.key} className={`${styles.chip} ${form[c.key] ? styles.chipOn : ''}`}>
                    <input type="checkbox" className={styles.box} checked={form[c.key]} onChange={(e) => set(c.key, e.target.checked)} />
                    {c.label}
                  </label>
                ))}
              </div>
            </div>

            <label className={styles.field}>
              <span className={styles.labelDark}>{VERIFY.temp}</span>
              <input type="number" step="0.1" className={`${styles.input} ${styles.inputDark}`} value={form.temp} onChange={(e) => set('temp', e.target.value)} />
            </label>
            <label className={`${styles.field} ${form.status !== 'Rejected' && !form.reason ? styles.dim : ''}`}>
              <span className={styles.labelDark}>{VERIFY.reason}</span>
              <select className={`${styles.input} ${styles.inputDark} ${form.reason ? styles.inputReject : ''}`} value={form.reason} onChange={(e) => set('reason', e.target.value)}>
                <option value="">{VERIFY.reasonPick}</option>
                {VERIFY.reasons.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label className={`${styles.field} ${styles.wide}`}>
              <span className={styles.labelDark}>{VERIFY.remarks}</span>
              <textarea className={`${styles.input} ${styles.inputDark} ${styles.textarea}`} value={form.remarks} placeholder={VERIFY.remarksHint} onChange={(e) => set('remarks', e.target.value)} />
            </label>
          </div>

          <div className={styles.panelFoot}>
            <button type="button" className={`${styles.btn} ${styles.btnGreen} ${styles.full} ${styles.wide}`} onClick={receive}>
              {icon('checkCircle', styles.iconSm)}
              {VERIFY.receive}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnDanger} ${styles.half}`} onClick={reject}>
              {icon('ban', styles.iconSm)}
              {VERIFY.reject}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnOutline} ${styles.half}`} onClick={() => setForm(freshForm())}>
              {icon('eraser', styles.iconSm)}
              {VERIFY.clear}
            </button>
          </div>
        </section>
      </div>


      {/* ---------- Pending sample lookup popup ---------- */}
      {lookup && (
        <div className={styles.overlay} onClick={() => setLookup(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('tubes')}</span>
                <span className={styles.headText}>
                  {LOOKUP.title}
                  <small>{LOOKUP.sub}</small>
                </span>
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={LOOKUP.close} onClick={() => setLookup(null)}>
                {icon('x')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.lookupBar}>
                <label className={styles.field}>
                  <span className={styles.label}>{LOOKUP.find}</span>
                  <input
                    className={styles.input}
                    value={lookup.q}
                    placeholder={LOOKUP.hint}
                                        onChange={(e) => setLookup({ q: e.target.value })}
                    autoFocus
                  />
                </label>
              </div>
              <div className={styles.lookupInfo}>
                <span>
                  {icon('info', styles.iconSm)}
                  {LOOKUP.note}
                </span>
                <b className={styles.countTag}>{fill(LOOKUP.count, { n: labs.length })}</b>
              </div>
              <div className={`${styles.tableWrap} ${styles.searchTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {LOOKUP.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {labs.length === 0 ? (
                      <tr>
                        <td colSpan={LOOKUP.columns.length} className={styles.emptyCell}>
                          <span className={styles.empty}>
                            {icon('inbox', styles.emptyIcon)}
                            {LOOKUP.empty}
                          </span>
                        </td>
                      </tr>
                    ) : (
                      labs.map((l) => (
                        <tr key={l.lab} className={styles.tr}>
                          <td className={`${styles.td} ${styles.strong}`}>{l.lab}</td>
                          <td className={styles.td}>{l.first.name}</td>
                          <td className={styles.td}>{l.first.mr}</td>
                          <td className={styles.td}>{l.first.opd}</td>
                          <td className={styles.td}>{l.depts.join(', ')}</td>
                          <td className={styles.td}>{l.list.length}</td>
                          <td className={styles.td}>{showSent(l.first.date, l.first.time)}</td>
                          <td className={styles.td}>
                            <button
                              type="button"
                              className={styles.selectBtn}
                              onClick={() => {
                                loadRows(l.list)
                                setSearched(true)
                                setLookup(null)
                                showToast(fill(MSG.loaded, { lab: l.lab, n: l.list.length }))
                              }}
                            >
                              {LOOKUP.select}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className={styles.modalFoot}>
              <span>{LOOKUP.foot}</span>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setLookup(null)}>
                {icon('x', styles.iconSm)}
                {LOOKUP.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DepartmentReceiving
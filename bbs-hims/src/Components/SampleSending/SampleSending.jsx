import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './SampleSending.module.css'
import { PAGE, COUNTERS, ECG, SCANNER, STREAM, DISPATCH, DEFAULTS, LOOKUP, ALERT, MSG, STORE, RIDER_PAGE, ACCESSIONS, ICONS } from './SampleSendingData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* One row per tube: Sample ID = Lab No without dashes + tube number */
const SAMPLES = ACCESSIONS.flatMap((a) =>
  a.tubes.map((t, i) => ({ ...t, sid: `${a.lab.replace(/-/g, '')}${pad(i + 1)}`, lab: a.lab, mr: a.mr, opd: a.opd, name: a.name, gender: a.gender, age: a.age, received: a.received })),
)

/* Sent samples: { [sid]: { batch, dept, route, bag, temp, mode, date } } */
const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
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

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const ageGender = (s) => `${s.gender} / ${s.age ? `${s.age} ` : ''}Yrs`

/* Current batch: BATCH-051126-A, the letter goes up with every batch sent today */
const batchNo = (store) => {
  const t = todayIso()
  const head = `BATCH-${t.slice(8, 10)}${t.slice(5, 7)}${t.slice(2, 4)}-`
  const used = new Set(Object.values(store).filter((s) => s.batch.startsWith(head)).map((s) => s.batch))
  return `${head}${String.fromCharCode(65 + (used.size % 26))}`
}

/* Barcode bars drawn from the batch number (top of the transit ticket) */
const barsOf = (code) => {
  const widths = [2, 1, 1, 1]
  code.split('').forEach((ch) => {
    const d = ch.charCodeAt(0)
    widths.push(1 + (d % 3), 1 + ((d >> 1) % 2), 1 + ((d >> 2) % 3), 1)
  })
  widths.push(2, 1, 2)
  let x = 0
  const list = []
  widths.forEach((w, i) => {
    if (i % 2 === 0) list.push({ x, w })
    x += w
  })
  return { list, total: x }
}

/* Sample Send To Department */
const SampleSending = () => {
  const navigate = useNavigate()
  const [store, setStore] = useState(readStore)
  const [stream, setStream] = useState([])
  const [picked, setPicked] = useState({})
  const [form, setForm] = useState(DEFAULTS)
  const [scan, setScan] = useState('')
  const [lookup, setLookup] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const popup = (m, values = {}) => setAlert({ title: m.title, text: fill(m.text, values) })

  const pending = SAMPLES.filter((s) => !store[s.sid])
  const rows = stream.map((sid) => SAMPLES.find((s) => s.sid === sid))
  const depts = [...new Set(rows.map((s) => s.dept))]
  const batch = batchNo(store)
  const bars = barsOf(batch)
  const route = DISPATCH.routes.find((r) => r.key === form.route)

  /* Header counters */
  const today = todayIso()
  const done = Object.values(store)
  const counts = {
    today: done.filter((s) => s.date === today).length,
    month: done.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).length,
    year: done.filter((s) => s.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Actions ---------- */
  const addSamples = (list) => {
    const fresh = list.filter((s) => !stream.includes(s.sid))
    if (fresh.length === 0) return showToast(MSG.already, 'info')
    const next = [...stream, ...fresh.map((s) => s.sid)]
    setStream(next)
    setPicked((p) => ({ ...p, ...Object.fromEntries(fresh.map((s) => [s.sid, true])) }))
    /* Only one department in the stream: select it */
    const all = [...new Set(next.map((sid) => SAMPLES.find((s) => s.sid === sid).dept))]
    if (all.length === 1) set('dept', all[0])
    showToast(fill(MSG.added, { n: fresh.length }))
  }

  /* Scanner: Sample ID or Lab No (a Lab No adds all its pending tubes) */
  const runScan = () => {
    const code = scan.trim().toUpperCase()
    if (!code) return
    const hits = pending.filter((s) => s.sid === code || s.lab === code)
    setScan('')
    if (hits.length === 0) return popup(MSG.notFound, { code })
    addSamples(hits)
  }

  

  const confirm = () => {
    if (!form.dept) return popup(MSG.deptRequired)
    const list = rows.filter((s) => picked[s.sid] && s.dept === form.dept)
    if (list.length === 0) return popup(MSG.noSamples)
    if (!form.volume || !form.leakage) return popup(MSG.integrity)
    const info = { batch, dept: form.dept, route: form.route, bag: form.bag.trim(), temp: form.temp, mode: form.mode, date: today }
    const next = { ...store, ...Object.fromEntries(list.map((s) => [s.sid, info])) }
    writeStore(next)
    setStore(next)
    const left = stream.filter((sid) => !list.some((s) => s.sid === sid))
    setStream(left)
    setForm({ ...DEFAULTS, route: form.route })
    showToast(fill(MSG.sent, { n: list.length, dept: form.dept, batch }))
    /* Rider route: open the Rider Handover page with this batch */
    if (form.route === 'rider') navigate(`${RIDER_PAGE}?batch=${batch}`)
  }

    /* Lookup popup: the list changes while the user types or picks a date */
  const openLookup = () => setLookup({ from: today, to: today, q: '' })

  const lq = lookup?.q.trim().toLowerCase() || ''
  const found = lookup
    ? pending
        .filter((s) => s.received >= lookup.from && s.received <= lookup.to)
        .filter((s) => !lq || [s.lab, s.mr, s.opd, s.sid].join(' ').toLowerCase().includes(lq))
    : []

  const allOn = rows.length > 0 && rows.every((s) => picked[s.sid])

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

      {/* ---------- Subtitle ---------- */}
      <p className={styles.subtitle}>{PAGE.subtitle}</p>

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          {/* ---------- Scanner (black bar) ---------- */}
          <section className={styles.scanBar}>
            <small className={styles.scanHelp}>{SCANNER.help}</small>
            <div className={styles.scanRow}>
              <label className={styles.scanField}>
                <input
                  className={styles.scanInput}
                  value={scan}
                  placeholder={SCANNER.hint}
                  onChange={(e) => setScan(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      runScan()
                    }
                  }}
                  aria-label={SCANNER.hint}
                  autoFocus
                />
                                                <button type="button" className={styles.searchBtn} title={SCANNER.lookup} aria-label={SCANNER.lookup} onClick={openLookup}>
                  {icon('search', styles.icon)}
                </button>
              </label>
              
            </div>
          </section>

          {/* ---------- Scanned samples stream (cards) ---------- */}
          <section className={styles.stream}>
            <div className={styles.streamHead}>
              <h2 className={styles.cardTitle}>{STREAM.title}</h2>
              <span className={styles.countTag}>{fill(STREAM.count, { n: rows.length })}</span>
            </div>

            <div className={`${styles.sample} ${styles.sampleHead}`}>
              <input
                type="checkbox"
                className={styles.box}
                checked={allOn}
                disabled={rows.length === 0}
                onChange={(e) => setPicked(Object.fromEntries(rows.map((s) => [s.sid, e.target.checked])))}
                aria-label="Select all samples"
              />
              {STREAM.heads.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>

            {rows.length === 0 ? (
              <p className={styles.emptyCell}>{STREAM.empty}</p>
            ) : (
              rows.map((s) => (
                <label key={s.sid} className={`${styles.sample} ${picked[s.sid] ? styles.on : ''} ${s.stat ? styles.statCard : ''} ${form.dept && s.dept !== form.dept ? styles.other : ''}`}>
                  <input type="checkbox" className={styles.box} checked={!!picked[s.sid]} onChange={(e) => setPicked((p) => ({ ...p, [s.sid]: e.target.checked }))} aria-label={s.sid} />
                  <span className={styles.stack}>
                    <strong>{s.name}</strong>
                    <small>{ageGender(s)}</small>
                  </span>
                  <span className={styles.stack}>
                    <b>{s.mr}</b>
                    <small>{s.opd}</small>
                  </span>
                  <span className={styles.stack}>
                    <b>{s.lab}</b>
                    <small>{s.sid}</small>
                  </span>
                  <span className={styles.stack}>
                    <b>{s.test}</b>
                    <small>{s.dept}</small>
                  </span>
                  <span className={`${styles.pill} ${s.stat ? styles.pillStat : styles.pillGrey}`}>{s.stat ? STREAM.stat : STREAM.routine}</span>
                </label>
              ))
            )}
          </section>
        </div>

        {/* ---------- Internal dispatch (transit ticket) ---------- */}
        <section className={styles.ticket}>
          <div className={styles.ticketHead}>
            <span className={styles.ticketLabel}>{DISPATCH.ticket}</span>
            <strong className={styles.ticketBatch}>{batch}</strong>
            <svg className={styles.ticketBars} viewBox={`0 0 ${bars.total} 26`} preserveAspectRatio="none" aria-hidden="true">
              {bars.list.map((b) => (
                <rect key={b.x} x={b.x} y="0" width={b.w} height="26" />
              ))}
            </svg>
          </div>

          <div className={styles.ticketPart}>
            <label className={styles.field}>
              <span className={styles.label}>{DISPATCH.dept}</span>
              <select className={`${styles.input} ${styles.inputStrong}`} value={form.dept} onChange={(e) => set('dept', e.target.value)}>
                <option value="">{depts.length ? DISPATCH.deptPick : DISPATCH.deptEmpty}</option>
                {depts.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>

            <div className={styles.field}>
              <span className={styles.label}>{DISPATCH.route}</span>
              {DISPATCH.routes.map((r) => (
                <label key={r.key} className={`${styles.route} ${form.route === r.key ? styles.routeOn : ''}`}>
                  <input type="radio" name="route" className={styles.radio} checked={form.route === r.key} onChange={() => set('route', r.key)} />
                  {icon(r.icon, styles.routeIcon)}
                  <span className={styles.stack}>
                    <strong>{r.label}</strong>
                    <small>{r.sub}</small>
                  </span>
                </label>
              ))}
            </div>

            <p className={`${styles.routeNote} ${form.route === 'rider' ? styles.routeNoteRider : ''}`}>
              {icon(form.route === 'rider' ? 'bike' : 'arrow', styles.iconSm)}
              {route.note}
            </p>
          </div>

          <div className={styles.ticketPart}>
            <label className={styles.field}>
              <span className={styles.label}>{DISPATCH.bag}</span>
              <span className={styles.joinInput}>
                <span className={styles.joinIcon}>{icon('box', styles.iconSm)}</span>
                <input className={styles.input} value={form.bag} onChange={(e) => set('bag', e.target.value.toUpperCase())} />
              </span>
            </label>

            <div className={styles.tempRow}>
              <label className={styles.field}>
                <span className={styles.label}>{DISPATCH.temp}</span>
                <input type="number" step="0.1" className={`${styles.input} ${styles.center}`} value={form.temp} onChange={(e) => set('temp', e.target.value)} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{DISPATCH.mode}</span>
                <select className={styles.input} value={form.mode} onChange={(e) => set('mode', e.target.value)}>
                  {DISPATCH.modes.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>{DISPATCH.integrity}</span>
              <label className={styles.check}>
                <input type="checkbox" className={styles.box} checked={form.volume} onChange={(e) => set('volume', e.target.checked)} />
                {DISPATCH.volume}
              </label>
              <label className={styles.check}>
                <input type="checkbox" className={styles.box} checked={form.leakage} onChange={(e) => set('leakage', e.target.checked)} />
                {DISPATCH.leakage}
              </label>
            </div>
          </div>

          <div className={styles.ticketFoot}>
            <div className={styles.stamp}>
              <strong>
                {icon('checkCircle', styles.iconSm)}
                {DISPATCH.readyTitle}
              </strong>
              <span>{DISPATCH.readyText}</span>
            </div>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.sendBtn}`} onClick={confirm}>
              {icon('send', styles.iconSm)}
              {DISPATCH.send}
            </button>
          </div>
        </section>
      </div>


      {/* ---------- Lookup popup ---------- */}
      {lookup && (
        <div className={styles.overlay} onClick={() => setLookup(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('search')}</span>
                {LOOKUP.title}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={LOOKUP.close} onClick={() => setLookup(null)}>
                {icon('x')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.searchBar}>
                <label className={styles.field}>
                  <span className={styles.label}>{LOOKUP.from}</span>
                  <input type="date" className={styles.input} value={lookup.from} onChange={(e) => setLookup((l) => ({ ...l, from: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{LOOKUP.to}</span>
                  <input type="date" className={styles.input} value={lookup.to} onChange={(e) => setLookup((l) => ({ ...l, to: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{LOOKUP.query}</span>
                  <input
                    className={styles.input}
                    placeholder={LOOKUP.queryHint}
                    value={lookup.q}
                                        onChange={(e) => setLookup((l) => ({ ...l, q: e.target.value }))}
                    autoFocus
                  />
                </label>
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
                    {found.length === 0 ? (
                      <tr>
                        <td colSpan={LOOKUP.columns.length} className={styles.emptyCell}>{LOOKUP.empty}</td>
                      </tr>
                    ) : (
                      found.map((s) => {
                        const inStream = stream.includes(s.sid)
                        return (
                          <tr key={s.sid} className={styles.tr}>
                            <td className={styles.td}>
                              <button type="button" className={styles.selectBtn} disabled={inStream} onClick={() => addSamples([s])}>
                                {inStream ? LOOKUP.added : LOOKUP.add}
                              </button>
                            </td>
                            <td className={styles.td}>
                              <span className={styles.stack}>
                                <strong>{s.lab}</strong>
                                <small>{s.sid}</small>
                              </span>
                            </td>
                            <td className={`${styles.td} ${styles.strong}`}>{s.mr}</td>
                            <td className={styles.td}>{s.opd}</td>
                            <td className={styles.td}>{s.name}</td>
                            <td className={styles.td}>{s.test}</td>
                            <td className={styles.td}>{s.dept}</td>
                            <td className={styles.td}>
                              <span className={`${styles.pill} ${s.stat ? styles.pillStat : styles.pillGrey}`}>{s.stat ? STREAM.stat : STREAM.routine}</span>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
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

export default SampleSending
import { useState } from 'react'
import styles from './OutsideSampleSending.module.css'
import { PAGE, COUNTERS, ECG, SCANNER, GRID, DISPATCH, TEMP_RANGE, SENT_BY, DEFAULTS, LOOKUP, ALERT, MSG, STORE, SETUP_STORE, DISPATCH_PREFIX, DEFAULT_SETUP, ACCESSIONS, ICONS } from './OutsideSampleSendingData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const readJson = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : fallback
  } catch {
    return fallback
  }
}

const writeStore = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

/* Referral setup from Outside Referral Setup, or the default one when nothing is saved there */
const readSetup = () => {
  const s = readJson(SETUP_STORE, null)
  const ok = s && Array.isArray(s.vendors) && Array.isArray(s.tests) && Array.isArray(s.maps) && s.tests.some((t) => t.outside)
  return ok ? s : DEFAULT_SETUP
}

/* Only tests marked Outside and mapped to at least one active vendor */
const configuredSamples = (setup) => {
  const activeVendor = (code) => setup.vendors.some((v) => v.code === code && v.active)
  const outside = (ser) => setup.tests.some((t) => t.ser === ser && t.outside && t.active !== false)
  const mapped = (ser) => setup.maps.some((m) => m.ser === ser && m.active && activeVendor(m.vendor))
  return ACCESSIONS.flatMap((a) =>
    a.tests.map((t, i) => ({ ...t, sid: `${a.lab.replace(/-/g, '')}${pad(i + 1)}`, lab: a.lab, mr: a.mr, opd: a.opd, name: a.name, gender: a.gender, age: a.age })),
  ).filter((s) => outside(s.ser) && mapped(s.ser))
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

/* Next Dispatch No for today: OS-051126-001 */
const nextNo = (store) => {
  const t = todayIso()
  const head = `${DISPATCH_PREFIX}-${t.slice(8, 10)}${t.slice(5, 7)}${t.slice(2, 4)}-`
  const max = Object.values(store).reduce((m, s) => (s.no.startsWith(head) ? Math.max(m, Number(s.no.slice(head.length)) || 0) : m), 0)
  return `${head}${String(max + 1).padStart(3, '0')}`
}

const freshForm = () => ({ ...DEFAULTS, date: todayIso(), time: nowTime() })

/* Outside Sample Sending */
const OutsideSampleSending = () => {
  const [setup] = useState(readSetup)
  const [store, setStore] = useState(() => readJson(STORE, {}))
  const [list, setList] = useState([])
  const [picked, setPicked] = useState({})
  const [form, setForm] = useState(freshForm)
  const [scan, setScan] = useState('')
  const [lookup, setLookup] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)
  const [tab, setTab] = useState(0)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const popup = (m, values = {}) => setAlert({ title: m.title, text: fill(m.text, values) })

  const samples = configuredSamples(setup)
  const pending = samples.filter((s) => !store[s.sid])
  const rows = list.map((sid) => samples.find((s) => s.sid === sid)).filter(Boolean)
  const chosen = rows.filter((s) => picked[s.sid])

  /* Vendors mapped (active) to every selected test */
  const mapsOf = (ser) => setup.maps.filter((m) => m.ser === ser && m.active && setup.vendors.some((v) => v.code === m.vendor && v.active))
  const vendors = chosen.length
    ? setup.vendors.filter((v) => v.active && chosen.every((s) => mapsOf(s.ser).some((m) => m.vendor === v.code)))
    : []
  const vendor = vendors.some((v) => v.code === form.vendor) ? form.vendor : ''
  const isDefault = (code) => chosen.length > 0 && chosen.every((s) => mapsOf(s.ser).some((m) => m.vendor === code && m.isDefault))

  const tempNum = Number(form.temp)
  const tempOut = form.temp !== '' && (tempNum < TEMP_RANGE.min || tempNum > TEMP_RANGE.max)

  /* Header counters */
  const today = todayIso()
  const done = Object.values(store)
  const counts = {
    today: done.filter((s) => s.date === today).length,
    month: done.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).length,
    year: done.filter((s) => s.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Actions ---------- */
  const addSamples = (items) => {
    const fresh = items.filter((s) => !list.includes(s.sid))
    if (fresh.length === 0) return showToast(MSG.already, 'info')
    setList((l) => [...l, ...fresh.map((s) => s.sid)])
    setPicked((p) => ({ ...p, ...Object.fromEntries(fresh.map((s) => [s.sid, true])) }))
    /* Reason of the first outside test, from the referral setup */
    const reason = setup.tests.find((t) => t.ser === fresh[0].ser)?.reason
    if (reason && list.length === 0) set('reason', reason)
    showToast(fill(MSG.added, { n: fresh.length }))
  }

  /* Scanner / Search: Sample ID, Lab No, MR No or OPD No */
  const runSearch = () => {
    const code = scan.trim().toUpperCase()
    if (!code) return popup(MSG.searchRequired)
    const hits = pending.filter((s) => [s.sid, s.lab, s.mr, s.opd].some((x) => x.toUpperCase() === code))
    if (hits.length === 0) return popup(MSG.notFound, { code })
    setScan('')
    addSamples(hits)
  }

  const removeRow = (sid) => {
    setList((l) => l.filter((x) => x !== sid))
    showToast(MSG.removed, 'info')
  }

  /* Picking a vendor fills the TAT from the mapping (longest of the selected tests) */
  const pickVendor = (code) => {
    const tats = chosen.map((s) => Number(mapsOf(s.ser).find((m) => m.vendor === code)?.tat) || 0)
    const tat = Math.max(0, ...tats) || Number(setup.vendors.find((v) => v.code === code)?.tat) || ''
    setForm((f) => ({ ...f, vendor: code, tat: code ? String(tat || f.tat) : f.tat }))
  }

  const confirm = () => {
    if (chosen.length === 0) return popup(MSG.noSample)
    if (!vendor) {
      setTab(0)
      return popup(MSG.noVendor)
    }
    if (!form.seal || !form.volume || !form.leakage) return popup(MSG.integrity)
    const no = nextNo(store)
    const info = { ...form, vendor, no, sentBy: SENT_BY, date: form.date || today }
    const next = { ...store, ...Object.fromEntries(chosen.map((s) => [s.sid, info])) }
    writeStore(next)
    setStore(next)
    setList((l) => l.filter((sid) => !chosen.some((s) => s.sid === sid)))
    setForm(freshForm())
    setTab(0)
    showToast(fill(MSG.sent, { n: chosen.length, vendor: setup.vendors.find((v) => v.code === vendor)?.name || vendor, no }))
  }

  /* Lookup popup rows */
  const lq = lookup?.q.trim().toLowerCase() || ''
  const found = lookup ? pending.filter((s) => !lq || [s.lab, s.sid, s.mr, s.opd, s.name, s.test].join(' ').toLowerCase().includes(lq)) : []

  const allOn = rows.length > 0 && chosen.length === rows.length

  const field = (label, control, wide) => (
    <label className={`${styles.field} ${wide ? styles.wide : ''}`}>
      <span className={styles.labelDark}>{label}</span>
      {control}
    </label>
  )

  const text = (key, extra = {}) => <input className={`${styles.input} ${styles.inputDark}`} value={form[key]} onChange={(e) => set(key, e.target.value)} {...extra} />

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

      {/* ---------- Subtitle + badge ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <span className={styles.onlineTag}>
          <span className={styles.dot} />
          {PAGE.badge}
        </span>
      </div>

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          {/* ---------- Scan / find (black bar) ---------- */}
          <section className={styles.scanBar}>
            <span className={styles.scanHelp}>{SCANNER.title}</span>
            <label className={styles.scanField}>
              <input
                className={styles.scanInput}
                value={scan}
                placeholder={SCANNER.hint}
                onChange={(e) => setScan(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    runSearch()
                  }
                }}
                aria-label={SCANNER.hint}
                autoFocus
              />
              <button type="button" className={styles.searchBtn} title={SCANNER.lookup} aria-label={SCANNER.lookup} onClick={() => setLookup({ q: '' })}>
                {icon('search', styles.searchIcon)}
              </button>
            </label>
            <small className={styles.note}>{SCANNER.note}</small>
          </section>

          {/* ---------- Configured referral samples ---------- */}
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>{GRID.title}</h2>
              <span className={styles.countTag}>{fill(GRID.selected, { n: chosen.length })}</span>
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
                    <th className={`${styles.th} ${styles.thCheck}`} aria-label={GRID.remove} />
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={GRID.columns.length + 2} className={styles.emptyCell}>{GRID.empty}</td>
                    </tr>
                  ) : (
                    rows.map((s) => (
                      <tr key={s.sid} className={`${styles.tr} ${picked[s.sid] ? styles.on : ''}`}>
                        <td className={styles.td}>
                          <input type="checkbox" className={styles.box} checked={!!picked[s.sid]} onChange={(e) => setPicked((p) => ({ ...p, [s.sid]: e.target.checked }))} aria-label={s.sid} />
                        </td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong className={styles.mono}>{s.sid}</strong>
                            <small>{s.lab}</small>
                          </span>
                        </td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong>{s.name}</strong>
                            <small>{`${s.mr} · ${s.gender} / ${s.age} Yrs`}</small>
                          </span>
                        </td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong>{s.test}</strong>
                            <small>{`SER ${s.ser}`}</small>
                          </span>
                        </td>
                        <td className={styles.td}>{s.specimen}</td>
                        <td className={styles.td}>{s.dept}</td>
                        <td className={styles.td}>
                          <span className={`${styles.pill} ${s.stat ? styles.pillStat : styles.pillGrey}`}>{s.stat ? GRID.stat : GRID.routine}</span>
                        </td>
                        <td className={styles.td}>
                          <button type="button" className={styles.removeBtn} title={GRID.remove} aria-label={GRID.remove} onClick={() => removeRow(s.sid)}>
                            {icon('x', styles.iconSm)}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* ---------- Integrity + temperature strip ---------- */}
          <section className={`${styles.card} ${styles.checkStrip}`}>
            <div className={styles.checkPart}>
              <span className={styles.label}>{DISPATCH.integrity}</span>
              <div className={styles.checkRow}>
                {DISPATCH.checks.map((c) => (
                  <label key={c.key} className={`${styles.chip} ${form[c.key] ? styles.chipOn : ''}`}>
                    <input type="checkbox" className={styles.box} checked={form[c.key]} onChange={(e) => set(c.key, e.target.checked)} />
                    {c.label}
                  </label>
                ))}
              </div>
            </div>
            <div className={styles.tempPart}>
              <span className={`${styles.gauge} ${tempOut ? styles.gaugeWarn : ''}`}>{form.temp === '' ? '--' : form.temp}</span>
              <label className={styles.field}>
                <span className={styles.label}>{DISPATCH.temp}</span>
                <input type="number" step="0.1" className={`${styles.input} ${tempOut ? styles.inputWarn : ''}`} value={form.temp} onChange={(e) => set('temp', e.target.value)} />
                <small className={`${styles.hint} ${tempOut ? styles.hintWarn : ''}`}>{tempOut ? DISPATCH.tempWarn : DISPATCH.tempHint}</small>
              </label>
            </div>
          </section>
        </div>

        {/* ---------- Outside dispatch details (dark panel with tabs) ---------- */}
        <section className={styles.panel}>
          <h2 className={styles.panelHead}>
            {icon('building', styles.icon)}
            {DISPATCH.title}
          </h2>

          <div className={styles.tabs} role="tablist">
            {DISPATCH.tabs.map((t, i) => (
              <button key={t} type="button" role="tab" aria-selected={tab === i} className={`${styles.tab} ${tab === i ? styles.tabOn : ''}`} onClick={() => setTab(i)}>
                {t}
              </button>
            ))}
          </div>

          <div className={styles.panelBody}>
            {tab === 0 && (
              <>
                <div className={`${styles.field} ${styles.wide}`}>
                  <label className={styles.labelDark} htmlFor="os-vendor">{DISPATCH.vendor}</label>
                  <select id="os-vendor" className={`${styles.input} ${styles.inputDark} ${styles.inputStrong}`} value={vendor} onChange={(e) => pickVendor(e.target.value)}>
                    <option value="">{DISPATCH.vendorPick}</option>
                    {vendors.map((v) => (
                      <option key={v.code} value={v.code}>{`${v.name} (${v.code})${isDefault(v.code) ? ` · ${DISPATCH.vendorDefault}` : ''}`}</option>
                    ))}
                  </select>
                  <small className={`${styles.hintDark} ${chosen.length && vendors.length === 0 ? styles.hintWarn : ''}`}>
                    {chosen.length && vendors.length === 0 ? DISPATCH.vendorNone : DISPATCH.vendorHint}
                  </small>
                </div>
                {field(DISPATCH.refNo, text('refNo'))}
                {field(DISPATCH.tat, text('tat', { type: 'number', min: 0 }))}
                {field(DISPATCH.reason, text('reason'), true)}
              </>
            )}

            {tab === 1 && (
              <>
                {field(
                  DISPATCH.method,
                  <select className={`${styles.input} ${styles.inputDark}`} value={form.method} onChange={(e) => set('method', e.target.value)}>
                    {DISPATCH.methods.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>,
                  true,
                )}
                {field(DISPATCH.courier, text('courier'), true)}
                {field(DISPATCH.tracking, text('tracking'))}
                {field(DISPATCH.bag, <input className={`${styles.input} ${styles.inputDark}`} value={form.bag} onChange={(e) => set('bag', e.target.value.toUpperCase())} />)}
              </>
            )}

            {tab === 2 && (
              <>
                {field(DISPATCH.sentBy, <input className={`${styles.input} ${styles.inputDark} ${styles.readOnly}`} value={SENT_BY} readOnly />, true)}
                {field(DISPATCH.date, text('date', { type: 'date' }))}
                {field(DISPATCH.time, text('time', { type: 'time' }))}
                {field(DISPATCH.remarks, <textarea className={`${styles.input} ${styles.inputDark} ${styles.textarea}`} value={form.remarks} onChange={(e) => set('remarks', e.target.value)} />, true)}
              </>
            )}
          </div>

          <div className={styles.panelFoot}>
            <button type="button" className={styles.nextBtn} onClick={() => setTab((t) => (t + 1) % DISPATCH.tabs.length)}>
              {tab < DISPATCH.tabs.length - 1 ? DISPATCH.next : DISPATCH.back}
            </button>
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
              <input className={styles.input} value={lookup.q} placeholder={LOOKUP.hint} onChange={(e) => setLookup({ q: e.target.value })} aria-label={LOOKUP.hint} autoFocus />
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
                        const inList = list.includes(s.sid)
                        return (
                          <tr key={s.sid} className={styles.tr}>
                            <td className={styles.td}>
                              <button type="button" className={styles.selectBtn} disabled={inList} onClick={() => addSamples([s])}>
                                {inList ? LOOKUP.added : LOOKUP.select}
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.strong}`}>{s.lab}</td>
                            <td className={styles.td}>{s.sid}</td>
                            <td className={styles.td}>{s.name}</td>
                            <td className={styles.td}>{s.test}</td>
                            <td className={styles.td}>{s.specimen}</td>
                            <td className={styles.td}>{s.dept}</td>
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

export default OutsideSampleSending
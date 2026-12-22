import { useState } from 'react'
import styles from './ResultWorklist.module.css'
import { PAGE, COUNTERS, ECG, LOOKUP, ENTRY, FLAGS, ALERT, MSG, STORE, TESTS, ICONS } from './ResultWorklistData'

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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06T09:30 → 06-Nov-2026 09:30 */
const showAt = (v) => `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}`

const readJson = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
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

const flagOf = (p, value) => {
  if (value === '' || Number.isNaN(Number(value))) return ''
  const v = Number(value)
  return v < p.low ? 'L' : v > p.high ? 'H' : 'N'
}

/* Laboratory Result Worklist */
const ResultWorklist = () => {
  const [results, setResults] = useState(() => readJson(STORE))
  /* Pending list filters (lookup = typed, applied = used for the list) */
  const [lookup, setLookup] = useState(() => ({ from: todayIso(), to: todayIso(), q: '' }))
  const [applied, setApplied] = useState(lookup)
  const [popupOpen, setPopupOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [values, setValues] = useState({})
  const [remarks, setRemarks] = useState('')
  const [alert, setAlert] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const popup = (m, v = {}) => setAlert({ title: m.title, text: fill(m.text, v) })
  const save = (next) => {
    writeJson(STORE, next)
    setResults(next)
  }

  /* Pending = department received and not tech verified yet */
  const pending = TESTS.filter((t) => results[t.id]?.tech !== 'VERIFIED').sort((a, b) => b.received.localeCompare(a.received))

  const today = todayIso()
  const counts = {
    today: pending.filter((t) => t.received.slice(0, 10) === today).length,
    month: pending.filter((t) => t.received.slice(0, 7) === today.slice(0, 7)).length,
    year: pending.filter((t) => t.received.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Pending list (always open on the left) ---------- */
  /* Every change filters the list straight away (no Search button) */
  const setL = (k, v) => {
    const next = { ...lookup, [k]: v }
    setLookup(next)
    if (next.from > next.to) return popup(MSG.range)
    setApplied(next)
  }

  /* Search icon / Enter: reloads the latest saved results and opens the lookup popup */
  const runSearch = () => {
    if (lookup.from > lookup.to) return popup(MSG.range)
    setResults(readJson(STORE))
    setApplied(lookup)
    setPopupOpen(true)
  }

  const q = applied.q.trim().toLowerCase()
  const found = pending.filter((t) => {
    const day = t.received.slice(0, 10)
    return day >= applied.from && day <= applied.to && (!q || [t.lab, t.mr, t.visit, t.patient, t.test].join(' ').toLowerCase().includes(q))
  })

  const select = (t) => {
    setSelected(t)
    setValues(results[t.id]?.values || {})
    setRemarks(results[t.id]?.remarks || '')
    setPopupOpen(false)
    showToast(fill(MSG.selected, { test: t.test, lab: t.lab }), 'info')
  }

  /* ---------- Result entry ---------- */
  const store = (tech) => save({ ...results, [selected.id]: { ...results[selected.id], tech, path: 'PENDING', values, remarks: remarks.trim(), at: nowLocal() } })

  const saveDraft = () => {
    store('DRAFT')
    showToast(fill(MSG.draft, { lab: selected.lab }), 'info')
  }

  const askVerify = () => {
    const missing = selected.params.find((p) => (values[p.code] ?? '').trim() === '')
    if (missing) return popup(MSG.missing, { name: missing.name })
    const bad = selected.params.find((p) => Number.isNaN(Number(values[p.code])))
    if (bad) return popup(MSG.number, { name: bad.name })
    setConfirm({ ...MSG.verifyAsk, text: fill(MSG.verifyAsk.text, { test: selected.test, lab: selected.lab }) })
  }

  const verify = () => {
    store('VERIFIED')
    showToast(fill(MSG.verified, { test: selected.test, lab: selected.lab }))
    setConfirm(null)
    setSelected(null)
  }

  const pill = (text, tone) => <span className={`${styles.pill} ${styles[`pill_${tone}`]}`}>{text}</span>
  const prTone = { Routine: 'muted', STAT: 'red', Urgent: 'amber' }

  /* Date field for the lookup popup (light) */
  const lightDate = (label, value, onChange) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input type="date" className={styles.input} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )

  /* Date field for the dark pending panel */
  const dateField = (label, value, onChange) => (
    <label className={styles.field}>
      <span className={styles.labelDark}>{label}</span>
      <input type="date" className={`${styles.input} ${styles.inputDark}`} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )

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

      <p className={styles.subtitle}>{PAGE.subtitle}</p>

      <div className={styles.layout}>
        {/* ---------- Pending patients (dark panel + list) ---------- */}
        <div className={styles.side}>
          <div className={styles.filterBox}>
            <div className={styles.filterHead}>
              <h2 className={styles.filterTitle}>{LOOKUP.barTitle}</h2>
              <span className={styles.records}>{fill(LOOKUP.records, { n: found.length })}</span>
            </div>
            <div className={styles.dateGrid}>
              {dateField(LOOKUP.from, lookup.from, (v) => setL('from', v))}
              {dateField(LOOKUP.to, lookup.to, (v) => setL('to', v))}
            </div>
            <label className={styles.searchBox}>
              <input
                className={styles.searchInput}
                value={lookup.q}
                placeholder={LOOKUP.searchHint}
                aria-label={LOOKUP.search}
                onChange={(e) => setL('q', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    runSearch()
                  }
                }}
              />
              <button type="button" className={styles.searchBtn} title={LOOKUP.button} aria-label={LOOKUP.button} onClick={runSearch}>
                {icon('search', styles.iconSm)}
              </button>
            </label>
            <small className={styles.filterNote}>{LOOKUP.barText}</small>
          </div>

          {found.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>{icon('check', styles.iconSm)}</span>
              <strong>{LOOKUP.emptyTitle}</strong>
              <small>{LOOKUP.emptyText}</small>
            </div>
          ) : (
            /* Rows scroll inside this box so the page does not get too long */
            <div className={styles.listScroll}>
              {found.map((t) => (
                <button key={t.id} type="button" className={`${styles.caseRow} ${t.id === selected?.id ? styles.caseOn : ''}`} aria-pressed={t.id === selected?.id} title={LOOKUP.select} onClick={() => select(t)}>
                  <span className={styles.caseTop}>
                    <code className={styles.code}>{t.lab}</code>
                    {t.priority !== 'Routine' && pill(t.priority, prTone[t.priority])}
                    <small className={styles.caseTime}>{t.received.slice(11, 16)}</small>
                  </span>
                  <strong className={styles.caseTest}>{t.test}</strong>
                  <small className={styles.caseInfo}>{`${t.patient} · ${t.gender} · ${t.age} · ${t.mr} · ${t.visit}`}</small>
                  <small className={styles.caseDept}>{`${t.dept} · ${showAt(t.received)}`}</small>
                </button>
              ))}
            </div>
          )}
          <small className={styles.footNote}>
            {icon('info', styles.iconXs)}
            {LOOKUP.footNote}
          </small>
        </div>

          {/* ---------- Result entry ---------- */}
        <section className={`${styles.card} ${styles.entry}`}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('flask', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{ENTRY.title}</h2>
            {selected && results[selected.id]?.tech === 'DRAFT' && pill(ENTRY.draftTag, 'violet')}
            {selected && pill(selected.priority, prTone[selected.priority])}
          </div>
          {!selected ? (
            <p className={styles.emptyCell}>{ENTRY.empty}</p>
          ) : (
            <div className={`${styles.cardBody} ${styles.stackBody}`}>
              <div className={`${styles.infoGrid} ${styles.infoDark}`}>
                {ENTRY.info.map((b) => (
                  <div key={b.key} className={styles.infoBox}>
                    <span>{b.label}</span>
                    <strong>{b.key === 'ageSex' ? `${selected.age} / ${selected.gender}` : selected[b.key]}</strong>
                  </div>
                ))}
              </div>

              <div className={styles.tableWrapBox}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {ENTRY.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selected.params.map((p) => {
                      const f = flagOf(p, values[p.code] ?? '')
                      return (
                        <tr key={p.code} className={styles.tr}>
                          <td className={styles.td}>
                            <span className={styles.stack}>
                              <strong>{p.name}</strong>
                              <small>{p.code}</small>
                            </span>
                          </td>
                          <td className={styles.td}>
                            <input
                              className={`${styles.input} ${styles.resultInput} ${f && f !== 'N' ? styles.resultOut : ''}`}
                              value={values[p.code] ?? ''}
                              inputMode="decimal"
                              aria-label={p.name}
                              onChange={(e) => setValues((v) => ({ ...v, [p.code]: e.target.value }))}
                            />
                          </td>
                          <td className={styles.td}>{p.unit || '—'}</td>
                          <td className={styles.td}>{`${p.low} - ${p.high}`}</td>
                          <td className={styles.td}>{f ? <span className={`${styles.flag} ${styles[`flag_${f}`]}`}>{FLAGS[f]}</span> : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <label className={styles.field}>
                <span className={styles.label}>{ENTRY.remarks}</span>
                <textarea className={`${styles.input} ${styles.textarea}`} value={remarks} placeholder={ENTRY.remarksHint} onChange={(e) => setRemarks(e.target.value)} />
              </label>

              <div className={styles.actions}>
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setSelected(null)}>
                  {ENTRY.close}
                </button>
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={saveDraft}>
                  {icon('save', styles.iconSm)}
                  {ENTRY.save}
                </button>
                <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={askVerify}>
                  {icon('check', styles.iconSm)}
                  {ENTRY.verify}
                </button>
              </div>
            </div>
          )}
        </section>

      </div>

      {/* ---------- Pending lookup popup (opens from the search icon) ---------- */}
      {popupOpen && (
        <div className={styles.overlay} onClick={() => setPopupOpen(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.lookupHead}>
              <span className={styles.lookupHeadIcon}>{icon('search', styles.icon)}</span>
              <div className={styles.headText}>
                <h2>{LOOKUP.title}</h2>
                <small>{LOOKUP.sub}</small>
              </div>
              <button type="button" className={styles.closeLight} aria-label={LOOKUP.close} onClick={() => setPopupOpen(false)}>
                {icon('x', styles.iconSm)}
              </button>
            </div>

            {/* Filters change the list while you type (same filters as the left panel) */}
            <div className={styles.lookupFilters}>
              {lightDate(LOOKUP.from, lookup.from, (v) => setL('from', v))}
              {lightDate(LOOKUP.to, lookup.to, (v) => setL('to', v))}
              <label className={styles.field}>
                <span className={styles.label}>{LOOKUP.search}</span>
                <span className={styles.popSearch}>
                  {icon('search', styles.iconSm)}
                  <input autoFocus className={styles.popSearchInput} value={lookup.q} placeholder={LOOKUP.searchHint} onChange={(e) => setL('q', e.target.value)} />
                </span>
              </label>
            </div>

            <div className={styles.pendingBar}>
              <span className={styles.dot} />
              <strong>{LOOKUP.barTitle}</strong>
              <small>{LOOKUP.barText}</small>
              <span className={styles.popRecords}>{fill(LOOKUP.records, { n: found.length })}</span>
            </div>

            <div className={styles.lookupTable}>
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
                      <td colSpan={LOOKUP.columns.length} className={styles.popEmpty}>
                        <span className={styles.emptyIcon}>{icon('check', styles.iconSm)}</span>
                        <strong>{LOOKUP.emptyTitle}</strong>
                        <small>{LOOKUP.emptyText}</small>
                      </td>
                    </tr>
                  ) : (
                    found.map((t) => (
                      <tr key={t.id} className={`${styles.tr} ${t.id === selected?.id ? styles.trOn : ''}`}>
                        <td className={styles.td}>
                          <button type="button" className={styles.selectBtn} onClick={() => select(t)}>
                            {icon('check', styles.iconXs)}
                            {LOOKUP.select}
                          </button>
                        </td>
                        <td className={`${styles.td} ${styles.strong}`}>{t.mr}</td>
                        <td className={styles.td}>{t.visit}</td>
                        <td className={styles.td}><code className={styles.code}>{t.lab}</code></td>
                        <td className={`${styles.td} ${styles.strong}`}>{t.patient}</td>
                        <td className={styles.td}>{t.gender}</td>
                        <td className={styles.td}>{t.age}</td>
                        <td className={styles.td}>{t.test}</td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong>{t.dept}</strong>
                            <small>{showAt(t.received)}</small>
                          </span>
                        </td>
                        <td className={styles.td}>{pill(t.priority, prTone[t.priority])}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.lookupFoot}>
              <small className={styles.footNote}>
                {icon('info', styles.iconXs)}
                {LOOKUP.popNote}
              </small>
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

      {/* ---------- Confirm popup ---------- */}
      {confirm && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setConfirm(null)}>
          <div className={styles.alertBox} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.alertIcon} ${styles.askIcon}`}>{icon('question')}</span>
            <h3 className={styles.alertTitle}>{confirm.title}</h3>
            <p className={styles.alertText}>{confirm.text}</p>
            <div className={styles.confirmBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={verify}>
                {confirm.ok}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGray}`} onClick={() => setConfirm(null)}>
                {ALERT.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ResultWorklist
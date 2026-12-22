import { useEffect, useState } from 'react'
import styles from './PhlebotomyStation.module.css'
import { PAGE, COUNTERS, ECG, STATS, PATIENT, SCANNER, TABLE, DRAW_SITES, TUBE_COLORS, SEARCH, ALERT, MSG, STORE, LAB_PREFIX, VISITS, TESTS, ICONS } from './PhlebotomyStationData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => toIso(new Date())
const daysAgoIso = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toIso(d)
}

/* Visits with a real date (from "daysAgo") */
const visits = () => VISITS.map((v) => ({ ...v, date: daysAgoIso(v.daysAgo) }))

/* Saved collections: { [opd]: { lab, date, tests: { [ser]: drawSite } } } */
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

/* Next Lab No for this month: L-26-11-0001 */
const nextLab = (store) => {
  const t = todayIso()
  const head = `${LAB_PREFIX}-${t.slice(2, 4)}-${t.slice(5, 7)}-`
  const max = Object.values(store).reduce((m, c) => (c.lab.startsWith(head) ? Math.max(m, Number(c.lab.slice(head.length)) || 0) : m), 0)
  return `${head}${String(max + 1).padStart(4, '0')}`
}

/* Tests of a visit that are still waiting to be drawn */
const pendingTests = (v, store) => v.tests.filter((ser) => !store[v.opd]?.tests?.[ser])

/* Phlebotomy Station */
const PhlebotomyStation = () => {
  const [store, setStore] = useState(readStore)
  const [opd, setOpd] = useState(null)
  const [picked, setPicked] = useState({})
  const [sites, setSites] = useState({})
  const [scan, setScan] = useState('')
  const [search, setSearch] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const all = visits()
  const visit = all.find((v) => v.opd === opd)
  /* Tests sorted by order of draw (the order the tubes are filled) */
  const rows = visit ? pendingTests(visit, store).sort((a, b) => (TESTS[a]?.order || 0) - (TESTS[b]?.order || 0)) : []
  const chosen = rows.filter((ser) => picked[ser])
  const tubeCount = chosen.reduce((n, ser) => n + (TESTS[ser]?.tubes || 0), 0)

  /* Header counters and stat cards */
  const today = todayIso()
  const done = Object.values(store)
  const tubesOn = (fn) => done.filter((c) => fn(c.date)).reduce((n, c) => n + Object.keys(c.tests).reduce((t, ser) => t + (TESTS[ser]?.tubes || 0), 0), 0)
  const counts = {
    today: tubesOn((d) => d === today),
    month: tubesOn((d) => d.slice(0, 7) === today.slice(0, 7)),
    year: tubesOn((d) => d.slice(0, 4) === today.slice(0, 4)),
  }
  const stats = {
    samples: counts.today,
    pending: all.filter((v) => pendingTests(v, store).length > 0).length,
    success: done.filter((c) => c.date === today).length,
    rejected: 0,
  }

  /* ---------- Actions ---------- */
  const load = (v) => {
    const list = pendingTests(v, store)
    setOpd(v.opd)
    setPicked(Object.fromEntries(list.map((ser) => [ser, true])))
    setSites(Object.fromEntries(list.map((ser) => [ser, DRAW_SITES[0]])))
    setSearch(null)
    setScan('')
    showToast(fill(MSG.loaded, { name: v.name }), 'info')
  }

  /* Scanner: MR No, OPD No or Lab No (latest visit with pending tests first) */
  const runScan = () => {
    const code = scan.trim().toUpperCase()
    if (!code) return
    const hits = all.filter((v) => [v.mr, v.opd, store[v.opd]?.lab].filter(Boolean).some((x) => x.toUpperCase() === code))
    const hit = [...hits].sort((a, b) => pendingTests(b, store).length - pendingTests(a, store).length || b.date.localeCompare(a.date))[0]
    if (!hit) {
      setAlert({ title: ALERT.warning, text: fill(MSG.notFound, { code }), tone: 'warn' })
      return
    }
    load(hit)
  }

  const reset = () => {
    setOpd(null)
    setPicked({})
    setSites({})
    setScan('')
  }

  const confirm = () => {
    if (!visit) return setAlert({ title: ALERT.error, text: MSG.noPatient, tone: 'error' })
    if (chosen.length === 0) return setAlert({ title: ALERT.warning, text: MSG.noTest, tone: 'warn' })
    const old = store[visit.opd]
    const lab = old?.lab || nextLab(store)
    const tests = { ...(old?.tests || {}), ...Object.fromEntries(chosen.map((ser) => [ser, sites[ser]])) }
    const next = { ...store, [visit.opd]: { lab, date: today, tests } }
    writeStore(next)
    setStore(next)
    showToast(fill(MSG.collected, { lab }))
    reset()
  }

  /* F10 = Confirm Collection */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F10') {
        e.preventDefault()
        confirm()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const refresh = () => {
    setStore(readStore())
    showToast(MSG.refreshed, 'info')
  }

  const openSearch = () => setSearch({ from: today, to: today, q: '' })

  /* Search popup rows: visits in the date range that still have pending tests */
  const sq = search?.q.trim().toLowerCase() || ''
  const found = search
    ? all
        .filter((v) => v.date >= search.from && v.date <= search.to && pendingTests(v, store).length + (v.tests.length === 0 ? 1 : 0) > 0)
        .filter((v) => !sq || [v.name, v.mr, v.phone, v.opd].join(' ').toLowerCase().includes(sq))
        .sort((a, b) => a.opd.localeCompare(b.opd))
    : []

  const allOn = rows.length > 0 && chosen.length === rows.length
  const info = visit
    ? { ageGender: `${visit.age} / ${visit.gender}`, phone: visit.phone, doc: visit.doc || PATIENT.docDefault, cnic: visit.cnic }
    : { ageGender: '---', phone: '---', doc: PATIENT.docDefault, cnic: '---' }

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

      {/* ---------- Subtitle + online badge ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <span className={styles.onlineTag}>
          {icon('checkCircle', styles.iconSm)}
          {PAGE.badge}
        </span>
      </div>

      <div className={styles.layout}>
        {/* ---------- LEFT: scanner, patient, stats (stays on screen) ---------- */}
        <aside className={styles.side}>
          {/* Scanner terminal */}
          <section className={styles.scanCard}>
            <h2 className={styles.scanTitle}>
              {icon('barcode', styles.iconSm)}
              {SCANNER.title}
            </h2>
            <label className={styles.scanField}>
              <span className={styles.scanReady}>{SCANNER.ready}</span>
              <span className={styles.scanBox}>
                <span className={styles.scanLine} />
                {icon('qr', styles.qrIcon)}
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
                  autoFocus
                />
              </span>
            </label>
            <div className={styles.scanBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnDark}`} onClick={openSearch}>
                {icon('search', styles.iconSm)}
                {SCANNER.search}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={refresh}>
                {icon('refresh', styles.iconSm)}
                {SCANNER.refresh}
              </button>
            </div>
          </section>

          {/* Patient ID card */}
          <section className={`${styles.card} ${styles.patientCard}`}>
            <div className={styles.patientTop}>
              <span className={styles.avatar}>{icon('user', styles.avatarIcon)}</span>
              <div className={styles.patientName}>
                <strong>{visit ? visit.name : PATIENT.empty}</strong>
                <small>
                  {PATIENT.relative} {visit ? visit.relative : '---'}
                </small>
                {visit && (
                  <small>
                    {PATIENT.opd}: {visit.opd}
                    {store[visit.opd]?.lab ? ` · ${PATIENT.lab}: ${store[visit.opd].lab}` : ''}
                  </small>
                )}
              </div>
              <span className={styles.mrTag}>{visit ? visit.mr : PATIENT.emptyMr}</span>
            </div>
            <div className={styles.patientInfo}>
              {PATIENT.fields.map((f) => (
                <div key={f.key} className={styles.infoItem}>
                  <span>{f.label}</span>
                  <strong className={f.link ? styles.infoLink : ''}>{info[f.key]}</strong>
                </div>
              ))}
            </div>
          </section>

          {/* Stat chips (2 x 2) */}
          <div className={styles.stats}>
            {STATS.map((s) => (
              <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
                <span className={styles.statLabel}>
                  {icon(s.icon, styles.iconSm)}
                  {s.label}
                </span>
                <strong className={styles.statValue}>{stats[s.key]}</strong>
              </div>
            ))}
          </div>
        </aside>

        {/* ---------- RIGHT: tubes to draw ---------- */}
        <section className={`${styles.card} ${styles.tubesCard}`}>
          <div className={styles.tubesHead}>
            <h2 className={styles.tubesTitle}>{TABLE.title}</h2>
            <span className={styles.tubesSorted}>{TABLE.sorted}</span>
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
                      onChange={(e) => setPicked(Object.fromEntries(rows.map((ser) => [ser, e.target.checked])))}
                      aria-label="Select all tests"
                    />
                  </th>
                  {TABLE.columns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!visit ? (
                  <tr>
                    <td colSpan={TABLE.columns.length + 1} className={styles.emptyCell}>
                      <span className={styles.empty}>
                        {icon('tubes', styles.emptyIcon)}
                        <strong>{TABLE.noPatient}</strong>
                        <small>{TABLE.noPatientText}</small>
                      </span>
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={TABLE.columns.length + 1} className={`${styles.emptyCell} ${styles.emptyWarn}`}>
                      {visit.tests.length ? TABLE.allCollected : TABLE.noTests}
                    </td>
                  </tr>
                ) : (
                  rows.map((ser) => {
                    const t = TESTS[ser]
                    return (
                      <tr key={ser} className={`${styles.tr} ${picked[ser] ? '' : styles.off}`}>
                        <td className={styles.td}>
                          <input type="checkbox" className={styles.box} checked={!!picked[ser]} onChange={(e) => setPicked((p) => ({ ...p, [ser]: e.target.checked }))} aria-label={t.name} />
                        </td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong>{t.name}</strong>
                            <small>{`SER ${ser} · ${t.dept}`}</small>
                          </span>
                        </td>
                        <td className={styles.td}>
                          <span className={`${styles.pill} ${t.priority === 'Urgent' ? styles.pillUrgent : styles.pillGrey}`}>{t.priority.toUpperCase()}</span>
                        </td>
                        <td className={styles.td}>
                          <span className={styles.orderNo}>{t.order}</span>
                        </td>
                        <td className={styles.td}>
                          <span className={styles.tube}>
                            <span className={styles.cap} style={{ background: TUBE_COLORS[t.tube] || '#94A3B8' }} />
                            {t.tube}
                          </span>
                        </td>
                        <td className={styles.td}>{t.sample}</td>
                        <td className={styles.td}>{t.vol}</td>
                        <td className={`${styles.td} ${styles.strong}`}>{t.tubes}</td>
                        <td className={styles.td}>{t.instruction}</td>
                        <td className={styles.td}>
                          <select className={`${styles.input} ${styles.cellSelect}`} value={sites[ser]} onChange={(e) => setSites((s) => ({ ...s, [ser]: e.target.value }))} aria-label={TABLE.columns[8]}>
                            {DRAW_SITES.map((d) => (
                              <option key={d}>{d}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Action bar */}
          <div className={styles.tableFoot}>
            <span className={styles.totals}>
              {TABLE.tests} <strong>{chosen.length}</strong>
              {TABLE.tubes} <strong className={styles.tubeTotal}>{tubeCount}</strong>
            </span>
            <div className={styles.footBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnDark}`} onClick={reset}>
                {TABLE.reset}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={confirm}>
                {icon('checks', styles.iconSm)}
                {TABLE.confirm}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Advanced search popup ---------- */}
      {search && (
        <div className={styles.overlay} onClick={() => setSearch(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('search')}</span>
                {SEARCH.title}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={SEARCH.close} onClick={() => setSearch(null)}>
                {icon('x')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.searchBar}>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.from}</span>
                  <input type="date" className={styles.input} value={search.from} onChange={(e) => setSearch((s) => ({ ...s, from: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.to}</span>
                  <input type="date" className={styles.input} value={search.to} onChange={(e) => setSearch((s) => ({ ...s, to: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.query}</span>
                  <input className={styles.input} placeholder={SEARCH.queryHint} value={search.q} onChange={(e) => setSearch((s) => ({ ...s, q: e.target.value }))} />
                </label>
                <button type="button" className={styles.iconBtn} aria-label={SEARCH.refresh} title={SEARCH.refresh} onClick={() => setStore(readStore())}>
                  {icon('refresh', styles.iconSm)}
                </button>
              </div>
              <div className={`${styles.tableWrap} ${styles.searchTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {found.length === 0 ? (
                      <tr>
                        <td colSpan={SEARCH.columns.length} className={`${styles.emptyCell} ${styles.emptyRed}`}>{SEARCH.empty}</td>
                      </tr>
                    ) : (
                      found.map((v) => (
                        <tr key={v.opd} className={styles.tr}>
                          <td className={styles.td}>
                            <button type="button" className={styles.selectBtn} onClick={() => load(v)}>
                              {SEARCH.select}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.link}`}>{v.mr}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{v.opd}</td>
                          <td className={`${styles.td} ${styles.muted}`}>{store[v.opd]?.lab || SEARCH.notGenerated}</td>
                          <td className={styles.td}>{v.name}</td>
                          <td className={styles.td}>{v.relative}</td>
                          <td className={styles.td}>{v.gender}</td>
                          <td className={styles.td}>{v.phone}</td>
                          <td className={styles.td}>{v.age}</td>
                        </tr>
                      ))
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
            <span className={`${styles.alertIcon} ${styles[`alert_${alert.tone}`]}`}>{icon(alert.tone === 'error' ? 'xCircle' : 'alert')}</span>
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

export default PhlebotomyStation
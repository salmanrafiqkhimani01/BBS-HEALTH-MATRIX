import { useEffect, useState } from 'react'
import styles from './SampleArea.module.css'
import { PAGE, COUNTERS, ECG, PATIENT, SCANNER, TABLE, QUALITY, RACK, TUBE_COLORS, TUBE_DEFAULT, SEARCH, BARCODE, ALERT, MSG, STORE, ACCESSIONS, ICONS } from './SampleAreaData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* 2026-08-10T17:13 → 10/08/2026 17:13 */
const showDateTime = (v) => `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)} ${v.slice(11, 16)}`

/* Every tube gets its Sample ID: Lab No without dashes + tube number */
const ALL = ACCESSIONS.map((a) => ({
  ...a,
  tubes: a.tubes.map((t, i) => ({ ...t, no: i + 1, sid: `${a.lab.replace(/-/g, '')}${pad(i + 1)}` })),
}))

/* Find a tube by its Sample ID (used by the rack map) */
const BY_SID = Object.fromEntries(ALL.flatMap((a) => a.tubes.map((t) => [t.sid, t])))

/* Cap colour of a tube from the words in its name */
const tubeColor = (name = '') => {
  const up = name.toUpperCase()
  return TUBE_COLORS.find((c) => c.words.some((w) => up.includes(w)))?.color || TUBE_DEFAULT
}

/* Rack slot names: A-01 ... A-20 */
const SLOTS = Array.from({ length: RACK.size }, (_, i) => `${RACK.prefix}-${pad(i + 1)}`)

/* Received specimens: { [sid]: { lab, date, quality, rack, rejected } } */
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

const ageGender = (a) => `${a.gender} / ${a.age ? `${a.age} ` : ''}Yrs`

/* Tubes of a lab number that are still waiting to be received */
const pendingTubes = (a, store) => a.tubes.filter((t) => !store[t.sid])

/* Barcode bars drawn from the Sample ID (for the printed label) */
const barsOf = (code) => {
  const widths = [2, 1, 1, 1]
  code.split('').forEach((ch) => {
    const d = ch.charCodeAt(0)
    widths.push(1 + (d % 3), 1 + ((d >> 1) % 2), 1 + ((d >> 2) % 3), 1)
  })
  widths.push(2, 1, 2)
  let x = 0
  const bars = []
  widths.forEach((w, i) => {
    if (i % 2 === 0) bars.push({ x, w })
    x += w
  })
  return { bars, total: x }
}

/* Sample Receiving Area */
const SampleArea = () => {
  const [store, setStore] = useState(readStore)
  const [lab, setLab] = useState(null)
  const [removed, setRemoved] = useState({})
  const [picked, setPicked] = useState({})
  const [quality, setQuality] = useState({})
  const [rack, setRack] = useState({})
  const [active, setActive] = useState(null)
  const [scan, setScan] = useState('')
  const [search, setSearch] = useState(null)
  const [labels, setLabels] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const acc = ALL.find((a) => a.lab === lab)
  const rows = acc ? pendingTubes(acc, store).filter((t) => !removed[t.sid]) : []
  const chosen = rows.filter((t) => picked[t.sid])

  /* Header counters and the Expected / Stat badges */
  const today = todayIso()
  const done = Object.values(store)
  const counts = {
    today: done.filter((r) => r.date === today).length,
    month: done.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: done.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }
  const waiting = ALL.flatMap((a) => pendingTubes(a, store))
  const expected = waiting.length
  const stat = waiting.filter((t) => t.stat).length

  /* ---------- Actions ---------- */
  const load = (a) => {
    const list = pendingTubes(a, store)
    setLab(a.lab)
    setRemoved({})
    setPicked(Object.fromEntries(list.map((t) => [t.sid, true])))
    setQuality(Object.fromEntries(list.map((t) => [t.sid, QUALITY[0]])))
    setRack({})
    setActive(list[0]?.sid || null)
    setSearch(null)
    setScan('')
    showToast(fill(MSG.loaded, { name: a.name }), 'info')
  }

  /* Scanner: Sample ID, Lab No or MR No (the record with pending tubes first) */
  const runScan = () => {
    const code = scan.trim().toUpperCase()
    if (!code) return
    const hits = ALL.filter((a) => pendingTubes(a, store).length > 0 && (a.lab === code || a.mr === code || a.tubes.some((t) => t.sid === code)))
    if (hits.length === 0) {
      setAlert({ title: ALERT.warning, text: fill(MSG.notFound, { code }), tone: 'warn' })
      return
    }
    load(hits[0])
  }

  const reset = () => {
    setLab(null)
    setRemoved({})
    setPicked({})
    setQuality({})
    setRack({})
    setActive(null)
    setScan('')
  }

  const confirm = () => {
    if (!acc) return setAlert({ title: ALERT.error, text: MSG.noPatient, tone: 'error' })
    if (chosen.length === 0) return setAlert({ title: ALERT.warning, text: MSG.noTube, tone: 'warn' })
    const entries = chosen.map((t) => [
      t.sid,
      { lab: acc.lab, date: today, quality: quality[t.sid], rack: rack[t.sid]?.trim() || '', rejected: quality[t.sid] !== QUALITY[0] },
    ])
    const next = { ...store, ...Object.fromEntries(entries) }
    writeStore(next)
    setStore(next)
    showToast(fill(MSG.received, { n: entries.length, r: entries.filter(([, e]) => e.rejected).length }))
    reset()
  }

  /* F10 = Confirm Receiving */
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

  /* ---------- Rack map ----------
     A slot is taken by a received specimen (saved) or by a row on screen */
  const taken = {}
  Object.entries(store).forEach(([sid, r]) => {
    if (r.rack) taken[r.rack] = { sid, color: tubeColor(BY_SID[sid]?.tube) }
  })
  rows.forEach((t) => {
    const r = rack[t.sid]?.trim()
    if (r) taken[r] = { sid: t.sid, color: tubeColor(t.tube) }
  })
  const filled = SLOTS.filter((s) => taken[s]).length
  const nextFree = SLOTS.find((s) => !taken[s])

  const pickSlot = (slot) => {
    const row = rows.find((t) => t.sid === active)
    if (!row) return setAlert({ title: ALERT.warning, text: MSG.noRow, tone: 'warn' })
    setRack((r) => ({ ...r, [row.sid]: slot }))
  }

  const removeRow = (t) => {
    setRemoved((r) => ({ ...r, [t.sid]: true }))
    showToast(fill(MSG.removed, { sid: t.sid }), 'info')
  }

  /* Print all ticked tubes (or every tube in the list when none is ticked) */
  const printAll = () => {
    const list = chosen.length ? chosen : rows
    if (list.length === 0) return setAlert({ title: ALERT.warning, text: MSG.noPrint, tone: 'warn' })
    setLabels(list)
  }

  const refresh = () => {
    setStore(readStore())
    showToast(MSG.refreshed, 'info')
  }

  const openSearch = () => setSearch({ from: today, to: today, q: '' })

  /* Search popup rows: lab numbers collected in the date range with pending tubes */
  const sq = search?.q.trim().toLowerCase() || ''
  const found = search
    ? ALL.filter((a) => a.collected.slice(0, 10) >= search.from && a.collected.slice(0, 10) <= search.to && pendingTubes(a, store).length > 0)
        .filter((a) => !sq || [a.name, a.mr, a.lab, a.opd, ...a.tubes.map((t) => t.sid)].join(' ').toLowerCase().includes(sq))
        .sort((x, y) => x.collected.localeCompare(y.collected))
    : []

  const allOn = rows.length > 0 && chosen.length === rows.length
  const info = acc
    ? { ageGender: ageGender(acc), phone: acc.phone || '---', doc: PATIENT.doc, status: rows.length ? PATIENT.pending : PATIENT.received }
    : { ageGender: '---', phone: '---', doc: PATIENT.docEmpty, status: PATIENT.awaiting }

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

            {/* ---------- Scanner terminal: title strip + big scan row ---------- */}
      <section className={styles.terminal}>
        <div className={styles.termStrip}>
          <h2 className={styles.termTitle}>
            {icon('barcode', styles.iconSm)}
            {SCANNER.title}
          </h2>
          <div className={styles.termStats}>
            <span className={styles.termLabel}>{PAGE.expectedLabel}</span>
            <b className={styles.expBlue}>{pad(expected)}</b>
            <span className={styles.termLabel}>{PAGE.statLabel}</span>
            <b className={styles.expRed}>{pad(stat)}</b>
            <span className={styles.termDivider} />
            <span className={styles.termOnline}>
              <i className={styles.onlineDot} />
              {PAGE.badge}
            </span>
          </div>
        </div>
        <div className={styles.termBody}>
          <label className={styles.termField}>
            <span className={styles.scanReady}>{SCANNER.ready}</span>
            <span className={styles.scanBox}>
              {icon('tube', styles.qrIcon)}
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
          <button type="button" className={`${styles.btn} ${styles.btnGhost} ${styles.termBtn}`} onClick={openSearch}>
            {icon('search', styles.iconSm)}
            {SCANNER.search}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnNavy} ${styles.termBtn}`} onClick={refresh}>
            {icon('refresh', styles.iconSm)}
            {SCANNER.refresh}
          </button>
        </div>
      </section>

      {/* ---------- Patient strip ---------- */}
      <section className={`${styles.card} ${styles.patientStrip}`}>
        <span className={styles.avatar}>{icon('user', styles.avatarIcon)}</span>
        <div className={styles.patientName}>
          <strong>{acc ? acc.name : PATIENT.empty}</strong>
          <small>
            {PATIENT.relative} {acc ? acc.relative : '---'}
          </small>
        </div>
        <span className={styles.mrTag}>{acc ? acc.mr : PATIENT.emptyMr}</span>
        <div className={styles.patientInfo}>
          {PATIENT.fields.map((f) => (
            <div key={f.key} className={styles.infoItem}>
              <span>{f.label}</span>
              <strong className={f.tone ? styles[`info_${f.tone}`] : ''}>{info[f.key]}</strong>
            </div>
          ))}
        </div>
      </section>

      <div className={styles.layout}>
        {/* ---------- Specimens to receive ---------- */}
        <section className={`${styles.card} ${styles.tableCard}`}>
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
                      onChange={(e) => setPicked(Object.fromEntries(rows.map((t) => [t.sid, e.target.checked])))}
                      aria-label="Select all specimens"
                    />
                  </th>
                  {TABLE.columns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!acc ? (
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
                    <td colSpan={TABLE.columns.length + 1} className={`${styles.emptyCell} ${styles.emptyWarn}`}>{TABLE.allReceived}</td>
                  </tr>
                ) : (
                  rows.map((t) => (
                    <tr
                      key={t.sid}
                      className={`${styles.tr} ${picked[t.sid] ? styles.on : ''} ${active === t.sid ? styles.active : ''}`}
                      onClick={() => setActive(t.sid)}
                    >
                      <td className={styles.td}>
                        <input type="checkbox" className={styles.box} checked={!!picked[t.sid]} onChange={(e) => setPicked((p) => ({ ...p, [t.sid]: e.target.checked }))} aria-label={t.sid} />
                      </td>
                      <td className={styles.td}>{acc.mr}</td>
                      <td className={styles.td}>{acc.opd}</td>
                      <td className={styles.td}>{acc.lab}</td>
                      <td className={styles.td}>
                        <span className={styles.stack}>
                          <strong>{t.sid}</strong>
                          <small>
                            {fill(TABLE.tube, { n: t.no })}
                            {t.stat && <b className={styles.statTag}>{BARCODE.stat}</b>}
                          </small>
                        </span>
                      </td>
                      <td className={styles.td}>{acc.name}</td>
                      <td className={styles.td}>{ageGender(acc)}</td>
                      <td className={styles.td}>
                        <span className={styles.tubeInfo}>
                          <span className={styles.cap} style={{ background: tubeColor(t.tube) }} />
                          <span className={styles.stack}>
                            <strong>{t.tube}</strong>
                            <small>{t.sample}</small>
                            <small>{t.tests}</small>
                          </span>
                        </span>
                      </td>
                      <td className={styles.td}>
                        <select
                          className={`${styles.input} ${styles.cellSelect} ${quality[t.sid] !== QUALITY[0] ? styles.reject : styles.accept}`}
                          value={quality[t.sid]}
                          onChange={(e) => setQuality((q) => ({ ...q, [t.sid]: e.target.value }))}
                          aria-label={TABLE.columns[7]}
                        >
                          {QUALITY.map((q) => (
                            <option key={q}>{q}</option>
                          ))}
                        </select>
                      </td>
                      <td className={styles.td}>
                        <input
                          className={`${styles.input} ${styles.rackInput}`}
                          value={rack[t.sid] || ''}
                          placeholder={TABLE.rackHint}
                          onChange={(e) => setRack((r) => ({ ...r, [t.sid]: e.target.value.toUpperCase() }))}
                          aria-label={TABLE.columns[8]}
                        />
                      </td>
                      <td className={styles.td}>
                        <span className={styles.actions}>
                          <button type="button" className={styles.barcodeBtn} onClick={() => setLabels([t])}>
                            {icon('barcode', styles.iconXs)}
                            {TABLE.barcode}
                          </button>
                          <button type="button" className={styles.removeBtn} title={TABLE.remove} aria-label={TABLE.remove} onClick={() => removeRow(t)}>
                            {icon('x', styles.iconXs)}
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className={styles.tableFoot}>
            <div className={styles.footBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={confirm}>
                {icon('checks', styles.iconSm)}
                {TABLE.confirm}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={reset}>
                {TABLE.reset}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnBlue}`} onClick={printAll}>
                {icon('barcode', styles.iconSm)}
                {TABLE.print}
              </button>
            </div>
            <span className={styles.totals}>
              {TABLE.ready} <strong>{chosen.length}</strong>
            </span>
          </div>
        </section>

        {/* ---------- Rack map ---------- */}
        <aside className={styles.rackPanel}>
          <div className={styles.rackHead}>
            <strong>{RACK.title}</strong>
            <span>{fill(RACK.filled, { n: filled, size: RACK.size })}</span>
          </div>
          <p className={styles.rackSel}>
            {RACK.selected} <b>{rows.some((t) => t.sid === active) ? active : RACK.none}</b>
          </p>
          <div className={styles.rackGrid}>
            {SLOTS.map((slot) => {
              const used = taken[slot]
              return (
                <button
                  key={slot}
                  type="button"
                  className={`${styles.slot} ${used ? styles.slotUsed : ''} ${!used && slot === nextFree ? styles.slotNext : ''}`}
                  style={used ? { background: used.color } : undefined}
                  disabled={!!used}
                  title={used ? used.sid : slot}
                  onClick={() => pickSlot(slot)}
                >
                  {slot.slice(RACK.prefix.length + 1)}
                </button>
              )
            })}
          </div>
          <p className={styles.rackHint}>{RACK.hint}</p>
        </aside>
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
                <div className={styles.field}>
                  <span className={styles.label}>{SEARCH.query}</span>
                  <div className={styles.searchJoin}>
                    <input className={styles.input} placeholder={SEARCH.queryHint} value={search.q} onChange={(e) => setSearch((s) => ({ ...s, q: e.target.value }))} aria-label={SEARCH.query} />
                    <button type="button" className={styles.iconBtn} aria-label={SEARCH.refresh} title={SEARCH.refresh} onClick={() => setStore(readStore())}>
                      {icon('refresh', styles.iconSm)}
                    </button>
                  </div>
                </div>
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
                        <td colSpan={SEARCH.columns.length} className={styles.emptyCell}>{SEARCH.empty}</td>
                      </tr>
                    ) : (
                      found.map((a) => {
                        const left = pendingTubes(a, store)
                        const stats = left.filter((t) => t.stat).length
                        return (
                          <tr key={a.lab} className={styles.tr}>
                            <td className={styles.td}>
                              <button type="button" className={styles.selectBtn} onClick={() => load(a)}>
                                {SEARCH.select}
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.strong}`}>{a.mr}</td>
                            <td className={styles.td}>{a.opd}</td>
                            <td className={styles.td}>
                              <span className={styles.labPill}>{a.lab}</span>
                            </td>
                            <td className={styles.td}>{a.name}</td>
                            <td className={styles.td}>{a.relative}</td>
                            <td className={styles.td}>
                              <span className={styles.tubeCell}>
                                <b className={styles.pendPill}>{fill(SEARCH.pending, { n: left.length })}</b>
                                <small>{fill(SEARCH.total, { n: a.tubes.length })}</small>
                                {stats > 0 && <b className={styles.statPill}>{fill(SEARCH.stat, { n: stats })}</b>}
                              </span>
                            </td>
                            <td className={styles.td}>{ageGender(a)}</td>
                            <td className={styles.td}>{showDateTime(a.collected)}</td>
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

      {/* ---------- Barcode label popup ---------- */}
      {labels && acc && (
        <div className={styles.overlay} onClick={() => setLabels(null)}>
          <div className={`${styles.modal} ${styles.modalSm}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('barcode')}</span>
                {BARCODE.title}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={BARCODE.close} onClick={() => setLabels(null)}>
                {icon('x')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <p className={styles.subtitle}>{fill(BARCODE.sub, { n: labels.length })}</p>
              <div className={styles.labelSheet}>
                {labels.map((t) => {
                  const { bars, total } = barsOf(t.sid)
                  return (
                    <div key={t.sid} className={styles.label2}>
                      <div className={styles.labelTop}>
                        <strong>{acc.name}</strong>
                        {t.stat && <b className={styles.statTag}>{BARCODE.stat}</b>}
                      </div>
                      <small>{`${acc.mr} · ${ageGender(acc)} · ${acc.lab}`}</small>
                      <svg className={styles.bars} viewBox={`0 0 ${total} 40`} preserveAspectRatio="none" aria-hidden="true">
                        {bars.map((b) => (
                          <rect key={b.x} x={b.x} y="0" width={b.w} height="40" />
                        ))}
                      </svg>
                      <span className={styles.sid}>{t.sid}</span>
                      <small>{`${t.tube} · ${t.sample} · ${t.tests}`}</small>
                    </div>
                  )
                })}
              </div>
              <div className={styles.modalFoot}>
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setLabels(null)}>
                  {BARCODE.close}
                </button>
                <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => window.print()}>
                  {icon('printer', styles.iconSm)}
                  {BARCODE.print}
                </button>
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

export default SampleArea
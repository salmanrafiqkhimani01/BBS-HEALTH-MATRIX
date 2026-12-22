import { useState } from 'react'
import styles from './SampleTracking.module.css'
import { PAGE, COUNTERS, ECG, SEARCH, DEPARTMENTS, STAGES, PRIORITIES, SUMMARY, TONES, LIST, DETAIL, MSG, STORES, ACCESSIONS, ICONS } from './SampleTrackingData'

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
const showDate = (date, time = '') => `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}${time ? ` ${time}` : ''}`

/* Time + minutes → hh:mm (for the timeline steps) */
const addMinutes = (time, min) => {
  const [h, m] = time.split(':').map(Number)
  const t = (h * 60 + m + min) % (24 * 60)
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`
}

const readJson = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

const stageIndex = (key) => STAGES.findIndex((s) => s.key === key)

/* All tracked samples. Work saved on the other Sample Tracking pages moves a sample forward. */
const loadSamples = () => {
  const sending = readJson(STORES.sending)
  const rider = readJson(STORES.rider)
  const receiving = readJson(STORES.receiving)
  const outside = readJson(STORES.outside)
  return ACCESSIONS.flatMap((a) =>
    a.tests.map((t, i) => {
      const sid = `${a.lab.replace(/-/g, '')}${pad(i + 1)}`
      const booked = daysAgoIso(a.bookedAgo)
      let stage = t.stage
      let last = booked
      let rejected = t.rejected || ''
      const move = (key, date) => {
        if (stageIndex(key) > stage) {
          stage = stageIndex(key)
          last = date || last
        }
      }
      if (sending[sid]) move('Sample Sent', sending[sid].date)
      if (outside[sid]) move('Sample Sent', outside[sid].date)
      if (rider[sid]) move('Rider Hand Over', rider[sid].date)
      const r = receiving[sid]
      if (r?.status === 'Received') move('Department Received', r.date)
      if (r?.status === 'Rejected') {
        rejected = r.reason
        last = r.date
      }
      if (last === booked && stage > 0) last = daysAgoIso(Math.max(0, a.bookedAgo - (stage > 5 ? 1 : 0)))
      return { ...t, sid, lab: a.lab, mr: a.mr, opd: a.opd, name: a.name, booked, time: a.time, stage, rejected, last }
    }),
  )
}

const groupOf = (s) => (s.rejected ? 'rejected' : STAGES[s.stage].group)

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const BLANK = { lab: '', mr: '', opd: '', dept: '', from: '', to: '', status: '', priority: '' }

/* Sample Tracking */
const SampleTracking = () => {
  const [samples, setSamples] = useState(loadSamples)
  const [filter, setFilter] = useState(BLANK)
  const [results, setResults] = useState(null)
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const setF = (key, value) => setFilter((f) => ({ ...f, [key]: value }))

  /* Header counters */
  const today = todayIso()
  const counts = {
    today: samples.filter((s) => s.booked === today).length,
    month: samples.filter((s) => s.booked.slice(0, 7) === today.slice(0, 7)).length,
    year: samples.filter((s) => s.booked.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Actions ---------- */
  const runSearch = () => {
    const all = loadSamples()
    const has = (value, q) => !q.trim() || value.toLowerCase().includes(q.trim().toLowerCase())
    const list = all.filter(
      (s) =>
        has(s.lab, filter.lab) &&
        has(s.mr, filter.mr) &&
        has(s.opd, filter.opd) &&
        (!filter.dept || s.dept === filter.dept) &&
        (!filter.from || s.booked >= filter.from) &&
        (!filter.to || s.booked <= filter.to) &&
        (!filter.status || STAGES[s.stage].key === filter.status) &&
        (!filter.priority || s.priority === filter.priority),
    )
    setSamples(all)
    setResults(list)
    setPage(1)
    showToast(fill(MSG.found, { n: list.length }), list.length ? 'ok' : 'info')
  }

  const clear = () => {
    setFilter(BLANK)
    setResults(null)
    setPage(1)
    showToast(MSG.cleared, 'info')
  }

  /* Summary numbers of the current results */
  const rows = results || []
  const sum = Object.fromEntries(SUMMARY.boxes.map((b) => [b.key, b.key === 'total' ? rows.length : rows.filter((s) => groupOf(s) === b.key).length]))
  const parts = SUMMARY.boxes.filter((b) => b.tone)
  const pct = (n) => (rows.length ? Math.round((n / rows.length) * 100) : 0)

  /* Colour of each status group (for the stage progress bar) */
  const toneOf = Object.fromEntries(parts.map((b) => [b.key, b.tone]))

  /* Paging */
  const pages = Math.max(1, Math.ceil(rows.length / LIST.pageSize))
  const start = (page - 1) * LIST.pageSize
  const shown = rows.slice(start, start + LIST.pageSize)


  /* Enter in any search box runs the search */
  const onEnter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      runSearch()
    }
  }

  const input = (key, hint, label) => (
    <input className={`${styles.input} ${styles.inputDark}`} value={filter[key]} placeholder={hint} aria-label={label} onChange={(e) => setF(key, e.target.value)} onKeyDown={onEnter} />
  )

  const field = (label, control) => (
    <label className={styles.field}>
      <span className={styles.labelDark}>{label}</span>
      {control}
    </label>
  )


  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]} ${styles.noPrint}`}>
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

      {/* ---------- Search sample (black bar) ---------- */}
      <section className={`${styles.searchBar} ${styles.noPrint}`}>
        <span className={styles.barTitle}>{SEARCH.title}</span>
        <div className={styles.searchRow}>
          <label className={styles.scanField}>
            <input
              className={styles.scanInput}
              value={filter.lab}
              placeholder={SEARCH.labHint}
              aria-label={SEARCH.lab}
              onChange={(e) => setF('lab', e.target.value)}
              onKeyDown={onEnter}
              autoFocus
            />
            <button type="button" className={styles.searchBtn} title={SEARCH.search} aria-label={SEARCH.search} onClick={runSearch}>
              {icon('search', styles.searchIcon)}
            </button>
          </label>
          {input('mr', SEARCH.mrHint, SEARCH.mr)}
          {input('opd', SEARCH.opdHint, SEARCH.opd)}
        </div>
        <div className={styles.filterRow}>
          {field(
            SEARCH.dept,
            <select className={`${styles.input} ${styles.inputDark}`} value={filter.dept} onChange={(e) => setF('dept', e.target.value)}>
              <option value="">{SEARCH.allDepts}</option>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>,
          )}
          {field(SEARCH.from, <input type="date" className={`${styles.input} ${styles.inputDark}`} value={filter.from} onChange={(e) => setF('from', e.target.value)} />)}
          {field(SEARCH.to, <input type="date" className={`${styles.input} ${styles.inputDark}`} value={filter.to} onChange={(e) => setF('to', e.target.value)} />)}
          {field(
            SEARCH.status,
            <select className={`${styles.input} ${styles.inputDark}`} value={filter.status} onChange={(e) => setF('status', e.target.value)}>
              <option value="">{SEARCH.allStatus}</option>
              {STAGES.map((s) => (
                <option key={s.key}>{s.key}</option>
              ))}
            </select>,
          )}
          {field(
            SEARCH.priority,
            <select className={`${styles.input} ${styles.inputDark}`} value={filter.priority} onChange={(e) => setF('priority', e.target.value)}>
              <option value="">{SEARCH.allPriority}</option>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>,
          )}
          <div className={styles.barBtns}>
            <button type="button" className={`${styles.btn} ${styles.btnOutline}`} onClick={clear}>
              {icon('refresh', styles.iconSm)}
              {SEARCH.clear}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGreen}`} onClick={() => window.print()}>
              {icon('printer', styles.iconSm)}
              {SEARCH.print}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Tracking summary: stage pipeline + status bar ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>{`${SUMMARY.title} · ${SUMMARY.chartTitle}`}</h2>
          <small className={styles.chartSub}>{SUMMARY.chartSub}</small>
        </div>
        <div className={styles.pipeline}>
          {SUMMARY.boxes.map((b, i) => (
            <div key={b.key} className={styles.pipeItem}>
              <div className={`${styles.box} ${b.tone ? styles[`tone_${b.tone}`] : ''} ${b.key === 'total' ? styles.boxTotal : ''} ${b.key === 'rejected' ? styles.boxRejected : ''}`}>
                <span>{b.label}</span>
                <strong>{sum[b.key]}</strong>
              </div>
              {i > 0 && i < SUMMARY.boxes.length - 2 && <span className={styles.arrow} aria-hidden="true">{'→'}</span>}
            </div>
          ))}
        </div>

        {/* Status overview as one coloured bar */}
        <div className={styles.statusBar} role="img" aria-label={SUMMARY.chartTitle}>
          {rows.length === 0 ? (
            <span className={styles.barEmpty}>{SUMMARY.chartEmpty}</span>
          ) : (
            parts
              .filter((b) => sum[b.key] > 0)
              .map((b) => <span key={b.key} className={styles.barPart} style={{ flex: sum[b.key], background: TONES[b.tone] }} title={`${b.label}: ${sum[b.key]}`} />)
          )}
        </div>
        <ul className={styles.legend}>
          {parts.map((b) => (
            <li key={b.key}>
              <span className={styles.legendDot} style={{ background: TONES[b.tone] }} />
              <span className={styles.legendName}>{b.label}</span>
              <strong>{`${sum[b.key]} (${pct(sum[b.key])}%)`}</strong>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Sample tracking list ---------- */}
      <section className={`${styles.card} ${styles.listCard}`}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>{LIST.title}</h2>
          <span className={styles.countTag}>{fill(LIST.records, { n: rows.length })}</span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {LIST.columns.map((c, i) => (
                  <th key={c} className={`${styles.th} ${i === LIST.columns.length - 1 ? styles.noPrint : ''}`}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr>
                  <td colSpan={LIST.columns.length} className={styles.emptyCell}>{LIST.empty}</td>
                </tr>
              ) : (
                shown.map((s, i) => {
                  const g = groupOf(s)
                  const done = Math.round(((s.stage + 1) / STAGES.length) * 100)
                  return (
                    <tr key={s.sid} className={styles.tr}>
                      <td className={styles.td}>{start + i + 1}</td>
                      <td className={`${styles.td} ${styles.strong} ${styles.mono}`}>{s.lab}</td>
                      <td className={styles.td}>{s.mr}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{s.name}</td>
                      <td className={styles.td}>{s.opd}</td>
                      <td className={styles.td}>{s.test}</td>
                      <td className={styles.td}>{s.dept}</td>
                      <td className={styles.td}>
                        <span className={`${styles.pill} ${styles[`pri_${s.priority}`]}`}>{s.priority.toUpperCase()}</span>
                      </td>
                      <td className={styles.td}>
                        {/* Stage name + how far the sample has got */}
                        <span className={styles.stage}>
                          {STAGES[s.stage].key}
                          <span className={styles.progress}>
                            <span style={{ width: `${done}%`, background: TONES[toneOf[g]] }} />
                          </span>
                        </span>
                      </td>
                      <td className={styles.td}>
                        <span className={`${styles.pill} ${styles[`st_${g}`]}`}>{LIST.statuses[g]}</span>
                      </td>
                      <td className={styles.td}>{showDate(s.last)}</td>
                      <td className={`${styles.td} ${styles.noPrint}`}>
                        <button type="button" className={styles.viewBtn} onClick={() => setDetail(s)}>
                          {icon('eye', styles.iconSm)}
                          {LIST.view}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className={styles.pager}>
          <strong>{fill(LIST.showing, { from: rows.length ? start + 1 : 0, to: start + shown.length, n: rows.length })}</strong>
          <div className={`${styles.pageBtns} ${styles.noPrint}`}>
            <button type="button" className={styles.pageBtn} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              {icon('left', styles.iconSm)}
              {LIST.prev}
            </button>
            <button type="button" className={`${styles.pageBtn} ${styles.pageNext}`} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
              {LIST.next}
              {icon('right', styles.iconSm)}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Sample timeline popup ---------- */}
      {detail && (
        <div className={`${styles.overlay} ${styles.noPrint}`} onClick={() => setDetail(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('eye')}</span>
                {`${DETAIL.title} · ${detail.lab}`}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={DETAIL.close} onClick={() => setDetail(null)}>
                {icon('x')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.detailGrid}>
                {[
                  [DETAIL.sample, detail.sid],
                  [DETAIL.patient, `${detail.name} · ${detail.mr}`],
                  [DETAIL.test, detail.test],
                  [DETAIL.dept, detail.dept],
                ].map(([k, v]) => (
                  <div key={k} className={styles.detailItem}>
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <ol className={styles.timeline}>
                {STAGES.map((st, i) => {
                  const state = i < detail.stage ? 'done' : i === detail.stage ? 'current' : 'waiting'
                  const date = i === detail.stage ? detail.last : detail.booked
                  return (
                    <li key={st.key} className={`${styles.step} ${styles[`step_${state}`]}`}>
                      <span className={styles.stepDot} />
                      <div className={styles.stepText}>
                        <strong>{st.key}</strong>
                        <small>{state === 'waiting' ? DETAIL.waiting : `${DETAIL[state]} · ${showDate(date, addMinutes(detail.time, i * 25))}`}</small>
                      </div>
                    </li>
                  )
                })}
                {detail.rejected && (
                  <li className={`${styles.step} ${styles.step_rejected}`}>
                    <span className={styles.stepDot} />
                    <div className={styles.stepText}>
                      <strong>{DETAIL.rejectedAt}</strong>
                      <small>{`${DETAIL.reason}: ${detail.rejected} · ${showDate(detail.last)}`}</small>
                    </div>
                  </li>
                )}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SampleTracking
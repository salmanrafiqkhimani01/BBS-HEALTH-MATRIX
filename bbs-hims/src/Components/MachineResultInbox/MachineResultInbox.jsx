import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './MachineResultInbox.module.css'
import { PAGE, COUNTERS, ECG, STATS, FILTER, ANALYZERS, PROCESS_STATUSES, LIST, MSG, STORE, MAPPING_STORE, DEFAULT_MAPPED, REVIEW_PAGE, RESULTS, ICONS } from './MachineResultInboxData'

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

const readJson = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' ? v : fallback
  } catch {
    return fallback
  }
}

/* "analyzer:code" keys mapped on Analyzer Test Mapping, or the default list when nothing is saved there */
const readMapped = () => {
  const saved = readJson(MAPPING_STORE, [])
  const list = Array.isArray(saved) ? saved.filter((m) => m?.status !== 'Inactive').map((m) => `${m.analyzer}:${String(m.code).toUpperCase()}`) : []
  return new Set([...DEFAULT_MAPPED, ...list])
}

const analyzerName = (code) => ANALYZERS.find((a) => a.code === code)?.name || code

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

/* Result rows with their mapping, QC and process status */
const buildRows = (store, mapped) =>
  RESULTS.map((r) => {
    /* Mapped on Analyzer Test Mapping, or mapped for this result on Machine Result Review */
    const isMapped = mapped.has(`${r.analyzer}:${r.code}`) || !!store[r.id]?.map
    const auto = !isMapped ? 'ERROR' : r.qc === 'FAIL' ? 'QC_HOLD' : 'RECEIVED'
    const status = store[r.id]?.status || r.status || auto
    const error = !isMapped ? fill(LIST.noMapError, { code: r.code }) : r.qc === 'FAIL' ? fill(LIST.qcError, { analyzer: analyzerName(r.analyzer) }) : ''
    return { ...r, date: daysAgoIso(r.daysAgo), isMapped, status, error }
  })

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const blankFilter = () => ({ q: '', analyzer: '', from: todayIso(), to: todayIso(), status: '' })

/* Machine Result Inbox */
const MachineResultInbox = () => {
  const navigate = useNavigate()
  const [store, setStore] = useState(() => readJson(STORE, {}))
  const [mapped, setMapped] = useState(readMapped)
  const [filter, setFilter] = useState(blankFilter)
  const [applied, setApplied] = useState(blankFilter)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const setF = (key, value) => setFilter((f) => ({ ...f, [key]: value }))

  const all = buildRows(store, mapped)
  const q = applied.q.trim().toLowerCase()
  const rows = all.filter(
    (r) =>
      r.date >= applied.from &&
      r.date <= applied.to &&
      (!applied.analyzer || r.analyzer === applied.analyzer) &&
      (!applied.status || r.status === applied.status) &&
      (!q || [r.lab, r.sid, r.code, r.test, r.patient].join(' ').toLowerCase().includes(q)),
  )

  /* Header counters and stat cards */
  const today = todayIso()
  const counts = {
    today: all.filter((r) => r.date === today).length,
    month: all.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: all.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }
  const stats = {
    received: rows.length,
    mapped: rows.filter((r) => r.isMapped).length,
    hold: rows.filter((r) => r.status === 'HOLD' || r.status === 'QC_HOLD').length,
    error: rows.filter((r) => !r.isMapped || r.status === 'ERROR').length,
  }

  /* ---------- Actions ---------- */
  const runSearch = () => {
    setApplied(filter)
    const n = buildRows(store, mapped).filter((r) => r.date >= filter.from && r.date <= filter.to).length
    showToast(fill(MSG.found, { n }), 'info')
  }

  const refresh = () => {
    setStore(readJson(STORE, {}))
    setMapped(readMapped())
    showToast(MSG.refreshed, 'info')
  }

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

      {/* ---------- Subtitle + refresh ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={refresh}>
          {icon('refresh', styles.iconSm)}
          {PAGE.refresh}
        </button>
      </div>

      <div className={styles.layout}>
        {/* ---------- Filter sidebar (dark) ---------- */}
        <aside className={styles.sidebar}>
          <h2 className={styles.sideTitle}>{FILTER.title}</h2>

          {/* White search box: Enter or the icon runs the search */}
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
            <button type="button" className={styles.searchBtn} title={FILTER.button} aria-label={FILTER.button} onClick={runSearch}>
              {icon('search', styles.searchIcon)}
            </button>
          </label>

          {field(
            FILTER.analyzer,
            <select className={`${styles.input} ${styles.inputDark}`} value={filter.analyzer} onChange={(e) => setF('analyzer', e.target.value)}>
              <option value="">{FILTER.allAnalyzers}</option>
              {ANALYZERS.map((a) => (
                <option key={a.code} value={a.code}>{`${a.code} - ${a.name}`}</option>
              ))}
            </select>,
          )}
          {field(FILTER.from, <input type="date" className={`${styles.input} ${styles.inputDark}`} value={filter.from} onChange={(e) => setF('from', e.target.value)} />)}
          {field(FILTER.to, <input type="date" className={`${styles.input} ${styles.inputDark}`} value={filter.to} onChange={(e) => setF('to', e.target.value)} />)}
          {field(
            FILTER.status,
            <select className={`${styles.input} ${styles.inputDark}`} value={filter.status} onChange={(e) => setF('status', e.target.value)}>
              <option value="">{FILTER.allStatus}</option>
              {PROCESS_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>,
          )}
          <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.full}`} onClick={runSearch}>
            {icon('search', styles.iconSm)}
            {FILTER.button}
          </button>

          {/* Analyzers that sent results in the searched dates */}
          <div className={styles.online}>
            <span className={styles.labelDark}>{FILTER.online}</span>
            {ANALYZERS.map((a) => {
              const n = rows.filter((r) => r.analyzer === a.code).length
              return (
                <span key={a.code} className={`${styles.onlineItem} ${n ? '' : styles.offline}`}>
                  <i className={styles.dot} />
                  <b>{a.code}</b>
                  <small>{n}</small>
                </span>
              )
            })}
          </div>
        </aside>

        <div className={styles.mainCol}>
          {/* ---------- Stat tiles ---------- */}
          <div className={styles.stats}>
            {STATS.map((s) => (
              <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
                <span className={styles.statBar} />
                <div className={styles.statText}>
                  <strong className={styles.statValue}>{stats[s.key]}</strong>
                  <span className={styles.statLabel}>{s.label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* ---------- Raw analyzer results (dark live feed) ---------- */}
          <section className={styles.feed}>
            <div className={styles.feedHead}>
              <i className={styles.liveDot} />
              <h2 className={styles.feedTitle}>{`${LIST.title} · ${LIST.live}`}</h2>
              <span className={styles.countTag}>{fill(LIST.count, { n: rows.length })}</span>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {LIST.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={LIST.columns.length} className={styles.emptyCell}>{LIST.empty}</td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.id} className={styles.tr}>
                        <td className={`${styles.td} ${styles.time}`}>{showDate(r.date, r.time)}</td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong>{r.analyzer}</strong>
                            <small>{analyzerName(r.analyzer)}</small>
                          </span>
                        </td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong className={styles.mono}>{r.lab}</strong>
                            <small>{r.sid}</small>
                          </span>
                        </td>
                        <td className={styles.td}>{r.patient}</td>
                        <td className={styles.td}>{r.test}</td>
                        <td className={`${styles.td} ${styles.code}`}>{r.code}</td>
                        <td className={`${styles.td} ${styles.result}`}>{r.result}</td>
                        <td className={`${styles.td} ${styles.unit}`}>{r.unit}</td>
                        <td className={styles.td}>
                          <span className={`${styles.pill} ${r.isMapped ? styles.pillOk : styles.pillBad}`}>{r.isMapped ? LIST.mapped : LIST.unmapped}</span>
                        </td>
                        <td className={styles.td}>
                          <span className={`${styles.pill} ${styles[`qc_${r.qc}`]}`}>{r.qc}</span>
                        </td>
                        <td className={styles.td}>
                          <span className={`${styles.pill} ${styles[`ps_${r.status}`]}`}>{r.status}</span>
                        </td>
                        <td className={`${styles.td} ${styles.error}`}>{r.error || '-'}</td>
                        <td className={styles.td}>
                          <button type="button" className={styles.reviewBtn} onClick={() => navigate(`${REVIEW_PAGE}?id=${r.id}`)}>
                            {icon('eye', styles.iconSm)}
                            {LIST.actions.review}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

    </div>
  )
}

export default MachineResultInbox
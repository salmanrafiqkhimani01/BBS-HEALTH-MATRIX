import { useState } from 'react'
import styles from './MicrobiologyResultEntry.module.css'
import { PAGE, ECG, TAGS, FILTERS, STATUSES, STATUS_TONE, EMPTY, CASE, CASE_INFO, WORKLIST, ALERT, MSG, CASES, ICONS } from './MicrobiologyResultEntryData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06T09:30 → 06-Nov-2026 09:30 */
const showAt = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}` : '-')

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Microbiology Result Entry */
const MicrobiologyResultEntry = () => {
  const [filter, setFilter] = useState(() => ({ q: '', status: 'All', from: todayIso(), to: todayIso() }))
  const [applied, setApplied] = useState(filter)
  const [selected, setSelected] = useState(null)
  const [alert, setAlert] = useState(null)

  const setF = (k, v) => setFilter((f) => ({ ...f, [k]: v }))

  const loadWorklist = () => {
    if (filter.from > filter.to) return setAlert(MSG.range)
    setApplied(filter)
  }

  const q = applied.q.trim().toLowerCase()
  const rows = CASES.filter((c) => {
    const day = c.received.slice(0, 10)
    return (
      day >= applied.from &&
      day <= applied.to &&
      (applied.status === 'All' || c.status === applied.status) &&
      (!q || [c.lab, c.mr, c.patient, c.test].join(' ').toLowerCase().includes(q))
    )
  })

  const statusBadge = (s) => <span className={`${styles.badge} ${styles[`badge_${STATUS_TONE[s] || 'dim'}`]}`}>{s}</span>

  /* Dark field for the worklist panel */
  const field = (label, control) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>
            <span className={styles.titleIcon}>{icon('bacteria', styles.iconLg)}</span>
            {PAGE.title}
          </h1>
        </div>
        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={ECG} />
        </svg>
      </div>

      {/* ---------- Subtitle + tags ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.tags}>
          {TAGS.map((t) => (
            <span key={t.label} className={`${styles.tag} ${styles[`tag_${t.tone}`]}`}>
              {t.icon && icon(t.icon, styles.iconXs)}
              {t.label}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.layout}>
        {/* ---------- Left: dark worklist panel ---------- */}
        <aside className={styles.side}>
          <div className={styles.sideHead}>
            {icon('list', styles.icon)}
            <h2>{WORKLIST.title}</h2>
            <span className={styles.count}>{fill(WORKLIST.cases, { n: rows.length })}</span>
          </div>

          {field(
            FILTERS.search,
            <span className={styles.searchBox}>
              <input
                className={styles.searchInput}
                value={filter.q}
                placeholder={FILTERS.searchHint}
                onChange={(e) => setF('q', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    loadWorklist()
                  }
                }}
              />
              <button type="button" className={styles.searchBtn} aria-label={FILTERS.load} title={FILTERS.load} onClick={loadWorklist}>
                {icon('search', styles.icon)}
              </button>
            </span>,
          )}
          {field(
            FILTERS.status,
            <select className={styles.input} value={filter.status} onChange={(e) => setF('status', e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>,
          )}
          <div className={styles.dates}>
            {field(FILTERS.from, <input type="date" className={styles.input} value={filter.from} onChange={(e) => setF('from', e.target.value)} />)}
            {field(FILTERS.to, <input type="date" className={styles.input} value={filter.to} onChange={(e) => setF('to', e.target.value)} />)}
          </div>
          <button type="button" className={styles.loadBtn} onClick={loadWorklist}>
            {icon('search', styles.iconSm)}
            {FILTERS.load}
          </button>

          <small className={styles.sideNote}>{WORKLIST.sub}</small>

          {/* Scroll box: long lists scroll inside the panel */}
          <div className={styles.listScroll}>
            {rows.length === 0 ? (
              <p className={styles.listEmpty}>{WORKLIST.empty}</p>
            ) : (
              rows.map((c) => {
                const on = selected?.id === c.id
                return (
                  <button key={c.id} type="button" className={`${styles.caseRow} ${on ? styles.caseOn : ''}`} aria-pressed={on} title={WORKLIST.open} onClick={() => setSelected(c)}>
                    <span className={styles.rowTop}>
                      <code className={on ? styles.code : styles.codeDark}>{c.lab}</code>
                      {statusBadge(c.status)}
                    </span>
                    <strong>{c.patient}</strong>
                    <small>{`${c.test} · ${c.specimen}`}</small>
                    <span className={styles.rowFoot}>
                      <span className={styles.culture}>
                        <span className={styles.dot} />
                        {c.culture || '-'}
                      </span>
                      <span className={styles.tat}>{fill(CASE.tat, { tat: c.tat || '-' })}</span>
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </aside>

        {/* ---------- Right: selected case ---------- */}
        <section className={styles.entry}>
          {!selected ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>{icon('flask', styles.iconLg)}</span>
              <h2>{EMPTY.title}</h2>
              <p>{EMPTY.text}</p>
            </div>
          ) : (
            <div className={styles.caseHead}>
              <div className={styles.caseTop}>
                <span className={styles.caseEyebrow}>{CASE.eyebrow}</span>
                <div className={styles.badges}>
                  {statusBadge(selected.status)}
                  <span className={`${styles.badge} ${styles.badge_dim}`}>{fill(CASE.tat, { tat: selected.tat || '-' })}</span>
                </div>
              </div>
              <div>
                <h2 className={styles.caseTitle}>{selected.patient}</h2>
                <small className={styles.caseSub}>{`${selected.test} · ${selected.specimen}`}</small>
              </div>
              <div className={styles.infoGrid}>
                {CASE_INFO.map((b) => (
                  <div key={b.key} className={styles.infoBox}>
                    <span>{b.label}</span>
                    <strong>{b.key === 'received' ? showAt(selected.received) : selected[b.key]}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={styles.overlay} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={styles.okBtn} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default MicrobiologyResultEntry
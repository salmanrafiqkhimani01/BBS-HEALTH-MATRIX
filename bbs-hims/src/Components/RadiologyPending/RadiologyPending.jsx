import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './RadiologyPending.module.css'
import { PAGE, COUNTERS, TYPES, TABLE, REPORTING_PATH, RECORDS, ICONS } from './RadiologyPendingData'

const RadiologyPending = () => {
  const navigate = useNavigate()
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  /* dd-mm-yyyy HH:MM like the old site */
  const dateTime = (r) => `${r.date.split('-').reverse().join('-')} ${r.time}`

  const rows = RECORDS.filter((r) => r.type === type)
  const typeInfo = TYPES.find((t) => t.key === type)

  const today = todayIso()
  const counts = {
    today: rows.filter((r) => r.date === today).length,
    month: rows.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: rows.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Opens Radiology Reporting with this patient */
  const view = (r) => navigate(REPORTING_PATH, { state: { patient: r } })

  const cell = (c, r) => {
    if (c.key === 'action') {
      return (
        <button type="button" className={styles.viewBtn} onClick={() => view(r)}>
          {icon('eye')}
          {TABLE.view}
        </button>
      )
    }
    if (c.pill) return <span className={styles.pill}>{r.service}</span>
    if (c.key === 'dateTime') return dateTime(r)
    return r[c.key]
  }

  const cellClass = (c) => {
    if (c.mono) return `${styles.td} ${styles.mono}`
    if (c.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  return (
    <div className={styles.page}>
      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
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

      {/* ---------- O.P.D / I.P.D switch ---------- */}
      <section className={styles.card}>
        <div className={styles.types}>
          {TYPES.map((t) => (
            <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
              {icon(t.icon)}
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* ---------- Pending list ---------- */}
      <section className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c.key} className={styles.th}>{c.key === 'patientNo' ? typeInfo.noLabel : c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.empty}>{TABLE.empty}</td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={styles.row}>
                    {TABLE.columns.map((c) => (
                      <td key={c.key} className={cellClass(c)}>{cell(c, r)}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default RadiologyPending
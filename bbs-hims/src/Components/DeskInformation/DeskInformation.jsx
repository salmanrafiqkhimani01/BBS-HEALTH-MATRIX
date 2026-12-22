import { useState } from 'react'
import styles from './DeskInformation.module.css'
import { PAGE, COUNTERS, TYPES, FILTER_TITLE, FIELDS, SEARCH_LABEL, TABLE, MONTHS, RECORDS, ICONS } from './DeskInformationData'

const DeskInformation = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [filters, setFilters] = useState({ fromDate: todayIso(), toDate: todayIso(), search: '' })

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const formatTime = (time) => {
    const [h, m] = time.split(':').map(Number)
    return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
  }

  const cellText = (col, row) => (col.dateTime ? `${formatDate(row.date)} ${formatTime(row.time)}` : row[col.key])

  const typeRecords = RECORDS.filter((r) => type === 'all' || r.type === type)

  const today = todayIso()
  const counts = {
    today: typeRecords.filter((r) => r.date === today).length,
    month: typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const rows = typeRecords.filter((r) => {
    if (filters.fromDate && r.date < filters.fromDate) return false
    if (filters.toDate && r.date > filters.toDate) return false
    const q = filters.search.trim().toLowerCase()
    if (!q) return true
    return [r.ipdNo, r.mrNo, r.name, r.relative, r.panel, r.ward, r.bed].some((v) => v.toLowerCase().includes(q))
  })

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  /* ---------- Render helpers ---------- */
  const cellClass = (col) => {
    if (col.mono || col.dateTime) return `${styles.td} ${styles.mono}`
    if (col.strong) return `${styles.td} ${styles.name}`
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

      {/* ---------- Filters ---------- */}
      <section className={styles.card}>
        <div className={styles.typeRow}>
          <span className={styles.label}>{FILTER_TITLE}</span>
          <div className={styles.types}>
            {TYPES.map((t) => (
              <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                {icon(t.icon)}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.filterRow}>
          {FIELDS.map((f) => (
            <label key={f.name} className={styles.field}>
              <span className={styles.label}>{f.label}</span>
              <input className={`${styles.input} ${styles.inputMono}`} type="date" name={f.name} value={filters[f.name]} onChange={handleFilter} />
            </label>
          ))}
          <label className={styles.field}>
            <span className={styles.label}>{SEARCH_LABEL}</span>
            <input className={styles.input} type="text" name="search" value={filters.search} onChange={handleFilter} />
          </label>
        </div>
      </section>

      {/* ---------- Records table ---------- */}
      <section className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c.key} className={styles.th}>{c.label}</th>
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
                      <td key={c.key} className={cellClass(c)}>{cellText(c, r)}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className={styles.showing}>{rows.length ? TABLE.showing(1, rows.length, rows.length) : TABLE.showingNone}</p>
      </section>
    </div>
  )
}

export default DeskInformation
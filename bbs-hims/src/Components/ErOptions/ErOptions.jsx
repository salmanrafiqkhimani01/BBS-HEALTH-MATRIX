import { useState } from 'react'
import styles from './ErOptions.module.css'
import {
  PAGE,
  COUNTERS,
  COMPLAINS,
  CATASTROPHES,
  FILTER_TEXT,
  TYPES,
  EMPTY_FILTERS,
  TABLE,
  MONTHS,
  RECORDS,
  ICONS,
} from './ErOptionsData'

const ErOptions = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, from: todayIso(), to: todayIso() })
  const [type, setType] = useState(TYPES[0].key)

  /* ---------- Helpers ---------- */
  const formatDate = (iso) => {
    if (!iso) return '-'
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const cellText = (col, row) => {
    if (col.dateTime) return `${formatDate(row.date)} ${row.time}`
    if (col.date) return formatDate(row[col.key])
    return row[col.key] || '-'
  }

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.date === today).length,
    month: RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const rows = RECORDS.filter((r) => {
    if (filters.from && r.date < filters.from) return false
    if (filters.to && r.date > filters.to) return false
    if (filters.complain && r.complain !== filters.complain) return false
    if (filters.catastrophe && r.catastrophe !== filters.catastrophe) return false
    if (type !== 'all' && !r.tags.includes(type)) return false
    const q = filters.text.trim().toLowerCase()
    if (!q) return true
    return TABLE.columns.some((c) => cellText(c, r).toLowerCase().includes(q))
  })

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  /* ---------- Render helpers ---------- */
  const renderSelect = (name, label, options) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={`${styles.input} ${styles.select}`} name={name} value={filters[name]} onChange={handleFilter}>
        <option value="">{FILTER_TEXT.select}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  )

  const cellClass = (col) => {
    if (col.mono || col.date || col.dateTime) return `${styles.td} ${styles.mono}`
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
        <div className={styles.filterGrid}>
          <label className={styles.field}>
            <span className={styles.label}>{FILTER_TEXT.from}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={filters.from} onChange={handleFilter} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTER_TEXT.to}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={filters.to} onChange={handleFilter} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTER_TEXT.search}</span>
            <input className={styles.input} type="text" name="text" value={filters.text} onChange={handleFilter} />
          </label>
          {renderSelect('complain', FILTER_TEXT.complain, COMPLAINS)}

          <div className={styles.span2}>{renderSelect('catastrophe', FILTER_TEXT.catastrophe, CATASTROPHES)}</div>

          <div className={styles.typeBtns}>
            {TYPES.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`${styles.typeBtn} ${type === t.key ? styles.typeOn : ''}`}
                onClick={() => setType(t.key)}
                aria-pressed={type === t.key}
              >
                {t.label}
              </button>
            ))}
          </div>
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
      </section>
    </div>
  )
}

export default ErOptions
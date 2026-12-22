import { useState } from 'react'
import styles from './DeathReport.module.css'
import { PAGE, COUNTERS, FILTER_TEXT, SEARCH_KEYS, TABLE, MONTHS, RECORDS, ICONS } from './DeathReportData'

const DeathReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [filters, setFilters] = useState({ from: todayIso(), to: todayIso(), text: '' })

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const formatDate = (iso) => {
    if (!iso) return '-'
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const ageOf = (dob, onDate) => {
    if (!dob) return '-'
    const [by, bm, bd] = dob.split('-').map(Number)
    const [y, m, d] = onDate.split('-').map(Number)
    const years = y - by - (m < bm || (m === bm && d < bd) ? 1 : 0)
    return `${years} ${TABLE.years}`
  }

  const cellText = (col, row) => {
    if (col.date) return formatDate(row[col.key])
    if (col.age) return ageOf(row.dob, row.deathDate)
    return row[col.key] || '-'
  }

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.deathDate === today).length,
    month: RECORDS.filter((r) => r.deathDate.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.deathDate.slice(0, 4) === today.slice(0, 4)).length,
  }

  const rows = RECORDS.filter((r) => {
    if (filters.from && r.deathDate < filters.from) return false
    if (filters.to && r.deathDate > filters.to) return false
    const q = filters.text.trim().toLowerCase()
    if (!q) return true
    return SEARCH_KEYS.some((k) => String(r[k]).toLowerCase().includes(q))
  })

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const downloadExcel = () => {
    const quote = (v) => `"${String(v).replace(/"/g, '""')}"`
    const lines = [
      TABLE.columns.map((c) => quote(c.label)).join(','),
      ...rows.map((r) => TABLE.columns.map((c) => quote(cellText(c, r))).join(',')),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${FILTER_TEXT.fileName}-${filters.from}-to-${filters.to}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  /* ---------- Render helpers ---------- */
  const cellClass = (col) => {
    if (col.mono || col.date || col.age) return `${styles.td} ${styles.mono}`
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
        <div className={styles.filterRow}>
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
            <input
              className={styles.input}
              type="text"
              name="text"
              value={filters.text}
              onChange={handleFilter}
              placeholder={FILTER_TEXT.searchPlaceholder}
            />
          </label>

          <button type="button" className={styles.excelBtn} onClick={downloadExcel}>
            {icon('excel')}
            {FILTER_TEXT.excel}
          </button>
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

export default DeathReport
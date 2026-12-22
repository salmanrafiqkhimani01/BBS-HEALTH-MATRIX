import { useState } from 'react'
import styles from './ErRegistrationReport.module.css'
import { PAGE, COUNTERS, FIELDS, DEFAULT_TIMES, BUTTONS, TABLE, MONTHS, RECORDS, ICONS } from './ErRegistrationReportData'

const ErRegistrationReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [filters, setFilters] = useState({ ...DEFAULT_TIMES, fromDate: todayIso(), toDate: todayIso() })
  const [catastropheOnly, setCatastropheOnly] = useState(false)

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
    if (col.dateTime) return `${formatDate(row.date)} ${row.time}`
    if (col.date) return formatDate(row[col.key])
    if (col.age) return ageOf(row.dob, row.date)
    return row[col.key] || '-'
  }

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.date === today).length,
    month: RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const start = `${filters.fromDate || '0000-01-01'}T${filters.fromTime || '00:00'}`
  const end = `${filters.toDate || '9999-12-31'}T${filters.toTime || '23:59'}`

  const rows = RECORDS.filter((r) => {
    const at = `${r.date}T${r.time}`
    if (at < start || at > end) return false
    if (catastropheOnly && !r.catastrophe) return false
    return true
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
    link.download = `${BUTTONS.fileName}-${filters.fromDate}-to-${filters.toDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  /* ---------- Render helpers ---------- */
  const cellClass = (col) => {
    if (col.mono || col.date || col.dateTime || col.age) return `${styles.td} ${styles.mono}`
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
          {FIELDS.map((f) => (
            <label key={f.name} className={styles.field}>
              <span className={styles.label}>{f.label}</span>
              <input className={`${styles.input} ${styles.inputMono}`} type={f.type} name={f.name} value={filters[f.name]} onChange={handleFilter} />
            </label>
          ))}

          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.toggleBtn} ${catastropheOnly ? styles.toggleOn : ''}`}
              onClick={() => setCatastropheOnly((on) => !on)}
              aria-pressed={catastropheOnly}
            >
              {icon('alert')}
              {BUTTONS.catastrophe}
            </button>
            <button type="button" className={styles.printBtn} onClick={() => window.print()}>
              {icon('print')}
              {BUTTONS.print}
            </button>
            <button type="button" className={styles.excelBtn} onClick={downloadExcel}>
              {icon('excel')}
              {BUTTONS.excel}
            </button>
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

export default ErRegistrationReport
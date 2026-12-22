import { useEffect, useRef, useState } from 'react'
import styles from './ErSearch.module.css'
import { PAGE, COUNTERS, FILTER_TEXT, MODES, PRINT_MENU, MONTHS, RECORDS, ICONS } from './ErSearchData'

const ErSearch = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [mode, setMode] = useState(MODES[0].key)
  const [filters, setFilters] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [printOpen, setPrintOpen] = useState(false)
  const printRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (printRef.current && !printRef.current.contains(e.target)) setPrintOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const MENU_TONES = { pdf: styles.toneRed, excel: styles.toneGreen }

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

  const activeMode = MODES.find((m) => m.key === mode)
  const today = todayIso()
  const emergency = RECORDS.emergency
  const counts = {
    today: emergency.filter((r) => r.date === today).length,
    month: emergency.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: emergency.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const rows = RECORDS[mode]
    .filter((r) => {
      const date = r[activeMode.dateKey]
      return (!filters.from || date >= filters.from) && (!filters.to || date <= filters.to)
    })
    .filter((r) => {
      const q = filters.text.trim().toLowerCase()
      if (!q) return true
      return activeMode.columns.some((c) => cellText(c, r).toLowerCase().includes(q))
    })

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const downloadExcel = () => {
    const quote = (v) => `"${String(v).replace(/"/g, '""')}"`
    const lines = [
      activeMode.columns.map((c) => quote(c.label)).join(','),
      ...rows.map((r) => activeMode.columns.map((c) => quote(cellText(c, r))).join(',')),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${activeMode.fileName}-${filters.from}-to-${filters.to}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handlePrint = (key) => {
    setPrintOpen(false)
    if (key === 'excel') downloadExcel()
    else window.print()
  }

  /* ---------- Render helpers ---------- */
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

          <div className={styles.modeBtns}>
            {MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                className={`${styles.modeBtn} ${mode === m.key ? styles.modeOn : ''}`}
                onClick={() => setMode(m.key)}
                aria-pressed={mode === m.key}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className={styles.printWrap} ref={printRef}>
            <button
              type="button"
              className={`${styles.printBtn} ${printOpen ? styles.printOpen : ''}`}
              onClick={() => setPrintOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={printOpen}
              aria-label={FILTER_TEXT.print}
              title={FILTER_TEXT.print}
            >
              {icon('print')}
              <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={ICONS.chevDown} />
              </svg>
            </button>

            {printOpen && (
              <ul className={styles.printMenu} role="menu">
                {PRINT_MENU.map((p) => (
                  <li key={p.key} className={p.divider ? styles.menuDivider : ''}>
                    <button type="button" role="menuitem" className={styles.menuItem} onClick={() => handlePrint(p.key)}>
                      {icon(p.icon, `${styles.menuIcon} ${p.tone ? MENU_TONES[p.tone] : ''}`)}
                      {p.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Records table ---------- */}
      <section className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {activeMode.columns.map((c) => (
                  <th key={c.key} className={styles.th}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={activeMode.columns.length} className={styles.empty}>{activeMode.empty}</td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={styles.row}>
                    {activeMode.columns.map((c) => (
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

export default ErSearch
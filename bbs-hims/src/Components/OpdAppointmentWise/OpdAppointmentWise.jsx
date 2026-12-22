import { useEffect, useRef, useState } from 'react'
import styles from './OpdAppointmentWise.module.css'
import { PAGE, COUNTERS, FILTER_TEXT, DOCTORS, TABLE, MONTHS, APPOINTMENTS, ICONS } from './OpdAppointmentWiseData'

const OpdAppointmentWise = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [filters, setFilters] = useState({ from: todayIso(), to: todayIso(), doctor: '' })
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const comboRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (comboRef.current && !comboRef.current.contains(e.target)) setOpen(false)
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

  const formatDate = (iso) => {
    if (!iso) return '-'
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const cellText = (col, row) => (col.date ? formatDate(row[col.key]) : row[col.key] || '-')

  const rows = APPOINTMENTS.filter((a) => {
    if (filters.from && a.appDate < filters.from) return false
    if (filters.to && a.appDate > filters.to) return false
    return !filters.doctor || a.doctor === filters.doctor
  })

  const today = todayIso()
  const counts = {
    today: APPOINTMENTS.filter((a) => a.appDate === today).length,
    showing: rows.length,
  }

  const doctorOptions = [{ value: '', label: FILTER_TEXT.allDoctors }, ...DOCTORS.map((d) => ({ value: d, label: d }))]
  const matches = doctorOptions.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))
  const currentLabel = filters.doctor || FILTER_TEXT.allDoctors

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const chooseDoctor = (value) => {
    setFilters((prev) => ({ ...prev, doctor: value }))
    setOpen(false)
    setQuery('')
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
    if (col.mono || col.date) return `${styles.td} ${styles.mono}`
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

      {/* ---------- Filter ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('filter', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{FILTER_TEXT.title}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.filterRow}>
            <label className={styles.field}>
              <span className={styles.label}>{FILTER_TEXT.from}</span>
              <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={filters.from} onChange={handleFilter} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{FILTER_TEXT.to}</span>
              <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={filters.to} onChange={handleFilter} />
            </label>

            <div className={styles.field}>
              <span className={styles.label}>{FILTER_TEXT.doctors}</span>
              <div className={styles.combo} ref={comboRef}>
                <button
                  type="button"
                  className={`${styles.comboBtn} ${open ? styles.comboOpen : ''}`}
                  onClick={() => {
                    setOpen((o) => !o)
                    setQuery('')
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={open}
                >
                  <span className={styles.comboValue}>{currentLabel}</span>
                  <svg className={`${styles.chev} ${open ? styles.chevUp : ''}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={ICONS.chevDown} />
                  </svg>
                </button>

                {open && (
                  <div className={styles.menu}>
                    <input
                      className={styles.menuSearch}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
                      placeholder={FILTER_TEXT.search}
                      aria-label={`${FILTER_TEXT.search} ${FILTER_TEXT.doctors}`}
                      autoFocus
                    />
                    <ul className={styles.menuList} role="listbox">
                      {matches.length === 0 ? (
                        <li className={styles.noMatch}>{FILTER_TEXT.noMatch}</li>
                      ) : (
                        matches.map((o) => (
                          <li key={o.label}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={o.value === filters.doctor}
                              className={`${styles.option} ${o.value === filters.doctor ? styles.optionActive : ''}`}
                              onClick={() => chooseDoctor(o.value)}
                            >
                              {o.label}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <button type="button" className={styles.excelBtn} onClick={downloadExcel}>
              {icon('excel')}
              {FILTER_TEXT.excel}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Appointments table ---------- */}
      <section className={styles.card}>
        <div className={styles.tableBody}>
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
        </div>
      </section>
    </div>
  )
}

export default OpdAppointmentWise
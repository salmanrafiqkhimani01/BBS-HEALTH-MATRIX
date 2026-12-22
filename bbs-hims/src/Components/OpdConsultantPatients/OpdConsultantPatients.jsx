import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './OpdConsultantPatients.module.css'
import { PAGE, COUNTERS, FILTER_TEXT, TABLE, EMR_PATH, DIALOG_TEXT, MONTHS, RECORDS, ICONS } from './OpdConsultantPatientsData'

const OpdConsultantPatients = () => {
  const navigate = useNavigate()
  const pad = (n) => String(n).padStart(2, '0')
  const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = toIso(new Date())

  const [records, setRecords] = useState(RECORDS)
  const [filters, setFilters] = useState({ from: todayIso, to: todayIso, search: '' })
  const [dialog, setDialog] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const formatDate = (iso) => {
    if (!iso) return ''
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const cellText = (col, r) => {
    if (col.key === 'dateTime') return `${formatDate(r.date)} ${r.time}`
    if (col.date) return formatDate(r[col.key]) || '-'
    return r[col.key] || '-'
  }

  const rows = records.filter((r) => {
    if (filters.from && r.date < filters.from) return false
    if (filters.to && r.date > filters.to) return false
    const q = filters.search.trim().toLowerCase()
    if (!q) return true
    return [r.opdNo, r.mrNo, r.name, r.phone, r.address, r.service].some((v) => v.toLowerCase().includes(q))
  })

  const counts = {
    today: records.filter((r) => r.date === todayIso).length,
    showing: rows.length,
  }

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const confirmClear = () => {
    setRecords((prev) => prev.filter((r) => r.id !== dialog.id))
    setDialog(null)
  }

  const openEmr = (r) => navigate(EMR_PATH, { state: { patient: r } })

  /* ---------- Render helpers ---------- */
  const renderCell = (col, r) => {
    if (col.key === 'clear') {
      return (
        <td key={col.key} className={styles.td}>
          <button type="button" className={styles.clearBtn} onClick={() => setDialog({ id: r.id, name: r.name })}>
            {icon('clear')}
            {TABLE.clearBtn}
          </button>
        </td>
      )
    }
    if (col.key === 'emr') {
      return (
        <td key={col.key} className={styles.td}>
          <button type="button" className={styles.emrBtn} onClick={() => openEmr(r)}>
            {icon('emr')}
            {TABLE.emrBtn}
          </button>
        </td>
      )
    }
    let cls = styles.td
    if (col.mono || col.date) cls = `${styles.td} ${styles.mono}`
    if (col.strong) cls = `${styles.td} ${styles.name}`
    return <td key={col.key} className={cls}>{cellText(col, r)}</td>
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
            <label className={styles.field}>
              <span className={styles.label}>{FILTER_TEXT.search}</span>
              <input className={styles.input} type="text" name="search" value={filters.search} onChange={handleFilter} />
            </label>
          </div>
        </div>
      </section>

      {/* ---------- Records table ---------- */}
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
                      {TABLE.columns.map((c) => renderCell(c, r))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------- Are you sure popup ---------- */}
      {dialog && (
        <div className={styles.overlay}>
          <div className={styles.dialog} role="alertdialog" aria-modal="true">
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>{DIALOG_TEXT.title}</h3>
            <p className={styles.dialogText}>{DIALOG_TEXT.message}</p>

            <div className={styles.dialogName}>
              <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
              <span className={styles.dialogNameValue}>{dialog.name}</span>
            </div>

            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={confirmClear}>
                {DIALOG_TEXT.yes}
              </button>
              <button type="button" className={styles.noBtn} onClick={() => setDialog(null)}>
                {DIALOG_TEXT.no}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdConsultantPatients
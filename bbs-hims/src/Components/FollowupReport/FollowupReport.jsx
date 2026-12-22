import { useState } from 'react'
import styles from './FollowupReport.module.css'
import { PAGE, COUNTERS, FORM_TITLE, LOOKUP, TABLE, SEARCH, TOAST, MONTHS, PATIENTS, RECORDS, ICONS } from './FollowupReportData'

const FollowupReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [mrNo, setMrNo] = useState('')
  const [rows, setRows] = useState([])
  const [popup, setPopup] = useState(false)
  const [filters, setFilters] = useState({ fromDate: todayIso(), toDate: todayIso(), text: '' })
  const [toast, setToast] = useState(null)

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

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.date === today).length,
    month: RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const cellText = (col, row, i) => {
    if (col.key === 'sNo') return i + 1
    if (col.date) return formatDate(row.date)
    return row[col.key]
  }

  const cellClass = (col) => {
    if (col.mono || col.date) return `${styles.td} ${styles.mono}`
    if (col.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  /* Patients in the popup: registered between the dates and matching the search text */
  const q = filters.text.trim().toLowerCase()
  const popupRows = PATIENTS.filter((p) => {
    if (p.regDate < filters.fromDate || p.regDate > filters.toDate) return false
    if (!q) return true
    return [p.mrNo, p.name, p.relative, p.cnic, p.phone].some((v) => v.toLowerCase().includes(q))
  })

  /* ---------- Handlers ---------- */
  const loadRecords = (value) => {
    const list = RECORDS.filter((r) => r.mrNo === value.trim())
    setRows(list)
    showToast(list.length ? TOAST.found : TOAST.notFound)
  }

  /* Search button: loads the typed M.R.No, or opens the popup when the box is empty */
  const lookup = () => {
    if (mrNo.trim()) loadRecords(mrNo)
    else setPopup(true)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') lookup()
  }

  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const pickPatient = (p) => {
    setMrNo(p.mrNo)
    setPopup(false)
    loadRecords(p.mrNo)
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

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

      {/* ---------- Patient Follow-up Records ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('followup', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>

          <label className={styles.lookup}>
            <span className={styles.lookupLabel}>{LOOKUP.label}</span>
            <span className={styles.lookupBox}>
              <input className={styles.lookupInput} type="text" value={mrNo} placeholder={LOOKUP.placeholder} onChange={(e) => setMrNo(e.target.value)} onKeyDown={handleKey} />
              <button type="button" className={styles.lookupBtn} onClick={() => setPopup(true)} aria-label={LOOKUP.search}>
                {icon('search')}
              </button>
            </span>
          </label>
        </div>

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
                rows.map((r, i) => (
                  <tr key={r.id} className={styles.row}>
                    {TABLE.columns.map((c) => (
                      <td key={c.key} className={cellClass(c)}>{cellText(c, r, i)}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Search M.R.No popup ---------- */}
      {popup && (
        <div className={styles.overlay} onClick={() => setPopup(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{SEARCH.title}</h3>
              <button type="button" className={styles.closeBtn} onClick={() => setPopup(false)} aria-label={SEARCH.close}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalFilters}>
              {SEARCH.fields.map((f) => (
                <label key={f.name} className={styles.field}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={`${styles.input} ${f.type === 'date' ? styles.inputMono : ''}`} type={f.type} name={f.name} value={filters[f.name]} onChange={handleFilter} autoFocus={f.type === 'text'} />
                </label>
              ))}
            </div>

            <div className={`${styles.tableWrap} ${styles.modalTable}`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {SEARCH.columns.map((c) => (
                      <th key={c.key} className={styles.th}>{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {popupRows.length === 0 ? (
                    <tr>
                      <td colSpan={SEARCH.columns.length} className={`${styles.empty} ${styles.center}`}>{SEARCH.empty}</td>
                    </tr>
                  ) : (
                    popupRows.map((p) => (
                      <tr key={p.mrNo} className={styles.row}>
                        {SEARCH.columns.map((c) => (
                          <td key={c.key} className={cellClass(c)}>
                            {c.key === 'action' ? (
                              <button type="button" className={styles.selectBtn} onClick={() => pickPatient(p)}>
                                {icon('check')}
                                {SEARCH.select}
                              </button>
                            ) : (
                              p[c.key]
                            )}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.modalFoot}>{SEARCH.footer}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FollowupReport
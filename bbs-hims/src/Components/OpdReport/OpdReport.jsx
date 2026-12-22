import { useState } from 'react'
import styles from './OpdReport.module.css'
import { PAGE, COUNTERS, TYPES, FILTER_TITLE, FIELDS, DEFAULT_TIMES, SEARCH_LABEL, BUTTONS, TABLE, SLIP, VITALS, FOOTER, CURRENCY, MONTHS, RECORDS, ICONS } from './OpdReportData'

const OpdReport = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [filters, setFilters] = useState({ ...DEFAULT_TIMES, fromDate: todayIso(), toDate: todayIso(), search: '' })
  const [popup, setPopup] = useState(null) // { kind: 'slip' | 'vitals', row }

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

  const cellText = (col, row) => {
    if (col.dateTime) return `${formatDate(row.date)} ${row.time}`
    if (col.date) return row[col.key] ? formatDate(row[col.key]) : '-'
    return row[col.key] || '-'
  }

  const typeRecords = RECORDS.filter((r) => type === 'all' || r.type === type)

  const today = todayIso()
  const counts = {
    today: typeRecords.filter((r) => r.date === today).length,
    month: typeRecords.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: typeRecords.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const start = `${filters.fromDate || '0000-01-01'}T${filters.fromTime || '00:00'}`
  const end = `${filters.toDate || '9999-12-31'}T${filters.toTime || '23:59'}`

  const rows = typeRecords.filter((r) => {
    const at = `${r.date}T${r.time}`
    if (at < start || at > end) return false
    const q = filters.search.trim().toLowerCase()
    if (!q) return true
    return [r.opdNo, r.mrNo, r.name, r.phone, r.address, r.department].some((v) => v.toLowerCase().includes(q))
  })

  const dataCols = TABLE.columns.filter((c) => !c.action)

  /* ---------- Handlers ---------- */
  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const downloadExcel = () => {
    const quote = (v) => `"${String(v).replace(/"/g, '""')}"`
    const lines = [
      dataCols.map((c) => quote(c.label)).join(','),
      ...rows.map((r) => dataCols.map((c) => quote(cellText(c, r))).join(',')),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${BUTTONS.fileName}-${type}-${filters.fromDate}-to-${filters.toDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const printPage = () => window.print()

  /* ---------- Render helpers ---------- */
  const cellClass = (col) => {
    if (col.mono || col.dateTime || col.date) return `${styles.td} ${styles.mono}`
    if (col.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  const popupRow = popup && popup.row
  const popupVitals = popupRow && popupRow.vitals ? VITALS.fields.filter((f) => popupRow.vitals[f.key]) : []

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
              <input className={`${styles.input} ${styles.inputMono}`} type={f.type} name={f.name} value={filters[f.name]} onChange={handleFilter} />
            </label>
          ))}
          <label className={styles.field}>
            <span className={styles.label}>{SEARCH_LABEL}</span>
            <input className={styles.input} type="text" name="search" value={filters.search} onChange={handleFilter} />
          </label>

          <div className={styles.btnGroup}>
            <button type="button" className={styles.printBtn} onClick={printPage}>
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
                      <td key={c.key} className={cellClass(c)}>
                        {c.action ? (
                          <button type="button" className={c.action === 'slip' ? styles.slipBtn : styles.vitalBtn} onClick={() => setPopup({ kind: c.action, row: r })}>
                            {icon(c.action === 'slip' ? 'slip' : 'heart')}
                            {BUTTONS[c.action]}
                          </button>
                        ) : (
                          cellText(c, r)
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Duplicate Slip / Vital Report popup ---------- */}
      {popup && (
        <div className={styles.overlay} onClick={() => setPopup(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h2 className={styles.modalTitle}>{popup.kind === 'slip' ? SLIP.title : VITALS.title}</h2>
              <button type="button" className={styles.modalClose} onClick={() => setPopup(null)} aria-label={SLIP.close}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.slipHead}>
                <span className={styles.slipHospital}>{SLIP.hospital}</span>
                <span className={styles.slipSub}>{popup.kind === 'slip' ? SLIP.subtitle : VITALS.title.toUpperCase()}</span>
                {popup.kind === 'slip' && <span className={styles.stamp}>{SLIP.stamp}</span>}
              </div>

              {popup.kind === 'slip' ? (
                <>
                  <div className={styles.infoGrid}>
                    {SLIP.fields.map((f) => (
                      <div key={f.key} className={styles.infoItem}>
                        <span className={styles.label}>{f.label}</span>
                        <span className={styles.infoValue}>{f.key === 'dateTime' ? cellText({ dateTime: true }, popupRow) : popupRow[f.key] || '-'}</span>
                      </div>
                    ))}
                  </div>
                  <div className={styles.feeBox}>
                    <span>{SLIP.feeLabel}</span>
                    <strong>{`${CURRENCY} ${popupRow.fee.toLocaleString()}`}</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.vitalPatient}>
                    <strong>{popupRow.name}</strong>
                    <span className={styles.mono}>{`${popupRow.opdNo} · ${popupRow.mrNo} · ${cellText({ dateTime: true }, popupRow)}`}</span>
                  </div>
                  {popupVitals.length === 0 ? (
                    <p className={styles.empty}>{VITALS.empty}</p>
                  ) : (
                    <div className={styles.vitalGrid}>
                      {popupVitals.map((f) => (
                        <div key={f.key} className={styles.vitalItem}>
                          <span className={styles.label}>{f.label}</span>
                          <span className={styles.vitalValue}>
                            {popupRow.vitals[f.key]}
                            <small className={styles.vitalUnit}>{f.unit}</small>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              <div className={styles.modalActions}>
                <button type="button" className={styles.ghostBtn} onClick={() => setPopup(null)}>{SLIP.close}</button>
                <button type="button" className={styles.printBtn} onClick={printPage}>
                  {icon('print')}
                  {SLIP.print}
                </button>
              </div>
            </div>

            <p className={styles.modalFoot}>{FOOTER}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdReport
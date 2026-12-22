import { useState } from 'react'
import styles from './PatientPortal.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  MODES,
  DEPARTMENTS,
  FIELDS,
  EMPTY_FILTERS,
  TABLE_TEXT,
  RECORDS,
  ICONS,
} from './PatientPortalData'

const PatientPortal = () => {
  const [mode, setMode] = useState(MODES[0].key)
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [selectedId, setSelectedId] = useState(null)

  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const activeMode = MODES.find((m) => m.key === mode)
  const fields = FIELDS.filter((f) => !f.testOnly || mode === 'testTrack')

  const has = (value, text) => !text.trim() || String(value).toLowerCase().includes(text.trim().toLowerCase())
  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${Number(d)}-${m}-${y}`
  }

  const visible = RECORDS.filter((r) => {
    if (filters.from && r.date < filters.from) return false
    if (filters.to && r.date > filters.to) return false
    if (department !== 'All' && r.department !== department) return false
    if (mode === 'testTrack' && filters.test && r.test !== filters.test) return false
    return has(r.mrNo, filters.mrNo) && has(r.ipdNo, filters.admNo) && has(r.name, filters.name)
  })

  const counts = { total: RECORDS.length, showing: visible.length }

  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const changeMode = (key) => {
    setMode(key)
    if (key !== 'testTrack') setFilters((prev) => ({ ...prev, test: '' }))
  }

  const handleClear = () => {
    setFilters(EMPTY_FILTERS)
    setDepartment(DEPARTMENTS[0])
    setSelectedId(null)
  }

  const renderField = (f) => (
    <label key={f.name} className={styles.field}>
      <span className={styles.label}>{f.label}</span>
      {f.type === 'select' ? (
        <select className={`${styles.input} ${styles.select}`} name={f.name} value={filters[f.name]} onChange={handleFilter}>
          <option value="">{f.placeholder}</option>
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          className={`${styles.input} ${f.type === 'date' ? styles.inputMono : ''}`}
          type={f.type}
          name={f.name}
          value={filters[f.name]}
          onChange={handleFilter}
        />
      )}
    </label>
  )

  return (
    <div className={styles.page}>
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

      <div className={styles.layout}>
        {/* ---------- Search card ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('search', styles.cardIcon)}
            <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          </div>

          <form className={styles.cardBody} onSubmit={(e) => e.preventDefault()}>
            <div className={styles.toggleRow}>
              {MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={`${styles.toggleBtn} ${mode === m.key ? styles.toggleOn : ''}`}
                  onClick={() => changeMode(m.key)}
                  aria-pressed={mode === m.key}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className={styles.grid2}>{fields.map((f) => renderField(f))}</div>

            <div className={styles.toggleRow}>
              {DEPARTMENTS.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`${styles.chip} ${department === d ? styles.chipOn : ''}`}
                  onClick={() => setDepartment(d)}
                  aria-pressed={department === d}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className={styles.actions}>
              <button type="submit" className={styles.saveBtn}>
                {icon('search')}
                {FORM_TEXT.search}
              </button>
              <button type="button" className={styles.clearBtn} onClick={() => window.print()}>
                {icon('print')}
                {FORM_TEXT.print}
              </button>
              <button type="button" className={styles.clearBtn} onClick={handleClear}>
                {icon('refresh')}
                {FORM_TEXT.clear}
              </button>
            </div>
          </form>
        </section>

        {/* ---------- Results card ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('table', styles.cardIcon)}
            <h2 className={styles.cardTitle}>{activeMode.title}</h2>
            <span className={styles.recordsHint}>
              {visible.length} {TABLE_TEXT.hint}
            </span>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {TABLE_TEXT.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 ? (
                    <tr>
                      <td colSpan={TABLE_TEXT.columns.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                    </tr>
                  ) : (
                    visible.map((r) => (
                      <tr
                        key={r.id}
                        className={`${styles.row} ${selectedId === r.id ? styles.rowOn : ''}`}
                        onClick={() => setSelectedId(r.id)}
                      >
                        <td className={`${styles.td} ${styles.mono}`}>{r.mrNo}</td>
                        <td className={`${styles.td} ${styles.mono}`}>{r.ipdNo}</td>
                        <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                        <td className={styles.td}>{r.relative}</td>
                        <td className={`${styles.td} ${styles.mono}`}>{formatDate(r.date)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default PatientPortal
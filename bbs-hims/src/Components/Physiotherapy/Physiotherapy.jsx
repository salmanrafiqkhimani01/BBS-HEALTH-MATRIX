import { useEffect, useRef, useState } from 'react'
import styles from './Physiotherapy.module.css'
import {
  PAGE,
  COUNTERS,
  PATIENT_TEXT,
  PATIENT_INFO,
  FORM_TEXT,
  SECTIONS,
  LIGAMENTS,
  TABLES,
  TREATMENT,
  ROM,
  MOVEMENTS,
  ROM_SCALES,
  POPUP,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  SAVED,
  ICONS,
} from './PhysiotherapyData'

const Physiotherapy = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = toIso(new Date())

  /* One empty row for a table (selects without a placeholder start on their first option) */
  const emptyRow = (tableKey) =>
    TABLES[tableKey].reduce((row, c) => ({ ...row, [c.key]: c.options && !c.placeholder ? c.options[0] : '' }), {})
  const freshTables = () => Object.keys(TABLES).reduce((all, k) => ({ ...all, [k]: [emptyRow(k)] }), {})

  const [patient, setPatient] = useState(null)
  const [open, setOpen] = useState([])
  const [tables, setTables] = useState(freshTables)
  const [rom, setRom] = useState({})
  const [saved, setSaved] = useState(SAVED)
  const [popupOpen, setPopupOpen] = useState(false)
  const [popupFilters, setPopupFilters] = useState({ from: todayIso, to: todayIso, search: '' })
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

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

  const withDateTime = (p) => ({ ...p, dateTime: `${formatDate(p.date)} ${p.time}` })

  const counts = {
    today: saved.filter((s) => s.date === todayIso).length,
    month: saved.filter((s) => s.date.slice(0, 7) === todayIso.slice(0, 7)).length,
    year: saved.filter((s) => s.date.slice(0, 4) === todayIso.slice(0, 4)).length,
  }

  /* ---------- Handlers ---------- */
  const toggleSection = (key) => setOpen((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))

  const addRow = (tableKey) => setTables((prev) => ({ ...prev, [tableKey]: [...prev[tableKey], emptyRow(tableKey)] }))

  const removeRow = (tableKey, index) => setTables((prev) => ({ ...prev, [tableKey]: prev[tableKey].filter((_, i) => i !== index) }))

  const changeCell = (tableKey, index, field, value) =>
    setTables((prev) => ({ ...prev, [tableKey]: prev[tableKey].map((r, i) => (i === index ? { ...r, [field]: value } : r)) }))

  const clearForm = () => {
    setTables(freshTables())
    setRom({})
  }

  const popupRows = PATIENTS.map(withDateTime).filter((p) => {
    if (popupFilters.from && p.date < popupFilters.from) return false
    if (popupFilters.to && p.date > popupFilters.to) return false
    const q = popupFilters.search.trim().toLowerCase()
    if (!q) return true
    return [p.opdNo, p.mrNo, p.name, p.service, p.contact].some((v) => v.toLowerCase().includes(q))
  })

  const openPopup = () => {
    setPopupFilters({ from: todayIso, to: todayIso, search: '' })
    setPopupOpen(true)
  }

  const handlePopupFilter = (e) => {
    const { name, value } = e.target
    setPopupFilters((prev) => ({ ...prev, [name]: value }))
  }

  const choosePatient = (p) => {
    setPatient(p)
    clearForm()
    setPopupOpen(false)
  }

  const askSave = () => {
    if (!patient) {
      setDialog({ kind: 'alert' })
      return
    }
    setDialog({ kind: 'save' })
  }

  const confirmSave = () => {
    setSaved((prev) => [...prev, { id: prev.length + 1, date: todayIso }])
    clearForm()
    setDialog(null)
    clearTimeout(toastTimer.current)
    setToast(DIALOG_TEXT.savedToast)
    toastTimer.current = setTimeout(() => setToast(''), 2500)
  }

  /* ---------- Render helpers ---------- */
  const renderCellInput = (tableKey, col, row, index) => {
    const value = row[col.key]
    const onChange = (e) => changeCell(tableKey, index, col.key, e.target.value)
    if (col.options) {
      return (
        <select className={`${styles.input} ${styles.select} ${value ? '' : styles.selectEmpty}`} value={value} onChange={onChange} aria-label={col.label}>
          {col.placeholder && <option value="">{col.placeholder}</option>}
          {col.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }
    return (
      <input
        className={styles.input}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={col.hint}
        list={col.list ? `physio-${col.list}` : undefined}
        aria-label={col.label}
      />
    )
  }

  const renderRowTable = (tableKey) => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {TABLES[tableKey].map((c) => (
              <th key={c.key} className={`${styles.th} ${c.wide ? styles.wide : ''}`}>{c.label}</th>
            ))}
            <th className={`${styles.th} ${styles.actionCol}`}>+</th>
          </tr>
        </thead>
        <tbody>
          {tables[tableKey].map((row, i) => (
            <tr key={i}>
              {TABLES[tableKey].map((c) => (
                <td key={c.key} className={styles.td}>{renderCellInput(tableKey, c, row, i)}</td>
              ))}
              <td className={`${styles.td} ${styles.actionCol}`}>
                {i === 0 ? (
                  <button type="button" className={styles.addBtn} onClick={() => addRow(tableKey)} aria-label={FORM_TEXT.add} title={FORM_TEXT.add}>
                    {icon('plus')}
                  </button>
                ) : (
                  <button type="button" className={styles.removeBtn} onClick={() => removeRow(tableKey, i)} aria-label={FORM_TEXT.remove} title={FORM_TEXT.remove}>
                    {icon('trash')}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const renderSectionBody = (key) => {
    if (key === 'vitals') return renderRowTable('vitals')
    if (key === 'symptoms') return renderRowTable('symptoms')
    if (key === 'ligament') {
      return (
        <div className={styles.ligamentGrid}>
          <div className={styles.block}>
            <h4 className={styles.blockTitle}>{FORM_TEXT.romTitle}</h4>
            <div className={`${styles.tableWrap} ${styles.romWrap}`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>{ROM.movement}</th>
                    <th className={styles.th}>{ROM.scale}</th>
                  </tr>
                </thead>
                <tbody>
                  {MOVEMENTS.map((m) => (
                    <tr key={m} className={styles.romRow}>
                      <td className={`${styles.td} ${styles.romLabel}`}>{m}</td>
                      <td className={styles.td}>
                        <select
                          className={`${styles.input} ${styles.select} ${rom[m] ? '' : styles.selectEmpty}`}
                          value={rom[m] || ''}
                          onChange={(e) => setRom((prev) => ({ ...prev, [m]: e.target.value }))}
                          aria-label={m}
                        >
                          <option value="">{ROM.placeholder}</option>
                          {ROM_SCALES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className={styles.block}>
            <h4 className={styles.blockTitle}>{FORM_TEXT.ligamentTitle}</h4>
            {renderRowTable('ligaments')}
            <datalist id="physio-ligaments">
              {LIGAMENTS.map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
          </div>
        </div>
      )
    }
    return (
      <div className={styles.treatmentGrid}>
        {TREATMENT.map((t) => (
          <div key={t.key} className={styles.block}>
            <h4 className={styles.blockTitle}>{t.title}</h4>
            {renderRowTable(t.key)}
          </div>
        ))}
      </div>
    )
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

      {/* ---------- Patient card ---------- */}
      <section className={styles.patientCard}>
        <button type="button" className={styles.avatar} onClick={openPopup} aria-label={PATIENT_TEXT.openSearch} title={PATIENT_TEXT.openSearch}>
          {icon(patient ? 'user' : 'userPlus', styles.avatarIcon)}
        </button>

        <div className={styles.patientMain}>
          <div className={styles.patientTop}>
            <h2 className={styles.patientName}>
              {patient ? patient.name : PATIENT_TEXT.empty}
              <span className={styles.patientSub}>{patient ? patient.relation : PATIENT_TEXT.empty}</span>
            </h2>
            <div className={styles.pills}>
              <button type="button" className={styles.pillMr} onClick={openPopup}>
                {patient ? patient.mrNo : PATIENT_TEXT.mrEmpty}
              </button>
              <button type="button" className={styles.pillOpd} onClick={openPopup}>
                {patient ? patient.opdNo : PATIENT_TEXT.opdEmpty}
              </button>
            </div>
          </div>

          <div className={styles.patientInfo}>
            {PATIENT_INFO.map((info) => (
              <span key={info.key} className={styles.infoItem}>
                {icon(info.icon, styles.infoIcon)}
                {(patient && withDateTime(patient)[info.key]) || PATIENT_TEXT.empty}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Sections ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('activity', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
        </div>

        <div className={styles.cardBody}>
          {SECTIONS.map((s) => {
            const isOpen = open.includes(s.key)
            return (
              <div key={s.key} className={`${styles.section} ${isOpen ? styles.sectionOpen : ''}`}>
                <button type="button" className={styles.sectionHead} onClick={() => toggleSection(s.key)} aria-expanded={isOpen}>
                  {icon(s.icon, styles.sectionIcon)}
                  <span className={styles.sectionLabel}>{s.label}</span>
                  {icon('chevDown', `${styles.chev} ${isOpen ? styles.chevUp : ''}`)}
                </button>
                {isOpen && <div className={styles.sectionBody}>{renderSectionBody(s.key)}</div>}
              </div>
            )
          })}

          <div className={styles.actions}>
            <button type="button" className={styles.saveBtn} onClick={askSave}>
              {icon('save')}
              {FORM_TEXT.saveAll}
            </button>
            <button type="button" className={styles.clearBtn} onClick={clearForm}>
              {FORM_TEXT.clear}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Message (top right) ---------- */}
      {toast && (
        <div className={styles.toast} role="status">
          <span className={styles.toastIcon}>{icon('check', styles.iconSvg)}</span>
          {toast}
        </div>
      )}

      {/* ---------- Search OPD Patient popup ---------- */}
      {popupOpen && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true" aria-label={POPUP.title}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{POPUP.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setPopupOpen(false)} aria-label={POPUP.close}>
                {icon('close', styles.iconSvg)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalFilters}>
                <label className={styles.field}>
                  <span className={styles.label}>{POPUP.from}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={popupFilters.from} onChange={handlePopupFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{POPUP.to}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={popupFilters.to} onChange={handlePopupFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{POPUP.search}</span>
                  <input className={styles.input} type="text" name="search" value={popupFilters.search} onChange={handlePopupFilter} />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {POPUP.columns.map((c) => (
                        <th key={c.key} className={styles.th}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {popupRows.length === 0 ? (
                      <tr>
                        <td colSpan={POPUP.columns.length} className={styles.empty}>{POPUP.empty}</td>
                      </tr>
                    ) : (
                      popupRows.map((p) => (
                        <tr key={p.id} className={styles.row}>
                          {POPUP.columns.map((c) => (
                            <td key={c.key} className={styles.td}>
                              {c.key === 'action' ? (
                                <button type="button" className={styles.selectBtn} onClick={() => choosePatient(p)} aria-label={POPUP.select}>
                                  {icon('check', styles.iconSvg)}
                                </button>
                              ) : (
                                p[c.key] || '-'
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{POPUP.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Required / Are you sure popup ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`}>
          <div className={styles.dialog} role="alertdialog" aria-modal="true">
            <div className={styles.alertBig}>!</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}</h3>
            <p className={styles.dialogText}>{dialog.kind === 'alert' ? DIALOG_TEXT.noPatient : DIALOG_TEXT.saveMsg}</p>

            {dialog.kind !== 'alert' && (
              <div className={styles.dialogName}>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                <span className={styles.dialogNameValue}>{patient.name}</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              {dialog.kind === 'alert' ? (
                <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                  {DIALOG_TEXT.ok}
                </button>
              ) : (
                <>
                  <button type="button" className={styles.yesBtn} onClick={confirmSave}>
                    {DIALOG_TEXT.yes}
                  </button>
                  <button type="button" className={styles.noBtn} onClick={() => setDialog(null)}>
                    {DIALOG_TEXT.no}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Physiotherapy
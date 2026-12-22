import { useEffect, useRef, useState } from 'react'
import styles from './DoctorAssesment.module.css'
import {
  PAGE,
  ENCOUNTER,
  VITALS,
  TOP_FIELDS,
  TABS,
  DISPOSITIONS,
  DISPOSITION_TEXT,
  CHECKLIST,
  PREVIOUS,
  BAR_TEXT,
  EMPTY_FORM,
  ER_MODAL,
  DIALOG_TEXT,
  MONTHS,
  ER_PATIENTS,
  ICONS,
} from './DoctorAssesmentData'

const DoctorAssesment = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [patient, setPatient] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [tab, setTab] = useState(TABS[0].key)
  const [saved, setSaved] = useState({})
  const [modalOpen, setModalOpen] = useState(false)
  const [erSearch, setErSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null)
  const comboRefs = useRef({})

  useEffect(() => {
    const handleOutside = (e) => {
      const box = comboRefs.current[openKey]
      if (openKey && box && !box.contains(e.target)) setOpenKey(null)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [openKey])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const LINE_TONES = { coral: styles.lineCoral, amber: styles.lineAmber, navy: styles.lineNavy, green: styles.lineGreen }
  const DISPO_TONES = {
    toneStone: styles.toneStone,
    toneNavy: styles.toneNavy,
    toneGreen: styles.toneGreen,
    toneCoral: styles.toneCoral,
    toneDark: styles.toneDark,
  }

  const formatDate = (iso) => {
    if (!iso) return ''
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const dash = (v) => (v === undefined || v === null || v === '' ? '-' : v)

  const encounterValue = (key) => {
    if (!patient) return ''
    if (key === 'ageGender') return `${patient.age} / ${patient.gender}`
    if (key === 'erDate') return `${formatDate(patient.date)} ${patient.time}`
    if (key === 'phoneCnic') return `${patient.phone} / ${patient.cnic || '-'}`
    return patient[key]
  }

  const vitals = patient && patient.vitals ? patient.vitals : null
  const activeTab = TABS.find((t) => t.key === tab)
  const activeDispo = DISPOSITIONS.find((d) => d.key === form.disposition)
  const previousRows = patient ? [...(saved[patient.erNo] || []), ...patient.previous] : []

  const erRows = ER_PATIENTS.filter(
    (p) => (!erSearch.from || p.date >= erSearch.from) && (!erSearch.to || p.date <= erSearch.to)
  ).filter((p) => {
    const q = erSearch.text.trim().toLowerCase()
    if (!q) return true
    return [p.erNo, p.mrNo, p.name, p.relative, p.phone, p.complaint, p.address].some((v) => String(v).toLowerCase().includes(q))
  })

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleErSearch = (e) => {
    const { name, value } = e.target
    setErSearch((prev) => ({ ...prev, [name]: value }))
  }

  const openModal = () => {
    setErSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModalOpen(true)
  }

  const selectPatient = (p) => {
    setPatient(p)
    setForm(EMPTY_FORM)
    setModalOpen(false)
  }

  const handleNew = () => {
    setPatient(null)
    setForm(EMPTY_FORM)
    setTab(TABS[0].key)
    setOpenKey(null)
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setOpenKey(null)
  }

  const toggleCombo = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const chooseCombo = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setOpenKey(null)
    setQuery('')
  }

  /* ---------- Save Draft / Finalize ---------- */
  const handleSave = (status) => {
    if (!patient) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noPatient })
      return
    }

    if (status === DIALOG_TEXT.final) {
      const checks = [
        ...TOP_FIELDS.filter((f) => f.required).map((f) => ({ key: f.name, label: f.label, tab: null })),
        ...TABS.filter((t) => t.fields).flatMap((t) =>
          t.fields.filter((f) => f.required).map((f) => ({ key: f.name, label: f.label, tab: t.key }))
        ),
      ]
      const missing = checks.find((c) => !String(form[c.key]).trim())
      if (missing) {
        if (missing.tab) setTab(missing.tab)
        setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
        return
      }
    }

    setDialog({ kind: 'save', status, name: `${patient.name} (${patient.erNo})` })
  }

  const handleConfirm = () => {
    const d = new Date()
    const total = ER_PATIENTS.reduce((sum, p) => sum + p.previous.length, 0) + Object.values(saved).flat().length
    const entry = {
      id: `DA-${String(total + 1).padStart(4, '0')}`,
      dateTime: `${todayIso()} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
      type: form.assessmentType,
      diagnosis: form.primaryDiagnosis,
      condition: form.condition,
      disposition: activeDispo ? activeDispo.label : '',
      status: dialog.status,
      signedBy: form.doctor,
    }
    setSaved((prev) => ({ ...prev, [patient.erNo]: [entry, ...(prev[patient.erNo] || [])] }))
    setForm(EMPTY_FORM)
    setDialog(null)
  }

  /* ---------- Render helpers ---------- */
  const reqStar = (f) => f.required && <span className={styles.req}>*</span>

  const renderCombo = (key, options, placeholder, searchable) => {
    const isOpen = openKey === key
    const current = form[key]
    const matches = searchable ? options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase())) : options

    return (
      <div
        className={styles.combo}
        ref={(el) => {
          comboRefs.current[key] = el
        }}
      >
        <button
          id={key}
          type="button"
          className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
          onClick={(e) => toggleCombo(key, e)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className={current ? styles.comboValue : styles.comboPlaceholder}>{current || placeholder}</span>
          <svg className={`${styles.chev} ${isOpen ? styles.chevUp : ''}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={ICONS.chevDown} />
          </svg>
        </button>

        {isOpen && (
          <div className={`${styles.menu} ${openUp ? styles.menuUp : ''}`}>
            {searchable && (
              <input
                className={styles.menuSearch}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setOpenKey(null)}
                placeholder={DISPOSITION_TEXT.search}
                aria-label={DISPOSITION_TEXT.search}
                autoFocus
              />
            )}
            <ul className={`${styles.menuList} ${searchable ? '' : styles.menuListPlain}`} role="listbox">
              {matches.length === 0 ? (
                <li className={styles.noMatch}>{DISPOSITION_TEXT.noMatch}</li>
              ) : (
                matches.map((o) => (
                  <li key={o}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={o === current}
                      className={`${styles.option} ${o === current ? styles.optionActive : ''}`}
                      onClick={() => chooseCombo(key, o)}
                    >
                      {o}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const renderTextarea = (f, extra = '') => (
    <div key={f.name} className={`${styles.field} ${extra}`}>
      <label htmlFor={f.name} className={`${styles.label} ${f.warn ? styles.labelWarn : ''}`}>
        {f.label} {reqStar(f)}
      </label>
      <textarea
        id={f.name}
        className={`${styles.input} ${styles.textarea} ${f.tall ? styles.textareaTall : ''} ${f.tone ? LINE_TONES[f.tone] : ''}`}
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
        placeholder={f.placeholder}
      />
    </div>
  )

  const renderPanelField = (f) => {
    if (f.type === 'textarea') return renderTextarea(f, styles.fullSpan)
    return (
      <div key={f.name} className={styles.field}>
        <label htmlFor={f.name} className={styles.label}>{f.label}</label>
        {f.type === 'combo' ? (
          renderCombo(f.name, f.options, f.placeholder, false)
        ) : (
          <input
            id={f.name}
            className={`${styles.input} ${f.type === 'text' ? '' : styles.inputMono}`}
            type={f.type}
            min={f.type === 'number' ? 0 : undefined}
            name={f.name}
            value={form[f.name]}
            onChange={handleForm}
            placeholder={f.placeholder}
          />
        )}
      </div>
    )
  }

  const renderDisposition = () => (
    <>
      <div className={styles.dispoBtns}>
        {DISPOSITIONS.map((d) => (
          <button
            key={d.key}
            type="button"
            className={`${styles.dispoBtn} ${DISPO_TONES[d.tone]} ${form.disposition === d.key ? styles.dispoOn : ''}`}
            onClick={() => setForm((prev) => ({ ...prev, disposition: d.key }))}
            aria-pressed={form.disposition === d.key}
          >
            {icon(d.icon, styles.dispoIcon)}
            <span className={styles.dispoLabel}>{d.label}</span>
          </button>
        ))}
      </div>

      {activeDispo && activeDispo.panel && (
        <div className={styles.subPanel}>
          <span className={styles.sectionTag}>{activeDispo.panel.title}</span>
          <div className={styles.grid3}>{activeDispo.panel.fields.map((f) => renderPanelField(f))}</div>
        </div>
      )}

      {renderTextarea({ ...DISPOSITION_TEXT.overall, tone: 'navy' })}

      <div className={styles.checkGrid}>
        {CHECKLIST.map((c) => (
          <label key={c.name} className={`${styles.checkItem} ${form[c.name] ? styles.checkOn : ''}`}>
            <input className={styles.checkbox} type="checkbox" name={c.name} checked={form[c.name]} onChange={handleForm} />
            {c.label}
          </label>
        ))}
      </div>
    </>
  )

  const renderPrevious = () => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {PREVIOUS.columns.map((c) => (
              <th key={c} className={styles.th}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {previousRows.length === 0 ? (
            <tr>
              <td colSpan={PREVIOUS.columns.length} className={styles.empty}>{patient ? PREVIOUS.empty : PREVIOUS.noPatient}</td>
            </tr>
          ) : (
            previousRows.map((r) => (
              <tr key={r.id} className={styles.row}>
                <td className={`${styles.td} ${styles.mono}`}>{r.id}</td>
                <td className={`${styles.td} ${styles.mono}`}>{formatDate(r.dateTime.slice(0, 10))} {r.dateTime.slice(11)}</td>
                <td className={styles.td}>{r.type}</td>
                <td className={`${styles.td} ${styles.name}`}>{dash(r.diagnosis)}</td>
                <td className={styles.td}>{dash(r.condition)}</td>
                <td className={styles.td}>{dash(r.disposition)}</td>
                <td className={styles.td}>
                  <span className={`${styles.statusPill} ${r.status === DIALOG_TEXT.final ? styles.pillGood : styles.pillWarn}`}>{r.status}</span>
                </td>
                <td className={styles.td}>{dash(r.signedBy)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )

  const renderTabBody = () => {
    if (tab === 'disposition') return renderDisposition()
    if (tab === 'previous') return renderPrevious()
    return <div className={styles.grid2}>{activeTab.fields.map((f) => renderTextarea(f))}</div>
  }

  return (
    <div className={styles.page}>
      {/* ---------- Page header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
          <span className={styles.subTitle}>{PAGE.sub}</span>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>

        <div className={styles.headerActions}>
          <button type="button" className={styles.headerBtn} onClick={openModal}>
            {icon('search')}
            {PAGE.find}
          </button>
          <button type="button" className={styles.headerGhost} onClick={handleNew}>
            {icon('filePlus')}
            {PAGE.new}
          </button>
        </div>
      </div>

      {/* ---------- Patient / Emergency Encounter ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('userCard', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{ENCOUNTER.title}</h2>
          <span className={`${styles.triagePill} ${patient && patient.triage ? styles.triagePillOn : ''}`}>
            {ENCOUNTER.triage} {patient && patient.triage ? patient.triage : '-'}
          </span>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.encounterGrid}>
            {ENCOUNTER.fields.map((f) => (
              <div key={f.key} className={styles.field}>
                <label htmlFor={`enc-${f.key}`} className={styles.label}>{f.label}</label>
                <input
                  id={`enc-${f.key}`}
                  className={`${styles.input} ${styles.inputAuto} ${f.mono ? styles.inputMono : ''}`}
                  type="text"
                  value={encounterValue(f.key)}
                  placeholder={ENCOUNTER.placeholder}
                  readOnly
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Latest Triage / Nursing Vitals ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('heart', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{VITALS.title}</h2>
          <span className={styles.recordsHint}>
            {VITALS.taken} {vitals ? vitals.takenAt : '-'} {VITALS.by} {vitals ? vitals.takenBy : '-'}
          </span>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.vitalGrid}>
            {VITALS.tiles.map((v) => (
              <div key={v.key} className={styles.vitalTile}>
                <span className={styles.vitalLabel}>{v.label}</span>
                <span className={styles.vitalValue}>{dash(vitals && vitals[v.key])}</span>
                <span className={styles.vitalUnit}>{v.unit}</span>
              </div>
            ))}
          </div>

          <div className={styles.infoGrid}>
            {VITALS.info.map((v) => (
              <div key={v.key} className={styles.infoBox}>
                <span className={styles.infoLabel}>{v.label}</span>
                {v.key === 'abc' ? (
                  <span className={styles.infoValue}>
                    <b>A:</b> {dash(vitals && vitals.abc.a)} <b>B:</b> {dash(vitals && vitals.abc.b)} <b>C:</b> {dash(vitals && vitals.abc.c)}
                  </span>
                ) : (
                  <span className={styles.infoValue}>{dash(vitals && vitals[v.key])}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Assessment Type / Doctor / Condition ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBody}>
          <div className={styles.grid3}>
            {TOP_FIELDS.map((f) => (
              <div key={f.name} className={styles.field}>
                <label htmlFor={f.name} className={styles.label}>
                  {f.label} {reqStar(f)}
                </label>
                {renderCombo(f.name, f.options, f.placeholder, f.search)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Tabs ---------- */}
      <nav className={styles.tabsBar}>
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`${styles.tabBtn} ${tab === t.key ? styles.tabOn : ''}`}
            onClick={() => setTab(t.key)}
            aria-pressed={tab === t.key}
          >
            {icon(t.icon)}
            {t.label}
          </button>
        ))}
      </nav>

      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon(activeTab.icon, styles.cardIcon)}
          <h2 className={styles.cardTitle}>{activeTab.title}</h2>
          {tab === 'previous' && (
            <span className={styles.recordsHint}>
              {previousRows.length} {PREVIOUS.records}
            </span>
          )}
        </div>
        <div className={styles.cardBody}>{renderTabBody()}</div>
      </section>

      {/* ---------- Sticky bottom bar ---------- */}
      <div className={styles.bottomBar}>
        <div className={styles.barText}>
          <span className={styles.barTitle}>
            {BAR_TEXT.title}
            {patient && <span className={styles.barPatient}>{patient.name} · {patient.erNo}</span>}
          </span>
          <span className={styles.barSub}>{BAR_TEXT.text}</span>
        </div>
        <button type="button" className={styles.clearBtn} onClick={handleClear}>
          {icon('eraser')}
          {BAR_TEXT.clear}
        </button>
        <button type="button" className={styles.clearBtn} onClick={() => handleSave(DIALOG_TEXT.draft)}>
          {icon('save')}
          {BAR_TEXT.draft}
        </button>
        <button type="button" className={styles.saveBtn} onClick={() => handleSave(DIALOG_TEXT.final)}>
          {icon('sign')}
          {BAR_TEXT.finalize}
        </button>
      </div>

      {/* ---------- Search E.M.R.No popup ---------- */}
      {modalOpen && (
        <div className={styles.overlay} onClick={() => setModalOpen(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{ER_MODAL.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModalOpen(false)} aria-label={DIALOG_TEXT.close}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.grid3}>
                <label className={styles.field}>
                  <span className={styles.label}>{ER_MODAL.fromDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={erSearch.from} onChange={handleErSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ER_MODAL.toDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={erSearch.to} onChange={handleErSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ER_MODAL.search}</span>
                  <input className={styles.input} type="text" name="text" value={erSearch.text} onChange={handleErSearch} autoFocus />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {ER_MODAL.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {erRows.length === 0 ? (
                      <tr>
                        <td colSpan={ER_MODAL.columns.length} className={styles.empty}>{ER_MODAL.empty}</td>
                      </tr>
                    ) : (
                      erRows.map((p) => (
                        <tr key={p.id} className={patient && patient.id === p.id ? styles.rowOn : styles.row}>
                          <td className={styles.td}>
                            <button
                              type="button"
                              className={styles.selectBtn}
                              onClick={() => selectPatient(p)}
                              title={ER_MODAL.select}
                              aria-label={`${ER_MODAL.select} ${p.erNo}`}
                            >
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{formatDate(p.date)} {p.time}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.erNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.name}`}>{p.name}</td>
                          <td className={styles.td}>{p.relative}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.age}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                          <td className={styles.td}>{p.complaint}</td>
                          <td className={styles.td}>{p.address}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{ER_MODAL.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Required / Are you sure popup ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}</h3>
            <p className={styles.dialogText}>
              {dialog.kind === 'alert' ? dialog.message : dialog.status === DIALOG_TEXT.final ? DIALOG_TEXT.finalMsg : DIALOG_TEXT.draftMsg}
            </p>

            {dialog.kind !== 'alert' && (
              <div className={styles.dialogName}>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                <span className={styles.dialogNameValue}>{dialog.name}</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              {dialog.kind === 'alert' ? (
                <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                  {DIALOG_TEXT.ok}
                </button>
              ) : (
                <>
                  <button type="button" className={styles.yesBtn} onClick={handleConfirm}>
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

export default DoctorAssesment
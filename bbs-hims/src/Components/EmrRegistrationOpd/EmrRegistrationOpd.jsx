import { useEffect, useRef, useState } from 'react'
import styles from './EmrRegistrationOpd.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  CITIES,
  DISTRICTS,
  DISEASES,
  ROWS,
  EMPTY_FORM,
  MR_MODAL,
  DISEASE_MODAL,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
} from './EmrRegistrationOpdData'

const EmrRegistrationOpd = () => {
  const todayIso = () => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [records, setRecords] = useState(RECORDS)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [fileKey, setFileKey] = useState(0)
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [mrSearch, setMrSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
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

  const added = records.filter((r) => r.added).length
  const paths = (name) => [].concat(ICONS[name])
  const allFields = ROWS.flat().flatMap((f) => (f.type === 'pair' ? f.fields : [f]))

  const optionsFor = (f) => {
    if (f.name === 'city') return CITIES.filter((c) => !form.province || c.province === form.province).map((c) => c.name)
    if (f.name === 'district') return DISTRICTS.filter((d) => !form.city || d.city === form.city).map((d) => d.name)
    return f.options
  }

  const mrRows = records
    .filter((r) => (!mrSearch.from || r.createdAt >= mrSearch.from) && (!mrSearch.to || r.createdAt <= mrSearch.to))
    .filter((r) => {
      const q = mrSearch.text.trim().toLowerCase()
      if (!q) return true
      return [r.mrNo, r.patientName, r.relationName, r.cnic, r.phone].some((v) => String(v).toLowerCase().includes(q))
    })

  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleFile = (e) => {
    const { name, files } = e.target
    const file = files && files[0]
    setForm((prev) => ({ ...prev, [name]: file ? file.name : '' }))
  }

  const handleMrSearch = (e) => {
    const { name, value } = e.target
    setMrSearch((prev) => ({ ...prev, [name]: value }))
  }

  const toggle = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const choose = (key, value) => {
    if (key === 'province') {
      setForm((prev) => ({ ...prev, province: value, city: '', district: '' }))
    } else if (key === 'city') {
      const found = CITIES.find((c) => c.name === value)
      setForm((prev) => ({ ...prev, city: value, district: '', province: found ? found.province : prev.province }))
    } else {
      setForm((prev) => ({ ...prev, [key]: value }))
    }
    setOpenKey(null)
    setQuery('')
  }

  const openModal = (kind) => {
    if (kind === 'mr') setMrSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModal(kind)
  }

  const renderControl = (f) => {
    if (f.type === 'select') {
      return (
        <select
          id={f.name}
          className={`${styles.input} ${styles.select}`}
          name={f.name}
          value={form[f.name]}
          onChange={handleForm}
        >
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }

    if (f.type === 'combo') {
      const isOpen = openKey === f.name
      const current = form[f.name]
      const matches = optionsFor(f).filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

      return (
        <div
          className={styles.combo}
          ref={(el) => {
            comboRefs.current[f.name] = el
          }}
        >
          <button
            id={f.name}
            type="button"
            className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
            onClick={(e) => toggle(f.name, e)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span className={current ? styles.comboValue : styles.comboPlaceholder}>{current || f.placeholder}</span>
            <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={ICONS.chevDown} />
            </svg>
          </button>

          {isOpen && (
            <div className={`${styles.menu} ${openUp ? styles.menuUp : ''}`}>
              <input
                className={styles.menuSearch}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setOpenKey(null)}
                placeholder={FORM_TEXT.search}
                aria-label={`${FORM_TEXT.search} ${f.label}`}
                autoFocus
              />
              <ul className={styles.menuList} role="listbox">
                {f.placeholder && (
                  <li>
                    <button
                      type="button"
                      className={`${styles.option} ${styles.optionPlaceholder} ${!current ? styles.optionActive : ''}`}
                      onClick={() => choose(f.name, '')}
                    >
                      {f.placeholder}
                    </button>
                  </li>
                )}
                {matches.length === 0 ? (
                  <li className={styles.noMatch}>{FORM_TEXT.noMatch}</li>
                ) : (
                  matches.map((o, i) => (
                    <li key={`${o}-${i}`}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={o === current}
                        className={`${styles.option} ${o === current ? styles.optionActive : ''}`}
                        onClick={() => choose(f.name, o)}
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

    if (f.type === 'lookup') {
      return (
        <div className={styles.lookup}>
          <input
            id={f.name}
            className={`${styles.input} ${styles.lookupInput}`}
            type="text"
            name={f.name}
            value={form[f.name]}
            onChange={handleForm}
          />
          <button
            type="button"
            className={styles.lookupBtn}
            onClick={() => openModal(f.modal)}
            aria-label={f.modal === 'mr' ? FORM_TEXT.searchMr : FORM_TEXT.searchDisease}
            title={f.modal === 'mr' ? FORM_TEXT.searchMr : FORM_TEXT.searchDisease}
          >
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {paths('search').map((d) => <path key={d} d={d} />)}
            </svg>
          </button>
        </div>
      )
    }

    if (f.type === 'file') {
      return (
        <label className={styles.fileBox}>
          <input key={fileKey} className={styles.fileInput} type="file" name={f.name} accept="image/*" onChange={handleFile} />
          <span className={styles.fileBtn}>{FORM_TEXT.chooseFile}</span>
          <span className={styles.fileName}>{form[f.name] || FORM_TEXT.noFile}</span>
        </label>
      )
    }

    return (
      <input
        id={f.name}
        className={`${styles.input} ${f.type === 'number' ? styles.inputMono : ''}`}
        type={f.type}
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
      />
    )
  }

  const renderField = (f) => {
    if (f.type === 'empty') return <div key={f.name} />

    if (f.type === 'pair') {
      return (
        <div key={f.name} className={styles.pair}>
          {f.fields.map((inner) => renderField(inner))}
        </div>
      )
    }

    return (
      <div key={f.name} className={styles.field}>
        <span className={styles.label}>
          {f.label} {f.required && <span className={styles.req}>*</span>}
        </span>
        {renderControl(f)}
      </div>
    )
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setOpenKey(null)
    setFileKey((k) => k + 1)
  }

  const selectPatient = (r) => {
    const { id, createdAt, added: isAdded, ...rest } = r
    setForm({ ...EMPTY_FORM, ...rest })
    setEditingId(id)
    setFileKey((k) => k + 1)
    setModal(null)
  }

  const selectDisease = (d) => {
    setForm((prev) => ({ ...prev, disease: d.name }))
    setModal(null)
  }

  const saveRecord = () => {
    const data = {
      ...form,
      mrNo: form.mrNo.trim(),
      patientName: form.patientName.trim(),
      relationName: form.relationName.trim(),
    }

    if (editingId) {
      setRecords((prev) => prev.map((r) => (r.id === editingId ? { ...r, ...data } : r)))
    } else {
      const nextId = records.reduce((max, r) => Math.max(max, r.id), 0) + 1
      const nextNo = records.reduce((max, r) => Math.max(max, Number(r.mrNo.replace(/\D/g, '')) || 0), 0) + 1
      setRecords((prev) => [
        ...prev,
        {
          ...data,
          id: nextId,
          mrNo: data.mrNo || `MR-${String(nextNo).padStart(6, '0')}`,
          createdAt: todayIso(),
          added: true,
        },
      ])
    }
    handleClear()
  }

  const handleSave = () => {
    const missing = allFields.find((f) => f.required && !f.auto && !String(form[f.name]).trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }
    setDialog({ kind: 'save', name: `${form.prefix} ${form.patientName.trim()}` })
  }

  const handleConfirm = () => {
    saveRecord()
    setDialog(null)
  }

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
              <span className={styles.counterValue}>{c.base + added}</span>
            </div>
          ))}
        </div>
      </div>

      <section className={styles.card}>
        <div className={styles.cardBar}>
          <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {paths('patient').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editingId && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {form.mrNo}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          {ROWS.map((row, i) => (
            <div key={i} className={styles.grid4}>
              {row.map((f) => renderField(f))}
            </div>
          ))}

          <div className={styles.actions}>
            <button type="button" className={styles.saveBtn} onClick={handleSave}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('save').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.saveUpdate}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('refresh').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.clear}
            </button>
            <span className={styles.requiredNote}>
              <span className={styles.req}>*</span> {FORM_TEXT.requiredNote}
            </span>
          </div>
        </div>
      </section>

      {modal && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{modal === 'mr' ? MR_MODAL.title : DISEASE_MODAL.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModal(null)} aria-label={DIALOG_TEXT.close}>
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.modalBody}>
              {modal === 'mr' && (
                <div className={styles.modalFilters}>
                  <label className={styles.field}>
                    <span className={styles.label}>{MR_MODAL.fromDate}</span>
                    <input
                      className={`${styles.input} ${styles.inputMono}`}
                      type="date"
                      name="from"
                      value={mrSearch.from}
                      onChange={handleMrSearch}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.label}>{MR_MODAL.toDate}</span>
                    <input
                      className={`${styles.input} ${styles.inputMono}`}
                      type="date"
                      name="to"
                      value={mrSearch.to}
                      onChange={handleMrSearch}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.label}>{MR_MODAL.search}</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="text"
                      value={mrSearch.text}
                      onChange={handleMrSearch}
                      autoFocus
                    />
                  </label>
                </div>
              )}

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {(modal === 'mr' ? MR_MODAL.columns : DISEASE_MODAL.columns).map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modal === 'mr' &&
                      (mrRows.length === 0 ? (
                        <tr>
                          <td colSpan={MR_MODAL.columns.length} className={styles.empty}>{MR_MODAL.empty}</td>
                        </tr>
                      ) : (
                        mrRows.map((r) => (
                          <tr key={r.id} className={editingId === r.id ? styles.rowEditing : ''}>
                            <td className={styles.td}>
                              <button
                                type="button"
                                className={styles.selectBtn}
                                onClick={() => selectPatient(r)}
                                title={MR_MODAL.select}
                                aria-label={`${MR_MODAL.select} ${r.mrNo}`}
                              >
                                <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                  {paths('check').map((d) => <path key={d} d={d} />)}
                                </svg>
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.mrNo}</td>
                            <td className={`${styles.td} ${styles.name}`}>{r.prefix} {r.patientName}</td>
                            <td className={styles.td}>{r.relationName && `${r.relation} ${r.relationName}`}</td>
                            <td className={styles.td}>{r.gender}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.cnic}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.phone}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.age && `${r.age} ${r.ageUnit}`}</td>
                          </tr>
                        ))
                      ))}

                    {modal === 'disease' &&
                      (DISEASES.length === 0 ? (
                        <tr>
                          <td colSpan={DISEASE_MODAL.columns.length} className={styles.empty}>{DISEASE_MODAL.empty}</td>
                        </tr>
                      ) : (
                        DISEASES.map((d) => (
                          <tr key={d.id} className={form.disease === d.name ? styles.rowEditing : ''}>
                            <td className={styles.td}>
                              <button
                                type="button"
                                className={styles.selectBtn}
                                onClick={() => selectDisease(d)}
                                title={DISEASE_MODAL.select}
                                aria-label={`${DISEASE_MODAL.select} ${d.name}`}
                              >
                                <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                  {paths('check').map((p) => <path key={p} d={p} />)}
                                </svg>
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.mono}`}>{d.id}</td>
                            <td className={`${styles.td} ${styles.name}`}>{d.name}</td>
                          </tr>
                        ))
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{modal === 'mr' ? MR_MODAL.footer : DISEASE_MODAL.footer}</p>
          </div>
        </div>
      )}

      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>
              {dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}
            </h3>
            <p className={styles.dialogText}>
              {dialog.kind === 'alert' ? dialog.message : editingId ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg}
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

export default EmrRegistrationOpd
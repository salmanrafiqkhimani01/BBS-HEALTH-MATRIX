import { useState } from 'react'
import styles from './AuthorizedPerson.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  SECTIONS,
  EMPTY_FORM,
  LIST_TEXT,
  FILTERS,
  EMPTY_FILTERS,
  COLUMNS,
  PAGE_SIZE,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
} from './AuthorizedPersonData'

const AuthorizedPerson = () => {
  const [records, setRecords] = useState(RECORDS)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState(null)
  const [fileKey, setFileKey] = useState(0)

  const counts = {
    total: records.length,
    active: records.filter((r) => r.active === 'Yes').length,
  }

  const q = filters.search.trim().toLowerCase()
  const visible = records.filter((r) => {
    if (filters.department && r.department !== filters.department) return false
    if (filters.authorityType && r.authorityType !== filters.authorityType) return false
    if (filters.status === 'Active' && r.active !== 'Yes') return false
    if (filters.status === 'Inactive' && r.active === 'Yes') return false
    if (!q) return true
    return [r.code, r.name, r.designation].some((v) => String(v).toLowerCase().includes(q))
  })
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const first = visible.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0
  const last = (currentPage - 1) * PAGE_SIZE + pageRows.length

  const paths = (name) => [].concat(ICONS[name])
  const allFields = SECTIONS.flatMap((s) => s.rows.flatMap((r) => r.fields))

  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleFile = (e) => {
    const { name, files } = e.target
    const file = files && files[0]
    setForm((prev) => ({ ...prev, [name]: file ? file.name : '' }))
  }

  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
    setPage(1)
  }

  const renderField = (f, values, onChange) => (
    <label key={f.name} className={styles.label}>
      <span>
        {f.label} {f.required && <span className={styles.req}>*</span>}
      </span>
      {f.options ? (
        <select className={`${styles.input} ${styles.select}`} name={f.name} value={values[f.name]} onChange={onChange}>
          {f.placeholder && <option value="">{f.placeholder}</option>}
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : f.type === 'file' ? (
        <span className={styles.fileBox}>
          <input className={styles.fileInput} type="file" name={f.name} accept="image/*" onChange={handleFile} />
          <span className={styles.fileBtn}>{FORM_TEXT.chooseFile}</span>
          <span className={styles.fileName}>{values[f.name] || FORM_TEXT.noFile}</span>
        </span>
      ) : (
        <input
          className={`${styles.input} ${f.type === 'number' || f.type === 'date' ? styles.inputMono : ''}`}
          type={f.type}
          name={f.name}
          value={values[f.name]}
          onChange={onChange}
          placeholder={f.placeholder}
        />
      )}
    </label>
  )

  const yesNo = (on) => (
    <span className={`${styles.pill} ${on ? styles.pillYes : styles.pillNo}`}>
      {on ? LIST_TEXT.yes : LIST_TEXT.no}
    </span>
  )

  const viewValue = (rec, f) => rec[f.name] || '-'

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setFileKey((k) => k + 1)
  }

  const handleEdit = (r) => {
    const { id, ...rest } = r
    setForm({ ...EMPTY_FORM, ...rest })
    setEditingId(id)
    setFileKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const saveRecord = () => {
    const data = {
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      designation: form.designation.trim(),
    }

    if (editingId) {
      setRecords((prev) => prev.map((r) => (r.id === editingId ? { ...r, ...data } : r)))
    } else {
      const nextId = records.reduce((max, r) => Math.max(max, r.id), 0) + 1
      const nextCode = records.reduce((max, r) => Math.max(max, Number(r.code.replace(/\D/g, '')) || 0), 0) + 1
      setRecords((prev) => [...prev, { ...data, id: nextId, code: data.code || `AP-${String(nextCode).padStart(3, '0')}` }])
    }
    handleClear()
  }

  const handleSave = () => {
    const missing = allFields.find((f) => f.required && !f.auto && !String(form[f.name]).trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }
    const code = form.code.trim().toLowerCase()
    const duplicate = code && records.some((r) => r.code.toLowerCase() === code && r.id !== editingId)
    if (duplicate) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.duplicate })
      return
    }
    if (form.validFrom && form.validTo && form.validTo < form.validFrom) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.dateOrder })
      return
    }
    setDialog({ kind: 'save', name: form.name.trim() })
  }

  const handleConfirm = () => {
    if (dialog.kind === 'save') {
      saveRecord()
    } else {
      setRecords((prev) =>
        prev.map((r) => (r.id === dialog.id ? { ...r, active: r.active === 'Yes' ? 'No' : 'Yes' } : r))
      )
    }
    setDialog(null)
  }

  const dialogTitle = () => {
    if (!dialog) return ''
    if (dialog.kind === 'alert') return DIALOG_TEXT.requiredTitle
    if (dialog.kind === 'status') return dialog.active ? DIALOG_TEXT.deactivateTitle : DIALOG_TEXT.activateTitle
    return DIALOG_TEXT.saveTitle
  }

  const dialogMessage = () => {
    if (!dialog) return ''
    if (dialog.kind === 'alert') return dialog.message
    if (dialog.kind === 'status') return dialog.active ? DIALOG_TEXT.deactivateMsg : DIALOG_TEXT.activateMsg
    return editingId ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg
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
              <span className={styles.counterValue}>{counts[c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      <section className={styles.card}>
        <div className={styles.cardBar}>
          <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {paths('badge').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editingId && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {form.code}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          {SECTIONS.map((section) => (
            <div key={`${section.tag}-${fileKey}`} className={styles.section}>
              <span className={styles.sectionTag}>{section.tag}</span>
              {section.rows.map((row, i) => (
                <div key={i} className={styles[row.grid]}>
                  {row.fields.map((f) => renderField(f, form, handleForm))}
                </div>
              ))}
            </div>
          ))}

          <div className={styles.actions}>
            <span className={styles.requiredNote}>
              <span className={styles.req}>*</span> {FORM_TEXT.requiredNote}
            </span>
            <button type="button" className={styles.saveBtn} onClick={handleSave}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('save').map((d) => <path key={d} d={d} />)}
              </svg>
              {editingId ? FORM_TEXT.update : FORM_TEXT.save}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('refresh').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.clear}
            </button>
            <button type="button" className={styles.clearBtn} onClick={() => window.print()}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('print').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.print}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardBar}>
          <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {paths('list').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{LIST_TEXT.title}</h2>
          <span className={styles.recordsHint}>
            {records.length} {LIST_TEXT.hint}
          </span>
        </div>

        <div className={styles.cardBody}>
          <span className={styles.sectionTag}>{LIST_TEXT.section}</span>

          <form className={styles.filterRow} onSubmit={(e) => e.preventDefault()}>
            {FILTERS.map((f) => renderField(f, filters, handleFilter))}
            <button type="submit" className={styles.searchBtn}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('search').map((d) => <path key={d} d={d} />)}
              </svg>
              {LIST_TEXT.search}
            </button>
          </form>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {COLUMNS.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{LIST_TEXT.empty}</td>
                  </tr>
                ) : (
                  pageRows.map((r, i) => (
                    <tr key={r.id} className={editingId === r.id ? styles.rowEditing : ''}>
                      <td className={`${styles.td} ${styles.mono}`}>{first + i}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.code}</td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={styles.td}>{r.designation}</td>
                      <td className={styles.td}>{r.department}</td>
                      <td className={styles.td}>{r.authorityType}</td>
                      <td className={styles.td}>{yesNo(r.canSign === 'Yes')}</td>
                      <td className={styles.td}>{yesNo(r.canVerifyTech === 'Yes' || r.canVerifyPath === 'Yes')}</td>
                      <td className={styles.td}>{yesNo(r.defaultSignatory === 'Yes')}</td>
                      <td className={styles.td}>{yesNo(r.printOnReport === 'Yes')}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.active === 'Yes' ? '' : styles.statusOff}`}>
                          <span className={styles.statusDot} />
                          {r.active === 'Yes' ? LIST_TEXT.active : LIST_TEXT.inactive}
                        </span>
                      </td>
                      <td className={styles.td}>
                        <div className={styles.actionBtns}>
                          <button
                            type="button"
                            className={styles.editBtn}
                            onClick={() => handleEdit(r)}
                            title={LIST_TEXT.editHint}
                          >
                            <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              {paths('edit').map((d) => <path key={d} d={d} />)}
                            </svg>
                          </button>
                          <button
                            type="button"
                            className={styles.viewBtn}
                            onClick={() => setDialog({ kind: 'view', record: r })}
                            title={LIST_TEXT.viewHint}
                          >
                            <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              {paths('eye').map((d) => <path key={d} d={d} />)}
                            </svg>
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() =>
                              setDialog({ kind: 'status', id: r.id, name: r.name, active: r.active === 'Yes' })
                            }
                            title={r.active === 'Yes' ? LIST_TEXT.deactivateHint : LIST_TEXT.activateHint}
                          >
                            <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              {paths(r.active === 'Yes' ? 'trash' : 'undo').map((d) => <path key={d} d={d} />)}
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.footerRow}>
            <p className={styles.showing}>
              {LIST_TEXT.showing} {first} {LIST_TEXT.to} {last} {LIST_TEXT.of} {visible.length} {LIST_TEXT.entries}
            </p>
            <div className={styles.pager}>
              <button
                type="button"
                className={styles.pageBtn}
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.chevLeft} />
                </svg>
                {LIST_TEXT.prev}
              </button>
              <button
                type="button"
                className={styles.pageBtn}
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                {LIST_TEXT.next}
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.chevRight} />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {dialog && dialog.kind === 'view' && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div
            className={`${styles.dialog} ${styles.viewDialog}`}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.viewHead}>
              <div>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.viewLabel}</span>
                <h3 className={styles.viewTitle}>
                  {dialog.record.name} <span className={styles.viewCode}>({dialog.record.code})</span>
                </h3>
              </div>
              <button type="button" className={styles.closeBtn} onClick={() => setDialog(null)} aria-label={DIALOG_TEXT.close}>
                <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.viewBody}>
              {SECTIONS.map((section) => (
                <div key={section.tag} className={styles.viewSection}>
                  <span className={styles.sectionTag}>{section.tag}</span>
                  <div className={styles.viewGrid}>
                    {section.rows.flatMap((row) => row.fields).map((f) => (
                      <div key={f.name} className={styles.viewItem}>
                        <span className={styles.viewLabel}>{f.label}</span>
                        <span className={styles.viewValue}>{viewValue(dialog.record, f)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                {DIALOG_TEXT.ok}
              </button>
            </div>
          </div>
        </div>
      )}

      {dialog && dialog.kind !== 'view' && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>{dialogTitle()}</h3>
            <p className={styles.dialogText}>{dialogMessage()}</p>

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

export default AuthorizedPerson
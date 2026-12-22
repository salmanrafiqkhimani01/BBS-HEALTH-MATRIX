import { useState } from 'react'
import styles from './GroupReport.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  GROUP_TESTS,
  REPORT_TYPES,
  TOP_SECTIONS,
  FOOTER_SECTION,
  PARAM_FIELDS,
  PARAMETERS,
  EMPTY_FORM,
  EMPTY_PARAM,
  SAMPLE_PARAMS,
  PARAM_COLUMNS,
  LIST_TEXT,
  FILTERS,
  EMPTY_FILTERS,
  COLUMNS,
  PAGE_SIZE,
  PREVIEW_COLUMNS,
  PREVIEW_TEXT,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
} from './GroupReportData'

const GroupReport = () => {
  const [records, setRecords] = useState(RECORDS)
  const [form, setForm] = useState(EMPTY_FORM)
  const [param, setParam] = useState(EMPTY_PARAM)
  const [params, setParams] = useState(SAMPLE_PARAMS)
  const [editingParam, setEditingParam] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState(null)

  const counts = {
    total: records.length,
    active: records.filter((r) => r.active === 'Yes').length,
  }

  const q = filters.search.trim().toLowerCase()
  const visible = records.filter((r) => {
    if (filters.department && r.department !== filters.department) return false
    if (filters.reportType && r.reportType !== filters.reportType) return false
    if (filters.status === 'Active' && r.active !== 'Yes') return false
    if (filters.status === 'Inactive' && r.active === 'Yes') return false
    if (!q) return true
    return [r.code, r.name, r.groupTest].some((v) => String(v).toLowerCase().includes(q))
  })
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const first = visible.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0
  const last = (currentPage - 1) * PAGE_SIZE + pageRows.length

  const paths = (name) => [].concat(ICONS[name])

  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleParam = (e) => {
    const { name, value } = e.target
    if (name === 'code') {
      const found = PARAMETERS.find((p) => p.code === value)
      setParam((prev) =>
        found
          ? { ...prev, code: found.code, displayName: found.name, unit: found.unit }
          : { ...prev, code: '', displayName: '', unit: '' }
      )
      return
    }
    setParam((prev) => ({ ...prev, [name]: value }))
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
          {f.options.map((o) => {
            const value = typeof o === 'string' ? o : o.value
            const text = typeof o === 'string' ? o : o.label
            return (
              <option key={value} value={value}>{text}</option>
            )
          })}
        </select>
      ) : f.type === 'textarea' ? (
        <textarea
          className={`${styles.input} ${styles.textarea}`}
          name={f.name}
          value={values[f.name]}
          onChange={onChange}
          placeholder={f.placeholder}
          rows={3}
        />
      ) : (
        <input
          className={`${styles.input} ${f.type === 'number' ? styles.inputMono : ''}`}
          type={f.type}
          name={f.name}
          value={values[f.name]}
          onChange={onChange}
          placeholder={f.placeholder}
        />
      )}
    </label>
  )

  const renderSection = (section) => (
    <div key={section.tag} className={styles.section}>
      <span className={styles.sectionTag}>{section.tag}</span>
      {section.rows.map((row, i) => (
        <div key={i} className={styles[row.grid]}>
          {row.fields.map((f) => renderField(f, form, handleForm))}
        </div>
      ))}
    </div>
  )

  const groupLabel = (value) => (GROUP_TESTS.find((g) => g.value === value) || {}).label || value
  const typeLabel = (value) => (REPORT_TYPES.find((t) => t.value === value) || {}).label || value

  const addParam = () => {
    if (!param.code) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.paramRequired })
      return
    }
    const duplicate = params.some((p) => p.code === param.code && p.id !== editingParam)
    if (duplicate) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.paramDuplicate })
      return
    }

    const found = PARAMETERS.find((p) => p.code === param.code) || {}
    const row = {
      ...param,
      displayName: param.displayName.trim() || found.name,
      unit: param.unit.trim(),
      range: found.range,
    }
    if (editingParam) {
      setParams((prev) => prev.map((p) => (p.id === editingParam ? { ...p, ...row } : p)))
    } else {
      setParams((prev) => [...prev, { ...row, id: Date.now() }])
    }
    setParam({ ...EMPTY_PARAM, order: String(params.length + (editingParam ? 1 : 2)) })
    setEditingParam(null)
  }

  const editParam = (p) => {
    setParam({
      code: p.code,
      displayName: p.displayName,
      unit: p.unit,
      rangeSource: p.rangeSource,
      order: p.order,
      bold: p.bold,
      show: p.show,
    })
    setEditingParam(p.id)
  }

  const removeParam = (id) => {
    setParams((prev) => prev.filter((p) => p.id !== id))
    if (editingParam === id) {
      setParam(EMPTY_PARAM)
      setEditingParam(null)
    }
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setParam(EMPTY_PARAM)
    setParams([])
    setEditingParam(null)
    setEditingId(null)
  }

  const handleEdit = (r) => {
    const { id, params: saved, ...rest } = r
    setForm({ ...EMPTY_FORM, ...rest })
    setParams(saved)
    setParam(EMPTY_PARAM)
    setEditingParam(null)
    setEditingId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const saveRecord = () => {
    const data = { ...form, name: form.name.trim(), code: form.code.trim(), params }

    if (editingId) {
      setRecords((prev) => prev.map((r) => (r.id === editingId ? { ...r, ...data } : r)))
    } else {
      const nextId = records.reduce((max, r) => Math.max(max, r.id), 0) + 1
      setRecords((prev) => [...prev, { ...data, id: nextId, code: data.code || `RD-${nextId}` }])
    }
    handleClear()
  }

  const handleSave = () => {
    const fields = [...TOP_SECTIONS, FOOTER_SECTION].flatMap((s) => s.rows.flatMap((r) => r.fields))
    const missing = fields.find((f) => f.required && !String(form[f.name]).trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }
    if (params.length === 0) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noParams })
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

  const isShown = (rec, key) => rec[key] === 'Show'

  const formatRange = (rec, p) => {
    if (rec.rangeSource === 'Do Not Print' || p.rangeSource === 'Do Not Print' || !p.range) return PREVIEW_TEXT.blank
    if (rec.rangeFormat === 'Low - High Unit') return `${p.range} ${p.unit}`
    if (rec.rangeFormat === 'Age/Gender: Low - High') return `${PREVIEW_TEXT.agePrefix} ${p.range}`
    return p.range
  }

  const previewCell = (rec, p, c) => {
    if (c.field === 'range') return formatRange(rec, p)
    if (c.field) return p[c.field] || PREVIEW_TEXT.blank
    return PREVIEW_TEXT.blank
  }

  const preview = dialog && dialog.kind === 'preview' ? dialog.record : null
  const previewCols = preview ? PREVIEW_COLUMNS.filter((c) => isShown(preview, c.key)) : []
  const previewRows = preview
    ? preview.params.filter((p) => p.show === 'Yes').sort((a, b) => Number(a.order) - Number(b.order))
    : []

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
            {paths('report').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editingId && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {form.code}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          {TOP_SECTIONS.map((s) => renderSection(s))}

          <div className={styles.section}>
            <span className={styles.sectionTag}>{FORM_TEXT.paramsTag}</span>
            <div className={styles.paramRow}>
              {PARAM_FIELDS.map((f) => renderField(f, param, handleParam))}
              <button
                type="button"
                className={styles.addBtn}
                onClick={addParam}
                title={editingParam ? FORM_TEXT.updateParam : FORM_TEXT.addParam}
                aria-label={editingParam ? FORM_TEXT.updateParam : FORM_TEXT.addParam}
              >
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  {paths(editingParam ? 'save' : 'plus').map((d) => <path key={d} d={d} />)}
                </svg>
              </button>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {PARAM_COLUMNS.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {params.length === 0 ? (
                    <tr>
                      <td colSpan={PARAM_COLUMNS.length} className={styles.empty}>{FORM_TEXT.noParams}</td>
                    </tr>
                  ) : (
                    params.map((p, i) => (
                      <tr key={p.id} className={editingParam === p.id ? styles.rowEditing : ''}>
                        <td className={`${styles.td} ${styles.mono}`}>{i + 1}</td>
                        <td className={`${styles.td} ${styles.mono}`}>{p.code}</td>
                        <td className={`${styles.td} ${styles.name}`}>{p.displayName}</td>
                        <td className={`${styles.td} ${styles.mono}`}>{p.unit}</td>
                        <td className={styles.td}>{p.rangeSource}</td>
                        <td className={`${styles.td} ${styles.mono}`}>{p.order}</td>
                        <td className={styles.td}>
                          <span className={`${styles.status} ${p.bold === 'Yes' ? '' : styles.statusGrey}`}>
                            <span className={styles.statusDot} />
                            {p.bold}
                          </span>
                        </td>
                        <td className={styles.td}>
                          <span className={`${styles.status} ${p.show === 'Yes' ? '' : styles.statusGrey}`}>
                            <span className={styles.statusDot} />
                            {p.show}
                          </span>
                        </td>
                        <td className={styles.td}>
                          <div className={styles.actionBtns}>
                            <button
                              type="button"
                              className={styles.editBtn}
                              onClick={() => editParam(p)}
                              title={FORM_TEXT.editParam}
                            >
                              <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                {paths('edit').map((d) => <path key={d} d={d} />)}
                              </svg>
                            </button>
                            <button
                              type="button"
                              className={styles.deleteBtn}
                              onClick={() => removeParam(p.id)}
                              title={FORM_TEXT.removeParam}
                            >
                              <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                {paths('trash').map((d) => <path key={d} d={d} />)}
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
          </div>

          {renderSection(FOOTER_SECTION)}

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
            <button
              type="button"
              className={styles.previewBtn}
              onClick={() => setDialog({ kind: 'preview', record: { ...form, params } })}
            >
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('eye').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.preview}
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
                      <td className={styles.td}>{r.department}</td>
                      <td className={styles.td}>{r.groupTest}</td>
                      <td className={styles.td}>{r.reportType}</td>
                      <td className={styles.td}>{r.rangeSource}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.pageSize}</td>
                      <td className={styles.td}>{r.orientation}</td>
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
                            onClick={() => setDialog({ kind: 'preview', record: r })}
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

      {preview && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div
            className={`${styles.dialog} ${styles.previewDialog}`}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.viewHead}>
              <div>
                <span className={styles.dialogNameLabel}>{PREVIEW_TEXT.label}</span>
                <h3 className={styles.viewTitle}>
                  {preview.name || PREVIEW_TEXT.untitled}{' '}
                  {preview.code && <span className={styles.viewCode}>({preview.code})</span>}
                </h3>
                <div className={styles.chips}>
                  <span className={styles.chip}>{preview.pageSize}</span>
                  <span className={styles.chip}>{preview.orientation}</span>
                  <span className={styles.chip}>{preview.fontFamily} {preview.fontSize}</span>
                  <span className={styles.chip}>{preview.printFormat}</span>
                </div>
              </div>
              <button type="button" className={styles.closeBtn} onClick={() => setDialog(null)} aria-label={DIALOG_TEXT.close}>
                <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.sheetWrap}>
              <div className={styles.sheet} style={{ fontFamily: preview.fontFamily }}>
                {(isShown(preview, 'hospitalHeader') || isShown(preview, 'logo') || isShown(preview, 'barcode')) && (
                  <div className={styles.sheetHead}>
                    {isShown(preview, 'logo') ? <span className={styles.sheetLogo}>{PREVIEW_TEXT.logo}</span> : <span />}
                    {isShown(preview, 'hospitalHeader') ? (
                      <div className={styles.sheetHospital}>
                        <strong>{PREVIEW_TEXT.hospital}</strong>
                        <span>{PREVIEW_TEXT.address}</span>
                      </div>
                    ) : (
                      <span />
                    )}
                    {isShown(preview, 'barcode') ? <span className={styles.sheetBarcode}>{PREVIEW_TEXT.barcode}</span> : <span />}
                  </div>
                )}

                {(preview.headerText || preview.subHeaderText) && (
                  <div className={styles.sheetCustom}>
                    {preview.headerText && <strong>{preview.headerText}</strong>}
                    {preview.subHeaderText && <span>{preview.subHeaderText}</span>}
                  </div>
                )}

                <div className={styles.sheetInfo}>
                  {isShown(preview, 'patientInfo') &&
                    PREVIEW_TEXT.patient.map((f) => (
                      <span key={f.label}>
                        <b>{f.label}:</b> {f.value}
                      </span>
                    ))}
                  {isShown(preview, 'doctorName') && (
                    <span>
                      <b>{PREVIEW_TEXT.doctor.label}:</b> {PREVIEW_TEXT.doctor.value}
                    </span>
                  )}
                  {isShown(preview, 'sampleInfo') &&
                    PREVIEW_TEXT.sample.map((f) => (
                      <span key={f.label}>
                        <b>{f.label}:</b> {f.value}
                      </span>
                    ))}
                  {isShown(preview, 'showCollectionDate') && (
                    <span>
                      <b>{PREVIEW_TEXT.collection.label}:</b> {PREVIEW_TEXT.collection.value}
                    </span>
                  )}
                  {isShown(preview, 'showReportDate') && (
                    <span>
                      <b>{PREVIEW_TEXT.reportDate.label}:</b> {PREVIEW_TEXT.reportDate.value}
                    </span>
                  )}
                </div>

                <h4 className={styles.sheetTitle}>{preview.title || preview.name || PREVIEW_TEXT.untitled}</h4>

                <table className={`${styles.sheetTable} ${isShown(preview, 'showBorder') ? styles.sheetBorder : ''}`}>
                  <thead>
                    <tr>
                      {previewCols.map((c) => (
                        <th key={c.key}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {isShown(preview, 'showGroupHeading') && preview.groupTest && previewCols.length > 0 && (
                      <tr className={styles.sheetGroup}>
                        <td colSpan={previewCols.length}>{groupLabel(preview.groupTest)}</td>
                      </tr>
                    )}
                    {previewRows.length === 0 || previewCols.length === 0 ? (
                      <tr>
                        <td colSpan={Math.max(1, previewCols.length)} className={styles.sheetEmpty}>
                          {PREVIEW_TEXT.empty}
                        </td>
                      </tr>
                    ) : (
                      previewRows.map((p) => (
                        <tr key={p.id} className={p.bold === 'Yes' ? styles.sheetBold : ''}>
                          {previewCols.map((c) => (
                            <td key={c.key}>{previewCell(preview, p, c)}</td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                {(isShown(preview, 'preparedBy') || isShown(preview, 'verifiedBy') || isShown(preview, 'pathologistSign')) && (
                  <div className={styles.signRow}>
                    {isShown(preview, 'preparedBy') && (
                      <div className={styles.signBox}>
                        <span className={styles.signLine} />
                        <span>{PREVIEW_TEXT.preparedBy}</span>
                      </div>
                    )}
                    {isShown(preview, 'verifiedBy') && (
                      <div className={styles.signBox}>
                        <span className={styles.signLine} />
                        <span>{PREVIEW_TEXT.verifiedBy}</span>
                      </div>
                    )}
                    {isShown(preview, 'pathologistSign') && (
                      <div className={styles.signBox}>
                        <span className={styles.signLine} />
                        <strong>{preview.signatureName || PREVIEW_TEXT.pathologist}</strong>
                        {preview.designation && <span>{preview.designation}</span>}
                      </div>
                    )}
                  </div>
                )}

                {preview.footerNotes && (
                  <p className={styles.sheetNote}>
                    <b>{PREVIEW_TEXT.notes}</b> {preview.footerNotes}
                  </p>
                )}
                {preview.disclaimer && (
                  <p className={styles.sheetNote}>
                    <b>{PREVIEW_TEXT.disclaimer}</b> {preview.disclaimer}
                  </p>
                )}
              </div>
            </div>

            <div className={styles.previewMeta}>
              <span>{typeLabel(preview.reportType)}</span>
              <span>{preview.department}</span>
            </div>

            <div className={styles.dialogActions}>
              <button type="button" className={styles.noBtn} onClick={() => window.print()}>
                {FORM_TEXT.print}
              </button>
              <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                {DIALOG_TEXT.ok}
              </button>
            </div>
          </div>
        </div>
      )}

      {dialog && dialog.kind !== 'preview' && (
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

export default GroupReport
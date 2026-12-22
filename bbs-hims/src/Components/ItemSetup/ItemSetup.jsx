import { useState } from 'react'
import styles from './ItemSetup.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  ACTIVE_OPTIONS,
  STATUS_FILTERS,
  EMPTY_FORM,
  LIST_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
} from './ItemSetupData'

const ItemSetup = () => {
  const [records, setRecords] = useState(RECORDS)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingCode, setEditingCode] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState(STATUS_FILTERS[0])
  
  const [dialog, setDialog] = useState(null)

  const counts = {
    total: records.length,
    active: records.filter((r) => r.active).length,
  }

    const q = search.trim().toLowerCase()
  const visible = [...records]
    .sort((a, b) => b.code - a.code)
    .filter((r) => {
            if (statusFilter === STATUS_FILTERS[1] && !r.active) return false
      if (statusFilter === STATUS_FILTERS[2] && r.active) return false
      if (!q) return true
      return [String(r.code), r.name, r.generic].some((v) => v.toLowerCase().includes(q))
    })

  const paths = (name) => [].concat(ICONS[name])

  const showingText = visible.length
    ? `${LIST_TEXT.showing} 1 ${LIST_TEXT.to} ${visible.length} ${LIST_TEXT.of} ${visible.length} ${LIST_TEXT.entries}`
    : `${LIST_TEXT.showing} 0 ${LIST_TEXT.to} 0 ${LIST_TEXT.of} 0 ${LIST_TEXT.entries}`

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingCode(null)
  }

  const handleEdit = (r) => {
    setForm({
      code: String(r.code),
      name: r.name,
      generic: r.generic,
      rate: r.rate.toFixed(2),
      active: r.active ? ACTIVE_OPTIONS[0] : ACTIVE_OPTIONS[1],
    })
    setEditingCode(r.code)
  }

  const saveRecord = () => {
    const data = {
      name: form.name.trim(),
      generic: form.generic.trim(),
      rate: Number(form.rate),
      active: form.active === ACTIVE_OPTIONS[0],
    }

    if (editingCode) {
      setRecords((prev) => prev.map((r) => (r.code === editingCode ? { ...r, ...data } : r)))
    } else {
      const nextCode = records.reduce((max, r) => Math.max(max, r.code), 0) + 1
      setRecords((prev) => [...prev, { code: nextCode, ...data }])
    }
    handleClear()
  }

  const handleSave = (e) => {
    e.preventDefault()
    const name = form.name.trim()
    const rate = String(form.rate).trim()

    if (!name) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.nameRequired })
      return
    }
    if (rate === '' || Number.isNaN(Number(rate)) || Number(rate) < 0) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.rateRequired })
      return
    }

    setDialog({ kind: 'save', name })
  }

  const handleSearch = (e) => {
    e.preventDefault()
    
  }

  const handleConfirm = () => {
    if (dialog.kind === 'save') {
      saveRecord()
    } else if (dialog.kind === 'deactivate') {
      setRecords((prev) => prev.map((r) => (r.code === dialog.code ? { ...r, active: false } : r)))
    }
    setDialog(null)
  }

  const dialogTitle = () => {
    if (!dialog) return ''
    if (dialog.kind === 'alert') return DIALOG_TEXT.requiredTitle
    if (dialog.kind === 'deactivate') return DIALOG_TEXT.deactivateTitle
    return DIALOG_TEXT.saveTitle
  }

  const dialogMessage = () => {
    if (!dialog) return ''
    if (dialog.kind === 'alert') return dialog.message
    if (dialog.kind === 'deactivate') return DIALOG_TEXT.deactivateMsg
    return editingCode ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg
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

      <form className={styles.card} onSubmit={handleSave} noValidate>
        <div className={styles.cardBar}>
          <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {paths('box').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editingCode && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {editingCode}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          <span className={styles.sectionTag}>{FORM_TEXT.section}</span>

          <div className={styles.formGrid}>
            <label className={styles.label}>
              <span>{LABELS.code}</span>
              <input
                className={`${styles.input} ${styles.inputAuto}`}
                type="text"
                name="code"
                value={form.code}
                placeholder={FORM_TEXT.autoCode}
                readOnly
              />
            </label>

            <label className={styles.label}>
              <span>
                {LABELS.name} <span className={styles.req}>*</span>
              </span>
              <input
                className={styles.input}
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder={FORM_TEXT.namePlaceholder}
              />
            </label>

            <label className={styles.label}>
              <span>{LABELS.generic}</span>
              <input
                className={styles.input}
                type="text"
                name="generic"
                value={form.generic}
                onChange={handleChange}
                placeholder={FORM_TEXT.genericPlaceholder}
              />
            </label>

            <label className={styles.label}>
              <span>
                {LABELS.rate} <span className={styles.req}>*</span>
              </span>
              <input
                className={`${styles.input} ${styles.inputMono}`}
                type="number"
                min="0"
                step="0.01"
                name="rate"
                value={form.rate}
                onChange={handleChange}
                placeholder={FORM_TEXT.ratePlaceholder}
              />
            </label>

            <label className={styles.label}>
              <span>{LABELS.active}</span>
              <select className={`${styles.input} ${styles.select}`} name="active" value={form.active} onChange={handleChange}>
                {ACTIVE_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.actions}>
            <span className={styles.requiredNote}>
              <span className={styles.req}>*</span> {FORM_TEXT.requiredNote}
            </span>
            <button type="submit" className={styles.saveBtn}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('save').map((d) => <path key={d} d={d} />)}
              </svg>
              {editingCode ? FORM_TEXT.update : FORM_TEXT.save}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('refresh').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.clear}
            </button>
          </div>
        </div>
      </form>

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

          <form className={styles.filterRow} onSubmit={handleSearch}>
            <label className={`${styles.label} ${styles.searchField}`}>
              <span>{LIST_TEXT.searchLabel}</span>
              <input
                className={styles.input}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={LIST_TEXT.searchPlaceholder}
              />
            </label>

            <label className={styles.label}>
              <span>{LIST_TEXT.statusLabel}</span>
              <select
                className={`${styles.input} ${styles.select}`}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {STATUS_FILTERS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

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
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{LIST_TEXT.empty}</td>
                  </tr>
                ) : (
                  visible.map((r, i) => (
                    <tr key={r.code} className={editingCode === r.code ? styles.rowEditing : ''}>
                      <td className={`${styles.td} ${styles.mono}`}>{i + 1}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.code}</td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={styles.td}>{r.generic}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.rate.toFixed(2)}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.active ? '' : styles.statusOff}`}>
                          <span className={styles.statusDot} />
                          {r.active ? LIST_TEXT.active : LIST_TEXT.inactive}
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
                            className={styles.deleteBtn}
                            onClick={() => setDialog({ kind: 'deactivate', code: r.code, name: r.name })}
                            title={LIST_TEXT.deleteHint}
                            disabled={!r.active}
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

          <p className={styles.showing}>{showingText}</p>
        </div>
      </section>

      {dialog && (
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

export default ItemSetup
import { useEffect, useState } from 'react'
import styles from './SecurityType.module.css'
import { PAGE, COUNTERS, FORM_TEXT, TABLE_TEXT, COLUMNS, DIALOG_TEXT, CONFIRM_TEXT, API, ICONS } from './SecurityTypeData'

/* Calls the backend: returns { ok, data } (data = the JSON reply, or {} when it could not be read) */
const callApi = async (url, options = {}) => {
  try {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options })
    const data = await res.json().catch(() => ({}))
    return { ok: res.ok && data.ok, data }
  } catch {
    return { ok: false, data: {} }
  }
}

const SecurityType = () => {
  /* Security types from HIMS_SEC_TYPE: { code, name, active } */
  const [records, setRecords] = useState([])
  const [typeName, setTypeName] = useState('')
  const [editCode, setEditCode] = useState(null)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [confirm, setConfirm] = useState(null)

  /* Load the list from the database */
  const loadRecords = async () => {
    const { ok, data } = await callApi(API.types)
    if (ok) setRecords(data.types)
    else setError(FORM_TEXT.loadFailed)
  }

  useEffect(() => {
    loadRecords()
  }, [])

  const sorted = [...records].sort((a, b) => b.code - a.code)

  const counts = {
    types: records.length,
    active: records.filter((r) => r.active).length,
  }

  const paths = (name) => [].concat(ICONS[name])

  const clearForm = () => {
    setTypeName('')
    setEditCode(null)
    setError('')
  }

  /* Save a new type, or update the name of the one being edited, then reload the list */
  const saveRecord = async (name) => {
    const isEdit = editCode !== null
    const { ok, data } = await callApi(isEdit ? `${API.types}/${editCode}` : API.types, {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify({ name }),
    })
    if (!ok) {
      setError(data.message || FORM_TEXT.failed)
      return
    }
    clearForm()
    loadRecords()
  }

  const handleSave = () => {
    const name = typeName.trim()

    if (!name) {
      setError(FORM_TEXT.required)
      return
    }

    const duplicate = records.some(
      (r) => r.name.toLowerCase() === name.toLowerCase() && r.code !== editCode
    )
    if (duplicate) {
      setError(FORM_TEXT.duplicate)
      return
    }

    setConfirm({ type: 'save', name })
  }

  const handleEdit = (row) => {
    setTypeName(row.name)
    setEditCode(row.code)
    setError('')
  }

  /* Lock (Inactive) or unlock (Active) one type in the database */
  const toggleStatus = async (code, active) => {
    const { ok, data } = await callApi(`${API.types}/${code}/status`, {
      method: 'PUT',
      body: JSON.stringify({ active: !active }),
    })
    if (!ok) {
      setError(data.message || FORM_TEXT.failed)
      return
    }
    setRecords((prev) => prev.map((r) => (r.code === code ? { ...r, active: !active } : r)))
    setDialog(active ? DIALOG_TEXT.locked : DIALOG_TEXT.unlocked)
  }

  const handleConfirm = () => {
    if (confirm.type === 'save') {
      saveRecord(confirm.name)
    } else {
      toggleStatus(confirm.code, confirm.active)
    }
    setConfirm(null)
  }

  const confirmMsg = () => {
    if (!confirm) return ''
    if (confirm.type === 'save') return editCode !== null ? CONFIRM_TEXT.updateMsg : CONFIRM_TEXT.saveMsg
    return confirm.active ? CONFIRM_TEXT.lockMsg : CONFIRM_TEXT.unlockMsg
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave()
  }

  return (
    <div className={styles.page}>
      <section className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} viewBox="0 0 200 52" fill="none">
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
      </section>

      <section className={styles.card}>
        <div className={styles.cardBar}>
          <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none">
            {paths('shield').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editCode !== null && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {editCode}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          <label className={styles.label} htmlFor="typeName">
            {FORM_TEXT.label}
          </label>

          <div className={styles.formRow}>
            <input
              id="typeName"
              type="text"
              className={`${styles.input} ${error ? styles.inputError : ''}`}
              placeholder={FORM_TEXT.placeholder}
              value={typeName}
              onChange={(e) => {
                setTypeName(e.target.value)
                setError('')
              }}
              onKeyDown={handleKeyDown}
            />

            <button type="button" className={styles.saveBtn} onClick={handleSave}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none">
                {paths('save').map((d) => <path key={d} d={d} />)}
              </svg>
              {editCode !== null ? FORM_TEXT.update : FORM_TEXT.save}
            </button>

            <button type="button" className={styles.clearBtn} onClick={clearForm}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none">
                {paths('refresh').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.clear}
            </button>
          </div>

          {error && <p className={styles.error}>{error}</p>}
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardBar}>
          <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none">
            {paths('list').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{TABLE_TEXT.title}</h2>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {COLUMNS.map((col) => (
                  <th key={col.key} className={styles.th}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                </tr>
              )}

              {sorted.map((row) => (
                <tr
                  key={row.code}
                  className={editCode === row.code ? styles.rowEditing : ''}
                >
                  <td className={`${styles.td} ${styles.codeCell}`}>{row.code}</td>
                  <td className={`${styles.td} ${styles.nameCell}`}>{row.name}</td>
                  <td className={styles.td}>
                    <button
                      type="button"
                      className={`${styles.statusBtn} ${row.active ? styles.statusOn : styles.statusOff}`}
                      onClick={() => setConfirm({ type: 'status', code: row.code, name: row.name, active: row.active })}
                      title={row.active ? TABLE_TEXT.lockHint : TABLE_TEXT.unlockHint}
                    >
                      <svg className={styles.statusIcon} viewBox="0 0 24 24" fill="none">
                        {paths('power').map((d) => <path key={d} d={d} />)}
                      </svg>
                      {row.active ? TABLE_TEXT.active : TABLE_TEXT.inactive}
                    </button>
                  </td>
                  <td className={styles.td}>
                    <button
                      type="button"
                      className={styles.editBtn}
                      onClick={() => handleEdit(row)}
                      title={TABLE_TEXT.editHint}
                    >
                      <svg className={styles.editIcon} viewBox="0 0 24 24" fill="none">
                        {paths('edit').map((d) => <path key={d} d={d} />)}
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {confirm && (
        <div className={styles.overlay} onClick={() => setConfirm(null)}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>{CONFIRM_TEXT.title}</h3>
            <p className={styles.dialogText}>{confirmMsg()}</p>
            <div className={styles.dialogName}>
              <span className={styles.dialogNameLabel}>{CONFIRM_TEXT.nameLabel}</span>
              <span className={styles.dialogNameValue}>{confirm.name}</span>
            </div>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={handleConfirm}>
                {CONFIRM_TEXT.yes}
              </button>
              <button type="button" className={styles.noBtn} onClick={() => setConfirm(null)}>
                {CONFIRM_TEXT.no}
              </button>
            </div>
          </div>
        </div>
      )}

      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.successIcon}>
              <svg viewBox="0 0 24 24" fill="none">
                <path d={ICONS.check} />
              </svg>
            </div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.message}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>
              {DIALOG_TEXT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default SecurityType
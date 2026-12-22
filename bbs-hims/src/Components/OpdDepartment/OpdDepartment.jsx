import { useEffect, useState } from 'react'
import styles from './OpdDepartment.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  EMPTY_FORM,
  CATEGORIES,
  TABLE_TEXT,
  CONFIRM_TEXT,
  COLUMNS,
  API,
  MSG,
  ICONS,
} from './OpdDepartmentData'

/* Calls the backend and returns its JSON; a failed call throws the server's message */
const api = async (url, options = {}) => {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }).catch(() => {
    throw new Error(MSG.failed)
  })
  const data = await res.json().catch(() => null)
  if (!data) throw new Error(MSG.notApi)
  if (!res.ok) throw new Error(data.message || MSG.failed)
  return data
}

/* Name of a category code for the table (H = Hospital, T = Token, old rows may have none) */
const categoryName = (code) => CATEGORIES.find((c) => c.value === code)?.label || ''

/* O.P.D Department's Record (Master Setups > O.P.D Department Management) */
const OpdDepartment = () => {
  /* From SQL Server: departments of this hospital / location (HIMS_OPD_DEPART), sorted A-Z by the database */
  const [records, setRecords] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the department being edited (null = new). The code is made by the database and never shown. */
  const [editingCode, setEditingCode] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the departments (again after every save or status change) */
  useEffect(() => {
    let alive = true
    api(API.departments)
      .then((data) => {
        if (!alive) return
        setRecords(
          data.departments.map((d) => ({
            code: d.code,
            name: d.name,
            category: d.category,
            createdAt: d.createdAt,
            inactive: !d.active,
          }))
        )
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  const counts = {
    total: records.length,
    inactive: records.filter((r) => r.inactive).length,
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* Hospital / Token: one of the two is always selected */
  const handleCategory = (value) => {
    setForm((prev) => ({ ...prev, category: value }))
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingCode(null)
    setNotice(null)
  }

  /* Old rows without a category show Hospital, so the category is never saved empty */
  const handleSelect = (r) => {
    setForm({ name: r.name, category: r.category || EMPTY_FORM.category })
    setEditingCode(r.code)
    setNotice(null)
  }

  /* Save | Update button: the name and the category are required, then ask "Are you sure?" */
  const handleSave = (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)
    const name = form.name.trim()
    if (!name) {
      setNotice({ type: 'error', text: `${LABELS.name} ${MSG.required}` })
      return
    }
    if (!CATEGORIES.some((c) => c.value === form.category)) {
      setNotice({ type: 'error', text: MSG.noCategory })
      return
    }
    setConfirm({ type: 'save', name, category: form.category })
  }

  /* Save | Update in the database: a selected department = PUT, nothing selected = POST (the database makes the code) */
  const saveRecord = async (target) => {
    const isEdit = editingCode !== null
    const url = isEdit ? `${API.departments}/${editingCode}` : API.departments
    await api(url, {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify({ name: target.name, category: target.category }),
    })
    setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
    setForm(EMPTY_FORM)
    setEditingCode(null)
  }

  /* Active / Inactive in the database (inactive = 0 in LOCK, active = 1) */
  const statusRecord = async (target) => {
    await api(`${API.departments}/${target.code}/status`, {
      method: 'PUT',
      body: JSON.stringify({ active: target.inactive }),
    })
    setNotice({ type: 'ok', text: target.inactive ? MSG.activated : MSG.deactivated })
  }

  /* "Yes" in the popup: runs the save or the status change, then reloads the list */
  const handleConfirm = async () => {
    if (saving) return
    const target = confirm
    setSaving(true)
    try {
      if (target.type === 'save') {
        await saveRecord(target)
      } else {
        await statusRecord(target)
      }
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
      setConfirm(null)
    }
  }

  const confirmMsg = () => {
    if (!confirm) return ''
    if (confirm.type === 'save') return editingCode !== null ? CONFIRM_TEXT.updateMsg : CONFIRM_TEXT.saveMsg
    return confirm.inactive ? CONFIRM_TEXT.activateMsg : CONFIRM_TEXT.deactivateMsg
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

      <div className={styles.content}>
        <form className={styles.form} onSubmit={handleSave}>
          <div className={styles.cardBar}>
            <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          </div>

          <div className={styles.formBody}>
            <label className={styles.label}>
              <span>
                {LABELS.name} <span className={styles.req}>*</span>
              </span>
              <input className={styles.input} type="text" name="name" value={form.name} onChange={handleChange} required />
            </label>

            {/* Category: Hospital (H) or Token (T), one is always selected */}
            <div className={styles.label}>
              <span>
                {LABELS.category} <span className={styles.req}>*</span>
              </span>
              <div className={styles.segment} role="radiogroup" aria-label={LABELS.category}>
                {CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={form.category === c.value}
                    className={`${styles.segmentBtn} ${form.category === c.value ? styles.segmentOn : ''}`}
                    onClick={() => handleCategory(c.value)}
                  >
                    <svg className={styles.segmentIcon} viewBox="0 0 24 24" aria-hidden="true">
                      <path d={ICONS[c.icon]} />
                    </svg>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.actions}>
              <button type="submit" className={styles.saveBtn} disabled={saving}>
                {saving ? FORM_TEXT.saving : FORM_TEXT.save}
              </button>
              <button type="button" className={styles.clearBtn} onClick={handleClear}>{FORM_TEXT.clear}</button>
              <span className={styles.requiredNote}>
                <span className={styles.req}>*</span> {FORM_TEXT.requiredNote}
              </span>
            </div>

            {/* Message from the server (saved / error) */}
            {notice && (
              <p className={`${styles.notice} ${styles[`notice_${notice.type}`]}`} role={notice.type === 'error' ? 'alert' : 'status'}>
                {notice.text}
              </p>
            )}
          </div>
        </form>

        <section className={styles.records}>
          <div className={styles.cardBar}>
            <h2 className={styles.cardTitle}>{TABLE_TEXT.title}</h2>
            <span className={styles.recordsHint}>
              {records.length} {TABLE_TEXT.hint}
            </span>
          </div>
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
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.code} className={editingCode === r.code ? styles.rowEditing : ''}>
                      <td className={styles.td}>
                        <button type="button" className={styles.selectBtn} onClick={() => handleSelect(r)}>
                          {TABLE_TEXT.select}
                        </button>
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={`${styles.lockBtn} ${r.inactive ? styles.lockBtnOn : ''}`}
                          onClick={() => setConfirm({ type: 'status', code: r.code, name: r.name, inactive: r.inactive })}
                        >
                          {r.inactive ? TABLE_TEXT.activate : TABLE_TEXT.deactivate}
                        </button>
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={styles.td}>{categoryName(r.category)}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.inactive ? styles.statusLocked : ''}`}>
                          <span className={styles.statusDot} />
                          {r.inactive ? TABLE_TEXT.inactive : TABLE_TEXT.active}
                        </span>
                      </td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.createdAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {confirm && (
        <div className={styles.overlay} onClick={() => !saving && setConfirm(null)}>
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
              <button type="button" className={styles.yesBtn} onClick={handleConfirm} disabled={saving}>
                {CONFIRM_TEXT.yes}
              </button>
              <button type="button" className={styles.noBtn} onClick={() => setConfirm(null)} disabled={saving}>
                {CONFIRM_TEXT.no}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdDepartment
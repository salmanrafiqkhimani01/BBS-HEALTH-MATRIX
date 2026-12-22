import { useEffect, useState } from 'react'
import styles from './MainWard.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  EMPTY_FORM,
  MAX,
  TABLE_TEXT,
  CONFIRM_TEXT,
  COLUMNS,
  API,
  MSG,
  ICONS,
} from './MainWardData'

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

/* Ward's Record (Master Setups > Wards > Main Ward) */
const MainWard = () => {
  /* From SQL Server: wards (SETUP_HIMS_WARDS) and departments (HIMS_OPD_DEPART) */
  const [records, setRecords] = useState([])
  const [departments, setDepartments] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  /* form.department = department code (OPD_CODE as text); the page shows its name */
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the ward being edited (null = new ward). The code is made by the database and never shown. */
  const [editingNo, setEditingNo] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the departments and wards (again after every save or lock) */
  useEffect(() => {
    let alive = true
    api(API.wards)
      .then((data) => {
        if (!alive) return
        setDepartments(data.departments)
        setRecords(
          data.wards.map((w) => ({
            wardNo: w.code,
            department: w.deptCode,
            name: w.name,
            locked: !w.active,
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
    locked: records.filter((r) => r.locked).length,
  }

  /* Unlocked departments can be chosen; a locked one shows only when it is the selected ward's department */
  const deptOptions = departments.filter((d) => d.active || d.code === form.department)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingNo(null)
  }

  /* Selecting a ward fills its department and name */
  const handleSelect = (r) => {
    setForm({ department: r.department, name: r.name })
    setEditingNo(r.wardNo)
    setNotice(null)
  }

  /* Save | Update: a selected ward = PUT, nothing selected = POST (the database makes the ward code).
     Department and ward name are both required. */
  const handleSave = async (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)

    const noDept = !form.department
    const noName = !form.name.trim()
    if (noDept || noName) {
      const text = noDept && noName ? MSG.noBoth : noDept ? MSG.noDept : MSG.noName
      setNotice({ type: 'error', text })
      return
    }

    const isEdit = editingNo !== null
    const url = isEdit ? `${API.wards}/${editingNo}` : API.wards
    setSaving(true)
    try {
      await api(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify({ deptCode: form.department, name: form.name.trim() }),
      })
      setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
      resetForm()
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  /* Lock / unlock in the database */
  const handleConfirm = async () => {
    const target = confirm
    setSaving(true)
    try {
      await api(`${API.wards}/${target.wardNo}/status`, {
        method: 'PUT',
        body: JSON.stringify({ active: target.locked }),
      })
      setNotice({ type: 'ok', text: target.locked ? MSG.unlocked : MSG.locked })
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
      setConfirm(null)
    }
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
                {LABELS.department} <span className={styles.req}>*</span>
              </span>
              <select
                className={`${styles.input} ${styles.select}`}
                name="department"
                value={form.department}
                onChange={handleChange}
                required
              >
                <option value="">{FORM_TEXT.departmentPlaceholder}</option>
                {deptOptions.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.active ? d.name : `${d.name} ${FORM_TEXT.lockedDept}`}
                  </option>
                ))}
              </select>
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
                maxLength={MAX.name}
                required
              />
            </label>

            <div className={styles.actions}>
              <button type="submit" className={styles.saveBtn} disabled={saving}>
                {saving ? FORM_TEXT.saving : FORM_TEXT.save}
              </button>
                            <button type="button" className={styles.clearBtn} onClick={resetForm}>{FORM_TEXT.clear}</button>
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
                  /* Sorted by ward name A-Z by the database (same as the old site) */
                  records.map((r) => (
                    <tr key={r.wardNo} className={editingNo === r.wardNo ? styles.rowEditing : ''}>
                      <td className={styles.td}>
                        <button type="button" className={styles.selectBtn} onClick={() => handleSelect(r)}>
                          {TABLE_TEXT.select}
                        </button>
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={`${styles.lockBtn} ${r.locked ? styles.lockBtnOn : ''}`}
                          onClick={() => setConfirm(r)}
                        >
                          {r.locked ? TABLE_TEXT.unlock : TABLE_TEXT.lock}
                        </button>
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.locked ? styles.statusLocked : ''}`}>
                          <span className={styles.statusDot} />
                          {r.locked ? TABLE_TEXT.locked : TABLE_TEXT.unlocked}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {confirm && (
        <div className={styles.overlay} onClick={() => setConfirm(null)}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ward-confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <span className={styles.alertIcon} aria-hidden="true">!</span>
            <h3 id="ward-confirm-title" className={styles.dialogTitle}>{CONFIRM_TEXT.title}</h3>
            <p className={styles.dialogText}>
              {confirm.locked ? CONFIRM_TEXT.unlockMessage : CONFIRM_TEXT.lockMessage}
            </p>
            <p className={styles.dialogName}>{confirm.name}</p>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.confirmBtn} onClick={handleConfirm} disabled={saving} autoFocus>
                {confirm.locked ? CONFIRM_TEXT.yesUnlock : CONFIRM_TEXT.yesLock}
              </button>
              <button type="button" className={styles.cancelBtn} onClick={() => setConfirm(null)}>
                {CONFIRM_TEXT.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MainWard
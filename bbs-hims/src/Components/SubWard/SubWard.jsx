import { useEffect, useState } from 'react'
import styles from './SubWard.module.css'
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
} from './SubWardData'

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

/* Sub-Ward's Record (Master Setups > Wards > Sub Ward) */
const SubWard = () => {
  /* From SQL Server: sub wards (SETUP_HIMS_SWARDS) and unlocked wards (SETUP_HIMS_WARDS) */
  const [records, setRecords] = useState([])
  const [wards, setWards] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  /* form.ward = ward code (WCODE as text); the page shows the ward name */
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the sub ward being edited (null = new). The code is made by the database and never shown. */
  const [editingNo, setEditingNo] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the wards and sub wards (again after every save or lock) */
  useEffect(() => {
    let alive = true
    api(API.subWards)
      .then((data) => {
        if (!alive) return
        setWards(data.wards)
        setRecords(
          data.subWards.map((s) => ({
            subWardNo: s.code,
            wardCode: s.wardCode,
            name: s.name,
            floor: s.floor,
            locked: !s.active,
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
  /* Sub wards of the chosen ward (newest first, sorted by the database) */
  const filtered = records.filter((r) => r.wardCode === form.ward)
  const selectedWard = wards.find((w) => w.code === form.ward)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* New sub ward: choosing a ward starts a fresh form for that ward.
     Editing a selected sub ward: only the ward changes (the sub ward can be moved to another ward). */
  const handleWardChange = (e) => {
    const ward = e.target.value
    setNotice(null)
    if (editingNo !== null) {
      setForm((prev) => ({ ...prev, ward }))
      return
    }
    setForm({ ...EMPTY_FORM, ward })
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingNo(null)
    setNotice(null)
  }

  const handleSelect = (r) => {
    setForm({ ward: r.wardCode, name: r.name, floor: r.floor })
    setEditingNo(r.subWardNo)
    setNotice(null)
  }

  /* Save | Update: a selected sub ward = PUT, nothing selected = POST (the database makes the code).
     Ward, sub-ward name and floor name are all required. */
  const handleSave = async (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)

    const missing = []
    if (!form.ward) missing.push(LABELS.ward)
    if (!form.name.trim()) missing.push(LABELS.name)
    if (!form.floor.trim()) missing.push(LABELS.floor)
    if (missing.length) {
      setNotice({ type: 'error', text: `${missing.join(', ')} ${MSG.required}` })
      return
    }

    const isEdit = editingNo !== null
    const url = isEdit ? `${API.subWards}/${editingNo}` : API.subWards
    setSaving(true)
    try {
      await api(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify({ wardCode: Number(form.ward), name: form.name.trim(), floor: form.floor.trim() }),
      })
      setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
      setForm({ ...EMPTY_FORM, ward: form.ward })
      setEditingNo(null)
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
      await api(`${API.subWards}/${target.subWardNo}/status`, {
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
                {LABELS.ward} <span className={styles.req}>*</span>
              </span>
              <select
                className={`${styles.input} ${styles.select}`}
                name="ward"
                value={form.ward}
                onChange={handleWardChange}
                required
              >
                <option value="">{FORM_TEXT.wardPlaceholder}</option>
                {wards.map((w) => (
                  <option key={w.code} value={w.code}>{w.name}</option>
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

            <label className={styles.label}>
              <span>
                {LABELS.floor} <span className={styles.req}>*</span>
              </span>
              <input
                className={styles.input}
                type="text"
                name="floor"
                value={form.floor}
                onChange={handleChange}
                maxLength={MAX.floor}
                required
              />
            </label>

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
              {selectedWard ? `${selectedWard.name} · ${filtered.length} ${TABLE_TEXT.hint}` : TABLE_TEXT.noWardHint}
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
                {!form.ward ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.selectWard}</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.subWardNo} className={editingNo === r.subWardNo ? styles.rowEditing : ''}>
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
                      <td className={styles.td}>{r.floor}</td>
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
            aria-labelledby="subward-confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <span className={styles.alertIcon} aria-hidden="true">!</span>
            <h3 id="subward-confirm-title" className={styles.dialogTitle}>{CONFIRM_TEXT.title}</h3>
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

export default SubWard
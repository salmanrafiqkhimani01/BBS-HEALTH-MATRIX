import { useEffect, useState } from 'react'
import styles from './ServicesManagement.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  LAB_CONTROL,
  LAB_BLANK,
  EMPTY_FORM,
  MAX,
  TABLE_TEXT,
  CONFIRM_TEXT,
  COLUMNS,
  API,
  MSG,
  ICONS,
} from './ServicesManagementData'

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

/* Service's Record (Master Setups > Services > Services Management) */
const ServicesManagement = () => {
  /* From SQL Server: services (SETUP_HIMS_SERVICE), controls (SETUP_HIMS_HSERVICE), lab departments (LAB_DEPART) */
  const [records, setRecords] = useState([])
  const [controls, setControls] = useState([])
  const [departments, setDepartments] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  /* form.control = HEAD_CODE as text; form.department = DEPT_CODE (the page shows the names) */
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the service being edited (null = new). The code is kept here only, never shown. */
  const [editingId, setEditingId] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the controls, departments and services (again after every save or lock) */
  useEffect(() => {
    let alive = true
    api(API.services)
      .then((data) => {
        if (!alive) return
        setControls(data.heads)
        setDepartments(data.departments)
        setRecords(
          data.services.map((s) => ({
            id: s.code,
            control: String(s.headCode),
            name: s.name,
            locked: !s.active,
            tubeType: s.tubeType,
            tubeInstruction: s.tubeInstruction,
            sampleVolume: s.sampleVolume,
            reportDays: s.reportDays,
            labCode: s.labCode,
            department: s.department,
          }))
        )
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  const controlName = controls.find((c) => String(c.code) === form.control)?.name || ''
  const isLab = controlName.toUpperCase() === LAB_CONTROL
  const counts = {
    total: records.length,
    locked: records.filter((r) => r.locked).length,
  }
  /* Services of the chosen control, already sorted by name A-Z by the database */
  const filtered = records.filter((r) => r.control === form.control)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* New service: choosing a control starts a fresh form for that control.
     Editing a selected service: only the control changes (it can be moved to another control). */
  const handleControlChange = (e) => {
    const control = e.target.value
    setNotice(null)
    if (editingId !== null) {
      setForm((prev) => ({ ...prev, control }))
      return
    }
    setForm({ ...EMPTY_FORM, control })
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  const handleSelect = (r) => {
    setForm({
      control: r.control,
      name: r.name,
      tubeType: r.tubeType,
      tubeInstruction: r.tubeInstruction,
      sampleVolume: r.sampleVolume,
      reportDays: r.reportDays,
      labCode: r.labCode,
      department: r.department,
    })
    setEditingId(r.id)
    setNotice(null)
  }

  /* Lock / unlock in the database */
  const handleLock = async (id, locked) => {
    await api(`${API.services}/${id}/status`, { method: 'PUT', body: JSON.stringify({ active: locked }) })
  }

  /* Save | Update: a selected service = PUT, nothing selected = POST (the database makes the code).
     The lab fields are sent only for LABORATORY; the database saves them only for LABORATORY too. */
  const saveRecord = async () => {
    const lab = isLab
      ? {
          tubeType: form.tubeType.trim(),
          tubeInstruction: form.tubeInstruction.trim(),
          sampleVolume: form.sampleVolume.trim(),
          reportDays: String(form.reportDays).trim(),
          labCode: form.labCode.trim(),
          department: form.department,
        }
      : LAB_BLANK
    const data = { headCode: Number(form.control), name: form.name.trim(), ...lab }
    const isEdit = editingId !== null
    const url = isEdit ? `${API.services}/${editingId}` : API.services
    await api(url, { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(data) })
  }

  /* Control name and service name are both required */
  const handleSave = (e) => {
    e.preventDefault()
    setNotice(null)
    const noControl = !form.control
    const noName = !form.name.trim()
    if (noControl || noName) {
      const text = noControl && noName ? MSG.noBoth : noControl ? MSG.noControl : MSG.noName
      setNotice({ type: 'error', text })
      return
    }
    setConfirm({ type: 'save', name: form.name.trim() })
  }

  const handleConfirm = async () => {
    setSaving(true)
    try {
      if (confirm.type === 'save') {
        await saveRecord()
        setNotice({ type: 'ok', text: editingId !== null ? MSG.updated : MSG.saved })
        setForm({ ...EMPTY_FORM, control: form.control })
        setEditingId(null)
      } else {
        await handleLock(confirm.id, confirm.locked)
        setNotice({ type: 'ok', text: confirm.locked ? MSG.unlocked : MSG.locked })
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
    if (confirm.type === 'save') return editingId !== null ? CONFIRM_TEXT.updateMsg : CONFIRM_TEXT.saveMsg
    return confirm.locked ? CONFIRM_TEXT.unlockMsg : CONFIRM_TEXT.lockMsg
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
                {LABELS.control} <span className={styles.req}>*</span>
              </span>
              <select
                className={`${styles.input} ${styles.select}`}
                name="control"
                value={form.control}
                onChange={handleControlChange}
                required
              >
                <option value="">{FORM_TEXT.controlPlaceholder}</option>
                {controls.map((c) => (
                  <option key={c.code} value={String(c.code)}>{c.name}</option>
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

            {isLab && (
              <>
                <div className={styles.rowTwo}>
                  <label className={styles.label}>
                    <span>{LABELS.tubeType}</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="tubeType"
                      value={form.tubeType}
                      onChange={handleChange}
                      maxLength={MAX.tubeType}
                    />
                  </label>
                  <label className={styles.label}>
                    <span>{LABELS.tubeInstruction}</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="tubeInstruction"
                      value={form.tubeInstruction}
                      onChange={handleChange}
                      maxLength={MAX.tubeInstruction}
                    />
                  </label>
                </div>

                <div className={styles.rowTwo}>
                  <label className={styles.label}>
                    <span>{LABELS.sampleVolume}</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="sampleVolume"
                      value={form.sampleVolume}
                      onChange={handleChange}
                      maxLength={MAX.sampleVolume}
                    />
                  </label>
                  <label className={styles.label}>
                    <span>{LABELS.reportDays}</span>
                    <input
                      className={styles.input}
                      type="number"
                      min="0"
                      max={MAX.reportDays}
                      step="1"
                      name="reportDays"
                      value={form.reportDays}
                      onChange={handleChange}
                    />
                  </label>
                </div>

                <div className={styles.rowTwo}>
                  <label className={styles.label}>
                    <span>{LABELS.labCode}</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="labCode"
                      value={form.labCode}
                      onChange={handleChange}
                      maxLength={MAX.labCode}
                    />
                  </label>
                </div>

                <label className={styles.label}>
                  <span>{LABELS.department}</span>
                  <select
                    className={`${styles.input} ${styles.select}`}
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                  >
                    <option value="">{FORM_TEXT.departmentPlaceholder}</option>
                    {departments.map((d) => (
                      <option key={d.code} value={d.code}>{d.name}</option>
                    ))}
                  </select>
                </label>
              </>
            )}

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
              {form.control ? `${controlName} · ${filtered.length} ${TABLE_TEXT.hint}` : TABLE_TEXT.noControlHint}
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
                {!form.control ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.selectControl}</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.id} className={editingId === r.id ? styles.rowEditing : ''}>
                      <td className={styles.td}>
                        <button type="button" className={styles.selectBtn} onClick={() => handleSelect(r)}>
                          {TABLE_TEXT.select}
                        </button>
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={`${styles.lockBtn} ${r.locked ? styles.lockBtnOn : ''}`}
                          onClick={() => setConfirm({ type: 'lock', id: r.id, name: r.name, locked: r.locked })}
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
              <button type="button" className={styles.noBtn} onClick={() => setConfirm(null)}>
                {CONFIRM_TEXT.no}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ServicesManagement
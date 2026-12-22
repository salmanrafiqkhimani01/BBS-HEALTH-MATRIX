import { useEffect, useState } from 'react'
import styles from './ErDoctorManagement.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  FIELD_ROWS,
  EMPTY_FORM,
  TABLE_TEXT,
  COLUMNS,
  MAX_DOCTORS,
  CONFIRM_TEXT,
  API,
  MSG,
  ICONS,
} from './ErDoctorManagementData'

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

/* E.R Doctor Management (Master Setups > Doctors > E.R Doctor Management) */
const ErDoctorManagement = () => {
  /* From SQL Server: all doctors of this hospital / location (SETUP_HIMS_DR), sorted A-Z by the database */
  const [records, setRecords] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the doctor being edited (null = new). The code is made by the database and never shown. */
  const [editingId, setEditingId] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the doctors (again after every save / lock) */
  useEffect(() => {
    let alive = true
    api(API.doctors)
      .then((d) => alive && setRecords(d.doctors))
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  const counts = {
    roster: records.length,
    locked: records.filter((r) => !r.active).length,
  }

  /* The database keeps every doctor; the page shows only the first MAX_DOCTORS (A-Z) */
  const shown = records.slice(0, MAX_DOCTORS)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setNotice(null)
  }

  /* Locked doctors can be edited too */
  const handleSelect = (r) => {
    setForm({
      doctorName: r.name,
      pmdc: r.pmdc,
      cnic: r.cnic,
      phone: r.phone,
      doj: r.doj,
      address: r.address,
    })
    setEditingId(r.code)
    setNotice(null)
  }

  /* Save Doctor: the browser checks the required fields first, then ask "Are you sure?" */
  const handleSave = (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)
    setConfirm({ type: 'save', name: form.doctorName.trim() })
  }

  /* "Yes" in the popup:
     save -> a selected doctor = PUT, nothing selected = POST (the database makes the code)
     lock -> PUT /:code/status with the opposite of the current status */
  const handleConfirm = async () => {
    if (saving || !confirm) return
    setSaving(true)
    try {
      if (confirm.type === 'save') {
        const isEdit = editingId !== null
        await api(isEdit ? `${API.doctors}/${editingId}` : API.doctors, {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(form),
        })
        setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
        setForm(EMPTY_FORM)
        setEditingId(null)
      } else {
        await api(`${API.doctors}/${confirm.code}/status`, {
          method: 'PUT',
          body: JSON.stringify({ active: confirm.locked }),
        })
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
            {FIELD_ROWS.map((row) => (
              <div key={row.id} className={row.layout === 'two' ? styles.rowTwo : styles.rowThree}>
                {row.fields.map((f) => (
                  <label key={f.name} className={styles.label}>
                    <span>
                      {f.label} {f.required && <span className={styles.req}>*</span>}
                    </span>
                    <input
                      className={`${styles.input} ${f.mono ? styles.inputMono : ''}`}
                      type={f.type}
                      name={f.name}
                      value={form[f.name]}
                      onChange={handleChange}
                      placeholder={f.placeholder}
                      required={f.required}
                      maxLength={f.maxLength}
                      inputMode={f.inputMode}
                    />
                  </label>
                ))}
              </div>
            ))}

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
              {shown.length} / {records.length} {TABLE_TEXT.hint}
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
                {shown.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  shown.map((r) => (
                    <tr key={r.code}>
                      <td className={styles.td}>
                        <button type="button" className={styles.selectBtn} onClick={() => handleSelect(r)}>
                          {TABLE_TEXT.select}
                        </button>
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={styles.lockBtn}
                          onClick={() => {
                            setNotice(null)
                            setConfirm({ type: 'lock', code: r.code, name: r.name, locked: !r.active })
                          }}
                          disabled={saving}
                        >
                          {r.active ? TABLE_TEXT.lock : TABLE_TEXT.unlock}
                        </button>
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.pmdc}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.cnic}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.phone}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.doj}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.active ? '' : styles.statusLocked}`}>
                          <span className={styles.statusDot} />
                          {r.active ? TABLE_TEXT.unlocked : TABLE_TEXT.locked}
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

export default ErDoctorManagement
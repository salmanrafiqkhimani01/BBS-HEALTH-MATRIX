import { useEffect, useState } from 'react'
import styles from './ConsultantEntry.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  RPT_OPTIONS,
  EMPTY_FORM,
  MAX,
  TABLE_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './ConsultantEntryData'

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

/* Consultant Entry (Master Setups > Doctors > Consultant/Doctor Setup) */
const ConsultantEntry = () => {
  /* Consultants and the Speciality list from SQL Server (HIMS_DOCTORS, HIMS_SPECIALITY) */
  const [records, setRecords] = useState([])
  const [specialities, setSpecialities] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the consultant being edited (null = new). 0 is a real code (SELF), so always compare with null. */
  const [editingId, setEditingId] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the consultants and specialities (again after every save or lock) */
  useEffect(() => {
    let alive = true
    api(API.consultants)
      .then((data) => {
        if (!alive) return
        setSpecialities(data.specialities)
        setRecords(
          data.consultants.map((c) => ({
            id: c.code,
            name: c.name,
            specCode: c.specCode,
            speciality: c.specName,
            mobile: c.mobile,
            email: c.email,
            address: c.address,
            area: c.area,
            residence: c.residence,
            office: c.office,
            ntn: c.ntn,
            share: c.share,
            rpt: c.rpt,
            locked: !c.active,
          }))
        )
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  const counts = {
    roster: records.length,
    locked: records.filter((r) => r.locked).length,
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  const handleSelect = (r) => {
    setForm({
      name: r.name,
      speciality: r.specCode,
      mobile: r.mobile,
      email: r.email,
      address: r.address,
      area: r.area,
      residence: r.residence,
      office: r.office,
      ntn: r.ntn,
      share: String(r.share),
      rpt: r.rpt,
    })
    setEditingId(r.id)
    setNotice(null)
  }

  /* Lock / unlock in the database */
  const handleLock = async (id, locked) => {
    await api(`${API.consultants}/${id}/status`, { method: 'PUT', body: JSON.stringify({ active: locked }) })
  }

  /* New consultant = POST (the database makes the code), existing consultant = PUT.
     Only the name is required; empty fields are saved as NULL by the backend. */
  const saveRecord = async () => {
    const data = {
      name: form.name.trim(),
      specCode: form.speciality,
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      area: form.area.trim(),
      residence: form.residence.trim(),
      office: form.office.trim(),
      ntn: form.ntn.trim(),
      share: Number(form.share),
      rpt: form.rpt,
    }
    const isEdit = editingId !== null
    const url = isEdit ? `${API.consultants}/${editingId}` : API.consultants
    await api(url, { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(data) })
  }

  const handleSave = (e) => {
    e.preventDefault()
    setNotice(null)
    if (!form.name.trim()) {
      setNotice({ type: 'error', text: MSG.noName })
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
        handleClear()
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
    if (confirm.type === 'save') return editingId !== null ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg
    return confirm.locked ? DIALOG_TEXT.unlockMsg : DIALOG_TEXT.lockMsg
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
              <span>{LABELS.speciality}</span>
              <select
                className={`${styles.input} ${styles.select}`}
                name="speciality"
                value={form.speciality}
                onChange={handleChange}
              >
                <option value="">{FORM_TEXT.specPlaceholder}</option>
                {specialities.map((s) => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
            </label>

            <label className={styles.label}>
              <span>{LABELS.mobile}</span>
              <input className={styles.input} type="tel" name="mobile" value={form.mobile} onChange={handleChange} maxLength={MAX.mobile} />
            </label>

            <label className={styles.label}>
              <span>{LABELS.email}</span>
              <input className={styles.input} type="email" name="email" value={form.email} onChange={handleChange} maxLength={MAX.email} />
            </label>

            <label className={styles.label}>
              <span>{LABELS.address}</span>
              <input className={styles.input} type="text" name="address" value={form.address} onChange={handleChange} maxLength={MAX.address} />
            </label>

            <label className={styles.label}>
              <span>{LABELS.area}</span>
              <input className={styles.input} type="text" name="area" value={form.area} onChange={handleChange} maxLength={MAX.area} />
            </label>

            <div className={styles.rowTwo}>
              <label className={styles.label}>
                <span>{LABELS.residence}</span>
                <input className={styles.input} type="text" name="residence" value={form.residence} onChange={handleChange} maxLength={MAX.residence} />
              </label>
              <label className={styles.label}>
                <span>{LABELS.office}</span>
                <input className={styles.input} type="text" name="office" value={form.office} onChange={handleChange} maxLength={MAX.office} />
              </label>
            </div>

            <div className={styles.rowTwo}>
              <label className={styles.label}>
                <span>{LABELS.ntn}</span>
                <input className={styles.input} type="text" name="ntn" value={form.ntn} onChange={handleChange} maxLength={MAX.ntn} />
              </label>
              <label className={styles.label}>
                <span>
                  {LABELS.share} <span className={styles.shareValue}>{form.share}%</span>
                </span>
                <span className={styles.rangeBox}>
                  <input
                    className={styles.range}
                    type="range"
                    name="share"
                    min="0"
                    max="100"
                    step="1"
                    value={form.share}
                    onChange={handleChange}
                  />
                </span>
              </label>
            </div>

            <label className={styles.label}>
              <span>{LABELS.rpt}</span>
              <select className={`${styles.input} ${styles.select}`} name="rpt" value={form.rpt} onChange={handleChange}>
                <option value="">{FORM_TEXT.rptPlaceholder}</option>
                {RPT_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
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
                  /* Same order as the old site: by name A-Z (sorted by the database) */
                  records.map((r) => (
                    <tr key={r.id} className={editingId === r.id ? styles.rowEditing : ''}>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={styles.editBtn}
                          onClick={() => handleSelect(r)}
                          aria-label={`${TABLE_TEXT.select} ${r.name}`}
                        >
                          <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            {ICONS.edit.map((d) => <path key={d} d={d} />)}
                          </svg>
                        </button>
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={`${styles.lockBtn} ${r.locked ? styles.lockBtnOn : ''}`}
                          onClick={() => setConfirm({ type: 'lock', id: r.id, name: r.name, locked: r.locked })}
                          title={r.locked ? TABLE_TEXT.unlock : TABLE_TEXT.lock}
                          aria-label={`${r.locked ? TABLE_TEXT.unlock : TABLE_TEXT.lock} ${r.name}`}
                        >
                          <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            {(r.locked ? ICONS.unlock : ICONS.lock).map((d) => <path key={d} d={d} />)}
                          </svg>
                        </button>
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.speciality}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.mobile}</td>
                      <td className={styles.td}>{r.email}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.ntn}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.share}%</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.locked ? styles.statusLocked : ''}`}>
                          <span className={styles.statusDot} />
                          {r.locked ? TABLE_TEXT.locked : TABLE_TEXT.active}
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
            <h3 className={styles.dialogTitle}>{DIALOG_TEXT.title}</h3>
            <p className={styles.dialogText}>{confirmMsg()}</p>
            <div className={styles.dialogName}>
              <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
              <span className={styles.dialogNameValue}>{confirm.name}</span>
            </div>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={handleConfirm} disabled={saving}>
                {DIALOG_TEXT.yes}
              </button>
              <button type="button" className={styles.noBtn} onClick={() => setConfirm(null)}>
                {DIALOG_TEXT.no}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ConsultantEntry
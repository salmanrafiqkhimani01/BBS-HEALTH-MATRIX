import { useEffect, useState } from 'react'
import styles from './ReportingDoctor.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  DEFAULT_HEAD,
  EMPTY_FORM,
  TABLE_TEXT,
  COLUMNS,
  CONFIRM_TEXT,
  IMAGE,
  API,
  MSG,
  ICONS,
} from './ReportingDoctorData'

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

/* Reads a chosen image file as 'data:image/...;base64,...' (sent to the backend, saved in the database) */
const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error(MSG.badImage))
    reader.readAsDataURL(file)
  })

/* Report Doctor Registration (Master Setups > Doctors > Reporting Doctor) */
const ReportingDoctor = () => {
  /* Doctors and the Head Service list from SQL Server (HIMS_RP_DOCTOR, SETUP_HIMS_HSERVICE) */
  const [records, setRecords] = useState([])
  const [heads, setHeads] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  /* { name, url, isNew }: isNew = a file chosen now (sent on save); false = the saved signature */
  const [signature, setSignature] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [fileKey, setFileKey] = useState(0)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Code of the head chosen when the form is empty (EMERGENCY, like the page before) */
  const defaultHead = (list) => String(list.find((h) => h.name.toUpperCase() === DEFAULT_HEAD)?.code ?? '')

  /* Load the doctors and heads (again after every save or lock) */
  useEffect(() => {
    let alive = true
    api(API.doctors)
      .then((data) => {
        if (!alive) return
        setHeads(data.heads)
        setRecords(
          data.doctors.map((d) => ({
            id: d.code,
            headCode: String(d.headCode || ''),
            headName: d.headName,
            name: d.name,
            foreignDegree: d.fDegree,
            degree: d.degree,
            signature: d.signature || null,
            signatureName: d.signature ? FORM_TEXT.savedSignature : '',
            locked: !d.active,
          }))
        )
        setForm((prev) => (prev.headCode ? prev : { ...prev, headCode: defaultHead(data.heads) }))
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
  const recent = [...records].reverse()

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* A chosen image is checked here, then read so it can be saved in the database */
  const handleFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setNotice(null)
    if (!IMAGE.types.includes(file.type)) {
      setNotice({ type: 'error', text: MSG.badImage })
      setFileKey((k) => k + 1)
      return
    }
    if (file.size > IMAGE.maxMb * 1024 * 1024) {
      setNotice({ type: 'error', text: MSG.bigImage })
      setFileKey((k) => k + 1)
      return
    }
    try {
      setSignature({ name: file.name, url: await readFile(file), isNew: true })
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    }
  }

  const handleClear = () => {
    setForm({ ...EMPTY_FORM, headCode: defaultHead(heads) })
    setSignature(null)
    setEditingId(null)
    setFileKey((k) => k + 1)
  }

  const handleSelect = (r) => {
    setForm({
      doctorId: String(r.id),
      headCode: r.headCode,
      doctorName: r.name,
      foreignDegree: r.foreignDegree,
      degree: r.degree,
    })
    setSignature(r.signature ? { name: r.signatureName, url: r.signature, isNew: false } : null)
    setEditingId(r.id)
    setFileKey((k) => k + 1)
    setNotice(null)
  }

  /* Lock / unlock in the database */
  const handleLock = async (id, locked) => {
    await api(`${API.doctors}/${id}/status`, { method: 'PUT', body: JSON.stringify({ active: locked }) })
  }

  /* New doctor = POST (the database makes the Doctor ID), existing doctor = PUT.
     The signature is sent only when a new file was chosen; otherwise the saved one stays. */
  const saveRecord = async () => {
    const data = {
      headCode: form.headCode,
      name: form.doctorName.trim(),
      fDegree: form.foreignDegree.trim(),
      degree: form.degree.trim(),
      signature: signature && signature.isNew ? signature.url : null,
    }
    const url = editingId ? `${API.doctors}/${editingId}` : API.doctors
    await api(url, { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(data) })
  }

  const handleSave = (e) => {
    e.preventDefault()
    setNotice(null)
    if (!form.headCode) {
      setNotice({ type: 'error', text: MSG.noHead })
      return
    }
    setConfirm({ type: 'save', name: form.doctorName.trim() })
  }

  const handleConfirm = async () => {
    setSaving(true)
    try {
      if (confirm.type === 'save') {
        await saveRecord()
        setNotice({ type: 'ok', text: editingId ? MSG.updated : MSG.saved })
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
    if (confirm.type === 'save') return editingId ? CONFIRM_TEXT.updateMsg : CONFIRM_TEXT.saveMsg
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
            <div className={styles.rowTwo}>
              <label className={styles.label}>
                <span>{LABELS.doctorId}</span>
                <input
                  className={`${styles.input} ${styles.inputAuto}`}
                  type="text"
                  name="doctorId"
                  value={form.doctorId}
                  placeholder={FORM_TEXT.autoId}
                  readOnly
                />
              </label>

              <label className={styles.label}>
                <span>{LABELS.headCode}</span>
                <select
                  className={`${styles.input} ${styles.select}`}
                  name="headCode"
                  value={form.headCode}
                  onChange={handleChange}
                >
                  <option value="">{FORM_TEXT.selectPlaceholder}</option>
                  {heads.map((h) => (
                    <option key={h.code} value={String(h.code)}>{h.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className={styles.label}>
              <span>
                {LABELS.doctorName} <span className={styles.req}>*</span>
              </span>
              <input
                className={styles.input}
                type="text"
                name="doctorName"
                value={form.doctorName}
                onChange={handleChange}
                maxLength={FORM_TEXT.nameMax}
                required
              />
            </label>

            <div className={styles.label}>
              <span>{LABELS.signature}</span>
              <div className={styles.fileRow}>
                <label className={styles.fileBox}>
                  <input
                    key={fileKey}
                    type="file"
                    accept={IMAGE.types.join(',')}
                    className={styles.fileInput}
                    onChange={handleFile}
                  />
                  <span className={styles.fileBtn}>
                    <svg className={styles.fileIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      {ICONS.upload.map((d) => <path key={d} d={d} />)}
                    </svg>
                    {FORM_TEXT.chooseFile}
                  </span>
                  <span className={styles.fileName}>{signature ? signature.name : FORM_TEXT.noFile}</span>
                </label>
                {signature && (
                  <img src={signature.url} alt={FORM_TEXT.signatureAlt} className={styles.sigPreview} />
                )}
              </div>
            </div>

            <div className={styles.rowTwo}>
              <label className={styles.label}>
                <span>{LABELS.foreignDegree}</span>
                <input
                  className={styles.input}
                  type="text"
                  name="foreignDegree"
                  value={form.foreignDegree}
                  onChange={handleChange}
                  maxLength={FORM_TEXT.degreeMax}
                />
              </label>

              <label className={styles.label}>
                <span>{LABELS.degree}</span>
                <input
                  className={styles.input}
                  type="text"
                  name="degree"
                  value={form.degree}
                  onChange={handleChange}
                  maxLength={FORM_TEXT.degreeMax}
                />
              </label>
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
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  recent.map((r) => (
                    <tr key={r.id}>
                      <td className={styles.td}>
                        <button type="button" className={styles.selectBtn} onClick={() => handleSelect(r)}>
                          {TABLE_TEXT.select}
                        </button>
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={styles.lockBtn}
                          onClick={() => setConfirm({ type: 'lock', id: r.id, name: r.name, locked: r.locked })}
                        >
                          {r.locked ? TABLE_TEXT.unlock : TABLE_TEXT.lock}
                        </button>
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.foreignDegree}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.degree}</td>
                      <td className={styles.td}>
                        {r.signature ? (
                          <img src={r.signature} alt={`${r.name} ${TABLE_TEXT.signatureAlt}`} className={styles.sigThumb} />
                        ) : (
                          <span className={styles.sigEmpty} title={TABLE_TEXT.noImage}>
                            <svg className={styles.sigEmptyIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              {ICONS.image.map((d) => <path key={d} d={d} />)}
                            </svg>
                          </span>
                        )}
                      </td>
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

export default ReportingDoctor
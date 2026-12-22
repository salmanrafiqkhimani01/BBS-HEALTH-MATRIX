import { useEffect, useState } from 'react'
import styles from './ProvinceSetup.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  EMPTY_FORM,
  MAX,
  TABLE_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './ProvinceSetupData'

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

/* Province Setup (Master Setups > Region > Province Setup) */
const ProvinceSetup = () => {
  /* From SQL Server: provinces of this hospital / location (SETUP_PROVINCE), sorted A-Z by the database */
  const [records, setRecords] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the province being edited (null = new). The code is made by the database and never shown. */
  const [editingCode, setEditingCode] = useState(null)
  /* Popup: { kind: 'alert', message } or { kind: 'save', name } */
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the provinces (again after every save) */
  useEffect(() => {
    let alive = true
    api(API.provinces)
      .then((data) => {
        if (!alive) return
        setRecords(data.provinces.map((p) => ({ code: p.code, name: p.name })))
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  const counts = {
    provinces: records.length,
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingCode(null)
    setNotice(null)
  }

  const handleSelect = (r) => {
    setForm({ name: r.name })
    setEditingCode(r.code)
    setNotice(null)
  }

  /* Save | Update button: the province name is required, then ask "Are you sure?" */
  const handleSave = (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)
    const name = form.name.trim()
    if (!name) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.nameRequired })
      return
    }
    setDialog({ kind: 'save', name })
  }

  /* "Yes" in the popup: a selected province = PUT, nothing selected = POST (the database makes the code) */
  const handleConfirm = async () => {
    if (saving || !dialog) return
    const isEdit = editingCode !== null
    const url = isEdit ? `${API.provinces}/${editingCode}` : API.provinces
    setSaving(true)
    try {
      await api(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify({ name: dialog.name }),
      })
      setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
      setForm(EMPTY_FORM)
      setEditingCode(null)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
      setDialog(null)
    }
  }

  const dialogMessage = () => {
    if (!dialog) return ''
    if (dialog.kind === 'alert') return dialog.message
    return editingCode !== null ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg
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
        <form className={styles.form} onSubmit={handleSave} noValidate>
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
                      <td className={`${styles.td} ${styles.selectCol}`}>
                        <button type="button" className={styles.selectBtn} onClick={() => handleSelect(r)}>
                          {TABLE_TEXT.select}
                        </button>
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {dialog && (
        <div className={styles.overlay} onClick={() => !saving && setDialog(null)}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>
              {dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.title}
            </h3>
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
                  <button type="button" className={styles.yesBtn} onClick={handleConfirm} disabled={saving}>
                    {DIALOG_TEXT.yes}
                  </button>
                  <button type="button" className={styles.noBtn} onClick={() => setDialog(null)} disabled={saving}>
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

export default ProvinceSetup
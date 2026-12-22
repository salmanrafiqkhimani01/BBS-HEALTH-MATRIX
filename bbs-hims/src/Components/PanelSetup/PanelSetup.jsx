import { useEffect, useState } from 'react'
import styles from './PanelSetup.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  FIELD_ROWS,
  EMPTY_FORM,
  TABLE_TEXT,
  CONFIRM_TEXT,
  COLUMNS,
  API,
  MSG,
  ICONS,
} from './PanelSetupData'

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

/* Discount box: empty = 0, otherwise a whole number from 0 to 100 */
const isDiscount = (value) => {
  const raw = String(value ?? '').trim()
  if (raw === '') return true
  const n = Number(raw)
  return Number.isInteger(n) && n >= 0 && n <= 100
}

/* Panel Setup (Master Setups > Panel Management) */
const PanelSetup = () => {
  /* From SQL Server: panels of this hospital / location (HIMS_PANEL), in the old site's order */
  const [records, setRecords] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the panel being edited (null = new). The 4-digit code is made by the database and never shown. */
  const [editingCode, setEditingCode] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)

  /* Load the panels (again after every save or lock) */
  useEffect(() => {
    let alive = true
    api(API.panels)
      .then((data) => {
        if (!alive) return
        setRecords(
          data.panels.map((p) => ({
            code: p.code,
            name: p.name,
            mode: p.mode,
            abbreviation: p.abbr,
            address1: p.address1,
            address2: p.address2,
            phone1: p.phone1,
            phone2: p.phone2,
            discIpd: p.discIpd,
            discOpd: p.discOpd,
            spec: p.spec,
            locked: !p.active,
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
    setForm({
      mode: r.mode,
      name: r.name,
      abbreviation: r.abbreviation,
      address1: r.address1,
      address2: r.address2,
      phone1: r.phone1,
      phone2: r.phone2,
      discIpd: String(r.discIpd),
      discOpd: String(r.discOpd),
      spec: r.spec,
    })
    setEditingCode(r.code)
    setNotice(null)
  }

  /* Save button: only Panel Name and Cash Mode are required, then ask "Are you sure?" */
  const handleSave = (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)
    const missing = FIELD_ROWS.flatMap((row) => row.fields)
      .filter((f) => f.required && !String(form[f.name] ?? '').trim())
      .map((f) => f.label)
    if (missing.length) {
      setNotice({ type: 'error', text: `${MSG.fillIn} ${missing.join(', ')}.` })
      return
    }
    if (!isDiscount(form.discIpd) || !isDiscount(form.discOpd)) {
      setNotice({ type: 'error', text: MSG.badDiscount })
      return
    }
    setConfirm({ type: 'save', name: form.name.trim() })
  }

  /* Save | Update in the database: a selected panel = PUT, nothing selected = POST (the database makes the code) */
  const saveRecord = async () => {
    const isEdit = editingCode !== null
    const url = isEdit ? `${API.panels}/${encodeURIComponent(editingCode)}` : API.panels
    await api(url, {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify({
        name: form.name.trim(),
        mode: form.mode,
        abbr: form.abbreviation.trim(),
        address1: form.address1.trim(),
        address2: form.address2.trim(),
        phone1: form.phone1.trim(),
        phone2: form.phone2.trim(),
        discIpd: String(form.discIpd).trim(),
        discOpd: String(form.discOpd).trim(),
        spec: form.spec,
      }),
    })
    setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
    setForm(EMPTY_FORM)
    setEditingCode(null)
  }

  /* Lock / unlock in the database (locked = 0 in IsActive, active = 1) */
  const lockRecord = async (target) => {
    await api(`${API.panels}/${encodeURIComponent(target.code)}/status`, {
      method: 'PUT',
      body: JSON.stringify({ active: target.locked }),
    })
    setNotice({ type: 'ok', text: target.locked ? MSG.unlocked : MSG.locked })
  }

  /* "Yes" in the popup: runs the save or the lock, then reloads the list */
  const handleConfirm = async () => {
    if (saving) return
    const target = confirm
    setSaving(true)
    try {
      if (target.type === 'save') {
        await saveRecord()
      } else {
        await lockRecord(target)
      }
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
      setConfirm(null)
    }
  }

  const confirmTitle = () => {
    if (!confirm) return ''
    if (confirm.type === 'save') return CONFIRM_TEXT.title
    return confirm.locked ? CONFIRM_TEXT.unlockTitle : CONFIRM_TEXT.lockTitle
  }

  const confirmMsg = () => {
    if (!confirm) return ''
    if (confirm.type === 'save') return editingCode !== null ? CONFIRM_TEXT.updateMsg : CONFIRM_TEXT.saveMsg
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
              <div key={row.id} className={row.layout === 'three' ? styles.rowThree : styles.rowTwo}>
                {row.fields.map((f) => (
                  <label key={f.name} className={styles.label}>
                    <span>
                      {f.label} {f.required && <span className={styles.req}>*</span>}
                    </span>
                    {f.options ? (
                      <select
                        className={`${styles.input} ${styles.select}`}
                        name={f.name}
                        value={form[f.name]}
                        onChange={handleChange}
                        required={f.required}
                      >
                        <option value="">{f.placeholder}</option>
                        {f.options.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        className={`${styles.input} ${f.mono ? styles.inputMono : ''}`}
                        type={f.type}
                        name={f.name}
                        value={form[f.name]}
                        onChange={handleChange}
                        placeholder={f.placeholder}
                        required={f.required}
                        maxLength={f.type === 'number' ? undefined : f.maxLength}
                        min={f.type === 'number' ? 0 : undefined}
                        max={f.type === 'number' ? 100 : undefined}
                        step={f.type === 'number' ? 1 : undefined}
                      />
                    )}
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
                          className={`${styles.lockBtn} ${r.locked ? styles.lockBtnOn : ''}`}
                          onClick={() => setConfirm({ type: 'lock', code: r.code, name: r.name, locked: r.locked })}
                        >
                          {r.locked ? TABLE_TEXT.unlock : TABLE_TEXT.lock}
                        </button>
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.discIpd}%</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.discOpd}%</td>
                      <td className={`${styles.td} ${styles.mono}`}>{r.spec}</td>
                      <td className={styles.td}>{r.mode}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.locked ? styles.statusLocked : ''}`}>
                          <span className={styles.statusDot} />
                          {r.locked ? TABLE_TEXT.deactive : TABLE_TEXT.active}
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
            <h3 className={styles.dialogTitle}>{confirmTitle()}</h3>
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

export default PanelSetup
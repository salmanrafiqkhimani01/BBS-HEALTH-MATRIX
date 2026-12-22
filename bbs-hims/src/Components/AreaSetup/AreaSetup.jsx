import { useEffect, useRef, useState } from 'react'
import styles from './AreaSetup.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  COMBOS,
  EMPTY_FORM,
  MAX,
  LIST_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './AreaSetupData'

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

/* Area Setup (Master Setups > Region > Area Setup) */
const AreaSetup = () => {
  /* From SQL Server: areas of this hospital / location (SETUP_AREA), sorted A-Z by the database */
  const [records, setRecords] = useState([])
  /* Districts { code, name } of this location, A-Z */
  const [districts, setDistricts] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  /* form.district / filterDistrict hold CODES ('' = nothing chosen); the page shows the names */
  const [form, setForm] = useState(EMPTY_FORM)
  const [filterDistrict, setFilterDistrict] = useState('')
  const [search, setSearch] = useState('')
  /* Code of the area being edited (null = new). The code is made by the database and never shown. */
  const [editingId, setEditingId] = useState(null)
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)
  const comboRefs = useRef({})

  /* Load the districts and areas (again after every save / status change) */
  useEffect(() => {
    let alive = true
    Promise.all([api(API.districts), api(API.areas)])
      .then(([d, a]) => {
        if (!alive) return
        setDistricts(d.districts)
        setRecords(a.areas)
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  useEffect(() => {
    const handleOutside = (e) => {
      const box = comboRefs.current[openKey]
      if (openKey && box && !box.contains(e.target)) setOpenKey(null)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [openKey])

  const values = { district: form.district, filter: filterDistrict }

  const districtName = (code) => districts.find((d) => d.code === code)?.name || ''

  const districtOptions = districts.map((d) => ({ value: d.code, label: d.name }))

  const counts = {
    areas: records.length,
    active: records.filter((r) => r.active).length,
  }

  /* The database already sends the list A-Z (then by code), so no sorting here */
  const q = search.trim().toLowerCase()
  const visible = records
    .filter((r) => filterDistrict === '' || r.districtCode === filterDistrict)
    .filter((r) => {
      if (!q) return true
      const status = r.active ? LIST_TEXT.active : LIST_TEXT.inactive
      return r.name.toLowerCase().includes(q) || status.toLowerCase().includes(q)
    })

  const paths = (name) => [].concat(ICONS[name])

  const toggle = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const choose = (key, value) => {
    if (key === 'filter') {
      setFilterDistrict(value)
    } else {
      setForm((prev) => ({ ...prev, district: value }))
    }
    setOpenKey(null)
    setQuery('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setNotice(null)
  }

  /* An area whose district is missing in this location shows "Select District", so a district must be chosen.
     Inactive areas can be edited too (sir's rule). */
  const handleSelect = (r) => {
    const district = districts.some((d) => d.code === r.districtCode) ? r.districtCode : ''
    setForm({ district, name: r.name })
    setEditingId(r.code)
    setNotice(null)
  }

  /* Save | Update button: district and area name are required, then ask "Are you sure?" */
  const handleSave = (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)
    const name = form.name.trim()

    if (form.district === '') {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.districtRequired })
      return
    }
    if (!name) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.nameRequired })
      return
    }

    setDialog({ kind: 'save', name, district: districtName(form.district), districtCode: form.district })
  }

  /* "Yes" in the popup:
     save   -> a selected area = PUT, nothing selected = POST (the database makes the code)
     status -> PUT /:code/status with the opposite of the current status */
  const handleConfirm = async () => {
    if (saving || !dialog) return
    setSaving(true)
    try {
      if (dialog.kind === 'save') {
        const isEdit = editingId !== null
        await api(isEdit ? `${API.areas}/${editingId}` : API.areas, {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify({ district: dialog.districtCode, name: dialog.name }),
        })
        setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
        setForm(EMPTY_FORM)
        setEditingId(null)
      } else {
        await api(`${API.areas}/${dialog.code}/status`, {
          method: 'PUT',
          body: JSON.stringify({ active: !dialog.active }),
        })
        setNotice({ type: 'ok', text: dialog.active ? MSG.deactivated : MSG.activated })
      }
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
    if (dialog.kind === 'status') return dialog.active ? DIALOG_TEXT.deactivateMsg : DIALOG_TEXT.activateMsg
    return editingId !== null ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg
  }

  const renderCombos = (place) =>
    COMBOS.filter((c) => c.place === place).map((c) => {
      const isOpen = openKey === c.key
      const current = values[c.key]
      const currentLabel = districtOptions.find((o) => o.value === current)?.label || ''
      const matches = districtOptions.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))

      return (
        <div key={c.key} className={styles.field}>
          <span id={`${c.key}-label`} className={styles.label}>
            <span>
              {c.label} {c.required && <span className={styles.req}>*</span>}
            </span>
          </span>
          <div
            className={styles.combo}
            ref={(el) => {
              comboRefs.current[c.key] = el
            }}
          >
            <button
              type="button"
              className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
              onClick={(e) => toggle(c.key, e)}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              aria-labelledby={`${c.key}-label`}
            >
              <span className={currentLabel ? styles.comboValue : styles.comboPlaceholder}>
                {currentLabel || c.placeholder}
              </span>
              <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={ICONS.chevDown} />
              </svg>
            </button>

            {currentLabel && (
              <button
                type="button"
                className={styles.comboClear}
                onClick={() => choose(c.key, '')}
                aria-label={`${FORM_TEXT.clearValue}: ${c.label}`}
              >
                <svg className={styles.clearIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            )}

            {isOpen && (
              <div className={`${styles.menu} ${openUp ? styles.menuUp : ''}`}>
                <input
                  className={styles.menuSearch}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setOpenKey(null)}
                  placeholder={FORM_TEXT.search}
                  aria-label={`${FORM_TEXT.search} ${c.label}`}
                  autoFocus
                />
                <ul className={styles.menuList} role="listbox" aria-labelledby={`${c.key}-label`}>
                  <li>
                    <button
                      type="button"
                      className={`${styles.option} ${styles.optionPlaceholder} ${current === '' ? styles.optionActive : ''}`}
                      onClick={() => choose(c.key, '')}
                    >
                      {c.placeholder}
                    </button>
                  </li>
                  {matches.length === 0 ? (
                    <li className={styles.noMatch}>{FORM_TEXT.noMatch}</li>
                  ) : (
                    matches.map((o) => (
                      <li key={o.value}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={o.value === current}
                          className={`${styles.option} ${o.value === current ? styles.optionActive : ''}`}
                          onClick={() => choose(c.key, o.value)}
                        >
                          {o.label}
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>
      )
    })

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
            {renderCombos('form')}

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
                placeholder={FORM_TEXT.namePlaceholder}
                maxLength={MAX.name}
              />
            </label>

            <div className={styles.actions}>
              <button type="submit" className={styles.saveBtn} disabled={saving}>
                {saving ? FORM_TEXT.saving : editingId !== null ? FORM_TEXT.update : FORM_TEXT.save}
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
            <h2 className={styles.cardTitle}>{LIST_TEXT.title}</h2>
            <span className={styles.recordsHint}>
              {visible.length} {LIST_TEXT.hint}
            </span>
          </div>

          <div className={styles.filterBar}>
            {renderCombos('filter')}

            <label className={styles.label}>
              <span>{LIST_TEXT.searchLabel}</span>
              <input
                className={styles.input}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={LIST_TEXT.searchPlaceholder}
              />
            </label>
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
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{LIST_TEXT.empty}</td>
                  </tr>
                ) : (
                  visible.map((r) => (
                    <tr key={r.code} className={editingId === r.code ? styles.rowEditing : ''}>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={styles.editBtn}
                          onClick={() => handleSelect(r)}
                          title={LIST_TEXT.editHint}
                        >
                          <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            {paths('edit').map((d) => <path key={d} d={d} />)}
                          </svg>
                        </button>
                      </td>
                      <td className={styles.td}>{r.districtName}</td>
                      <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${r.active ? '' : styles.statusLocked}`}>
                          <span className={styles.statusDot} />
                          {r.active ? LIST_TEXT.active : LIST_TEXT.inactive}
                        </span>
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={`${styles.lockIconBtn} ${r.active ? '' : styles.lockIconOn}`}
                          onClick={() => {
                            setNotice(null)
                            setDialog({ kind: 'status', code: r.code, name: r.name, district: r.districtName, active: r.active })
                          }}
                          title={r.active ? LIST_TEXT.deactivateHint : LIST_TEXT.activateHint}
                          disabled={saving}
                        >
                          <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            {paths(r.active ? 'lock' : 'unlock').map((d) => <path key={d} d={d} />)}
                          </svg>
                        </button>
                      </td>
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
                <span className={styles.dialogNameValue}>
                  {dialog.name}
                  {dialog.district ? ` · ${dialog.district}` : ''}
                </span>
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

export default AreaSetup
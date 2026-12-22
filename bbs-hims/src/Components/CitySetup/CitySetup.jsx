import { useEffect, useRef, useState } from 'react'
import styles from './CitySetup.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  COMBOS,
  EMPTY_FORM,
  MAX,
  TABLE_TEXT,
  COLUMNS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './CitySetupData'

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

/* City Setup (Master Setups > Region > City Setup) */
const CitySetup = () => {
  /* From SQL Server: cities of this hospital / location (SETUP_CITY), sorted A-Z by the database */
  const [records, setRecords] = useState([])
  /* Provinces of this hospital / location (SETUP_PROVINCE): { code, name }, A-Z */
  const [provinces, setProvinces] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  /* form.province / filterProvince hold the province CODE ('' = nothing chosen); the page shows the name */
  const [form, setForm] = useState(EMPTY_FORM)
  const [filterProvince, setFilterProvince] = useState('')
  /* Code of the city being edited (null = new). The code is made by the database and never shown. */
  const [editingId, setEditingId] = useState(null)
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)
  const comboRefs = useRef({})

  /* Load the provinces and the cities (again after every save) */
  useEffect(() => {
    let alive = true
    Promise.all([api(API.provinces), api(API.cities)])
      .then(([p, c]) => {
        if (!alive) return
        setProvinces(p.provinces)
        setRecords(c.cities)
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

  const values = { province: form.province, filter: filterProvince }

  /* Name of a province code ('' when nothing is chosen) */
  const provinceName = (code) => provinces.find((p) => p.code === code)?.name || ''

  const counts = {
    cities: records.length,
    provinces: new Set(records.filter((r) => r.provinceCode !== null).map((r) => r.provinceCode)).size,
  }

  const visible = records.filter((r) => filterProvince === '' || r.provinceCode === filterProvince)

  const toggle = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const choose = (key, value) => {
    if (key === 'filter') {
      setFilterProvince(value)
    } else {
      setForm((prev) => ({ ...prev, province: value }))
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

  /* A city whose province is missing in this location shows "Select", so a province must be chosen */
  const handleSelect = (r) => {
    const known = provinces.some((p) => p.code === r.provinceCode)
    setForm({ province: known ? r.provinceCode : '', name: r.name })
    setEditingId(r.code)
    setNotice(null)
  }

  /* Save | Update button: province and city name are required, then ask "Are you sure?" */
  const handleSave = (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)
    const name = form.name.trim()

    if (form.province === '') {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.provinceRequired })
      return
    }
    if (!name) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.nameRequired })
      return
    }

    setDialog({ kind: 'save', name, province: form.province })
  }

  /* "Yes" in the popup: a selected city = PUT, nothing selected = POST (the database makes the code) */
  const handleConfirm = async () => {
    if (saving || !dialog) return
    const isEdit = editingId !== null
    const url = isEdit ? `${API.cities}/${editingId}` : API.cities
    setSaving(true)
    try {
      await api(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify({ province: dialog.province, name: dialog.name }),
      })
      setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
      setForm(EMPTY_FORM)
      setEditingId(null)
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
    return editingId !== null ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg
  }

  const renderCombos = (place) =>
    COMBOS.filter((c) => c.place === place).map((c) => {
      const isOpen = openKey === c.key
      const current = values[c.key]
      const currentName = provinceName(current)
      const matches = provinces.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))

      return (
        <div key={c.key} className={`${styles.field} ${place === 'filter' ? styles.filterField : ''}`}>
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
              <span className={currentName ? styles.comboValue : styles.comboPlaceholder}>
                {currentName || c.placeholder}
              </span>
              <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={ICONS.chevDown} />
              </svg>
            </button>

            {currentName && (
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
                    matches.map((p) => (
                      <li key={p.code}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={p.code === current}
                          className={`${styles.option} ${p.code === current ? styles.optionActive : ''}`}
                          onClick={() => choose(c.key, p.code)}
                        >
                          {p.name}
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
              {visible.length} {TABLE_TEXT.hint}
            </span>
          </div>

          <div className={styles.filterBar}>{renderCombos('filter')}</div>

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
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  visible.map((r) => (
                    <tr key={r.code} className={editingId === r.code ? styles.rowEditing : ''}>
                      <td className={styles.td}>
                        <button type="button" className={styles.selectBtn} onClick={() => handleSelect(r)}>
                          {TABLE_TEXT.select}
                        </button>
                      </td>
                      <td className={styles.td}>{r.provinceName}</td>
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
                <span className={styles.dialogNameValue}>
                  {dialog.name} · {provinceName(dialog.province)}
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

export default CitySetup
import { useEffect, useRef, useState } from 'react'
import styles from './BedEntry.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  EMPTY_FORM,
  MAX,
  BED_STATUS,
  TABLE_TEXT,
  CONFIRM_TEXT,
  COLUMNS,
  API,
  MSG,
  ICONS,
} from './BedEntryData'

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

/* Bed's Record (Master Setups > Wards > Ward Bed Entry) */
const BedEntry = () => {
  /* From SQL Server: beds (SETUP_HIMS_BEDS) and active sub wards (SETUP_HIMS_SWARDS) */
  const [records, setRecords] = useState([])
  const [subWards, setSubWards] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  /* form.subWard = sub-ward code (SWCODE as text); the page shows its name */
  const [form, setForm] = useState(EMPTY_FORM)
  /* Code of the bed being edited (null = new). The code is made by the database and never shown. */
  const [editingNo, setEditingNo] = useState(null)
  /* true = the bed being edited has a patient: its sub ward and name cannot change */
  const [editingOccupied, setEditingOccupied] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const comboRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (comboRef.current && !comboRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  /* Load the sub wards and beds (again after every save or lock) */
  useEffect(() => {
    let alive = true
    api(API.beds)
      .then((data) => {
        if (!alive) return
        setSubWards(data.subWards)
        setRecords(
          data.beds.map((b) => ({
            bedNo: b.code,
            subWard: b.subWardCode,
            name: b.name,
            floor: b.floor,
            charges: b.charges,
            occupied: b.occupied,
            locked: !b.active,
          }))
        )
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  const subWardName = (code) => subWards.find((s) => s.code === code)?.name || ''
  const counts = {
    total: records.length,
    vacant: records.filter((r) => !r.occupied).length,
  }
  /* Beds of the chosen sub ward (newest first, sorted by the database) */
  const filtered = records.filter((r) => r.subWard === form.subWard)
  const matches = subWards.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()))

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleMenu = (e) => {
    if (editingOccupied) return
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setMenuOpen((v) => !v)
    setQuery('')
  }

  /* New bed: choosing a sub ward starts a fresh form and fills its floor (the user can change it).
     Editing an available bed: only the sub ward changes (the bed moves to it). */
  const chooseSubWard = (value) => {
    setMenuOpen(false)
    setQuery('')
    setNotice(null)
    if (editingNo !== null) {
      if (!editingOccupied) setForm((prev) => ({ ...prev, subWard: value }))
      return
    }
    const floor = subWards.find((s) => s.code === value)?.floor || ''
    setForm({ ...EMPTY_FORM, subWard: value, floor })
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingNo(null)
    setEditingOccupied(false)
    setMenuOpen(false)
    setNotice(null)
  }

  const handleSelect = (r) => {
    setForm({ subWard: r.subWard, name: r.name, floor: r.floor, charges: r.charges })
    setEditingNo(r.bedNo)
    setEditingOccupied(r.occupied)
    setMenuOpen(false)
    setNotice(r.occupied ? { type: 'error', text: MSG.occupiedEdit } : null)
  }

  /* Save | Update: a selected bed = PUT, nothing selected = POST (the database makes the bed code).
     Sub-ward, bed name, floor and charges are all required. */
  const handleSave = async (e) => {
    e.preventDefault()
    if (saving) return
    setNotice(null)

    const missing = []
    if (!form.subWard) missing.push(LABELS.subWard)
    if (!form.name.trim()) missing.push(LABELS.name)
    if (!form.floor.trim()) missing.push(LABELS.floor)
    if (String(form.charges).trim() === '') missing.push(LABELS.charges)
    if (missing.length) {
      setNotice({ type: 'error', text: `${missing.join(', ')} ${MSG.required}` })
      return
    }
    if (!/^\d+$/.test(String(form.charges).trim())) {
      setNotice({ type: 'error', text: MSG.badCharges })
      return
    }

    const isEdit = editingNo !== null
    const url = isEdit ? `${API.beds}/${editingNo}` : API.beds
    setSaving(true)
    try {
      await api(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify({
          subWardCode: Number(form.subWard),
          name: form.name.trim(),
          floor: form.floor.trim(),
          charges: String(form.charges).trim(),
        }),
      })
      setNotice({ type: 'ok', text: isEdit ? MSG.updated : MSG.saved })
      const floor = subWards.find((s) => s.code === form.subWard)?.floor || ''
      setForm({ ...EMPTY_FORM, subWard: form.subWard, floor })
      setEditingNo(null)
      setEditingOccupied(false)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  /* Lock / unlock in the database (an occupied bed cannot be locked) */
  const handleConfirm = async () => {
    const target = confirm
    setSaving(true)
    try {
      await api(`${API.beds}/${target.bedNo}/status`, {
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

  const currentName = subWardName(form.subWard)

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
            <div className={styles.field}>
              <span id="subward-label" className={styles.label}>
                {LABELS.subWard} <span className={styles.req}>*</span>
              </span>
              <div ref={comboRef} className={styles.combo}>
                <button
                  type="button"
                  className={`${styles.comboBtn} ${menuOpen ? styles.comboOpen : ''}`}
                  onClick={toggleMenu}
                  disabled={editingOccupied}
                  aria-haspopup="listbox"
                  aria-expanded={menuOpen}
                  aria-labelledby="subward-label"
                >
                  <span className={form.subWard ? styles.comboValue : styles.comboPlaceholder}>
                    {form.subWard ? currentName : FORM_TEXT.subWardPlaceholder}
                  </span>
                  <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={menuOpen ? ICONS.chevUp : ICONS.chevDown} />
                  </svg>
                </button>

                {menuOpen && (
                  <div className={`${styles.menu} ${openUp ? styles.menuUp : ''}`}>
                    <input
                      className={styles.menuSearch}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Escape' && setMenuOpen(false)}
                      placeholder={FORM_TEXT.search}
                      aria-label={FORM_TEXT.search}
                      autoFocus
                    />
                    <ul className={styles.menuList} role="listbox" aria-labelledby="subward-label">
                      <li>
                        <button
                          type="button"
                          className={`${styles.option} ${styles.optionPlaceholder}`}
                          onClick={() => chooseSubWard('')}
                        >
                          {FORM_TEXT.subWardPlaceholder}
                        </button>
                      </li>
                      {matches.length === 0 ? (
                        <li className={styles.noMatch}>{FORM_TEXT.noMatch}</li>
                      ) : (
                        matches.map((s) => (
                          <li key={s.code}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={s.code === form.subWard}
                              className={`${styles.option} ${s.code === form.subWard ? styles.optionActive : ''}`}
                              onClick={() => chooseSubWard(s.code)}
                            >
                              {s.name}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>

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
                disabled={editingOccupied}
                required
              />
            </label>

            <div className={styles.rowTwo}>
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

              <label className={styles.label}>
                <span>
                  {LABELS.charges} <span className={styles.req}>*</span>
                </span>
                <span className={styles.moneyBox}>
                  <span className={styles.currency}>{FORM_TEXT.currency}</span>
                  <input
                    className={styles.moneyInput}
                    type="number"
                    min="0"
                    max={MAX.charges}
                    step="1"
                    name="charges"
                    value={form.charges}
                    onChange={handleChange}
                    required
                  />
                </span>
              </label>
            </div>

            <div className={styles.actions}>
              <button type="submit" className={styles.saveBtn} disabled={!form.subWard || saving}>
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
              {form.subWard ? `${currentName} · ${filtered.length} ${TABLE_TEXT.hint}` : TABLE_TEXT.noSubWardHint}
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
                {!form.subWard ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.selectSubWard}</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  filtered.map((r) => {
                    /* A bed with a patient cannot be locked (it can still be unlocked) */
                    const lockBlocked = r.occupied && !r.locked
                    return (
                      <tr key={r.bedNo} className={editingNo === r.bedNo ? styles.rowEditing : ''}>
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
                            disabled={lockBlocked}
                            title={lockBlocked ? TABLE_TEXT.lockBlocked : undefined}
                          >
                            {r.locked ? TABLE_TEXT.unlock : TABLE_TEXT.lock}
                          </button>
                        </td>
                        <td className={`${styles.td} ${styles.name}`}>{r.name}</td>
                        <td className={styles.td}>{subWardName(r.subWard)}</td>
                        <td className={styles.td}>{r.floor}</td>
                        <td className={styles.td}>
                          <span className={`${styles.bedBadge} ${r.occupied ? styles.bedBusy : ''}`}>
                            {r.occupied ? BED_STATUS.occupied : BED_STATUS.available}
                          </span>
                        </td>
                        <td className={styles.td}>
                          <span className={`${styles.status} ${r.locked ? styles.statusLocked : ''}`}>
                            <span className={styles.statusDot} />
                            {r.locked ? TABLE_TEXT.locked : TABLE_TEXT.unlocked}
                          </span>
                        </td>
                      </tr>
                    )
                  })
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
            aria-labelledby="bed-confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <span className={styles.alertIcon} aria-hidden="true">!</span>
            <h3 id="bed-confirm-title" className={styles.dialogTitle}>{CONFIRM_TEXT.title}</h3>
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

export default BedEntry
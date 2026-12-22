import { useEffect, useRef, useState } from 'react'
import styles from './ErAdmRegistration.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  CNIC_DIGITS,
  PHONE_DIGITS,
  SEARCH_WAIT_MS,
  ROWS,
  AMBULANCE_FIELDS,
  EMPTY_FORM,
  PATIENT_KEYS,
  ER_KEYS,
  ADM_KEYS,
  MODALS,
  MODAL_TEXT,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './ErAdmRegistrationData'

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

const pad = (n, size = 2) => String(n).padStart(size, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const onlyDigits = (v) => String(v ?? '').replace(/\D/g, '')

/* 4210112345671 -> 42101-1234567-1 while typing (at most 13 digits) */
const formatCnic = (value) => {
  const d = onlyDigits(value).slice(0, CNIC_DIGITS)
  if (d.length <= 5) return d
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`
}

/* Fixed list (strings) or database list ({ value, label }) -> { value, label } */
const toOption = (o) => (typeof o === 'string' ? { value: o, label: o } : o)

/* A saved value that is not in a fixed list (e.g. Transgender, Ms.) is added so it still shows */
const withCurrent = (options, value) => (!value || options.includes(value) ? options : [...options, value])

/* Values sent to the backend for an Emergency save / an Admission save */
const ER_BODY_KEYS = [...PATIENT_KEYS, ...ER_KEYS.filter((k) => !k.endsWith('Name') || k === 'ambName')]
const ADM_BODY_KEYS = [...PATIENT_KEYS, 'erNo', 'requestNo', 'admissionType', 'ml', 'mlNo', 'ward']

/* Backend search address of each pop-up (Admission Request has none yet) */
const MODAL_API = { er: API.er, mr: API.patients, adm: API.adm }

/* Number box that loads a record (and stops editing when another number is typed), per mode */
const RECORD_KEY = { er: 'erNo', adm: 'admNo' }

/* E.R/A.D.M Registration (E.H.I.M.S > Emergency). PART 1 = Emergency (HIMS_EMG_REG), PART 2 = Admission (HIMS_IPD_REG). */
const ErAdmRegistration = () => {
  const [mode, setMode] = useState('er')
  const [form, setForm] = useState(EMPTY_FORM)
  /* From SQL Server: lists of this hospital / location */
  const [lookups, setLookups] = useState({ provinces: [], cities: [], complaints: [], catastrophes: [], wards: [] })
  const [counts, setCounts] = useState({
    er: { today: 0, month: 0, year: 0 },
    adm: { today: 0, month: 0, year: 0 },
  })
  const [lastNo, setLastNo] = useState({ er: '', ipd: '' })
  const [reloadKey, setReloadKey] = useState(0)
  /* Number loaded in the form for editing (ER No in Emergency mode, A.D.M No in Admission mode; null = new)
     and whether it can still be edited (E.R: 24 hours; Admission: always) */
  const [editingId, setEditingId] = useState(null)
  const [canEdit, setCanEdit] = useState(true)
  /* MR No loaded from the server into the form ('' = none, a new patient when the MR box is empty) */
  const [loadedMr, setLoadedMr] = useState('')
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [search, setSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [modalRecords, setModalRecords] = useState([])
  const [modalLoading, setModalLoading] = useState(false)
  const [modalError, setModalError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server under the buttons: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)
  const comboRefs = useRef({})

  /* Dropdown lists: once */
  useEffect(() => {
    let alive = true
    api(API.lookups)
      .then((d) => {
        if (!alive) return
        setLookups({
          provinces: d.provinces,
          cities: d.cities,
          complaints: d.complaints,
          catastrophes: d.catastrophes,
          wards: d.wards,
        })
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [])

  /* Counters and last numbers: at the start and again after every save */
  useEffect(() => {
    let alive = true
    api(API.info)
      .then((d) => {
        if (!alive) return
        setCounts(d.counts)
        setLastNo(d.lastNo)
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

  /* Search pop-ups: ask the backend when one opens and when a filter changes (short wait while typing).
     Admission Request has no rows until HIMS_REQ_ADM is connected. */
  useEffect(() => {
    if (!modal || !MODALS[modal].server) {
      setModalRecords([])
      setModalLoading(false)
      setModalError('')
      return undefined
    }
    let alive = true
    setModalLoading(true)
    setModalError('')
    const timer = setTimeout(() => {
      const qs = new URLSearchParams({ from: search.from, to: search.to, text: search.text.trim() })
      api(`${MODAL_API[modal]}?${qs}`)
        .then((d) => alive && setModalRecords(d.records))
        .catch((err) => {
          if (!alive) return
          setModalRecords([])
          setModalError(err.message)
        })
        .finally(() => alive && setModalLoading(false))
    }, SEARCH_WAIT_MS)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [modal, search])

  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const rows = ROWS[mode]
  const allFields = rows.flat().flatMap((f) => (f.type === 'pair' ? [{ ...f.input, label: f.label, required: f.required }] : [f]))

  /* ---------- Popup rows ---------- */
  const display = (r) => ({
    ...r,
    name: `${r.prefix} ${r.patientName}`.trim(),
    relative: r.fatherName ? `${r.relation} ${r.fatherName}`.trim() : '',
    ageText: r.age ? `${r.age} ${r.ageUnit}` : '',
    dateTime: `${r.date} ${r.time}`.trim(),
  })

  const modalRows = modal ? modalRecords.map(display) : []

  /* ---------- Loading a visit / admission / patient into the form ---------- */
  const pickKeys = (r, keys) => keys.reduce((acc, k) => ({ ...acc, [k]: r[k] }), {})
  /* Empty values of the visit (Emergency) or admission (Admission) fields */
  const emptyRecord = () => pickKeys(EMPTY_FORM, mode === 'er' ? ER_KEYS : ADM_KEYS)

  /* An E.R visit from the server.
     Emergency mode = edit it (only within 24 hours).
     Admission mode = the patient and the ER No are taken for the admission. If an admission of ANOTHER patient
     was being edited, editing stops (that admission's patient must never get these details). */
  const applyEr = (r) => {
    const patient = pickKeys(r, PATIENT_KEYS)
    if (mode === 'er') {
      setForm((prev) => ({ ...prev, ...patient, ...pickKeys(r, ER_KEYS) }))
      setEditingId(r.erNo)
      setCanEdit(r.canEdit)
      setNotice(r.canEdit ? null : { type: 'error', text: MSG.editExpired })
    } else {
      const otherPatient = editingId && r.mrNo !== loadedMr
      setForm((prev) => ({ ...prev, ...(otherPatient ? emptyRecord() : {}), ...patient, erNo: r.erNo }))
      if (otherPatient) {
        setEditingId(null)
        setCanEdit(true)
      }
      setNotice(null)
    }
    setLoadedMr(r.mrNo)
    setOpenKey(null)
  }

  /* An admission from the server (Admission mode): edit it (at any time, sir's rule) */
  const applyAdm = (r) => {
    setForm((prev) => ({ ...prev, ...pickKeys(r, PATIENT_KEYS), ...pickKeys(r, ADM_KEYS) }))
    setEditingId(r.admNo)
    setCanEdit(true)
    setLoadedMr(r.mrNo)
    setNotice(null)
    setOpenKey(null)
  }

  /* A patient from the server: a NEW visit / admission for this patient */
  const applyMr = (r) => {
    setForm((prev) => ({ ...prev, ...(editingId ? emptyRecord() : {}), ...pickKeys(r, PATIENT_KEYS), erNo: '', admNo: '' }))
    setEditingId(null)
    setCanEdit(true)
    setLoadedMr(r.mrNo)
    setNotice(null)
    setOpenKey(null)
  }

  /* Enter in the ER No / MR No box loads that number */
  const loadNumber = async (key) => {
    const value = String(form[key] || '').trim()
    if (!value) return
    try {
      if (key === 'erNo') {
        const d = await api(`${API.er}?${new URLSearchParams({ erNo: value })}`)
        if (d.records[0]) applyEr(d.records[0])
      } else if (key === 'admNo') {
        const d = await api(`${API.adm}?${new URLSearchParams({ admNo: value })}`)
        if (d.records[0]) applyAdm(d.records[0])
      } else if (key === 'mrNo') {
        const d = await api(`${API.patients}?${new URLSearchParams({ mrNo: value })}`)
        if (d.records[0]) applyMr(d.records[0])
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    }
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value, type, checked } = e.target
    let next = type === 'checkbox' ? checked : value
    if (name === 'cnic' || name === 'ambCnic') next = formatCnic(value)
    if (name === 'phone') next = onlyDigits(value).slice(0, PHONE_DIGITS)
    if (name === 'age') next = onlyDigits(value).slice(0, 5)
    /* Typing another record No (ER No / A.D.M No) or MR No stops editing the loaded record
       (the new number must be loaded first). In Admission mode the ER No is only a link, so it may be typed. */
    if (editingId && (name === RECORD_KEY[mode] || name === 'mrNo')) {
      setEditingId(null)
      setCanEdit(true)
      setForm((prev) => ({ ...prev, ...(name === 'mrNo' ? { [RECORD_KEY[mode]]: '' } : {}), [name]: next }))
      return
    }
    setForm((prev) => ({ ...prev, [name]: next }))
  }

  const handleSearch = (e) => {
    const { name, value } = e.target
    setSearch((prev) => ({ ...prev, [name]: value }))
  }

  const switchMode = (next) => {
    if (next === mode) return
    setMode(next)
    setEditingId(null)
    setCanEdit(true)
    setOpenKey(null)
  }

  const openModal = (key) => {
    setSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModal(key)
  }

  const pick = (r) => {
    if (modal === 'er') applyEr(r)
    else if (modal === 'adm') applyAdm(r)
    else if (modal === 'mr') applyMr(r)
    setModal(null)
  }

  const toggleCombo = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const chooseCombo = (key, value) => {
    if (key === 'province') {
      setForm((prev) => ({ ...prev, province: value, city: '' }))
    } else if (key === 'complaint' || key === 'catastrophe') {
      setForm((prev) => ({ ...prev, [key]: value, [`${key}Name`]: '' }))
    } else {
      setForm((prev) => ({ ...prev, [key]: value }))
    }
    setOpenKey(null)
    setQuery('')
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setCanEdit(true)
    setLoadedMr('')
    setOpenKey(null)
    setNotice(null)
  }

  /* ---------- Render helpers ---------- */
  const optionsFor = (f) => {
    if (!f.source) return f.options.map(toOption)
    const list = lookups[f.source]
    if (f.name === 'city') return list.filter((c) => !form.province || c.province === form.province)
    /* Complaint / catastrophe / ward: only active ones, plus the one already saved on the record */
    if (f.name === 'complaint' || f.name === 'catastrophe' || f.name === 'ward') {
      return list.filter((o) => o.active || o.value === form[f.name])
    }
    return list
  }

  /* Text shown in the dropdown button for the chosen value */
  const comboLabel = (f, options) => {
    const current = form[f.name]
    if (current === '' || current === null || current === undefined) return ''
    const found = options.find((o) => o.value === current) || (f.source ? lookups[f.source].find((o) => o.value === current) : null)
    if (found) return found.label
    return form[`${f.name}Name`] || String(current)
  }

  const renderCombo = (f) => {
    const isOpen = openKey === f.name
    const current = form[f.name]
    const options = optionsFor(f)
    const label = comboLabel(f, options)
    const matches = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))

    return (
      <div
        className={styles.combo}
        ref={(el) => {
          comboRefs.current[f.name] = el
        }}
      >
        <button
          id={f.name}
          type="button"
          className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
          onClick={(e) => toggleCombo(f.name, e)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className={label ? styles.comboValue : styles.comboPlaceholder}>{label || f.placeholder}</span>
          <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={ICONS.chevDown} />
          </svg>
        </button>

        {isOpen && (
          <div className={`${styles.menu} ${openUp ? styles.menuUp : ''}`}>
            <input
              className={styles.menuSearch}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setOpenKey(null)}
              placeholder={FORM_TEXT.search}
              aria-label={`${FORM_TEXT.search} ${f.label}`}
              autoFocus
            />
            <ul className={styles.menuList} role="listbox">
              <li>
                <button
                  type="button"
                  className={`${styles.option} ${styles.optionPlaceholder} ${current === '' ? styles.optionActive : ''}`}
                  onClick={() => chooseCombo(f.name, '')}
                >
                  {f.placeholder}
                </button>
              </li>
              {matches.length === 0 ? (
                <li className={styles.noMatch}>{FORM_TEXT.noMatch}</li>
              ) : (
                matches.map((o, i) => (
                  <li key={`${o.value}-${i}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={o.value === current}
                      className={`${styles.option} ${o.value === current ? styles.optionActive : ''}`}
                      onClick={() => chooseCombo(f.name, o.value)}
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
    )
  }

  const renderControl = (f) => {
    if (f.type === 'check') {
      return (
        <div className={styles.checkRow}>
          <label className={`${styles.checkBox} ${form[f.name] ? styles.checkOn : ''}`}>
            <input className={styles.checkbox} type="checkbox" name={f.name} checked={form[f.name]} onChange={handleForm} />
            {f.label}
          </label>
          {f.withInput && form[f.name] && (
            <input
              className={styles.input}
              type="text"
              name={f.withInput}
              value={form[f.withInput]}
              onChange={handleForm}
              placeholder={FORM_TEXT.mlPlaceholder}
              aria-label={FORM_TEXT.mlPlaceholder}
              maxLength={15}
            />
          )}
        </div>
      )
    }

    if (f.type === 'combo') return renderCombo(f)

    if (f.type === 'lookup') {
      return (
        <div className={styles.lookup}>
          <input
            id={f.name}
            className={`${styles.input} ${styles.lookupInput}`}
            type="text"
            name={f.name}
            value={form[f.name]}
            onChange={handleForm}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                loadNumber(f.name)
              }
            }}
          />
          <button
            type="button"
            className={styles.lookupBtn}
            onClick={() => openModal(f.modal)}
            aria-label={MODALS[f.modal].title}
            title={MODALS[f.modal].title}
          >
            {icon('search')}
          </button>
        </div>
      )
    }

    if (f.type === 'toggle') {
      return (
        <div className={styles.toggleRow}>
          {f.options.map((o) => (
            <button
              key={o}
              type="button"
              className={`${styles.toggleBtn} ${form[f.name] === o ? styles.toggleOn : ''}`}
              onClick={() => setForm((prev) => ({ ...prev, [f.name]: o }))}
              aria-pressed={form[f.name] === o}
            >
              {o}
            </button>
          ))}
        </div>
      )
    }

    if (f.type === 'pair') {
      const select = (
        <select
          key="select"
          className={`${styles.input} ${styles.select}`}
          name={f.select.name}
          value={form[f.select.name]}
          onChange={handleForm}
          aria-label={`${f.label} ${f.select.name}`}
        >
          {withCurrent(f.select.options, form[f.select.name]).map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
      const input = (
        <input
          key="input"
          id={f.name}
          className={`${styles.input} ${f.input.type === 'number' ? styles.inputMono : ''}`}
          type={f.input.type || 'text'}
          name={f.input.name}
          value={form[f.input.name]}
          onChange={handleForm}
          min={f.input.type === 'number' ? 0 : undefined}
          maxLength={f.input.type === 'number' ? undefined : 100}
        />
      )
      return <div className={f.reverse ? styles.pairReverse : styles.pair}>{f.reverse ? [input, select] : [select, input]}</div>
    }

    if (f.type === 'select') {
      return (
        <select id={f.name} className={`${styles.input} ${styles.select}`} name={f.name} value={form[f.name]} onChange={handleForm}>
          {withCurrent(f.options, form[f.name]).map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }

    return (
      <input
        id={f.name}
        className={styles.input}
        type={f.type}
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
        maxLength={f.name === 'address' ? 250 : undefined}
      />
    )
  }

  const renderField = (f) => (
    <div key={f.name} className={`${styles.field} ${f.span === 2 ? styles.span2 : ''}`}>
      {f.type === 'check' ? (
        <span className={styles.label}>&nbsp;</span>
      ) : (
        <label htmlFor={f.name} className={styles.label}>
          {f.label} {f.required && <span className={styles.req}>*</span>}
        </label>
      )}
      {renderControl(f)}
    </div>
  )

  /* ---------- Save ---------- */
  const handleSave = () => {
    const missing = allFields.find((f) => f.required && !f.auto && !String(form[f.name] ?? '').trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }
    if (onlyDigits(form.cnic).length !== CNIC_DIGITS) {
      setDialog({ kind: 'alert', message: MSG.cnicDigits })
      return
    }
    if (onlyDigits(form.phone).length !== PHONE_DIGITS) {
      setDialog({ kind: 'alert', message: MSG.phoneDigits })
      return
    }
    if (mode === 'adm' && form.requestNo.trim()) {
      setNotice({ type: 'error', text: MSG.requestLater })
      return
    }
    if (editingId && !canEdit) {
      setNotice({ type: 'error', text: MSG.editExpired })
      return
    }
    if (!editingId && form[RECORD_KEY[mode]].trim()) {
      setNotice({ type: 'error', text: mode === 'er' ? MSG.loadErFirst : MSG.loadAdmFirst })
      return
    }
    if (!editingId && form.mrNo.trim() && form.mrNo.trim() !== loadedMr) {
      setNotice({ type: 'error', text: MSG.loadMrFirst })
      return
    }
    setDialog({ kind: 'save', name: `${form.prefix} ${form.patientName.trim()}` })
  }

  const handleConfirm = async () => {
    if (saving) return
    setSaving(true)
    const isEr = mode === 'er'
    const body = pickKeys(form, isEr ? ER_BODY_KEYS : ADM_BODY_KEYS)
    try {
      if (!isEr) {
        if (editingId) {
          const d = await api(API.adm, { method: 'PUT', body: JSON.stringify({ ...body, admNo: editingId }) })
          handleClear()
          setNotice({ type: 'ok', text: `${MSG.admUpdated} ${d.admNo}` })
        } else {
          const d = await api(API.adm, { method: 'POST', body: JSON.stringify({ ...body, mrNo: form.mrNo.trim() }) })
          handleClear()
          setNotice({ type: 'ok', text: `${MSG.admSaved} ${d.admNo}${d.newPatient ? ` · ${MSG.newPatient} ${d.mrNo}` : ''}` })
        }
      } else if (editingId) {
        const d = await api(API.er, { method: 'PUT', body: JSON.stringify({ ...body, erNo: editingId }) })
        handleClear()
        setNotice({ type: 'ok', text: `${MSG.updated} ${d.erNo}` })
      } else {
        const d = await api(API.er, { method: 'POST', body: JSON.stringify({ ...body, mrNo: form.mrNo.trim() }) })
        handleClear()
        setNotice({ type: 'ok', text: `${MSG.saved} ${d.erNo}${d.newPatient ? ` · ${MSG.newPatient} ${d.mrNo}` : ''}` })
      }
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
      setDialog(null)
    }
  }

  const saveMessage = () => {
    if (mode === 'er') return editingId ? DIALOG_TEXT.updateEr : DIALOG_TEXT.saveEr
    return editingId ? DIALOG_TEXT.updateAdm : DIALOG_TEXT.saveAdm
  }

  const config = modal ? MODALS[modal] : null

  const emptyText = () => {
    if (modalLoading) return MODAL_TEXT.loading
    if (modalError) return modalError
    return config.empty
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
              <span className={styles.counterValue}>{counts[mode][c.key]}</span>
            </div>
          ))}
        </div>
      </div>

      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('patient', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editingId && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {mode === 'er' ? form.erNo : form.admNo}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          <div className={styles.toolbar}>
            <div className={styles.modeToggle}>
              <button
                type="button"
                className={`${styles.modeBtn} ${mode === 'er' ? styles.modeOn : ''}`}
                onClick={() => switchMode('er')}
                aria-pressed={mode === 'er'}
              >
                {FORM_TEXT.emergency}
              </button>
              <button
                type="button"
                className={`${styles.modeBtn} ${mode === 'adm' ? styles.modeOn : ''}`}
                onClick={() => switchMode('adm')}
                aria-pressed={mode === 'adm'}
              >
                {FORM_TEXT.admission}
              </button>
            </div>
            <span className={styles.lastPill}>
              <span>
                {FORM_TEXT.lastEr} <b>{lastNo.er || FORM_TEXT.noNumber}</b>
              </span>
              <span className={styles.lastSep}>|</span>
              <span>
                {FORM_TEXT.lastIpd} <b>{lastNo.ipd || FORM_TEXT.noNumber}</b>
              </span>
            </span>
          </div>

          {rows.map((row, i) => (
            <div key={`${mode}-${i}`} className={styles.grid4}>
              {row.map((f) => renderField(f))}
            </div>
          ))}

          {mode === 'er' && form.broughtBy && (
            <div className={styles.ambulance}>
              <span className={styles.sectionTag}>
                {icon('ambulance', styles.tagIcon)}
                {FORM_TEXT.ambulance}
              </span>
              <div className={styles.grid3}>
                {AMBULANCE_FIELDS.map((f) => (
                  <div key={f.name} className={styles.field}>
                    <label htmlFor={f.name} className={styles.label}>{f.label}</label>
                    <input id={f.name} className={styles.input} type="text" name={f.name} value={form[f.name]} onChange={handleForm} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={styles.actions}>
            <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {icon('save')}
              {saving ? FORM_TEXT.saving : FORM_TEXT.save}
            </button>
            <button type="button" className={styles.clearBtn} onClick={() => window.print()}>
              {icon('print')}
              {FORM_TEXT.print}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear} disabled={saving}>
              {icon('refresh')}
              {FORM_TEXT.clear}
            </button>
            <span className={styles.requiredNote}>
              <span className={styles.req}>*</span> {FORM_TEXT.requiredNote}
            </span>
          </div>

          {notice && (
            <p className={`${styles.notice} ${styles[`notice_${notice.type}`]}`} role={notice.type === 'error' ? 'alert' : 'status'}>
              {notice.text}
            </p>
          )}
        </div>
      </section>

      {/* ---------- Search popups (E.M.R.No / M.R.No / A.D.M.No / Admission Request) ---------- */}
      {config && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{config.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModal(null)} aria-label={DIALOG_TEXT.close}>
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.grid3}>
                {config.dates && (
                  <label className={styles.field}>
                    <span className={styles.label}>{MODAL_TEXT.fromDate}</span>
                    <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={search.from} onChange={handleSearch} />
                  </label>
                )}
                {config.dates && (
                  <label className={styles.field}>
                    <span className={styles.label}>{MODAL_TEXT.toDate}</span>
                    <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={search.to} onChange={handleSearch} />
                  </label>
                )}
                <label className={styles.field}>
                  <span className={styles.label}>{config.searchLabel}</span>
                  <input className={styles.input} type="text" name="text" value={search.text} onChange={handleSearch} autoFocus />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {config.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modalLoading || modalRows.length === 0 ? (
                      <tr>
                        <td colSpan={config.columns.length} className={styles.empty}>{emptyText()}</td>
                      </tr>
                    ) : (
                      modalRows.map((r) => (
                        <tr key={r.id}>
                          <td className={styles.td}>
                            <button
                              type="button"
                              className={styles.selectBtn}
                              onClick={() => pick(r)}
                              title={MODAL_TEXT.select}
                              aria-label={`${MODAL_TEXT.select} ${r.name}`}
                            >
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          {config.keys.map((k) => (
                            <td key={k} className={`${styles.td} ${k === 'name' ? styles.name : ''}`}>{r[k]}</td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{MODAL_TEXT.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Required / Save popup ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => !saving && setDialog(null)}>
          <div className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}</h3>
            <p className={styles.dialogText}>{dialog.kind === 'alert' ? dialog.message : saveMessage()}</p>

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
                    {saving ? FORM_TEXT.saving : DIALOG_TEXT.yes}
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

export default ErAdmRegistration
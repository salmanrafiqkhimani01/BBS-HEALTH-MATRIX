import { useEffect, useRef, useState } from 'react'
import styles from './EmrRegistration.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  CNIC_DIGITS,
  PHONE_DIGITS,
  IMAGE,
  ROWS,
  EMPTY_FORM,
  EMPTY_IMAGE,
  MR_MODAL,
  DISEASE_MODAL,
  HISTORY_TEXT,
  TOAST_MS,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './EmrRegistrationData'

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

const todayIso = () => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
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

/* Database unit (YEARS) -> page unit (Years) */
const unitLabel = (unit) => {
  const u = String(unit || '').toUpperCase()
  if (u === 'MONTHS') return 'Months'
  if (u === 'DAYS') return 'Days'
  return 'Years'
}

/* Static list (strings) or database list ({ value, label }) -> { value, label } */
const toOption = (o) => (typeof o === 'string' ? { value: o, label: o } : o)

/* E.M.R Registration (E.H.I.M.S > Emergency > E.M.R Registration - E.R) */
const EmrRegistration = () => {
  /* From SQL Server: disease / province / city / district lists of this hospital / location */
  const [lookups, setLookups] = useState({ diseases: [], provinces: [], cities: [], districts: [] })
  const [counts, setCounts] = useState({ today: 0, month: 0, year: 0 })
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  const [image, setImage] = useState(EMPTY_IMAGE)
  /* M.R.No of the patient loaded in the form (null = new patient). The M.R.No itself is made by the backend. */
  const [editingId, setEditingId] = useState(null)
  const [fileKey, setFileKey] = useState(0)
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [mrSearch, setMrSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [mrRows, setMrRows] = useState([])
  const [mrLoading, setMrLoading] = useState(false)
  const [mrError, setMrError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server under the buttons: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)
  /* Side pop-up: old records of the typed CNIC / phone { label, records } */
  const [history, setHistory] = useState(null)
  /* Small "No history found" message */
  const [toast, setToast] = useState('')
  const comboRefs = useRef({})
  const historySeq = useRef(0)
  const lastLookup = useRef('')
  const toastTimer = useRef(null)

  /* Dropdown lists: once */
  useEffect(() => {
    let alive = true
    api(API.lookups)
      .then((d) => {
        if (!alive) return
        setLookups({ diseases: d.diseases, provinces: d.provinces, cities: d.cities, districts: d.districts })
      })
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [])

  /* Counters: at the start and again after every save */
  useEffect(() => {
    let alive = true
    api(API.counts)
      .then((d) => alive && setCounts(d.counts))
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

  /* "Search M.R.No" pop-up: ask the backend when it opens and when a filter changes (short wait while typing) */
  useEffect(() => {
    if (modal !== 'mr') return undefined
    let alive = true
    setMrLoading(true)
    setMrError('')
    const timer = setTimeout(() => {
      const qs = new URLSearchParams({ from: mrSearch.from, to: mrSearch.to, text: mrSearch.text.trim() })
      api(`${API.search}?${qs}`)
        .then((d) => alive && setMrRows(d.records))
        .catch((err) => {
          if (!alive) return
          setMrRows([])
          setMrError(err.message)
        })
        .finally(() => alive && setMrLoading(false))
    }, 350)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [modal, mrSearch])

  /* Stop the message timer when the page closes */
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const paths = (name) => [].concat(ICONS[name])
  const allFields = ROWS.flat().flatMap((f) => (f.type === 'pair' ? f.fields : [f]))

  const diseaseName = (code) => {
    if (code === '' || code === null) return ''
    return lookups.diseases.find((d) => d.code === code)?.name || `#${code}`
  }

  const optionsFor = (f) => {
    if (f.source === 'provinces') return lookups.provinces.map((p) => ({ value: p.code, label: p.name }))
    if (f.source === 'cities') {
      return lookups.cities
        .filter((c) => form.province === '' || c.provinceCode === form.province)
        .map((c) => ({ value: c.code, label: c.name }))
    }
    if (f.source === 'districts') {
      return lookups.districts
        .filter((d) => form.city === '' || d.cityCode === form.city)
        .map((d) => ({ value: d.code, label: d.name }))
    }
    return (f.options || []).map(toOption)
  }

  const showToast = (text) => {
    clearTimeout(toastTimer.current)
    setToast(text)
    toastTimer.current = setTimeout(() => setToast(''), TOAST_MS)
  }

  /* Old records of a full CNIC (13 digits) or phone (11 digits): side pop-up, or "No history found" */
  const lookupHistory = (kind, digits, label) => {
    const key = `${kind}:${digits}`
    if (lastLookup.current === key) return
    lastLookup.current = key
    const seq = ++historySeq.current
    api(`${API.history}?${kind}=${digits}`)
      .then((d) => {
        if (seq !== historySeq.current) return
        if (d.records.length) {
          setToast('')
          setHistory({ label, records: d.records })
        } else {
          setHistory(null)
          showToast(HISTORY_TEXT.notFound)
        }
      })
      .catch((err) => seq === historySeq.current && setNotice({ type: 'error', text: err.message }))
  }

  const handleForm = (e) => {
    const { name, value } = e.target

    if (name === 'cnic') {
      const formatted = formatCnic(value)
      const digits = onlyDigits(formatted)
      setForm((prev) => ({ ...prev, cnic: formatted }))
      if (digits.length === CNIC_DIGITS) lookupHistory('cnic', digits, formatted)
      else if (lastLookup.current.startsWith('cnic:')) lastLookup.current = ''
      return
    }

    if (name === 'phone') {
      const digits = onlyDigits(value).slice(0, PHONE_DIGITS)
      setForm((prev) => ({ ...prev, phone: digits }))
      if (digits.length === PHONE_DIGITS) lookupHistory('phone', digits, digits)
      else if (lastLookup.current.startsWith('phone:')) lastLookup.current = ''
      return
    }

    setForm((prev) => ({ ...prev, [name]: value }))
  }

  /* Picture: JPG / PNG up to 2 MB, read as a data URL and sent with Save | Update */
  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) {
      setImage((prev) => ({ ...prev, data: '', name: '' }))
      return
    }
    if (!IMAGE.types.includes(file.type)) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.imageType })
      setFileKey((k) => k + 1)
      return
    }
    if (file.size > IMAGE.maxBytes) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.imageSize })
      setFileKey((k) => k + 1)
      return
    }
    const reader = new FileReader()
    reader.onload = () => setImage((prev) => ({ ...prev, data: String(reader.result), name: file.name }))
    reader.readAsDataURL(file)
  }

  const handleMrSearch = (e) => {
    const { name, value } = e.target
    setMrSearch((prev) => ({ ...prev, [name]: value }))
  }

  const toggle = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const choose = (key, value) => {
    if (key === 'province') {
      setForm((prev) => ({ ...prev, province: value, city: '', district: '' }))
    } else if (key === 'city') {
      const found = lookups.cities.find((c) => c.code === value)
      const province = found && lookups.provinces.some((p) => p.code === found.provinceCode) ? found.provinceCode : null
      setForm((prev) => ({ ...prev, city: value, district: '', province: province ?? prev.province }))
    } else {
      setForm((prev) => ({ ...prev, [key]: value }))
    }
    setOpenKey(null)
    setQuery('')
  }

  const openModal = (kind) => {
    if (kind === 'mr') {
      setMrRows([])
      setMrSearch({ from: todayIso(), to: todayIso(), text: '' })
    }
    setModal(kind)
  }

  /* Fill the form with a saved patient (any year) so Save | Update changes that record */
  const loadRecord = async (mrNo) => {
    const value = String(mrNo || '').trim()
    if (!value) return
    setNotice(null)
    try {
      const { record: r } = await api(`${API.record}?mrNo=${encodeURIComponent(value)}`)
      setForm({
        ...EMPTY_FORM,
        mrNo: r.mrNo,
        oldMrNo: r.oldMrNo,
        prefix: r.prefix,
        patientName: r.name,
        relation: r.relation,
        relationName: r.relationName,
        gender: r.gender,
        maritalStatus: r.maritalStatus,
        occupation: r.occupation,
        disease: r.disease ?? '',
        age: r.age,
        ageUnit: unitLabel(r.unit),
        religion: r.religion,
        cnic: r.cnic,
        phone: r.phone,
        email: r.email,
        bloodGroup: r.bloodGroup,
        nationality: r.nationality,
        province: r.province ?? '',
        city: r.city ?? '',
        district: r.district ?? '',
        address: r.address,
      })
      setImage({ data: '', name: '', saved: Boolean(r.image) })
      setEditingId(r.mrNo)
      setFileKey((k) => k + 1)
      setHistory(null)
      setModal(null)
      /* The CNIC / phone now in the form belong to this patient: do not search them again */
      const cnicDigits = onlyDigits(r.cnic)
      lastLookup.current = cnicDigits.length === CNIC_DIGITS ? `cnic:${cnicDigits}` : ''
    } catch (err) {
      setModal(null)
      setNotice({ type: 'error', text: err.message })
    }
  }

  const renderControl = (f) => {
    if (f.type === 'select') {
      const current = form[f.name]
      /* A saved value that is not in the list (old data) is still shown */
      const options = f.options.includes(current) ? f.options : [current, ...f.options]
      return (
        <select
          id={f.name}
          className={`${styles.input} ${styles.select}`}
          name={f.name}
          value={current}
          onChange={handleForm}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }

    if (f.type === 'combo') {
      const isOpen = openKey === f.name
      const current = form[f.name]
      const options = optionsFor(f)
      const currentLabel = options.find((o) => o.value === current)?.label || (f.source ? '' : current)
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
            onClick={(e) => toggle(f.name, e)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span className={currentLabel ? styles.comboValue : styles.comboPlaceholder}>{currentLabel || f.placeholder}</span>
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
                {f.placeholder && (
                  <li>
                    <button
                      type="button"
                      className={`${styles.option} ${styles.optionPlaceholder} ${current === '' ? styles.optionActive : ''}`}
                      onClick={() => choose(f.name, '')}
                    >
                      {f.placeholder}
                    </button>
                  </li>
                )}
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
                        onClick={() => choose(f.name, o.value)}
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

    if (f.type === 'lookup') {
      const isMr = f.modal === 'mr'
      return (
        <div className={styles.lookup}>
          {isMr ? (
            <input
              id={f.name}
              className={`${styles.input} ${styles.lookupInput}`}
              type="text"
              name={f.name}
              value={form.mrNo}
              onChange={handleForm}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  loadRecord(form.mrNo)
                }
              }}
              maxLength={20}
              title={FORM_TEXT.searchMr}
            />
          ) : (
            <input
              id={f.name}
              className={`${styles.input} ${styles.lookupInput}`}
              type="text"
              name={f.name}
              value={diseaseName(form.disease)}
              readOnly
              onClick={() => openModal('disease')}
            />
          )}
          <button
            type="button"
            className={styles.lookupBtn}
            onClick={() => openModal(f.modal)}
            aria-label={isMr ? FORM_TEXT.searchMr : FORM_TEXT.searchDisease}
            title={isMr ? FORM_TEXT.searchMr : FORM_TEXT.searchDisease}
          >
            <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {paths('search').map((d) => <path key={d} d={d} />)}
            </svg>
          </button>
        </div>
      )
    }

    if (f.type === 'file') {
      return (
        <label className={styles.fileBox}>
          <input
            key={fileKey}
            className={styles.fileInput}
            type="file"
            name={f.name}
            accept="image/jpeg,image/png"
            onChange={handleFile}
          />
          <span className={styles.fileBtn}>{FORM_TEXT.chooseFile}</span>
          <span className={styles.fileName}>
            {image.name || (image.saved ? FORM_TEXT.savedImage : FORM_TEXT.noFile)}
          </span>
        </label>
      )
    }

    return (
      <input
        id={f.name}
        className={`${styles.input} ${f.type === 'number' || f.mask ? styles.inputMono : ''}`}
        type={f.type}
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
        maxLength={f.maxLength}
        inputMode={f.inputMode}
        placeholder={f.placeholder}
        min={f.min}
        step={f.type === 'number' ? 1 : undefined}
      />
    )
  }

  const renderField = (f) => {
    if (f.type === 'empty') return <div key={f.name} />

    if (f.type === 'pair') {
      return (
        <div key={f.name} className={styles.pair}>
          {f.fields.map((inner) => renderField(inner))}
        </div>
      )
    }

    return (
      <div key={f.name} className={styles.field}>
        <span className={styles.label}>
          {f.label} {f.required && <span className={styles.req}>*</span>}
        </span>
        {renderControl(f)}
      </div>
    )
  }

  /* Empty form for a new patient (the server message can be kept, e.g. after a save) */
  const resetForm = () => {
    setForm(EMPTY_FORM)
    setImage(EMPTY_IMAGE)
    setEditingId(null)
    setOpenKey(null)
    setHistory(null)
    setToast('')
    lastLookup.current = ''
    historySeq.current += 1
    setFileKey((k) => k + 1)
  }

  const handleClear = () => {
    resetForm()
    setNotice(null)
  }

  const selectDisease = (d) => {
    setForm((prev) => ({ ...prev, disease: d.code }))
    setModal(null)
  }

  /* Save | Update: check the required fields, then ask "Are you sure?" */
  const handleSave = () => {
    if (saving) return
    setNotice(null)

    const mrNo = form.mrNo.trim()
    if (mrNo && mrNo !== editingId) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.mrNotLoaded })
      return
    }

    const missing = allFields.find((f) => f.required && !f.auto && !String(form[f.name] ?? '').trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }
    if (!/^\d+$/.test(String(form.age).trim())) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.ageNumber })
      return
    }
    if (onlyDigits(form.cnic).length !== CNIC_DIGITS) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.cnicDigits })
      return
    }
    if (onlyDigits(form.phone).length !== PHONE_DIGITS) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.phoneDigits })
      return
    }

    setDialog({ kind: 'save', name: `${form.prefix} ${form.patientName.trim()}`.trim() })
  }

  /* "Yes": a loaded patient = PUT (same M.R.No), otherwise POST (the backend makes the M.R.No) */
  const handleConfirm = async () => {
    if (saving || !dialog) return
    const isEdit = editingId !== null
    setSaving(true)
    try {
      const data = await api(API.emr, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify({
          mrNo: isEdit ? editingId : null,
          oldMrNo: form.oldMrNo,
          image: image.data,
          prefix: form.prefix,
          name: form.patientName,
          relation: form.relation,
          relationName: form.relationName,
          gender: form.gender,
          maritalStatus: form.maritalStatus,
          occupation: form.occupation,
          disease: form.disease,
          age: String(form.age).trim(),
          unit: form.ageUnit.toUpperCase(),
          religion: form.religion,
          cnic: form.cnic,
          phone: form.phone,
          email: form.email,
          bloodGroup: form.bloodGroup,
          nationality: form.nationality,
          province: form.province,
          city: form.city,
          district: form.district,
          address: form.address,
        }),
      })
      resetForm()
      setNotice({ type: 'ok', text: `${isEdit ? MSG.updated : MSG.saved} ${data.mrNo}` })
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
      setDialog(null)
    }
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

      <section className={styles.card}>
        <div className={styles.cardBar}>
          <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {paths('patient').map((d) => <path key={d} d={d} />)}
          </svg>
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editingId && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {editingId}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          {ROWS.map((row, i) => (
            <div key={i} className={styles.grid4}>
              {row.map((f) => renderField(f))}
            </div>
          ))}

          <div className={styles.actions}>
            <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={saving}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('save').map((d) => <path key={d} d={d} />)}
              </svg>
              {saving ? FORM_TEXT.saving : FORM_TEXT.saveUpdate}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear} disabled={saving}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {paths('refresh').map((d) => <path key={d} d={d} />)}
              </svg>
              {FORM_TEXT.clear}
            </button>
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
      </section>

      {/* Side pop-up: old records of the typed CNIC / phone */}
      {history && (
        <aside className={styles.historyBox} aria-live="polite">
          <svg className={styles.historyIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {paths('info').map((d) => <path key={d} d={d} />)}
          </svg>
          <div className={styles.historyBody}>
            <p className={styles.historyTitle}>
              {HISTORY_TEXT.title} {history.label}
            </p>
            <ul className={styles.historyList}>
              {history.records.map((r) => (
                <li key={r.mrNo}>
                  <button
                    type="button"
                    className={styles.historyItem}
                    onClick={() => loadRecord(r.mrNo)}
                    title={HISTORY_TEXT.select}
                  >
                    <span className={styles.historyMr}>{r.mrNo}</span>
                    <span className={styles.historyName}>{r.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className={styles.historyClear} onClick={() => setHistory(null)}>
              {HISTORY_TEXT.clear}
            </button>
          </div>
        </aside>
      )}

      {/* "No history found" */}
      {toast && (
        <div className={styles.toast} role="status">
          <svg className={styles.toastIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {paths('warn').map((d) => <path key={d} d={d} />)}
          </svg>
          <span>{toast}</span>
        </div>
      )}

      {modal && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{modal === 'mr' ? MR_MODAL.title : DISEASE_MODAL.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModal(null)} aria-label={DIALOG_TEXT.close}>
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.modalBody}>
              {modal === 'mr' && (
                <div className={styles.modalFilters}>
                  <label className={styles.field}>
                    <span className={styles.label}>{MR_MODAL.fromDate}</span>
                    <input
                      className={`${styles.input} ${styles.inputMono}`}
                      type="date"
                      name="from"
                      value={mrSearch.from}
                      onChange={handleMrSearch}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.label}>{MR_MODAL.toDate}</span>
                    <input
                      className={`${styles.input} ${styles.inputMono}`}
                      type="date"
                      name="to"
                      value={mrSearch.to}
                      onChange={handleMrSearch}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.label}>{MR_MODAL.search}</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="text"
                      value={mrSearch.text}
                      onChange={handleMrSearch}
                      maxLength={100}
                      autoFocus
                    />
                  </label>
                </div>
              )}

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {(modal === 'mr' ? MR_MODAL.columns : DISEASE_MODAL.columns).map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modal === 'mr' &&
                      (mrLoading || mrError || mrRows.length === 0 ? (
                        <tr>
                          <td colSpan={MR_MODAL.columns.length} className={styles.empty}>
                            {mrLoading ? MR_MODAL.loading : mrError || MR_MODAL.empty}
                          </td>
                        </tr>
                      ) : (
                        mrRows.map((r) => (
                          <tr key={r.mrNo} className={editingId === r.mrNo ? styles.rowEditing : ''}>
                            <td className={styles.td}>
                              <button
                                type="button"
                                className={styles.selectBtn}
                                onClick={() => loadRecord(r.mrNo)}
                                title={MR_MODAL.select}
                                aria-label={`${MR_MODAL.select} ${r.mrNo}`}
                              >
                                <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                  {paths('check').map((d) => <path key={d} d={d} />)}
                                </svg>
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.mrNo}</td>
                            <td className={`${styles.td} ${styles.name}`}>{`${r.prefix} ${r.name}`.trim()}</td>
                            <td className={styles.td}>{r.relationName && `${r.relation} ${r.relationName}`.trim()}</td>
                            <td className={styles.td}>{r.gender}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.cnic}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.phone}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{r.age !== '' && `${r.age} ${unitLabel(r.unit)}`}</td>
                          </tr>
                        ))
                      ))}

                    {modal === 'disease' &&
                      (lookups.diseases.length === 0 ? (
                        <tr>
                          <td colSpan={DISEASE_MODAL.columns.length} className={styles.empty}>{DISEASE_MODAL.empty}</td>
                        </tr>
                      ) : (
                        lookups.diseases.map((d) => (
                          <tr key={d.code} className={form.disease === d.code ? styles.rowEditing : ''}>
                            <td className={styles.td}>
                              <button
                                type="button"
                                className={styles.selectBtn}
                                onClick={() => selectDisease(d)}
                                title={DISEASE_MODAL.select}
                                aria-label={`${DISEASE_MODAL.select} ${d.name}`}
                              >
                                <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                  {paths('check').map((p) => <path key={p} d={p} />)}
                                </svg>
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.mono}`}>{d.code}</td>
                            <td className={`${styles.td} ${styles.name}`}>{d.name}</td>
                          </tr>
                        ))
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{modal === 'mr' ? MR_MODAL.footer : DISEASE_MODAL.footer}</p>
          </div>
        </div>
      )}

      {dialog && (
        <div className={styles.overlay} onClick={() => !saving && setDialog(null)}>
          <div className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>
              {dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}
            </h3>
            <p className={styles.dialogText}>
              {dialog.kind === 'alert' ? dialog.message : editingId ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg}
            </p>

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

export default EmrRegistration
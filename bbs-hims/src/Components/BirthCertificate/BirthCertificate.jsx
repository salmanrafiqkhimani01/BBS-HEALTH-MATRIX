import { useEffect, useRef, useState } from 'react'
import styles from './BirthCertificate.module.css'
import {
  API_URL,
  PAGE,
  COUNTERS,
  PATIENT_TEXT,
  PATIENT_INFO,
  FORM_TEXT,
  CNIC_FIELDS,
  CNIC_PLACEHOLDER,
  WEIGHT_MIN,
  WEIGHT_MAX,
  HEIGHT_MIN,
  HEIGHT_MAX,
  ROWS,
  EMPTY_FORM,
  DIALOG_TEXT,
  FIELD_ERRORS,
  ADM_MODAL,
  ICONS,
} from './BirthCertificateData'

/* Calls the backend of this page; the login session cookie is sent with every call */
const api = async (path = '', options = {}) => {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  let body = null
  try {
    body = await res.json()
  } catch {
    body = null
  }
  if (!res.ok) {
    const err = new Error((body && body.message) || DIALOG_TEXT.loadError)
    err.body = body
    throw err
  }
  return body
}

const pad = (n) => String(n).padStart(2, '0')

const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Current time as HH:MM */
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/* 2026-12-10 -> 10-Dec-2026 (empty stays empty) */
const showDate = (iso) => {
  if (!iso) return ''
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')
}

const onlyDigits = (v) => String(v ?? '').replace(/\D/g, '')

/* 4210112345671 -> 42101-1234567-1 while typing (at most 13 digits) */
const formatCnic = (value) => {
  const d = onlyDigits(value).slice(0, 13)
  if (d.length <= 5) return d
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`
}

/* True when date + time of birth is later than now */
const isFuture = (date, time) => {
  if (!date) return false
  if (date > todayIso()) return true
  return date === todayIso() && Boolean(time) && time > nowTime()
}

const GRID_CLASS = { 1: 'grid1', 2: 'grid2', 3: 'grid3' }

const EMPTY_LOOKUPS = { consultants: [], provinces: [], cities: [], districts: [] }

/* Birth Certificate (E.H.I.M.S > Emergency) */
const BirthCertificate = () => {
  const [counts, setCounts] = useState({ today: 0, month: 0, year: 0 })
  /* Changing this number reloads the counters (after a save) */
  const [reloadKey, setReloadKey] = useState(0)
  const [lookups, setLookups] = useState(EMPTY_LOOKUPS)
  const [form, setForm] = useState(EMPTY_FORM)
  const [admission, setAdmission] = useState(null)
  /* B_NO of the certificate being edited (null = new certificate) */
  const [editBNo, setEditBNo] = useState(null)
  /* Highlighted fields: { fieldName: message } */
  const [errors, setErrors] = useState({})
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [modalRows, setModalRows] = useState([])
  const [modalLoading, setModalLoading] = useState(false)
  /* Pop-ups: alert | save | done */
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  const comboRefs = useRef({})

  /* Counters (today / this month / this year) */
  useEffect(() => {
    let active = true
    api('/counts')
      .then((data) => active && setCounts({ today: Number(data.today) || 0, month: Number(data.month) || 0, year: Number(data.year) || 0 }))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [reloadKey])

  /* Consultants, provinces, cities, districts */
  useEffect(() => {
    let active = true
    api('/lookups')
      .then((data) => active && setLookups({ ...EMPTY_LOOKUPS, ...data }))
      .catch(() => active && setDialog({ kind: 'alert', title: DIALOG_TEXT.errorTitle, message: DIALOG_TEXT.loadError }))
    return () => {
      active = false
    }
  }, [])

  /* Search Patient popup: asks the server while typing (short wait so not every key is a call) */
  useEffect(() => {
    if (!modalOpen) return undefined
    let active = true
    setModalLoading(true)
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ search: search.text.trim(), from: search.from, to: search.to })
      api(`/patients?${params.toString()}`)
        .then((rows) => active && setModalRows(rows))
        .catch(() => active && setModalRows([]))
        .finally(() => active && setModalLoading(false))
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [modalOpen, search])

  useEffect(() => {
    const handleOutside = (e) => {
      const box = comboRefs.current[openKey]
      if (openKey && box && !box.contains(e.target)) setOpenKey(null)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [openKey])

  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  /* ---------- Calculated values ---------- */
  const allFields = ROWS.flatMap((r) => r.fields)

  /* Value shown in the info row of the patient card */
  const patientValue = (key) => {
    if (!admission) return PATIENT_TEXT.empty
    if (key === 'ageGender') return [admission.age, admission.gender].filter(Boolean).join(' / ') || PATIENT_TEXT.empty
    if (key === 'dob') return showDate(admission.dob) || PATIENT_TEXT.empty
    if (key === 'admissionDate') return `${showDate(admission.admissionDate)} ${admission.admissionTime || ''}`.trim() || PATIENT_TEXT.empty
    return admission[key] || PATIENT_TEXT.empty
  }

  /* Dropdown options as { value: code, label: name } (the code is saved, the name is shown) */
  const optionsFor = (name) => {
    if (name === 'consultant') return lookups.consultants
    if (name === 'province') return lookups.provinces
    if (name === 'city') return lookups.cities.filter((c) => c.provinceId === form.province)
    return lookups.districts.filter((d) => d.cityId === form.city)
  }

  const labelOf = (name, value) => {
    if (!value) return ''
    const found = optionsFor(name).find((o) => o.value === value)
    return found ? found.label : value
  }

  /* A field that was corrected is no longer highlighted */
  const clearError = (...names) => {
    setErrors((prev) => {
      if (!names.some((n) => prev[n])) return prev
      const next = { ...prev }
      names.forEach((n) => delete next[n])
      return next
    })
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    const next = CNIC_FIELDS.includes(name) ? formatCnic(value) : value
    setForm((prev) => ({ ...prev, [name]: next }))
    clearError(name, ...(name === 'dob' ? ['time'] : name === 'time' ? ['dob'] : []))
  }

  const handleSearch = (e) => {
    const { name, value } = e.target
    setSearch((prev) => ({ ...prev, [name]: value }))
  }

  const openModal = () => {
    setSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModalOpen(true)
  }

  /* Picking a patient (the mother):
     - no certificate yet -> her details fill a new form
     - certificate already made -> it is loaded for editing (one certificate per admission) */
  const selectAdmission = async (a) => {
    setAdmission(a)
    setErrors({})
    setOpenKey(null)
    setModalOpen(false)

    if (a.hasCert && a.bNo) {
      try {
        const data = await api(`/${a.bNo}`)
        setForm({
          ...EMPTY_FORM,
          ...data.form,
          status: '',
          procedure: '',
          motherCnic: formatCnic(data.form.motherCnic),
          fatherCnic: formatCnic(data.form.fatherCnic),
        })
        setEditBNo(data.bNo)
      } catch (err) {
        setForm(EMPTY_FORM)
        setAdmission(null)
        setEditBNo(null)
        setDialog({ kind: 'alert', title: DIALOG_TEXT.errorTitle, message: err.message })
      }
      return
    }

    setEditBNo(null)
    setForm({
      ...EMPTY_FORM,
      mrNo: a.mrNo,
      ipdNo: a.ipdNo,
      consultant: a.consultant,
      motherName: a.name,
      fatherName: a.guardian,
      motherCnic: formatCnic(a.cnic),
      address: a.address,
    })
  }

  const toggleCombo = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const chooseCombo = (key, value) => {
    if (key === 'province') {
      setForm((prev) => ({ ...prev, province: value, city: '', district: '' }))
    } else if (key === 'city') {
      setForm((prev) => ({ ...prev, city: value, district: '' }))
    } else {
      setForm((prev) => ({ ...prev, [key]: value }))
    }
    clearError(key)
    setOpenKey(null)
    setQuery('')
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setAdmission(null)
    setEditBNo(null)
    setErrors({})
    setOpenKey(null)
  }

  /* ---------- Render helpers ---------- */
  const renderCombo = (f) => {
    const isOpen = openKey === f.name
    const current = form[f.name]
    const disabled = f.dependsOn && !form[f.dependsOn]
    const matches = optionsFor(f.name).filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))
    const currentLabel = labelOf(f.name, current)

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
          className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''} ${errors[f.name] ? styles.inputError : ''}`}
          onClick={(e) => toggleCombo(f.name, e)}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className={current ? styles.comboValue : styles.comboPlaceholder}>{currentLabel || f.placeholder}</span>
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
    const errorCls = errors[f.name] ? styles.inputError : ''

    if (f.type === 'auto') {
      return (
        <input
          id={f.name}
          className={`${styles.input} ${styles.inputAuto} ${errorCls}`}
          type="text"
          name={f.name}
          value={form[f.name]}
          readOnly
        />
      )
    }

    if (f.type === 'combo') return renderCombo(f)

    if (f.type === 'select') {
      return (
        <select
          id={f.name}
          className={`${styles.input} ${styles.select} ${errorCls}`}
          name={f.name}
          value={form[f.name]}
          onChange={handleForm}
        >
          <option value="">{f.placeholder}</option>
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }

    if (f.type === 'textarea') {
      return (
        <textarea
          id={f.name}
          className={`${styles.input} ${styles.textarea} ${errorCls}`}
          name={f.name}
          value={form[f.name]}
          onChange={handleForm}
          maxLength={f.maxLength}
          rows={3}
        />
      )
    }

    /* Date / time of birth: only the past can be picked */
    let max
    if (f.name === 'dob') max = todayIso()
    if (f.name === 'time' && form.dob === todayIso()) max = nowTime()

    return (
      <input
        id={f.name}
        className={`${styles.input} ${f.type === 'text' ? '' : styles.inputMono} ${errorCls}`}
        type={f.type}
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
        maxLength={f.maxLength}
        max={max}
        min={f.type === 'number' ? WEIGHT_MIN : undefined}
        step={f.type === 'number' ? '0.01' : undefined}
        placeholder={CNIC_FIELDS.includes(f.name) ? CNIC_PLACEHOLDER : undefined}
      />
    )
  }

  /* ---------- Save ---------- */
  /* Every problem of the form, as { fieldName: message } */
  const findErrors = () => {
    const found = {}
    if (!admission || !form.mrNo) {
      found.mrNo = FIELD_ERRORS.noPatient
      found.ipdNo = FIELD_ERRORS.noPatient
    }
    allFields.forEach((f) => {
      if (f.required && !String(form[f.name] ?? '').trim()) found[f.name] = FIELD_ERRORS.required
    })
    if (!found.dob && !found.time && isFuture(form.dob, form.time)) {
      found.dob = FIELD_ERRORS.futureBirth
      found.time = FIELD_ERRORS.futureBirth
    }
    const weightText = String(form.weight ?? '').trim()
    const weight = Number(weightText)
    if (!found.weight && (!/^\d+(\.\d{1,3})?$/.test(weightText) || weight < WEIGHT_MIN || weight > WEIGHT_MAX)) {
      found.weight = FIELD_ERRORS.weight
    }
    const heightText = String(form.height ?? '').trim()
    const height = Number(heightText)
    if (heightText && (!/^\d+(\.\d)?$/.test(heightText) || height < HEIGHT_MIN || height > HEIGHT_MAX)) {
      found.height = FIELD_ERRORS.height
    }
    CNIC_FIELDS.forEach((name) => {
      if (form[name] && onlyDigits(form[name]).length !== 13) found[name] = FIELD_ERRORS.cnic
    })
    return found
  }

  const handleSave = () => {
    if (saving) return
    const found = findErrors()
    setErrors(found)
    if (Object.keys(found).length) {
      setDialog({ kind: 'alert' })
      return
    }
    setDialog({ kind: 'save', name: form.babyName.trim() })
  }

  /* "Yes" on the are-you-sure pop-up: create (POST) or update (PUT) in the database */
  const handleConfirm = async () => {
    if (saving) return
    const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]))
    /* Status and Procedure are not saved anywhere */
    delete data.status
    delete data.procedure

    const updating = Boolean(editBNo)
    setSaving(true)
    try {
      const result = await api(updating ? `/${editBNo}` : '', {
        method: updating ? 'PUT' : 'POST',
        body: JSON.stringify(data),
      })
      setDialog({ kind: 'done', name: data.babyName, birthNo: result.birthNo, updated: updating })
      handleClear()
      setReloadKey((k) => k + 1)
    } catch (err) {
      const field = err.body && err.body.field
      if (field) setErrors({ [field]: err.message })
      setDialog({ kind: 'alert', title: DIALOG_TEXT.errorTitle, message: err.message })
    } finally {
      setSaving(false)
    }
  }

  /* After "OK" on the required pop-up, the first highlighted field is shown */
  const closeDialog = () => {
    const wasAlert = dialog && dialog.kind === 'alert'
    setDialog(null)
    if (wasAlert) {
      const first = allFields.find((f) => errors[f.name])
      if (first) document.getElementById(first.name)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <div className={styles.page}>
      {/* ---------- Page header ---------- */}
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

      {/* ---------- Admitted patient profile ---------- */}
      <section className={styles.patientCard}>
        <div className={styles.patientTop}>
          <div className={styles.avatar}>{icon('user', styles.avatarIcon)}</div>

          <div className={styles.patientMain}>
            <span className={styles.profileLabel}>{PATIENT_TEXT.eyebrow}</span>
            <h2 className={styles.patientName}>{admission ? admission.name : PATIENT_TEXT.empty}</h2>
            <span className={styles.patientGuardian}>
              {icon('users', styles.infoIcon)}
              {admission ? admission.guardian || PATIENT_TEXT.empty : PATIENT_TEXT.empty}
            </span>
          </div>

          <button type="button" className={styles.searchBtn} onClick={openModal}>
            {icon('search')}
            {PATIENT_TEXT.search}
          </button>
        </div>

        <div className={styles.numberBoxes}>
          <div className={styles.numberBox}>
            <span className={styles.numberIcon}>{icon('folder', styles.infoIcon)}</span>
            <div className={styles.numberText}>
              <span className={styles.numberLabel}>{PATIENT_TEXT.mrLabel}</span>
              <span className={styles.numberValue}>{admission ? admission.mrNo : PATIENT_TEXT.mrEmpty}</span>
            </div>
          </div>
          <div className={styles.numberBox}>
            <span className={styles.numberIcon}>{icon('bed', styles.infoIcon)}</span>
            <div className={styles.numberText}>
              <span className={styles.numberLabel}>{PATIENT_TEXT.ipdLabel}</span>
              <span className={styles.numberValue}>{admission ? admission.ipdNo : PATIENT_TEXT.ipdEmpty}</span>
            </div>
          </div>
        </div>

        <div className={styles.patientInfo}>
          {PATIENT_INFO.map((info) => (
            <div key={info.key} className={styles.infoItem}>
              {icon(info.icon, styles.infoIcon)}
              <div className={styles.infoText}>
                <span className={styles.infoLabel}>{info.label}</span>
                <span className={styles.infoValue}>{patientValue(info.key)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Birth certificate form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('baby', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
        </div>

        <div className={styles.cardBody}>
          {ROWS.map((row, i) => (
            <div key={i} className={styles[GRID_CLASS[row.cols]]}>
              {row.fields.map((f) => (
                <div key={f.name} className={styles.field}>
                  <label htmlFor={f.name} className={styles.label}>
                    {f.label} {f.required && <span className={styles.req}>*</span>}
                  </label>
                  {renderControl(f)}
                  {errors[f.name] && <span className={styles.fieldError}>{errors[f.name]}</span>}
                </div>
              ))}
            </div>
          ))}

          <div className={styles.actions}>
            <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {icon('save')}
              {saving ? FORM_TEXT.saving : editBNo ? FORM_TEXT.update : FORM_TEXT.save}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear}>
              {icon('refresh')}
              {FORM_TEXT.clear}
            </button>
            <span className={styles.requiredNote}>
              <span className={styles.req}>*</span> {FORM_TEXT.requiredNote}
            </span>
          </div>
        </div>
      </section>

      {/* ---------- Search Patient popup ---------- */}
      {modalOpen && (
        <div className={styles.overlay} onClick={() => setModalOpen(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{ADM_MODAL.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModalOpen(false)} aria-label={DIALOG_TEXT.close}>
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.grid3}>
                <label className={styles.field}>
                  <span className={styles.label}>{ADM_MODAL.fromDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={search.from} onChange={handleSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ADM_MODAL.toDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={search.to} onChange={handleSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ADM_MODAL.search}</span>
                  <input className={styles.input} type="text" name="text" value={search.text} onChange={handleSearch} autoFocus />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {ADM_MODAL.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modalLoading || modalRows.length === 0 ? (
                      <tr>
                        <td colSpan={ADM_MODAL.columns.length} className={styles.empty}>
                          {modalLoading ? ADM_MODAL.loading : ADM_MODAL.empty}
                        </td>
                      </tr>
                    ) : (
                      modalRows.map((a) => (
                        <tr key={a.ipdNo} className={admission && admission.ipdNo === a.ipdNo ? styles.rowOn : ''}>
                          <td className={styles.td}>
                            <button
                              type="button"
                              className={styles.selectBtn}
                              onClick={() => selectAdmission(a)}
                              title={ADM_MODAL.select}
                              aria-label={`${ADM_MODAL.select} ${a.name}`}
                            >
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{a.mrNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{a.ipdNo}</td>
                          <td className={`${styles.td} ${styles.name}`}>{a.name}</td>
                          <td className={styles.td}>{a.guardian}</td>
                          <td className={styles.td}>{a.address}</td>
                          <td className={styles.td}>{a.ward}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{a.age}</td>
                          <td className={styles.td}>{a.gender}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{a.admissionDate} {a.admissionTime}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{ADM_MODAL.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Pop-ups: required / are you sure / registered (always in the middle of the screen) ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={closeDialog}>
          {/* key: a new pop-up (are you sure -> registered) plays its opening effect again */}
          <div key={dialog.kind} className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            {dialog.kind === 'alert' && (
              <>
                <div className={styles.alertIcon}>!</div>
                <h3 className={styles.dialogTitle}>{dialog.title || DIALOG_TEXT.requiredTitle}</h3>
                <p className={styles.dialogText}>{dialog.message || DIALOG_TEXT.requiredMsg}</p>
                <div className={styles.dialogActions}>
                  <button type="button" className={styles.yesBtn} onClick={closeDialog} autoFocus>
                    {DIALOG_TEXT.ok}
                  </button>
                </div>
              </>
            )}

            {dialog.kind === 'save' && (
              <>
                <div className={styles.alertIcon}>!</div>
                <h3 className={styles.dialogTitle}>{DIALOG_TEXT.saveTitle}</h3>
                <p className={styles.dialogText}>{editBNo ? DIALOG_TEXT.updateMsg : DIALOG_TEXT.saveMsg}</p>
                <div className={styles.dialogName}>
                  <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                  <span className={styles.dialogNameValue}>{dialog.name}</span>
                </div>
                <div className={styles.dialogActions}>
                  <button type="button" className={styles.yesBtn} onClick={handleConfirm} disabled={saving}>
                    {saving ? FORM_TEXT.saving : DIALOG_TEXT.yes}
                  </button>
                  <button type="button" className={styles.noBtn} onClick={closeDialog} disabled={saving}>
                    {DIALOG_TEXT.no}
                  </button>
                </div>
              </>
            )}

            {dialog.kind === 'done' && (
              <>
                <div className={styles.successIcon}>{icon('check', styles.dialogIcon)}</div>
                <h3 className={styles.dialogTitle}>{dialog.updated ? DIALOG_TEXT.updatedTitle : DIALOG_TEXT.savedTitle}</h3>
                <p className={styles.dialogText}>{dialog.updated ? DIALOG_TEXT.updatedMsg : DIALOG_TEXT.savedMsg}</p>
                <div className={styles.dialogName}>
                  <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                  <span className={styles.dialogNameValue}>{dialog.name}</span>
                  {dialog.birthNo && (
                    <>
                      <span className={styles.dialogNameLabel}>{DIALOG_TEXT.birthNoLabel}</span>
                      <span className={styles.dialogNameValue}>{dialog.birthNo}</span>
                    </>
                  )}
                </div>
                <div className={styles.dialogActions}>
                  <button type="button" className={styles.yesBtn} onClick={closeDialog} autoFocus>
                    {DIALOG_TEXT.ok}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default BirthCertificate
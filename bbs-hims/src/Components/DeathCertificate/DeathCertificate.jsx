import { useEffect, useState } from 'react'
import styles from './DeathCertificate.module.css'
import {
  PAGE,
  COUNTERS,
  SEARCH_WAIT_MS,
  PATIENT_TEXT,
  PATIENT_INFO,
  FORM_TEXT,
  CNIC_FIELDS,
  PHONE_FIELDS,
  SECTIONS,
  EMPTY_FORM,
  PATIENT_KEYS,
  SAVE_KEYS,
  ADM_MODAL,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './DeathCertificateData'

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

/* 17:04 -> 05:04 PM (12-hour clock with AM / PM) */
const show12h = (hhmm) => {
  const [h, m] = String(hhmm || '').split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm || ''
  return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
}

const onlyDigits = (v) => String(v ?? '').replace(/\D/g, '')

/* 4210112345671 -> 42101-1234567-1 while typing (at most 13 digits) */
const formatCnic = (value) => {
  const d = onlyDigits(value).slice(0, 13)
  if (d.length <= 5) return d
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`
}

/* True when date + time of death is later than now (only the past may be chosen) */
const isFuture = (date, time) => {
  if (!date) return false
  if (date > todayIso()) return true
  return date === todayIso() && Boolean(time) && time > nowTime()
}

const GRID_CLASS = { 1: 'grid1', 2: 'grid2', 3: 'grid3', 4: 'grid4' }

/* Death Certificate (E.H.I.M.S > Emergency) */
const DeathCertificate = () => {
  /* Logged-in user's name, shown as the Duty Doctor (CMO) of a new certificate */
  const [cmo, setCmo] = useState('')
  /* A new, empty form: the CMO is the logged-in user (the handover time is set by the server on every save) */
  const freshForm = (doctor = cmo) => ({ ...EMPTY_FORM, doctor })

  const [form, setForm] = useState(() => freshForm(''))
  const [patient, setPatient] = useState(null)
  const [counts, setCounts] = useState({ today: 0, month: 0, year: 0 })
  const [reloadKey, setReloadKey] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [modalRows, setModalRows] = useState([])
  const [modalLoading, setModalLoading] = useState(false)
  const [modalError, setModalError] = useState('')
  /* Pop-ups: alert | password | done | error */
  const [dialog, setDialog] = useState(null)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [saving, setSaving] = useState(false)
  /* Current date and time shown in "Handover Date And Time" (the server saves its own "now") */
  const [clock, setClock] = useState(() => `${todayIso()} ${nowTime()}`)

  /* Keeps the handover box on the current time */
  useEffect(() => {
    const timer = setInterval(() => setClock(`${todayIso()} ${nowTime()}`), 15000)
    return () => clearInterval(timer)
  }, [])

  /* Counters and the CMO's name: at the start and again after every save */
  useEffect(() => {
    let alive = true
    api(API.counts)
      .then((d) => {
        if (!alive) return
        setCounts(d.counts)
        setCmo(d.cmo || '')
        setForm((prev) => (prev.dcno || prev.doctor ? prev : { ...prev, doctor: d.cmo || '' }))
      })
      .catch((err) => alive && setDialog({ kind: 'error', message: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  /* Search Patient pop-up: admitted patients from the backend (short wait while typing) */
  useEffect(() => {
    if (!modalOpen) return undefined
    let alive = true
    setModalLoading(true)
    setModalError('')
    const timer = setTimeout(() => {
      const qs = new URLSearchParams({ from: search.from, to: search.to, text: search.text.trim() })
      api(`${API.patients}?${qs}`)
        .then((d) => alive && setModalRows(d.records))
        .catch((err) => {
          if (!alive) return
          setModalRows([])
          setModalError(err.message)
        })
        .finally(() => alive && setModalLoading(false))
    }, SEARCH_WAIT_MS)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [modalOpen, search])

  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const allFields = SECTIONS.flatMap((s) => s.rows.flatMap((r) => r.fields))
  const editing = Boolean(form.dcno)

  /* Value shown in the info row of the patient card */
  const patientValue = (key) => {
    if (!patient) return PATIENT_TEXT.empty
    if (key === 'ageGender') return [patient.age, patient.gender].filter(Boolean).join(' / ') || PATIENT_TEXT.empty
    if (key === 'dob') return showDate(patient.dob) || PATIENT_TEXT.empty
    if (key === 'admissionDate') return `${showDate(patient.date)} ${patient.time || ''}`.trim() || PATIENT_TEXT.empty
    return patient[key] || PATIENT_TEXT.empty
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    let next = value
    if (CNIC_FIELDS.includes(name)) next = formatCnic(value)
    if (PHONE_FIELDS.includes(name)) next = onlyDigits(value).slice(0, 11)

    /* Date / time of death: only the past (and not before the admission date) */
    if (name === 'deathDate') {
      if (next && (next > todayIso() || (form.admissionDate && next < form.admissionDate))) {
        setDialog({ kind: 'alert', message: next > todayIso() ? DIALOG_TEXT.futureDeath : DIALOG_TEXT.beforeAdmission })
        return
      }
      /* Today picked after a later time: the time is cleared so a past time is chosen again */
      const clearTime = isFuture(next, form.deathTime)
      setForm((prev) => ({ ...prev, deathDate: next, deathTime: clearTime ? '' : prev.deathTime }))
      if (clearTime) setDialog({ kind: 'alert', message: DIALOG_TEXT.futureDeath })
      return
    }
    if (name === 'deathTime' && isFuture(form.deathDate, next)) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.futureDeath })
      return
    }

    setForm((prev) => ({ ...prev, [name]: next }))
  }

  const handleSearch = (e) => {
    const { name, value } = e.target
    setSearch((prev) => ({ ...prev, [name]: value }))
  }

  const openModal = () => {
    setSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModalRows([])
    setModalOpen(true)
  }

  /* Picking a patient: a new certificate, or the saved one opened for editing */
  const selectPatient = async (p) => {
    setModalOpen(false)
    if (p.hasCertificate && p.dcno) {
      try {
        const d = await api(`${API.certificates}?${new URLSearchParams({ dcno: p.dcno })}`)
        const saved = d.records[0]
        if (saved) {
          setPatient(p)
          setForm({ ...EMPTY_FORM, ...saved })
        }
      } catch (err) {
        setDialog({ kind: 'error', message: err.message })
      }
      return
    }
    const values = PATIENT_KEYS.reduce((acc, k) => ({ ...acc, [k]: p[k] ?? '' }), {})
    setPatient(p)
    setForm({
      ...freshForm(),
      ...values,
      patientName: p.name,
      admissionDate: p.date,
      admissionTime: p.time,
    })
  }

  const handleClear = () => {
    setForm(freshForm())
    setPatient(null)
  }

  /* ---------- Render helpers ---------- */
  const renderControl = (f) => {
    if (f.type === 'auto') {
      let value = form[f.name]
      if (f.name === 'admissionDate') value = showDate(value)
      /* Handover: always the current date and time (10-Dec-2026 05:04 PM); saving sets it to now */
      if (f.name === 'handoverAt') value = `${showDate(clock.slice(0, 10))} ${show12h(clock.slice(11, 16))}`
      return (
        <input
          id={f.name}
          className={`${styles.input} ${styles.inputAuto}`}
          type="text"
          name={f.name}
          value={value}
          readOnly
        />
      )
    }

    if (f.type === 'select') {
      return (
        <select id={f.name} className={`${styles.input} ${styles.select}`} name={f.name} value={form[f.name]} onChange={handleForm}>
          <option value="">{FORM_TEXT.select}</option>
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
          className={`${styles.input} ${styles.textarea}`}
          name={f.name}
          value={form[f.name]}
          onChange={handleForm}
          maxLength={f.maxLength}
          rows={3}
        />
      )
    }

    /* Limits of the date / time pickers of the death (only the past) */
    let min
    let max
    if (f.name === 'deathDate') {
      min = form.admissionDate || undefined
      max = todayIso()
    }
    if (f.name === 'deathTime' && form.deathDate === todayIso()) max = nowTime()

    const mono = ['date', 'time', 'datetime-local'].includes(f.type)
    return (
      <input
        id={f.name}
        className={`${styles.input} ${mono ? styles.inputMono : ''}`}
        type={f.type}
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
        maxLength={f.maxLength}
        min={min}
        max={max}
      />
    )
  }

  /* ---------- Save ---------- */
  const handleSave = () => {
    if (!patient || !form.mrNo || !form.ipdNo) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noPatient })
      return
    }
    const missing = allFields.find((f) => f.required && !String(form[f.name] ?? '').trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }

    /* CNIC 13 digits and phone 11 digits, when they are filled */
    const badCnic = allFields.find((f) => CNIC_FIELDS.includes(f.name) && form[f.name] && onlyDigits(form[f.name]).length !== 13)
    if (badCnic) {
      setDialog({ kind: 'alert', message: `${badCnic.label} ${DIALOG_TEXT.cnicDigits}` })
      return
    }
    const badPhone = allFields.find((f) => PHONE_FIELDS.includes(f.name) && form[f.name] && onlyDigits(form[f.name]).length !== 11)
    if (badPhone) {
      setDialog({ kind: 'alert', message: `${badPhone.label} ${DIALOG_TEXT.phoneDigits}` })
      return
    }

    /* Time order: admission <= death <= now */
    if (isFuture(form.deathDate, form.deathTime)) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.futureDeath })
      return
    }
    if (form.admissionDate && form.deathDate < form.admissionDate) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.beforeAdmission })
      return
    }
    /* Everything is right: ask for the password */
    setPassword('')
    setPasswordError('')
    setShowPassword(false)
    setDialog({ kind: 'password' })
  }

  /* Password pop-up: the backend checks the password and saves in the same call */
  const handleConfirm = async () => {
    if (saving) return
    if (!password) {
      setPasswordError(DIALOG_TEXT.passwordEmpty)
      return
    }
    setSaving(true)
    setPasswordError('')
    const body = SAVE_KEYS.reduce((acc, k) => ({ ...acc, [k]: typeof form[k] === 'string' ? form[k].trim() : form[k] }), {})
    try {
      const d = await api(API.certificates, {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify({ ...body, password }),
      })
      setPassword('')
      setDialog({ kind: 'done', updated: editing, name: form.patientName, dcno: d.dcno })
      handleClear()
      setReloadKey((k) => k + 1)
    } catch (err) {
      /* Wrong password: stay in the password pop-up; any other problem: show it */
      if (/password/i.test(err.message)) {
        setPasswordError(err.message)
      } else {
        setPassword('')
        setDialog({ kind: 'error', message: err.message })
      }
    } finally {
      setSaving(false)
    }
  }

  const closeDialog = () => {
    if (saving) return
    setPassword('')
    setPasswordError('')
    setShowPassword(false)
    setDialog(null)
  }

  const modalEmpty = () => {
    if (modalLoading) return ADM_MODAL.loading
    if (modalError) return modalError
    return ADM_MODAL.empty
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
            <h2 className={styles.patientName}>{patient ? patient.name : PATIENT_TEXT.empty}</h2>
            <span className={styles.patientGuardian}>
              {icon('users', styles.infoIcon)}
              {patient ? patient.guardian || PATIENT_TEXT.empty : PATIENT_TEXT.empty}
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
              <span className={styles.numberValue}>{patient ? patient.mrNo : PATIENT_TEXT.mrEmpty}</span>
            </div>
          </div>
          <div className={styles.numberBox}>
            <span className={styles.numberIcon}>{icon('bed', styles.infoIcon)}</span>
            <div className={styles.numberText}>
              <span className={styles.numberLabel}>{PATIENT_TEXT.ipdLabel}</span>
              <span className={styles.numberValue}>{patient ? patient.ipdNo : PATIENT_TEXT.ipdEmpty}</span>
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

      {/* ---------- Death certificate form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('certificate', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
        </div>

        <div className={styles.cardBody}>
          {SECTIONS.map((section) => (
            <div key={section.key} className={styles.section}>
              <h3 className={styles.sectionTitle}>{section.title}</h3>

              {section.rows.map((row, i) => (
                <div key={`${section.key}-${i}`} className={styles[GRID_CLASS[row.cols]]}>
                  {row.fields.map((f) => (
                    <div key={f.name} className={`${styles.field} ${f.span === 2 ? styles.span2 : ''}`}>
                      <label htmlFor={f.name} className={styles.label}>
                        {f.label} {f.required && <span className={styles.req}>*</span>}
                      </label>
                      {renderControl(f)}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}

          <div className={styles.actions}>
            <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {icon('save')}
              {editing ? FORM_TEXT.update : FORM_TEXT.save}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear} disabled={saving}>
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
                        <td colSpan={ADM_MODAL.columns.length} className={styles.empty}>{modalEmpty()}</td>
                      </tr>
                    ) : (
                      modalRows.map((p) => (
                        <tr
                          key={p.id}
                          className={patient && patient.id === p.id ? styles.rowOn : ''}
                          title={p.hasCertificate ? `${ADM_MODAL.hasCertificate} ${p.dcno}` : undefined}
                        >
                          <td className={styles.td}>
                            <button
                              type="button"
                              className={styles.selectBtn}
                              onClick={() => selectPatient(p)}
                              title={ADM_MODAL.select}
                              aria-label={`${ADM_MODAL.select} ${p.name}`}
                            >
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.ipdNo}</td>
                          <td className={`${styles.td} ${styles.name}`}>{p.name}</td>
                          <td className={styles.td}>{p.guardian}</td>
                          <td className={styles.td}>{p.address}</td>
                          <td className={styles.td}>{p.ward}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.age}</td>
                          <td className={styles.td}>{p.gender}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.date} {p.time}</td>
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

      {/* ---------- Pop-ups: required / password / saved / error (always in the middle of the screen) ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={closeDialog}>
          {/* key: a new pop-up (password -> created) plays its opening effect again */}
          <div key={dialog.kind} className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            {dialog.kind === 'password' && (
              <>
                <div className={styles.alertIcon}>{icon('lock', styles.dialogIcon)}</div>
                <h3 className={styles.dialogTitle}>{DIALOG_TEXT.passwordTitle}</h3>
                <p className={styles.dialogText}>{DIALOG_TEXT.passwordMsg}</p>
                <form
                  className={styles.passwordForm}
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleConfirm()
                  }}
                >
                  <div className={styles.passwordBox}>
                    <input
                      className={`${styles.input} ${styles.passwordInput} ${passwordError ? styles.inputError : ''}`}
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        setPasswordError('')
                      }}
                      placeholder={DIALOG_TEXT.passwordLabel}
                      aria-label={DIALOG_TEXT.passwordLabel}
                      autoComplete="current-password"
                      maxLength={100}
                      autoFocus
                      disabled={saving}
                    />
                    <button
                      type="button"
                      className={styles.eyeBtn}
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? DIALOG_TEXT.hidePassword : DIALOG_TEXT.showPassword}
                      title={showPassword ? DIALOG_TEXT.hidePassword : DIALOG_TEXT.showPassword}
                      aria-pressed={showPassword}
                      disabled={saving}
                    >
                      {icon(showPassword ? 'eyeOff' : 'eye')}
                    </button>
                  </div>
                  {passwordError && <p className={styles.dialogError} role="alert">{passwordError}</p>}
                  <div className={styles.dialogActions}>
                    <button type="submit" className={styles.yesBtn} disabled={saving}>
                      {saving ? DIALOG_TEXT.saving : DIALOG_TEXT.confirm}
                    </button>
                    <button type="button" className={styles.noBtn} onClick={closeDialog} disabled={saving}>
                      {DIALOG_TEXT.cancel}
                    </button>
                  </div>
                </form>
              </>
            )}

            {dialog.kind === 'done' && (
              <>
                <div className={styles.successIcon}>{icon('check', styles.dialogIcon)}</div>
                <h3 className={styles.dialogTitle}>{dialog.updated ? DIALOG_TEXT.updatedTitle : DIALOG_TEXT.createdTitle}</h3>
                <p className={styles.dialogText}>{dialog.updated ? DIALOG_TEXT.updatedMsg : DIALOG_TEXT.createdMsg}</p>
                <div className={styles.dialogName}>
                  <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                  <span className={styles.dialogNameValue}>{dialog.name}</span>
                  <span className={`${styles.dialogNameLabel} ${styles.dialogGap}`}>{DIALOG_TEXT.dcLabel}</span>
                  <span className={`${styles.dialogNameValue} ${styles.mono}`}>{dialog.dcno}</span>
                </div>
                <div className={styles.dialogActions}>
                  <button type="button" className={styles.yesBtn} onClick={closeDialog} autoFocus>
                    {DIALOG_TEXT.ok}
                  </button>
                </div>
              </>
            )}

            {(dialog.kind === 'alert' || dialog.kind === 'error') && (
              <>
                <div className={styles.alertIcon}>!</div>
                <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.errorTitle}</h3>
                <p className={styles.dialogText}>{dialog.message}</p>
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

export default DeathCertificate
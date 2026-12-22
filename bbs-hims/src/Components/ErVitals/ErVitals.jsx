import { useEffect, useRef, useState } from 'react'
import styles from './ErVitals.module.css'
import {
  PAGE,
  PATIENT_TEXT,
  PATIENT_INFO,
  SECTIONS,
  VITAL_ROWS,
  BP_LIMITS,
  BP_TEXT,
  GCS_FIELDS,
  STATUS_TEXT,
  TRIAGE_LEVELS,
  TRIAGE_BUTTONS,
  PRIMARY,
  DOCTOR_FIELDS,
  CONDITIONS,
  DISPOSITIONS,
  DISPOSITION_TEXT,
  CHECKLIST,
  HISTORY_COLUMNS,
  HISTORY_TEXT,
  BAR_TEXT,
  EMPTY_FORM,
  ER_MODAL,
  DIALOG_TEXT,
  API,
  MSG,
  ICONS,
} from './ErVitalsData'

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
const nowLocal = () => {
  const d = new Date()
  return `${todayIso()}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const freshForm = () => ({ ...EMPTY_FORM, assessedAt: nowLocal() })

/* ROOM AIR -> Room Air (the database keeps capitals) */
const titleCase = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase())

/* Database unit (YEARS) -> Years */
const unitLabel = (unit) => {
  const u = String(unit || '').toUpperCase()
  if (u === 'MONTHS') return 'Months'
  if (u === 'DAYS') return 'Days'
  return 'Years'
}

/* Saved triage number (1-5) -> its name (Resuscitation ...) */
const triageName = (level) => {
  const label = TRIAGE_LEVELS[Number(level) - 1]
  return label ? label.split(' - ')[1] : level
}

/* Saved disposition (ADMIT ...) -> the text of its button status (Proceed to Admission ...) */
const dispositionName = (code) =>
  DISPOSITIONS.find((d) => d.key === String(code || '').toLowerCase())?.status || titleCase(code)

/* ER patient from the backend -> what the page shows */
const toPatient = (p) => ({
  erNo: p.erNo,
  mrNo: p.mrNo,
  name: `${p.prefix} ${p.name}`.trim(),
  relative: p.relationName ? `${p.relation} ${p.relationName}`.trim() : '',
  age: p.age !== '' ? `${p.age} ${unitLabel(p.unit)}` : '',
  gender: p.gender,
  phone: p.phone,
  cnic: p.cnic,
  complaint: p.complaint,
  address: p.address,
  date: p.regDate,
  time: p.regTime,
})

/* E.R Vitals (E.H.I.M.S > Emergency > E.R Vitals) */
const ErVitals = () => {
  /* From SQL Server: active doctors (consultants) and wards of this hospital / location */
  const [lookups, setLookups] = useState({ doctors: [], wards: [] })
  const [patient, setPatient] = useState(null)
  const [form, setForm] = useState(freshForm)
  /* Saved entries of the selected ER patient (newest first). A saved entry is never changed (sir's rule). */
  const [previous, setPrevious] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [erSearch, setErSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [erRows, setErRows] = useState([])
  const [erLoading, setErLoading] = useState(false)
  const [erError, setErError] = useState('')
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  /* Message from the server in the bottom bar: { type: 'ok' | 'error', text } */
  const [notice, setNotice] = useState(null)
  const comboRefs = useRef({})

  /* Doctors and wards: once */
  useEffect(() => {
    let alive = true
    api(API.lookups)
      .then((d) => alive && setLookups({ doctors: d.doctors, wards: d.wards }))
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [])

  /* Previous vitals of the selected patient (again after every save) */
  useEffect(() => {
    if (!patient) {
      setPrevious([])
      return undefined
    }
    let alive = true
    api(`${API.previous}?erNo=${encodeURIComponent(patient.erNo)}`)
      .then((d) => alive && setPrevious(d.vitals))
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [patient, reloadKey])

  /* "Select ER Patient" pop-up: ask the backend when it opens and when a filter changes (short wait while typing) */
  useEffect(() => {
    if (!modalOpen) return undefined
    let alive = true
    setErLoading(true)
    setErError('')
    const timer = setTimeout(() => {
      const qs = new URLSearchParams({ from: erSearch.from, to: erSearch.to, text: erSearch.text.trim() })
      api(`${API.patients}?${qs}`)
        .then((d) => alive && setErRows(d.patients.map(toPatient)))
        .catch((err) => {
          if (!alive) return
          setErRows([])
          setErError(err.message)
        })
        .finally(() => alive && setErLoading(false))
    }, 350)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [modalOpen, erSearch])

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

  /* ---------- Calculated values (shown only, not saved) ---------- */
  const gcsTotal = GCS_FIELDS.reduce((sum, g) => sum + (Number(form[g.name]) || 0), 0)
  const pulse = Number(form.pulse)
  const sys = Number(form.sys)
  const shockIndex = pulse > 0 && sys > 0 ? (pulse / sys).toFixed(2) : STATUS_TEXT.noShock
  const vitalsDone = ['temperature', 'pulse', 'respRate', 'sys', 'dia', 'spo2'].every((k) => String(form[k]).trim())
  const activeDisposition = DISPOSITIONS.find((d) => d.key === form.disposition)

  const clinicalStatus = form.condition || (vitalsDone ? STATUS_TEXT.recorded : STATUS_TEXT.awaiting)
  const triageStatus = form.triage ? form.triage.split(' - ')[1] : STATUS_TEXT.notCalculated
  const dispositionStatus = activeDisposition ? activeDisposition.status : STATUS_TEXT.pending

  const statusCards = [
    { label: STATUS_TEXT.clinical, value: clinicalStatus },
    { label: STATUS_TEXT.triage, value: triageStatus },
    { label: STATUS_TEXT.shock, value: shockIndex },
    { label: STATUS_TEXT.disposition, value: dispositionStatus },
  ]

  /* Doctor / ward options from the database: { value: code, label: name } */
  const optionsFor = (source) => {
    if (source === 'doctors') return lookups.doctors.map((d) => ({ value: d.code, label: d.name }))
    if (source === 'wards') return lookups.wards.map((w) => ({ value: w.code, label: w.name }))
    return []
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleGcs = (e, max) => {
    const { name, value } = e.target
    if (value === '') {
      setForm((prev) => ({ ...prev, [name]: '' }))
      return
    }
    const n = Math.min(max, Math.max(1, Math.round(Number(value)) || 1))
    setForm((prev) => ({ ...prev, [name]: String(n) }))
  }

  const handleErSearch = (e) => {
    const { name, value } = e.target
    setErSearch((prev) => ({ ...prev, [name]: value }))
  }

  const openModal = () => {
    setErRows([])
    setErSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModalOpen(true)
  }

  const selectPatient = (p) => {
    setPatient(p)
    setForm(freshForm())
    setNotice(null)
    setModalOpen(false)
  }

  const toggleDisposition = (key) => {
    setForm((prev) => ({ ...prev, disposition: prev.disposition === key ? '' : key }))
  }

  const toggleCombo = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const chooseCombo = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setOpenKey(null)
    setQuery('')
  }

  const handleClear = () => {
    setForm(freshForm())
    setOpenKey(null)
    setNotice(null)
  }

  /* ---------- Render helpers ---------- */
  const reqStar = (f) => f.required && <span className={styles.req}>*</span>

  const renderCombo = (key, options, placeholder) => {
    const isOpen = openKey === key
    const current = form[key]
    const currentLabel = options.find((o) => o.value === current)?.label || ''
    const matches = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))

    return (
      <div
        className={styles.combo}
        ref={(el) => {
          comboRefs.current[key] = el
        }}
      >
        <button
          id={key}
          type="button"
          className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
          onClick={(e) => toggleCombo(key, e)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className={currentLabel ? styles.comboValue : styles.comboPlaceholder}>{currentLabel || placeholder}</span>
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
              placeholder={DISPOSITION_TEXT.search}
              aria-label={DISPOSITION_TEXT.search}
              autoFocus
            />
            <ul className={styles.menuList} role="listbox">
              {current !== '' && (
                <li>
                  <button type="button" className={styles.option} onClick={() => chooseCombo(key, '')}>
                    {placeholder}
                  </button>
                </li>
              )}
              {matches.length === 0 ? (
                <li className={styles.noMatch}>{DISPOSITION_TEXT.noMatch}</li>
              ) : (
                matches.map((o) => (
                  <li key={o.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={o.value === current}
                      className={`${styles.option} ${o.value === current ? styles.optionActive : ''}`}
                      onClick={() => chooseCombo(key, o.value)}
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

  const renderVital = (f) => {
    if (f.type === 'unit') {
      return (
        <div className={styles.unitBox}>
          <input
            id={f.name}
            className={styles.unitInput}
            type="number"
            name={f.name}
            value={form[f.name]}
            onChange={handleForm}
            min={f.min}
            max={f.max}
            step={f.step}
          />
          <span className={styles.unit}>{f.unit}</span>
        </div>
      )
    }

    if (f.type === 'bp') {
      return (
        <div className={styles.bpRow}>
          <input
            id={f.name}
            className={`${styles.input} ${styles.inputMono}`}
            type="number"
            name="sys"
            value={form.sys}
            onChange={handleForm}
            placeholder={BP_TEXT.sys}
            aria-label={BP_TEXT.sys}
            min={BP_LIMITS.sys.min}
            max={BP_LIMITS.sys.max}
            step={1}
          />
          <span className={styles.bpSlash}>/</span>
          <input
            className={`${styles.input} ${styles.inputMono}`}
            type="number"
            name="dia"
            value={form.dia}
            onChange={handleForm}
            placeholder={BP_TEXT.dia}
            aria-label={BP_TEXT.dia}
            min={BP_LIMITS.dia.min}
            max={BP_LIMITS.dia.max}
            step={1}
          />
        </div>
      )
    }

    if (f.type === 'gcs') {
      return (
        <div className={styles.gcsRow}>
          {GCS_FIELDS.map((g) => (
            <input
              key={g.name}
              className={`${styles.input} ${styles.gcsInput}`}
              type="number"
              min="1"
              max={g.max}
              name={g.name}
              value={form[g.name]}
              onChange={(e) => handleGcs(e, g.max)}
              aria-label={`${g.label} (1-${g.max})`}
              title={`${g.label} (1-${g.max})`}
            />
          ))}
          <span className={styles.gcsLabel}>{BP_TEXT.total}</span>
          <span className={styles.gcsTotal}>{gcsTotal}</span>
        </div>
      )
    }

    if (f.type === 'pain') {
      return (
        <div className={styles.painRow}>
          <input
            id={f.name}
            className={styles.range}
            type="range"
            min="0"
            max="10"
            name="pain"
            value={form.pain}
            onChange={handleForm}
          />
          <span className={styles.painValue}>
            <b>{form.pain}</b>
            {BP_TEXT.painMax}
          </span>
        </div>
      )
    }

    if (f.type === 'select') {
      return (
        <select id={f.name} className={`${styles.input} ${styles.select}`} name={f.name} value={form[f.name]} onChange={handleForm}>
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }

    return (
      <input
        id={f.name}
        className={styles.input}
        type="text"
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
        placeholder={f.placeholder}
        maxLength={f.maxLength}
      />
    )
  }

  const renderDispoField = (f) => {
    let control
    if (f.type === 'select') {
      control = (
        <select id={f.name} className={`${styles.input} ${styles.select}`} name={f.name} value={form[f.name]} onChange={handleForm}>
          {f.placeholder && <option value="">{f.placeholder}</option>}
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    } else if (f.type === 'combo') {
      control = renderCombo(f.name, optionsFor(f.source), f.placeholder)
    } else if (f.type === 'textarea') {
      control = (
        <textarea
          id={f.name}
          className={`${styles.input} ${styles.textarea}`}
          name={f.name}
          value={form[f.name]}
          onChange={handleForm}
          rows={3}
        />
      )
    } else {
      control = (
        <input
          id={f.name}
          className={`${styles.input} ${f.type === 'text' ? '' : styles.inputMono}`}
          type={f.type}
          name={f.name}
          value={form[f.name]}
          onChange={handleForm}
          maxLength={f.maxLength}
        />
      )
    }

    return (
      <div key={f.name} className={`${styles.field} ${f.half ? styles.half : ''}`}>
        <label htmlFor={f.name} className={styles.label}>
          {f.label} {reqStar(f)}
        </label>
        {control}
      </div>
    )
  }

  /* ---------- Save ---------- */

  /* First wrong value on the page (the backend checks the same), or '' */
  const findProblem = () => {
    for (const f of VITAL_ROWS.flat().filter((x) => x.type === 'unit')) {
      const raw = String(form[f.name]).trim()
      if (raw === '') continue
      const n = Number(raw)
      if (!Number.isFinite(n) || n < f.min || n > f.max) return `${f.label} ${DIALOG_TEXT.outOfRange} ${f.min} - ${f.max}.`
    }
    const sysText = String(form.sys).trim()
    const diaText = String(form.dia).trim()
    if ((sysText === '') !== (diaText === '')) return DIALOG_TEXT.bpBoth
    if (sysText !== '') {
      const s = Number(sysText)
      const d = Number(diaText)
      if (!Number.isFinite(s) || s < BP_LIMITS.sys.min || s > BP_LIMITS.sys.max) {
        return `${BP_TEXT.sys} ${DIALOG_TEXT.outOfRange} ${BP_LIMITS.sys.min} - ${BP_LIMITS.sys.max}.`
      }
      if (!Number.isFinite(d) || d < BP_LIMITS.dia.min || d > BP_LIMITS.dia.max) {
        return `${BP_TEXT.dia} ${DIALOG_TEXT.outOfRange} ${BP_LIMITS.dia.min} - ${BP_LIMITS.dia.max}.`
      }
      if (s <= d) return DIALOG_TEXT.bpOrder
    }
    const gcsGiven = GCS_FIELDS.filter((g) => String(form[g.name]).trim() !== '').length
    if (gcsGiven !== 0 && gcsGiven !== GCS_FIELDS.length) return DIALOG_TEXT.gcsAll
    return ''
  }

  /* No field is required (sir's rule), but something must be entered: the form must differ from an empty form */
  const hasValue = () =>
    Object.keys(EMPTY_FORM).some((k) => k !== 'assessedAt' && k !== 'takenBy' && form[k] !== EMPTY_FORM[k])

  const handleSave = () => {
    if (saving) return
    setNotice(null)
    if (!patient) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noPatient })
      return
    }
    if (!hasValue()) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.nothing })
      return
    }
    const problem = findProblem()
    if (problem) {
      setDialog({ kind: 'alert', message: problem })
      return
    }
    setDialog({ kind: 'save', name: `${patient.name} (${patient.erNo})` })
  }

  /* "Yes": save a NEW entry (POST). The page never changes an old entry. */
  const handleConfirm = async () => {
    if (saving || !dialog || !patient) return
    const triageLevel = TRIAGE_LEVELS.indexOf(form.triage) + 1
    setSaving(true)
    try {
      await api(API.vitals, {
        method: 'POST',
        body: JSON.stringify({
          erNo: patient.erNo,
          temperature: form.temperature,
          pulse: form.pulse,
          respiratoryRate: form.respRate,
          systolicBp: form.sys,
          diastolicBp: form.dia,
          spo2: form.spo2,
          bloodSugar: form.sugar,
          gcsEye: form.gcsE,
          gcsVerbal: form.gcsV,
          gcsMotor: form.gcsM,
          painScale: form.pain,
          oxygenSupport: form.oxygenSupport,
          oxygenFlow: form.oxygenFlow,
          avpu: form.consciousLevel,
          vitalsTakenBy: form.takenBy,
          takenAt: form.assessedAt,
          airway: form.airway,
          breathing: form.breathing,
          circulation: form.circulation,
          consultant: form.doctor,
          provisionalDiagnosis: form.diagnosis,
          immediateTreatment: form.treatment,
          clinicalNotes: form.notes,
          condition: form.condition,
          triageLevel: triageLevel > 0 ? String(triageLevel) : '',
          disposition: form.disposition,
          admitType: form.admissionType,
          wardCode: form.ward,
          bedPriority: form.bedPriority,
          admissionReason: form.admissionReason,
          observationArea: form.observationArea,
          observationHours: String(parseInt(form.observationHours, 10) || ''),
          reassessmentAt: form.reassessment,
          dischargeCondition: form.dischargeCondition,
          followupDate: form.followUpDate,
          dischargeInstructions: form.dischargeInstructions,
          referralFacility: form.referralFacility,
          acceptingDoctor: form.acceptingDoctor,
          transportMode: form.transport,
          referralReason: form.referralReason,
          dispositionPlan: form.plan,
          patientStabilized: form.stabilized,
          relativeCounselled: form.counselled,
          handoverCompleted: form.handover,
          documentsCompleted: form.documents,
        }),
      })
      setForm(freshForm())
      setOpenKey(null)
      setNotice({ type: 'ok', text: MSG.saved })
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
      {/* ---------- Page header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>

        <button type="button" className={styles.headerBtn} onClick={openModal}>
          {icon('search')}
          {PAGE.selectPatient}
        </button>
      </div>

      {/* ---------- Patient banner ---------- */}
      <section className={styles.patientCard}>
        <button type="button" className={styles.avatar} onClick={openModal} aria-label={PATIENT_TEXT.openSearch} title={PATIENT_TEXT.openSearch}>
          {icon(patient ? 'user' : 'userPlus', styles.avatarIcon)}
        </button>

        <div className={styles.patientMain}>
          <div className={styles.patientTop}>
            <h2 className={styles.patientName}>
              {patient ? patient.name || PATIENT_TEXT.empty : PATIENT_TEXT.empty}
              <span className={styles.patientAge}>{patient ? patient.age || PATIENT_TEXT.empty : PATIENT_TEXT.empty}</span>
            </h2>
            <div className={styles.pills}>
              <button type="button" className={styles.pillMr} onClick={openModal}>
                {patient ? patient.mrNo : PATIENT_TEXT.mrEmpty}
              </button>
              <button type="button" className={styles.pillEr} onClick={openModal}>
                {patient ? patient.erNo : PATIENT_TEXT.erEmpty}
              </button>
            </div>
          </div>

          <div className={styles.patientInfo}>
            {PATIENT_INFO.map((info) => {
              const value = patient
                ? info.key === 'dateTime'
                  ? `${patient.date} ${patient.time}`.trim() || PATIENT_TEXT.empty
                  : patient[info.key] || PATIENT_TEXT.empty
                : PATIENT_TEXT.empty
              return (
                <span key={info.key} className={styles.infoItem}>
                  {icon(info.icon, styles.infoIcon)}
                  {info.label && <b>{info.label}</b>} {value}
                </span>
              )
            })}
          </div>
        </div>
      </section>

      <div className={styles.layout}>
        {/* ---------- Left column ---------- */}
        <div className={styles.column}>
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('vitals', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SECTIONS.vitals}</h2>
            </div>
            <div className={styles.cardBody}>
              {VITAL_ROWS.map((row, i) => (
                <div key={i} className={styles.grid4}>
                  {row.map((f) => (
                    <div key={f.name} className={styles.field}>
                      <label htmlFor={f.name} className={styles.label}>
                        {f.label} {reqStar(f)}
                      </label>
                      {renderVital(f)}
                    </div>
                  ))}
                </div>
              ))}

              <div className={styles.statusGrid}>
                {statusCards.map((s) => (
                  <div key={s.label} className={styles.statusCard}>
                    <span className={styles.statusLabel}>{s.label}</span>
                    <span className={styles.statusValue}>{s.value}</span>
                  </div>
                ))}
              </div>

              <div className={styles.triageBtns}>
                {TRIAGE_BUTTONS.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    className={`${styles.triageBtn} ${styles[t.tone]} ${form.triage === t.level ? styles.triageOn : ''}`}
                    onClick={() => setForm((prev) => ({ ...prev, triage: prev.triage === t.level ? '' : t.level }))}
                    aria-pressed={form.triage === t.level}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('stethoscope', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SECTIONS.primary}</h2>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.grid4}>
                {PRIMARY.map((p) => (
                  <div key={p.letter} className={styles.abcdCard}>
                    <label htmlFor={`abcd-${p.letter}`} className={styles.abcdHead}>
                      <span className={styles.abcdLetter}>{p.letter}</span>
                      {p.label}
                    </label>
                    <select
                      id={`abcd-${p.letter}`}
                      className={`${styles.input} ${styles.select}`}
                      name={p.name}
                      value={form[p.name]}
                      onChange={handleForm}
                    >
                      {p.options.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('doctor', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SECTIONS.doctor}</h2>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.grid3}>
                <div className={styles.field}>
                  <label htmlFor="doctor" className={styles.label}>
                    {DOCTOR_FIELDS.doctor.label} {reqStar(DOCTOR_FIELDS.doctor)}
                  </label>
                  {renderCombo('doctor', optionsFor('doctors'), DOCTOR_FIELDS.doctor.placeholder)}
                </div>
                <div className={styles.field}>
                  <label htmlFor="assessedAt" className={styles.label}>{DOCTOR_FIELDS.assessedAt.label}</label>
                  <input
                    id="assessedAt"
                    className={`${styles.input} ${styles.inputMono}`}
                    type="datetime-local"
                    name="assessedAt"
                    value={form.assessedAt}
                    onChange={handleForm}
                    max={nowLocal()}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="diagnosis" className={styles.label}>
                    {DOCTOR_FIELDS.diagnosis.label} {reqStar(DOCTOR_FIELDS.diagnosis)}
                  </label>
                  <input
                    id="diagnosis"
                    className={styles.input}
                    type="text"
                    name="diagnosis"
                    value={form.diagnosis}
                    onChange={handleForm}
                    placeholder={DOCTOR_FIELDS.diagnosis.placeholder}
                  />
                </div>
              </div>
              <div className={styles.grid2}>
                {[DOCTOR_FIELDS.treatment, DOCTOR_FIELDS.notes].map((f) => (
                  <div key={f.name} className={styles.field}>
                    <label htmlFor={f.name} className={styles.label}>{f.label}</label>
                    <textarea
                      id={f.name}
                      className={`${styles.input} ${styles.textarea}`}
                      name={f.name}
                      value={form[f.name]}
                      onChange={handleForm}
                      placeholder={f.placeholder}
                      rows={3}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* ---------- Right column ---------- */}
        <div className={styles.column}>
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('exit', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SECTIONS.disposition}</h2>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label htmlFor="condition" className={styles.label}>{DISPOSITION_TEXT.condition}</label>
                  <select id="condition" className={`${styles.input} ${styles.select}`} name="condition" value={form.condition} onChange={handleForm}>
                    <option value="">{DISPOSITION_TEXT.select}</option>
                    {CONDITIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.field}>
                  <label htmlFor="triage" className={styles.label}>{DISPOSITION_TEXT.triage}</label>
                  <select id="triage" className={`${styles.input} ${styles.select}`} name="triage" value={form.triage} onChange={handleForm}>
                    <option value="">{DISPOSITION_TEXT.select}</option>
                    {TRIAGE_LEVELS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.dispoBtns}>
                {DISPOSITIONS.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    className={`${styles.dispoBtn} ${form.disposition === d.key ? styles.dispoOn : ''}`}
                    onClick={() => toggleDisposition(d.key)}
                    aria-pressed={form.disposition === d.key}
                  >
                    {icon(d.icon)}
                    {d.label}
                  </button>
                ))}
              </div>

              {activeDisposition && (
                <div className={styles.subPanel}>{activeDisposition.fields.map((f) => renderDispoField(f))}</div>
              )}

              <div className={styles.field}>
                <label htmlFor="plan" className={styles.label}>{DISPOSITION_TEXT.plan}</label>
                <textarea
                  id="plan"
                  className={`${styles.input} ${styles.textarea}`}
                  name="plan"
                  value={form.plan}
                  onChange={handleForm}
                  placeholder={DISPOSITION_TEXT.planPlaceholder}
                  rows={3}
                />
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('checklist', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SECTIONS.checklist}</h2>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.grid2}>
                {CHECKLIST.map((c) => (
                  <label key={c.name} className={`${styles.checkItem} ${form[c.name] ? styles.checkOn : ''}`}>
                    <input className={styles.checkbox} type="checkbox" name={c.name} checked={form[c.name]} onChange={handleForm} />
                    {c.label}
                  </label>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ---------- Previous vitals (read-only: a saved entry is never changed) ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('history', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{SECTIONS.history}</h2>
          <span className={styles.countBadge}>{previous.length}</span>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {HISTORY_COLUMNS.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previous.length === 0 ? (
                  <tr>
                    <td colSpan={HISTORY_COLUMNS.length} className={styles.empty}>
                      {patient ? HISTORY_TEXT.empty : HISTORY_TEXT.noPatient}
                    </td>
                  </tr>
                ) : (
                  previous.map((h, i) => (
                    <tr key={h.id}>
                      <td className={`${styles.td} ${styles.mono}`}>{previous.length - i}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.takenAt}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.temperature !== null && `${h.temperature} °F`}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.pulse}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.respiratoryRate}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.systolicBp !== null && `${h.systolicBp}/${h.diastolicBp}`}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.spo2 !== null && `${h.spo2}%`}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.painScale !== null && `${h.painScale}/10`}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{h.gcs}</td>
                      <td className={styles.td}>{titleCase(h.condition)}</td>
                      <td className={styles.td}>{h.triageLevel && triageName(h.triageLevel)}</td>
                      <td className={styles.td}>{h.disposition && dispositionName(h.disposition)}</td>
                      <td className={`${styles.td} ${styles.name}`}>{h.doctor}</td>
                      <td className={styles.td}>{h.takenBy}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------- Sticky bottom bar ---------- */}
      <div className={styles.bottomBar}>
        <span
          className={`${styles.barStatus} ${notice?.type === 'error' ? styles.barError : ''}`}
          role={notice?.type === 'error' ? 'alert' : 'status'}
        >
          {icon(notice?.type === 'error' ? 'alertCircle' : 'okCircle', `${styles.barIcon} ${notice?.type === 'error' ? styles.barIconError : ''}`)}
          {notice
            ? notice.text
            : patient
              ? `${BAR_TEXT.ready} ${patient.name} · ${patient.erNo}`
              : BAR_TEXT.noPatient}
        </span>
        <button type="button" className={styles.clearBtn} onClick={handleClear} disabled={saving}>
          {icon('eraser')}
          {BAR_TEXT.clear}
        </button>
        <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={saving}>
          {icon('save')}
          {saving ? BAR_TEXT.saving : BAR_TEXT.save}
        </button>
      </div>

      {/* ---------- Search E.M.R.No popup ---------- */}
      {modalOpen && (
        <div className={styles.overlay} onClick={() => setModalOpen(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{ER_MODAL.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModalOpen(false)} aria-label={DIALOG_TEXT.close}>
                <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.grid3}>
                <label className={styles.field}>
                  <span className={styles.label}>{ER_MODAL.fromDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={erSearch.from} onChange={handleErSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ER_MODAL.toDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={erSearch.to} onChange={handleErSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ER_MODAL.search}</span>
                  <input
                    className={styles.input}
                    type="text"
                    name="text"
                    value={erSearch.text}
                    onChange={handleErSearch}
                    maxLength={100}
                    autoFocus
                  />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {ER_MODAL.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {erLoading || erError || erRows.length === 0 ? (
                      <tr>
                        <td colSpan={ER_MODAL.columns.length} className={styles.empty}>
                          {erLoading ? ER_MODAL.loading : erError || ER_MODAL.empty}
                        </td>
                      </tr>
                    ) : (
                      erRows.map((p) => (
                        <tr key={p.erNo} className={patient && patient.erNo === p.erNo ? styles.rowOn : ''}>
                          <td className={styles.td}>
                            <button
                              type="button"
                              className={styles.selectBtn}
                              onClick={() => selectPatient(p)}
                              title={ER_MODAL.select}
                              aria-label={`${ER_MODAL.select} ${p.erNo}`}
                            >
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.date} {p.time}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.erNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.name}`}>{p.name}</td>
                          <td className={styles.td}>{p.relative}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.age}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                          <td className={styles.td}>{p.complaint}</td>
                          <td className={styles.td}>{p.address}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{ER_MODAL.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Required / Save popup ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => !saving && setDialog(null)}>
          <div className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}</h3>
            <p className={styles.dialogText}>{dialog.kind === 'alert' ? dialog.message : DIALOG_TEXT.saveMsg}</p>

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

export default ErVitals
import { useEffect, useRef, useState } from 'react'
import styles from './ConsultantEmr.module.css'
import {
  PAGE,
  COUNTERS,
  SEARCH_CARD,
  PATIENT_ROWS,
  PREVIOUS,
  DOCUMENTS,
  VISIT,
  DEPARTMENTS,
  DEPARTMENT_PLACEHOLDER,
  DOCTORS,
  DOCTOR_PLACEHOLDER,
  VISIT_TYPES,
  PRIORITIES,
  DEFAULT_ROOM,
  CONSULT,
  TABS,
  INFO,
  PAST_HISTORY,
  VITAL_FIELDS,
  VITALS_TABLE,
  EXAM_FIELDS,
  DIAGNOSIS,
  ICD_CODES,
  ORDERS,
  LAB_TESTS,
  RADIOLOGY_TESTS,
  RX_FIELDS,
  EMPTY_RX,
  RX_TABLE,
  EMPTY_FORM,
  EMPTY_VITALS,
  HISTORY,
  FOOTER_FIELDS,
  ACTIONS,
  CURRENT_VITALS,
  SIDE_TEXT,
  OPD_POPUP,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  ICONS,
} from './ConsultantEmrData'

const ConsultantEmr = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = toIso(new Date())

  const [patients, setPatients] = useState(PATIENTS)
  const [selectedId, setSelectedId] = useState(null)
  const [visit, setVisit] = useState({ department: '', doctor: '', visitType: VISIT_TYPES[0].key, room: DEFAULT_ROOM, priority: PRIORITIES[0].key })
  const [visitDate, setVisitDate] = useState(() => new Date())
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(EMPTY_FORM)
  const [pastHistory, setPastHistory] = useState([])
  const [vitalInput, setVitalInput] = useState(EMPTY_VITALS)
  const [vitalsList, setVitalsList] = useState([])
  const [orders, setOrders] = useState([])
  const [rx, setRx] = useState(EMPTY_RX)
  const [rxList, setRxList] = useState([])
  const [notes, setNotes] = useState('')
  const [fileName, setFileName] = useState('')
  const [docs, setDocs] = useState([])
  const [searchText, setSearchText] = useState('')
  const [popupOpen, setPopupOpen] = useState(false)
  const [popupFilters, setPopupFilters] = useState({ from: todayIso, to: todayIso, search: '' })
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState('')
  const [savedCount, setSavedCount] = useState(0)
  const fileRef = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const formatDate = (iso) => {
    if (!iso) return '-'
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const formatDateTime = (d) => `${formatDate(toIso(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`

  const showToast = (text) => {
    clearTimeout(toastTimer.current)
    setToast(text)
    toastTimer.current = setTimeout(() => setToast(''), 2500)
  }

  const alertBox = (message) => setDialog({ kind: 'alert', message })

  const patient = patients.find((p) => p.id === selectedId)
  const visits = patient ? [...patient.visits].sort((a, b) => b.date.localeCompare(a.date)) : []

  const bmiOf = (w, h) => {
    const kg = parseFloat(w)
    const m = parseFloat(h) / 100
    return kg > 0 && m > 0 ? (kg / (m * m)).toFixed(1) : ''
  }
  const liveBmi = bmiOf(vitalInput.weight, vitalInput.height)
  const lastVitals = vitalsList[vitalsList.length - 1]

  const counts = {
    today: patients.filter((p) => p.date === todayIso).length,
    saved: savedCount,
  }

  /* ---------- Reset ---------- */
  const resetConsultation = () => {
    setForm(EMPTY_FORM)
    setPastHistory([])
    setVitalInput(EMPTY_VITALS)
    setVitalsList([])
    setOrders([])
    setRx(EMPTY_RX)
    setRxList([])
    setTab(TABS[0].key)
    setVisitDate(new Date())
  }

  /* ---------- Patient search ---------- */
  const popupRows = patients.filter((p) => {
    if (popupFilters.from && p.date < popupFilters.from) return false
    if (popupFilters.to && p.date > popupFilters.to) return false
    const q = popupFilters.search.trim().toLowerCase()
    if (!q) return true
    return [p.opdNo, p.mrNo, p.name, p.relationName, p.cnic, p.phone, p.doctor].some((v) => v.toLowerCase().includes(q))
  })

  const openPopup = () => {
    setPopupFilters({ from: todayIso, to: todayIso, search: searchText.trim() })
    setPopupOpen(true)
  }

  const handlePopupFilter = (e) => {
    const { name, value } = e.target
    setPopupFilters((prev) => ({ ...prev, [name]: value }))
  }

  const choosePatient = (p) => {
    setSelectedId(p.id)
    setVisit((prev) => ({ ...prev, department: p.department, doctor: p.doctor }))
    resetConsultation()
    setPopupOpen(false)
    setSearchText('')
  }

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleVisit = (e) => {
    const { name, value } = e.target
    setVisit((prev) => ({ ...prev, [name]: value }))
  }

  const togglePast = (item) => {
    setPastHistory((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]))
  }

  const addVitals = () => {
    const filled = Object.values(vitalInput).some((v) => v.trim())
    if (!filled) {
      alertBox(DIALOG_TEXT.noVitals)
      return
    }
    setVitalsList((prev) => [...prev, { ...vitalInput, bmi: liveBmi }])
    setVitalInput(EMPTY_VITALS)
  }

  const addOrder = (kind) => {
    const isLab = kind === 'lab'
    const service = isLab ? form.labPick : form.radPick
    if (!service) {
      alertBox(isLab ? DIALOG_TEXT.noLab : DIALOG_TEXT.noRadiology)
      return
    }
    setOrders((prev) => [...prev, { type: isLab ? ORDERS.labType : ORDERS.radiologyType, service }])
    setForm((prev) => ({ ...prev, [isLab ? 'labPick' : 'radPick']: '' }))
  }

  const addMedicine = () => {
    if (!rx.medicine.trim()) {
      alertBox(DIALOG_TEXT.noMedicine)
      return
    }
    setRxList((prev) => [...prev, { ...rx, medicine: rx.medicine.trim() }])
    setRx(EMPTY_RX)
  }

  const removeAt = (setter, index) => setter((prev) => prev.filter((_, i) => i !== index))

  const handleFile = (e) => {
    const f = e.target.files && e.target.files[0]
    setFileName(f ? f.name : '')
  }

  const uploadDoc = () => {
    if (!fileName) {
      alertBox(DIALOG_TEXT.noFile)
      return
    }
    setDocs((prev) => [...prev, { name: fileName, date: todayIso }])
    setFileName('')
    if (fileRef.current) fileRef.current.value = ''
    showToast(DIALOG_TEXT.uploadedToast)
  }

  const askSave = (print) => {
    if (!patient) {
      alertBox(DIALOG_TEXT.noPatient)
      return
    }
    setDialog({ kind: 'save', print })
  }

  const confirmSave = () => {
    const record = {
      date: todayIso,
      doctor: visit.doctor || patient.doctor,
      complaint: form.complaint.trim() || '-',
      diagnosis: form.final.trim() || form.provisional.trim() || form.icd || '-',
      prescription: rxList.map((r) => [r.medicine, r.dose, r.frequency, r.duration].filter(Boolean).join(' ')).join(', ') || '-',
    }
    setPatients((prev) => prev.map((p) => (p.id === selectedId ? { ...p, visits: [...p.visits, record] } : p)))
    setSavedCount((n) => n + 1)
    const print = dialog.print
    setDialog(null)
    showToast(DIALOG_TEXT.savedToast)
    if (print) window.print()
  }

  const nextPatient = () => {
    setSelectedId(null)
    setVisit({ department: '', doctor: '', visitType: VISIT_TYPES[0].key, room: DEFAULT_ROOM, priority: PRIORITIES[0].key })
    setNotes('')
    resetConsultation()
  }

  /* ---------- Render helpers ---------- */
  const renderSelect = (name, value, onChange, placeholder, options) => (
    <select className={`${styles.input} ${styles.select} ${value ? '' : styles.selectEmpty}`} name={name} value={value} onChange={onChange}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  )

  const renderTable = (columns, rows, empty, renderCell) => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={styles.th}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.empty}>{empty}</td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={i} className={styles.row}>
                {columns.map((c) => (
                  <td key={c.key} className={styles.td}>{renderCell(c, r, i)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )

  const removeBtn = (onClick) => (
    <button type="button" className={styles.removeBtn} onClick={onClick} aria-label={ACTIONS.remove} title={ACTIONS.remove}>
      {icon('trash', styles.iconSvg)}
    </button>
  )

  const renderToggles = (list, value, name) => (
    <div className={styles.toggles}>
      {list.map((t) => (
        <button
          key={t.key}
          type="button"
          className={`${styles.toggleBtn} ${value === t.key ? styles.toggleOn : ''}`}
          onClick={() => setVisit((prev) => ({ ...prev, [name]: t.key }))}
          aria-pressed={value === t.key}
        >
          {icon(t.icon)}
          {t.key}
        </button>
      ))}
    </div>
  )

  const renderTab = () => {
    if (tab === 'info') {
      return (
        <div className={styles.infoGrid}>
          <label className={styles.field}>
            <span className={styles.label}>{INFO.complaint}</span>
            <textarea className={styles.textarea} name="complaint" value={form.complaint} onChange={handleForm} placeholder={INFO.complaintHint} rows={3} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{INFO.hpi}</span>
            <textarea className={styles.textarea} name="hpi" value={form.hpi} onChange={handleForm} placeholder={INFO.hpiHint} rows={3} />
          </label>
          <div className={styles.field}>
            <span className={styles.label}>{INFO.pastHistory}</span>
            <div className={styles.checkGrid}>
              {PAST_HISTORY.map((item) => (
                <label key={item} className={`${styles.check} ${pastHistory.includes(item) ? styles.checkOn : ''}`}>
                  <input type="checkbox" checked={pastHistory.includes(item)} onChange={() => togglePast(item)} />
                  <span className={styles.checkBox}>{icon('check', styles.checkIcon)}</span>
                  {item}
                </label>
              ))}
            </div>
          </div>
        </div>
      )
    }

    if (tab === 'vitals') {
      return (
        <div className={styles.tabStack}>
          <div className={styles.grid4}>
            {VITAL_FIELDS.map((f) => (
              <label key={f.key} className={styles.field}>
                <span className={styles.label}>{f.label}</span>
                {f.auto ? (
                  <input className={`${styles.input} ${styles.inputMono} ${styles.inputAuto}`} type="text" value={liveBmi} readOnly tabIndex={-1} />
                ) : (
                  <input
                    className={`${styles.input} ${styles.inputMono}`}
                    type="text"
                    value={vitalInput[f.key]}
                    onChange={(e) => setVitalInput((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.hint}
                  />
                )}
              </label>
            ))}
            <div className={styles.fieldBtn}>
              <button type="button" className={styles.primaryBtn} onClick={addVitals}>
                {icon('plus')}
                {VITALS_TABLE.add}
              </button>
            </div>
          </div>
          {renderTable(VITALS_TABLE.columns, vitalsList, VITALS_TABLE.empty, (c, r, i) => {
            if (c.key === 'sno') return i + 1
            if (c.key === 'action') return removeBtn(() => removeAt(setVitalsList, i))
            return r[c.key] || '-'
          })}
        </div>
      )
    }

    if (tab === 'exam') {
      return (
        <div className={styles.tabStack}>
          <div className={styles.grid3}>
            {EXAM_FIELDS.map((f) => (
              <label key={f.key} className={styles.field}>
                <span className={styles.label}>{f.label}</span>
                <textarea className={styles.textarea} name={f.key} value={form[f.key]} onChange={handleForm} rows={3} />
              </label>
            ))}
          </div>
          <hr className={styles.divider} />
          <div className={styles.grid3}>
            <label className={styles.field}>
              <span className={styles.label}>{DIAGNOSIS.provisional}</span>
              <input className={styles.input} type="text" name="provisional" value={form.provisional} onChange={handleForm} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{DIAGNOSIS.final}</span>
              <input className={styles.input} type="text" name="final" value={form.final} onChange={handleForm} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{DIAGNOSIS.icd}</span>
              {renderSelect('icd', form.icd, handleForm, DIAGNOSIS.icdPlaceholder, ICD_CODES)}
            </label>
          </div>
        </div>
      )
    }

    if (tab === 'orders') {
      return (
        <div className={styles.tabStack}>
          <div className={styles.grid2}>
            <div className={styles.field}>
              <span className={styles.label}>{ORDERS.lab}</span>
              {renderSelect('labPick', form.labPick, handleForm, ORDERS.labPlaceholder, LAB_TESTS)}
              <button type="button" className={`${styles.primaryBtn} ${styles.btnStart}`} onClick={() => addOrder('lab')}>
                {icon('plus')}
                {ORDERS.addLab}
              </button>
            </div>
            <div className={styles.field}>
              <span className={styles.label}>{ORDERS.radiology}</span>
              {renderSelect('radPick', form.radPick, handleForm, ORDERS.radiologyPlaceholder, RADIOLOGY_TESTS)}
              <button type="button" className={`${styles.softBtn} ${styles.btnStart}`} onClick={() => addOrder('radiology')}>
                {icon('plus')}
                {ORDERS.addRadiology}
              </button>
            </div>
          </div>
          {renderTable(ORDERS.columns, orders, ORDERS.empty, (c, r, i) => {
            if (c.key === 'sno') return i + 1
            if (c.key === 'action') return removeBtn(() => removeAt(setOrders, i))
            return r[c.key]
          })}
        </div>
      )
    }

    if (tab === 'rx') {
      return (
        <div className={styles.tabStack}>
          <div className={styles.rxRow}>
            {RX_FIELDS.map((f) => (
              <label key={f.key} className={styles.field}>
                <span className={styles.label}>{f.label}</span>
                <input
                  className={styles.input}
                  type="text"
                  value={rx[f.key]}
                  onChange={(e) => setRx((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder={f.hint}
                />
              </label>
            ))}
            <button type="button" className={styles.addIconBtn} onClick={addMedicine} aria-label={RX_TABLE.add} title={RX_TABLE.add}>
              {icon('plus')}
            </button>
          </div>
          {renderTable(RX_TABLE.columns, rxList, RX_TABLE.empty, (c, r, i) => {
            if (c.key === 'sno') return i + 1
            if (c.key === 'action') return removeBtn(() => removeAt(setRxList, i))
            return r[c.key] || '-'
          })}
        </div>
      )
    }

    return renderTable(HISTORY.columns, visits, HISTORY.empty, (c, r) => (c.key === 'date' ? formatDate(r.date) : r[c.key]))
  }

  return (
    <div className={styles.page}>
      {/* ---------- Header ---------- */}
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

      <div className={styles.layout}>
        {/* ---------- Left column ---------- */}
        <div className={styles.column}>
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('search', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SEARCH_CARD.title}</h2>
            </div>

            <div className={styles.cardBody}>
              <label className={styles.field}>
                <span className={styles.label}>{SEARCH_CARD.label}</span>
                <div className={styles.lookup}>
                  <input
                    className={`${styles.input} ${styles.lookupInput}`}
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && openPopup()}
                  />
                  <button type="button" className={styles.lookupBtn} onClick={openPopup} aria-label={SEARCH_CARD.button} title={SEARCH_CARD.button}>
                    {icon('search', styles.iconSvg)}
                  </button>
                </div>
              </label>

              <div className={styles.profile}>
                <button type="button" className={styles.avatar} onClick={openPopup} aria-label={SEARCH_CARD.button} title={SEARCH_CARD.button}>
                  {icon(patient ? 'user' : 'userPlus', styles.avatarIcon)}
                </button>
                <strong className={styles.profileName}>{patient ? patient.name : SEARCH_CARD.emptyName}</strong>
                <span className={styles.profileSub}>{patient ? `${patient.age} / ${patient.gender}` : SEARCH_CARD.emptySub}</span>
              </div>

              <dl className={styles.infoList}>
                {PATIENT_ROWS.map((r) => (
                  <div key={r.key} className={styles.infoRow}>
                    <dt>{r.label}</dt>
                    <dd>{(patient && patient[r.key]) || '-'}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('history', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{PREVIOUS.title}</h2>
            </div>
            <div className={styles.cardBody}>
              {renderTable(PREVIOUS.columns, visits.slice(0, 5), PREVIOUS.empty, (c, r) => (c.key === 'date' ? formatDate(r.date) : r[c.key]))}
              <button type="button" className={styles.softBtn} onClick={() => setTab('history')}>
                {icon('eye')}
                {PREVIOUS.viewAll}
              </button>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('upload', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{DOCUMENTS.title}</h2>
            </div>
            <div className={styles.cardBody}>
              <label className={styles.fileBox}>
                <input ref={fileRef} className={styles.fileInput} type="file" onChange={handleFile} />
                <span className={styles.fileBtn}>{DOCUMENTS.choose}</span>
                <span className={styles.fileName}>{fileName || DOCUMENTS.noFile}</span>
              </label>
              <button type="button" className={styles.primaryBtn} onClick={uploadDoc}>
                {icon('upload')}
                {DOCUMENTS.upload}
              </button>
              {docs.length > 0 && (
                <ul className={styles.docList}>
                  {docs.map((d, i) => (
                    <li key={`${d.name}-${i}`} className={styles.docItem}>
                      {icon('file', styles.docIcon)}
                      <span className={styles.docName}>{d.name}</span>
                      <span className={styles.docDate}>{formatDate(d.date)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* ---------- Middle column ---------- */}
        <div className={styles.column}>
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('doc', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{VISIT.title}</h2>
            </div>

            <div className={styles.cardBody}>
              <div className={styles.grid4}>
                <label className={styles.field}>
                  <span className={styles.label}>{VISIT.opdNo}</span>
                  <input className={`${styles.input} ${styles.inputMono} ${styles.inputAuto}`} type="text" value={patient ? patient.opdNo : ''} readOnly tabIndex={-1} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{VISIT.visitDate}</span>
                  <input className={`${styles.input} ${styles.inputMono} ${styles.inputAuto}`} type="text" value={formatDateTime(visitDate)} readOnly tabIndex={-1} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{VISIT.department}</span>
                  {renderSelect('department', visit.department, handleVisit, DEPARTMENT_PLACEHOLDER, DEPARTMENTS)}
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{VISIT.doctor}</span>
                  {renderSelect('doctor', visit.doctor, handleVisit, DOCTOR_PLACEHOLDER, DOCTORS)}
                </label>

                <div className={styles.field}>
                  <span className={styles.label}>{VISIT.visitType}</span>
                  {renderToggles(VISIT_TYPES, visit.visitType, 'visitType')}
                </div>
                <label className={styles.field}>
                  <span className={styles.label}>{VISIT.tokenNo}</span>
                  <input className={`${styles.input} ${styles.inputMono} ${styles.inputAuto}`} type="text" value={patient ? patient.token : ''} readOnly tabIndex={-1} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{VISIT.roomNo}</span>
                  <input className={styles.input} type="text" name="room" value={visit.room} onChange={handleVisit} />
                </label>
                <div className={styles.field}>
                  <span className={styles.label}>{VISIT.priority}</span>
                  {renderToggles(PRIORITIES, visit.priority, 'priority')}
                </div>
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('stethoscope', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{CONSULT.title}</h2>
            </div>

            <nav className={styles.tabsBar}>
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`${styles.tabBtn} ${tab === t.key ? styles.tabOn : ''}`}
                  onClick={() => setTab(t.key)}
                  aria-pressed={tab === t.key}
                >
                  {icon(t.icon)}
                  {t.label}
                </button>
              ))}
            </nav>

            <div className={styles.cardBody}>
              {renderTab()}

              <hr className={styles.divider} />

              <div className={styles.footerGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>{FOOTER_FIELDS.advice}</span>
                  <textarea className={styles.textarea} name="advice" value={form.advice} onChange={handleForm} placeholder={FOOTER_FIELDS.adviceHint} rows={3} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{FOOTER_FIELDS.followNotes}</span>
                  <textarea className={styles.textarea} name="followNotes" value={form.followNotes} onChange={handleForm} placeholder={FOOTER_FIELDS.followNotesHint} rows={3} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{FOOTER_FIELDS.followDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="followDate" value={form.followDate} onChange={handleForm} min={todayIso} />
                </label>
              </div>

              <div className={styles.actions}>
                <button type="button" className={styles.saveBtn} onClick={() => askSave(false)}>
                  {icon('save')}
                  {ACTIONS.save}
                </button>
                <button type="button" className={styles.primaryBtn} onClick={() => askSave(true)}>
                  {icon('print')}
                  {ACTIONS.savePrint}
                </button>
                <button type="button" className={styles.softBtn} onClick={() => window.print()}>
                  {icon('print')}
                  {ACTIONS.rxPrint}
                </button>
                <button type="button" className={styles.softBtn} onClick={() => setTab('orders')}>
                  {icon('flask')}
                  {ACTIONS.labOrder}
                </button>
                <button type="button" className={styles.softBtn} onClick={() => setTab('orders')}>
                  {icon('image')}
                  {ACTIONS.radiologyOrder}
                </button>
                <button type="button" className={styles.dashedBtn} onClick={nextPatient}>
                  {icon('next')}
                  {ACTIONS.next}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* ---------- Right column ---------- */}
        <div className={`${styles.column} ${styles.sideColumn}`}>
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('heart', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{CURRENT_VITALS.title}</h2>
            </div>
            <div className={styles.cardBody}>
              <dl className={styles.infoList}>
                {CURRENT_VITALS.rows.map((r) => (
                  <div key={r.key} className={styles.infoRow}>
                    <dt>{r.label}</dt>
                    <dd>{(lastVitals && lastVitals[r.key]) || '-'}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" className={styles.primaryBtn} onClick={() => setTab('vitals')}>
                {icon('plus')}
                {CURRENT_VITALS.add}
              </button>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('flask', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SIDE_TEXT.labTitle}</h2>
            </div>
            <div className={styles.cardBody}>
              {patient && patient.labs.length > 0 ? (
                <ul className={styles.sideList}>
                  {patient.labs.map((l) => (
                    <li key={l.test} className={styles.sideItem}>
                      <strong>{l.test}</strong>
                      <span>{l.result}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.sideEmpty}>{SIDE_TEXT.labEmpty}</p>
              )}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('pills', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SIDE_TEXT.medTitle}</h2>
            </div>
            <div className={styles.cardBody}>
              {rxList.length > 0 ? (
                <ul className={styles.sideList}>
                  {rxList.map((m, i) => (
                    <li key={`${m.medicine}-${i}`} className={styles.sideItem}>
                      <strong>{m.medicine}</strong>
                      <span>{[m.dose, m.frequency, m.duration, m.instruction].filter(Boolean).join(' · ')}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.sideEmpty}>{SIDE_TEXT.medEmpty}</p>
              )}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('note', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SIDE_TEXT.notesTitle}</h2>
            </div>
            <div className={styles.cardBody}>
              <textarea className={styles.textarea} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={SIDE_TEXT.notesHint} rows={4} aria-label={SIDE_TEXT.notesTitle} />
            </div>
          </section>
        </div>
      </div>

      {/* ---------- Message (top right) ---------- */}
      {toast && (
        <div className={styles.toast} role="status">
          <span className={styles.toastIcon}>{icon('check', styles.iconSvg)}</span>
          {toast}
        </div>
      )}

      {/* ---------- Search O.P.D No popup ---------- */}
      {popupOpen && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true" aria-label={OPD_POPUP.title}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{OPD_POPUP.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setPopupOpen(false)} aria-label={OPD_POPUP.close}>
                {icon('close', styles.iconSvg)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalFilters}>
                <label className={styles.field}>
                  <span className={styles.label}>{OPD_POPUP.from}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={popupFilters.from} onChange={handlePopupFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{OPD_POPUP.to}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={popupFilters.to} onChange={handlePopupFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{OPD_POPUP.search}</span>
                  <input className={styles.input} type="text" name="search" value={popupFilters.search} onChange={handlePopupFilter} />
                </label>
              </div>

              <div className={styles.modalTable}>
                {renderTable(OPD_POPUP.columns, popupRows, OPD_POPUP.empty, (c, p) => {
                  if (c.key === 'action') {
                    return (
                      <button type="button" className={styles.selectBtn} onClick={() => choosePatient(p)} aria-label={OPD_POPUP.select}>
                        {icon('check', styles.iconSvg)}
                      </button>
                    )
                  }
                  return p[c.key] || '-'
                })}
              </div>
            </div>

            <p className={styles.modalFoot}>{OPD_POPUP.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Required / Are you sure popup ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`}>
          <div className={styles.dialog} role="alertdialog" aria-modal="true">
            <div className={styles.alertBig}>!</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}</h3>
            <p className={styles.dialogText}>{dialog.kind === 'alert' ? dialog.message : DIALOG_TEXT.saveMsg}</p>

            {dialog.kind !== 'alert' && (
              <div className={styles.dialogName}>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                <span className={styles.dialogNameValue}>{patient.name}</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              {dialog.kind === 'alert' ? (
                <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                  {DIALOG_TEXT.ok}
                </button>
              ) : (
                <>
                  <button type="button" className={styles.yesBtn} onClick={confirmSave}>
                    {DIALOG_TEXT.yes}
                  </button>
                  <button type="button" className={styles.noBtn} onClick={() => setDialog(null)}>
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

export default ConsultantEmr
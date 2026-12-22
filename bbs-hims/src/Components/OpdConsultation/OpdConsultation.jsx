import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import styles from './OpdConsultation.module.css'
import {
  PAGE,
  DEFAULT_PATIENT,
  PATIENT_TEXT,
  PATIENT_INFO,
  DETAILS,
  DEPARTMENTS,
  DOCTORS,
  VISIT_TYPES,
  PATIENT_STATUS,
  START_TOKEN,
  ALERTS,
  VITALS,
  START_VITALS,
  TABS,
  START_FORM,
  CURRENCY,
  AI_TOOLS,
  AI_TEXT,
  ACTIONS,
  ASSISTANT,
  SUMMARY,
  DIALOG_TEXT,
  OPD_POPUP,
  PATIENTS,
  ICONS,
} from './OpdConsultationData'

const OpdConsultation = () => {
  const location = useLocation()
  const pad = (n) => String(n).padStart(2, '0')
  const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = toIso(new Date())

  /* Patient sent by the E.M.R button (Consultant Wise Patient Record), else the default one */
  const [patient, setPatient] = useState(() => {
    const p = location.state && location.state.patient
    if (!p) return DEFAULT_PATIENT
    return {
      name: p.name,
      mrNo: p.mrNo,
      opdNo: p.opdNo,
      age: p.age ? `${p.age} ${PATIENT_TEXT.years}` : '',
      phone: p.phone,
      cnic: p.cnic || '',
      city: p.address,
      occupation: p.occupation || '',
    }
  })

  const [details, setDetails] = useState(() => ({
    opdNo: patient.opdNo,
    department: DEPARTMENTS[0],
    doctor: DOCTORS[0],
    visitType: VISIT_TYPES[0],
  }))
  const [vitals, setVitals] = useState(START_VITALS)
  const [token, setToken] = useState(START_TOKEN)
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(START_FORM)
  const [aiTool, setAiTool] = useState('')
  const [aiOutput, setAiOutput] = useState('')
  const [messages, setMessages] = useState([{ from: 'bot', text: ASSISTANT.hello }])
  const [question, setQuestion] = useState('')
  const [saved, setSaved] = useState(false)
  const [dialog, setDialog] = useState(false)
  const [toast, setToast] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [popupOpen, setPopupOpen] = useState(false)
  const [popupFilters, setPopupFilters] = useState({ from: todayIso, to: todayIso, search: '' })
  const toastTimer = useRef(null)
  const chatRef = useRef(null)

  /* Live clock in the header */
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => {
      clearInterval(timer)
      clearTimeout(toastTimer.current)
    }
  }, [])

  /* Keep the chat scrolled to the newest message */
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [messages])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const showToast = (text) => {
    clearTimeout(toastTimer.current)
    setToast(text)
    toastTimer.current = setTimeout(() => setToast(''), 2500)
  }

  const total = (Number(form.fee) || 0) + (Number(form.lab) || 0)
  const vitalsLine = VITALS.rows
    .slice(0, 4)
    .map((r) => `${r.label}: ${vitals[r.key]}${r.unit}`)
    .join(', ')

  /* Text written by the AI tools / AI Assistant (sample text until the AI service is connected) */
  const aiText = (key) => {
    if (key === 'soap') {
      const plan = form.medicine.trim() ? `${form.medicine.trim()} ${form.dosage}, ${form.days} ${AI_TEXT.daysWord}` : AI_TEXT.noMedicine
      return [
        AI_TEXT.soapTitle,
        '',
        AI_TEXT.s,
        form.complaint.trim() || AI_TEXT.noComplaint,
        '',
        AI_TEXT.o,
        vitalsLine,
        [form.general, form.cvs, form.chest].filter(Boolean).join(', '),
        '',
        AI_TEXT.a,
        AI_TEXT.assessment,
        '',
        AI_TEXT.p,
        plan,
      ].join('\n')
    }
    if (key === 'drug') {
      const med = form.medicine.trim()
      return [AI_TEXT.drugTitle, '', med ? `${AI_TEXT.drugOk} ${med}.` : AI_TEXT.drugNone, `${AI_TEXT.drugAllergy} ${SUMMARY.allergies}.`].join('\n')
    }
    if (key === 'icd') return AI_TEXT.icd
    if (key === 'summary') {
      return [
        AI_TEXT.summaryTitle,
        '',
        [patient.name, patient.age].filter(Boolean).join(', '),
        `${SUMMARY.bloodGroupLabel}: ${SUMMARY.bloodGroup}`,
        `${SUMMARY.chronicLabel}: ${SUMMARY.chronic.map((c) => c.name).join(', ')}`,
        `${SUMMARY.allergiesLabel}: ${SUMMARY.allergies}`,
        vitalsLine,
      ].join('\n')
    }
    return AI_TEXT.diagnosis
  }

  /* ---------- Handlers ---------- */
  const handleDetails = (e) => {
    const { name, value } = e.target
    setDetails((prev) => ({ ...prev, [name]: value }))
  }

  const handleForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setSaved(false)
  }

  const nextToken = () => {
    const next = token + 1
    setToken(next)
    showToast(`${DETAILS.tokenToast} ${next}`)
  }

  const refreshVitals = () => {
    const rand = (min, max) => Math.round(min + Math.random() * (max - min))
    setVitals((prev) => ({
      ...prev,
      bp: `${rand(105, 135)}/${rand(70, 90)}`,
      pulse: String(rand(65, 95)),
      temp: (97.5 + Math.random() * 2).toFixed(1),
      spo2: String(rand(95, 99)),
    }))
    showToast(VITALS.updated)
  }

  const runTool = (t) => {
    setAiTool(t.key)
    setAiOutput(aiText(t.key))
    showToast(t.toast)
  }

  const askQuick = (q) => {
    setMessages((prev) => [...prev, { from: 'user', text: q.label }, { from: 'bot', text: aiText(q.key) }])
  }

  const sendQuestion = () => {
    const text = question.trim()
    if (!text) return
    setMessages((prev) => [...prev, { from: 'user', text }, { from: 'bot', text: ASSISTANT.reply }])
    setQuestion('')
  }

  const shareRecord = () => {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({ title: PAGE.title, url }).catch(() => {})
      return
    }
    if (navigator.clipboard) navigator.clipboard.writeText(url)
    showToast(PAGE.linkCopied)
  }

  /* Search O.P.D No popup (opened from the avatar / MR / OPD pills) */
  const popupRows = PATIENTS.filter((p) => {
    if (popupFilters.from && p.date < popupFilters.from) return false
    if (popupFilters.to && p.date > popupFilters.to) return false
    const q = popupFilters.search.trim().toLowerCase()
    if (!q) return true
    return [p.opdNo, p.mrNo, p.name, p.relationName, p.cnic, p.phone].some((v) => v.toLowerCase().includes(q))
  })

  const openPopup = () => {
    setPopupFilters({ from: todayIso, to: todayIso, search: '' })
    setPopupOpen(true)
  }

  const handlePopupFilter = (e) => {
    const { name, value } = e.target
    setPopupFilters((prev) => ({ ...prev, [name]: value }))
  }

  const choosePatient = (p) => {
    setPatient(p)
    setDetails((prev) => ({ ...prev, opdNo: p.opdNo }))
    setSaved(false)
    setPopupOpen(false)
  }

  const confirmSave = () => {
    setDialog(false)
    setSaved(true)
    showToast(ACTIONS.savedToast)
  }

  /* ---------- Render helpers ---------- */
  const renderSelect = (name, options, value, onChange) => (
    <select className={`${styles.input} ${styles.select}`} name={name} value={value} onChange={onChange}>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  )

  const renderField = (f) => {
    let control
    if (f.type === 'textarea') {
      control = <textarea className={styles.textarea} name={f.name} value={form[f.name]} onChange={handleForm} placeholder={f.placeholder} rows={3} />
    } else if (f.type === 'select') {
      control = renderSelect(f.name, f.options, form[f.name], handleForm)
    } else if (f.type === 'total') {
      control = <input className={`${styles.input} ${styles.inputAuto}`} type="text" value={`${CURRENCY} ${total}`} readOnly tabIndex={-1} />
    } else {
      control = (
        <input
          className={`${styles.input} ${f.type === 'number' ? styles.inputMono : ''}`}
          type={f.type}
          name={f.name}
          value={form[f.name]}
          onChange={handleForm}
          placeholder={f.placeholder}
          min={f.type === 'number' ? 0 : undefined}
        />
      )
    }
    return (
      <label key={f.name} className={`${styles.field} ${f.span === 2 ? styles.span2 : ''}`}>
        <span className={styles.label}>{f.label}</span>
        {control}
      </label>
    )
  }

  const renderTab = () => {
    const current = TABS.find((t) => t.key === tab)
    if (tab === 'ai') {
      return (
        <div className={styles.aiTab}>
          <div className={styles.toolGrid}>
            {AI_TOOLS.list.map((t) => (
              <button key={t.key} type="button" className={`${styles.toolBtn} ${aiTool === t.key ? styles.toolOn : ''}`} onClick={() => runTool(t)}>
                {icon(t.icon)}
                {t.label}
              </button>
            ))}
          </div>
          <label className={styles.field}>
            <span className={styles.label}>{AI_TOOLS.outputLabel}</span>
            <textarea className={`${styles.textarea} ${styles.aiOutput}`} value={aiOutput} onChange={(e) => setAiOutput(e.target.value)} rows={6} />
          </label>
        </div>
      )
    }
    return <div className={`${styles.tabGrid} ${styles[`cols${current.cols}`]}`}>{current.fields.map(renderField)}</div>
  }

  return (
    <div className={styles.page}>
      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
          <span className={styles.subtitle}>{PAGE.subtitle}</span>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>

        <div className={styles.headActions}>
          <span className={styles.clock}>{now.toLocaleTimeString('en-US')}</span>
          <button type="button" className={styles.headBtn} onClick={() => window.print()}>
            {icon('print')}
            {PAGE.print}
          </button>
          <button type="button" className={styles.headBtn} onClick={() => window.print()}>
            {icon('pdf')}
            {PAGE.pdf}
          </button>
          <button type="button" className={styles.headBtn} onClick={shareRecord}>
            {icon('share')}
            {PAGE.share}
          </button>
        </div>
      </div>

      {/* ---------- Patient card ---------- */}
      <section className={styles.patientCard}>
        <button type="button" className={styles.avatar} onClick={openPopup} aria-label={PATIENT_TEXT.openSearch} title={PATIENT_TEXT.openSearch}>
          {icon('user', styles.avatarIcon)}
          <span className={styles.onlineDot} />
        </button>

        <div className={styles.patientMain}>
          <div className={styles.patientTop}>
            <h2 className={styles.patientName}>{patient.name || PATIENT_TEXT.empty}</h2>
            <div className={styles.pills}>
              <button type="button" className={styles.pillMr} onClick={openPopup}>
                {`${PATIENT_TEXT.mrLabel} ${patient.mrNo || PATIENT_TEXT.empty}`}
              </button>
              <button type="button" className={styles.pillOpd} onClick={openPopup}>
                {details.opdNo || PATIENT_TEXT.empty}
              </button>
            </div>
          </div>

          <div className={styles.patientInfo}>
            {PATIENT_INFO.map((info) => (
              <span key={info.key} className={styles.infoItem}>
                {icon(info.icon, styles.infoIcon)}
                {patient[info.key] || PATIENT_TEXT.empty}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Consultation details ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('clipboard', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{DETAILS.title}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={`${styles.tabGrid} ${styles.cols3}`}>
            <label className={styles.field}>
              <span className={styles.label}>{DETAILS.opdNo}</span>
              <input className={`${styles.input} ${styles.inputMono}`} type="text" name="opdNo" value={details.opdNo} onChange={handleDetails} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{DETAILS.department}</span>
              {renderSelect('department', DEPARTMENTS, details.department, handleDetails)}
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{DETAILS.doctor}</span>
              {renderSelect('doctor', DOCTORS, details.doctor, handleDetails)}
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{DETAILS.visitType}</span>
              {renderSelect('visitType', VISIT_TYPES, details.visitType, handleDetails)}
            </label>
            <div className={styles.field}>
              <span className={styles.label}>{DETAILS.status}</span>
              <span className={styles.statusBox}>
                <span className={styles.statusPill}>{PATIENT_STATUS}</span>
              </span>
            </div>
            <div className={styles.field}>
              <span className={styles.label}>{DETAILS.token}</span>
              <button type="button" className={styles.tokenBox} onClick={nextToken} title={DETAILS.tokenHint} aria-label={`${DETAILS.tokenHint}: ${token}`}>
                <span key={token} className={styles.tokenNum}>{token}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Main + side ---------- */}
      <div className={styles.layout}>
        <div className={styles.column}>
          {/* Tabs */}
          <section className={styles.card}>
            <nav className={styles.tabsBar}>
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`${styles.tabBtn} ${tab === t.key ? styles.tabOn : ''}`}
                  onClick={() => setTab(t.key)}
                  aria-pressed={tab === t.key}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            <div className={styles.cardBody}>
              {renderTab()}

              <div className={styles.actions}>
                <button type="button" className={styles.outlineBtn} onClick={() => window.print()}>
                  {icon('print')}
                  {ACTIONS.print}
                </button>
                <button type="button" className={styles.outlineBtn} onClick={() => showToast(ACTIONS.labToast)}>
                  {icon('pencil')}
                  {ACTIONS.labOrder}
                </button>
                <button type="button" className={styles.outlineBtn} onClick={() => showToast(ACTIONS.radiologyToast)}>
                  {icon('scan')}
                  {ACTIONS.radiology}
                </button>
                <button type="button" className={`${styles.saveBtn} ${saved ? styles.savedBtn : ''}`} onClick={() => setDialog(true)} disabled={saved}>
                  {icon(saved ? 'check' : 'save')}
                  {saved ? ACTIONS.saved : ACTIONS.save}
                </button>
              </div>
            </div>
          </section>

          {/* AI Assistant */}
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('robot', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{ASSISTANT.title}</h2>
            </div>

            <div className={styles.cardBody}>
              <div className={styles.quickList}>
                {ASSISTANT.quick.map((q) => (
                  <button key={q.key} type="button" className={styles.quickBtn} onClick={() => askQuick(q)}>
                    {icon(q.icon, styles.quickIcon)}
                    {q.label}
                  </button>
                ))}
              </div>

              <div className={styles.chat}>
                <div className={styles.chatList} ref={chatRef}>
                  {messages.map((m, i) => (
                    <p key={i} className={`${styles.bubble} ${m.from === 'user' ? styles.bubbleUser : styles.bubbleBot}`}>
                      {m.text}
                    </p>
                  ))}
                </div>
                <div className={styles.chatInput}>
                  <input
                    className={styles.input}
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendQuestion()}
                    placeholder={ASSISTANT.placeholder}
                    aria-label={ASSISTANT.placeholder}
                  />
                  <button type="button" className={styles.sendBtn} onClick={sendQuestion} aria-label={ASSISTANT.send}>
                    {icon('send')}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className={styles.column}>
          {/* Live Vitals */}
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('heart', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{VITALS.title}</h2>
              <button type="button" className={styles.refreshBtn} onClick={refreshVitals} aria-label={VITALS.refresh} title={VITALS.refresh}>
                {icon('refresh')}
              </button>
            </div>

            <div className={styles.vitalsBody}>
              {VITALS.rows.map((r) => (
                <div key={r.key} className={styles.vitalRow}>
                  <span className={`${styles.vitalIcon} ${styles[`tone_${r.tone}`]}`}>{icon(r.icon)}</span>
                  <span className={styles.vitalLabel}>{r.label}</span>
                  <span className={styles.vitalValue}>{`${vitals[r.key]}${r.unit}`}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Clinical Alerts */}
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('alert', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{ALERTS.title}</h2>
            </div>

            <div className={styles.alertList}>
              {ALERTS.list.map((a) => (
                <p key={a.text} className={`${styles.alert} ${a.level === 'danger' ? styles.alertDanger : styles.alertWarn}`}>
                  {icon('alert', styles.alertIcon)}
                  {a.text}
                </p>
              ))}
            </div>
          </section>

          {/* Patient Summary */}
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('idBadge', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{SUMMARY.title}</h2>
            </div>

            <div className={styles.summaryBody}>
              <div className={styles.summaryItem}>
                <span className={styles.label}>{SUMMARY.bloodGroupLabel}</span>
                <strong className={styles.summaryDanger}>{SUMMARY.bloodGroup}</strong>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>{SUMMARY.chronicLabel}</span>
                <div className={styles.tags}>
                  {SUMMARY.chronic.map((c) => (
                    <span key={c.name} className={`${styles.tag} ${c.tone === 'danger' ? styles.tagDanger : styles.tagWarn}`}>{c.name}</span>
                  ))}
                </div>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>{SUMMARY.allergiesLabel}</span>
                <strong className={styles.summaryDanger}>{SUMMARY.allergies}</strong>
              </div>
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
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {OPD_POPUP.columns.map((c) => (
                        <th key={c.key} className={styles.th}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {popupRows.length === 0 ? (
                      <tr>
                        <td colSpan={OPD_POPUP.columns.length} className={styles.empty}>{OPD_POPUP.empty}</td>
                      </tr>
                    ) : (
                      popupRows.map((p) => (
                        <tr key={p.id} className={`${styles.row} ${patient.opdNo === p.opdNo ? styles.rowOn : ''}`}>
                          {OPD_POPUP.columns.map((c) => {
                            if (c.key === 'action') {
                              return (
                                <td key={c.key} className={styles.td}>
                                  <button type="button" className={styles.selectBtn} onClick={() => choosePatient(p)} aria-label={OPD_POPUP.select}>
                                    {icon('check', styles.iconSvg)}
                                  </button>
                                </td>
                              )
                            }
                            const mono = ['opdNo', 'mrNo', 'cnic', 'phone', 'age'].includes(c.key)
                            return (
                              <td key={c.key} className={`${styles.td} ${mono ? styles.mono : ''} ${c.key === 'name' ? styles.tdName : ''}`}>
                                {p[c.key] || PATIENT_TEXT.empty}
                              </td>
                            )
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{OPD_POPUP.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Are you sure popup ---------- */}
      {dialog && (
        <div className={styles.overlay}>
          <div className={styles.dialog} role="alertdialog" aria-modal="true">
            <div className={styles.alertBig}>!</div>
            <h3 className={styles.dialogTitle}>{DIALOG_TEXT.title}</h3>
            <p className={styles.dialogText}>{DIALOG_TEXT.message}</p>

            <div className={styles.dialogName}>
              <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
              <span className={styles.dialogNameValue}>{patient.name}</span>
            </div>

            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={confirmSave}>
                {DIALOG_TEXT.yes}
              </button>
              <button type="button" className={styles.noBtn} onClick={() => setDialog(false)}>
                {DIALOG_TEXT.no}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdConsultation
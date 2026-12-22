import { useEffect, useRef, useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './ClinicalRemarks.module.css'
import { PAGE, COUNTERS, PATIENT, SEARCH, ASSESSMENT, DIAGNOSES, MOODS, RISKS, FOLLOW_UP, BUTTONS, DEFAULTS, DIALOG_TEXT, TOAST, SLIP, STORE, SOCIAL_STORE, VISIT_STORE, PATIENTS, ICONS } from './ClinicalRemarksData'

const ClinicalRemarks = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = () => isoOf(new Date())
  const monthsAgo = (n) => {
    const d = new Date()
    d.setMonth(d.getMonth() - n)
    return isoOf(d)
  }
  const daysAhead = (n) => {
    const d = new Date()
    d.setDate(d.getDate() + n)
    return isoOf(d)
  }

  /* Read a saved list/object from the browser (fallback if missing or blocked) */
  const readStore = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (value && typeof value === 'object') return value
    } catch {
      /* storage blocked: use the fallback */
    }
    return fallback
  }
  const readList = (key) => {
    const list = readStore(key, [])
    return Array.isArray(list) ? list : []
  }

  const [records, setRecords] = useState(() => readList(STORE))
  const [patient, setPatient] = useState(null)
  const [form, setForm] = useState(DEFAULTS)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState({ from: monthsAgo(SEARCH.monthsBack), to: todayIso(), text: '' })
  const [listening, setListening] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(null)
  const recognition = useRef(null)

  /* Stop voice typing when leaving the page */
  useEffect(() => () => recognition.current && recognition.current.stop(), [])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const formatDate = (iso) => (iso ? iso.split('-').reverse().join('-') : '')

  const today = todayIso()
  const counts = {
    today: records.filter((r) => r.savedOn === today).length,
    month: records.filter((r) => r.savedOn.slice(0, 7) === today.slice(0, 7)).length,
    year: records.filter((r) => r.savedOn.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Links with Social History and Home Visit */
  const socialSaved = patient ? Boolean(readStore(SOCIAL_STORE, {})[patient.opdNo]) : false
  const homeVisits = patient ? readList(VISIT_STORE).filter((v) => v.opdNo === patient.opdNo).length : 0
  const patientRecords = patient ? records.filter((r) => r.opdNo === patient.opdNo).length : 0

  /* System default follow-up date (only once a patient is picked) */
  const suggested = patient ? daysAhead(FOLLOW_UP.defaultDays) : ''
  const followUpDate = form.schedule === 'system' ? suggested : form.customDate

  /* ---------- Search OPD patient ---------- */
  const text = search.text.trim().toLowerCase()
  const results = PATIENTS.filter(
    (p) =>
      (!search.from || p.date >= search.from) &&
      (!search.to || p.date <= search.to) &&
      (!text || [p.name, p.opdNo, p.mrNo].some((v) => v.toLowerCase().includes(text))),
  )

  const pickPatient = (p) => {
    setPatient(p)
    setForm(DEFAULTS)
    setSearchOpen(false)
  }

  /* ---------- Form ---------- */
  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }))
  const handle = (e) => set(e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value)

  /* Voice typing into Doctor / Psychologist Remarks */
  const toggleMic = () => {
    if (listening) {
      recognition.current.stop()
      return
    }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      showToast(TOAST.noMic)
      return
    }
    const rec = new Speech()
    rec.lang = 'en-US'
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      const said = Array.from(e.results)
        .slice(e.resultIndex)
        .filter((r) => r.isFinal)
        .map((r) => r[0].transcript.trim())
        .join(' ')
      if (said) setForm((prev) => ({ ...prev, doctor: prev.doctor ? `${prev.doctor} ${said}` : said }))
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recognition.current = rec
    rec.start()
    setListening(true)
    showToast(TOAST.listening)
  }

  /* Consultation slip PDF, opened in a new tab */
  const printSlip = (record) => {
    const doc = new jsPDF()
    const w = doc.internal.pageSize.getWidth()
    doc.setFillColor(22, 32, 46)
    doc.rect(0, 0, w, 28, 'F')
    doc.setTextColor(245, 241, 234)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text(SLIP.hospital, 14, 13)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    doc.text(SLIP.title, 14, 21)
    doc.setFillColor(194, 65, 12)
    doc.rect(0, 28, w, 1.5, 'F')

    autoTable(doc, {
      startY: 36,
      theme: 'plain',
      styles: { fontSize: 10, cellPadding: 1.5 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 32 }, 2: { fontStyle: 'bold', cellWidth: 32 } },
      body: [
        [SLIP.patient, `${patient.title} ${patient.name}`, SLIP.mrNo, patient.mrNo],
        [SLIP.ageSex, `${patient.age} / ${patient.gender}`, SLIP.opdNo, patient.opdNo],
        [SLIP.date, formatDate(record.savedOn), SLIP.followUp, formatDate(record.followUp)],
      ],
    })

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 6,
      theme: 'grid',
      headStyles: { fillColor: [22, 32, 46] },
      styles: { fontSize: 10, cellPadding: 3, valign: 'top' },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 55 } },
      body: SLIP.rows.map(([key, label]) => [label, record.values[key] || '-']),
    })

    doc.setFontSize(9)
    doc.setTextColor(120)
    doc.text(SLIP.footer, w / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' })
    window.open(doc.output('bloburl'), '_blank')
  }

  const save = () => {
    if (!patient) {
      setDialog({ ok: false, title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.requiredMsg })
      return
    }
    if (form.schedule === 'custom' && !form.customDate) {
      setDialog({ ok: false, title: DIALOG_TEXT.dateTitle, msg: DIALOG_TEXT.dateMsg })
      return
    }
    const record = { opdNo: patient.opdNo, mrNo: patient.mrNo, name: patient.name, values: form, followUp: followUpDate, savedOn: today }
    const next = [...records, record]
    setRecords(next)
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    if (form.print) printSlip(record)
    setForm(DEFAULTS)
    setDialog({ ok: true, title: DIALOG_TEXT.savedTitle, msg: DIALOG_TEXT.savedMsg })
  }

  const reset = () => {
    if (listening) recognition.current.stop()
    setForm(DEFAULTS)
    setPatient(null)
    showToast(TOAST.reset)
  }

  const show = (v) => v || PATIENT.empty

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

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

      {/* ---------- Patient strip ---------- */}
      <section className={`${styles.card} ${styles.patientCard}`}>
        <button type="button" className={styles.searchPatient} onClick={() => setSearchOpen(true)}>
          <span className={styles.searchCircle}>{icon('userSearch', styles.searchSvg)}</span>
          {PATIENT.searchBtn}
        </button>

        <div className={styles.patientInfo}>
          <div className={styles.patientTop}>
            <span className={styles.patientName}>
              {patient ? `${patient.title} ${patient.name}` : PATIENT.empty}
              <span className={styles.relative}>{patient ? `${patient.relation} ${patient.relative}` : PATIENT.empty}</span>
            </span>
            <span className={`${styles.idPill} ${styles.mrPill}`}>{patient ? patient.mrNo : PATIENT.mrEmpty}</span>
            <span className={`${styles.idPill} ${styles.opdPill}`}>{patient ? patient.opdNo : PATIENT.opdEmpty}</span>
            <span className={`${styles.idPill} ${styles.activePill}`}>{PATIENT.active}</span>
          </div>
          <div className={styles.patientMeta}>
            <span>{icon('user', styles.metaIcon)}{patient ? `${patient.gender} / ${patient.age} Y` : PATIENT.empty}</span>
            <span>{icon('calendar', styles.metaIcon)}{patient ? formatDate(patient.dob) : PATIENT.empty}</span>
            <span>{icon('phone', styles.metaIcon)}{show(patient && patient.phone)}</span>
            <span>{icon('card', styles.metaIcon)}{show(patient && patient.cnic)}</span>
          </div>
          {patient && (
            <div className={styles.linkRow}>
              <span className={`${styles.linkPill} ${socialSaved ? styles.linkOk : styles.linkMissing}`}>
                {socialSaved ? PATIENT.socialSaved : PATIENT.socialMissing}
              </span>
              <span className={styles.linkPill}>{`${PATIENT.homeVisits}: ${homeVisits}`}</span>
              <span className={styles.linkPill}>{`${PATIENT.remarks}: ${patientRecords}`}</span>
            </div>
          )}
        </div>

        <div className={styles.scanBox}>
          {icon('qr', styles.qrSvg)}
          <span className={styles.scanLabel}>{PATIENT.scan}</span>
        </div>
      </section>

      {/* ---------- Clinical assessment ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('stethoscope', styles.barIcon)}
          <h2 className={styles.cardTitle}>{ASSESSMENT.title}</h2>
        </div>

        <div className={styles.assessGrid}>
          <div className={styles.column}>
            <label className={styles.field}>
              <span className={styles.label}>{ASSESSMENT.complaint}</span>
              <textarea className={`${styles.input} ${styles.area}`} name="complaint" rows={3} value={form.complaint} placeholder={ASSESSMENT.complaintHint} onChange={handle} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{ASSESSMENT.medication}</span>
              <input className={styles.input} name="medication" value={form.medication} placeholder={ASSESSMENT.medicationHint} onChange={handle} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{ASSESSMENT.diagnosis}</span>
              <select className={styles.input} name="diagnosis" value={form.diagnosis} onChange={handle}>
                <option value="">{ASSESSMENT.diagnosisHint}</option>
                {DIAGNOSES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{ASSESSMENT.physician}</span>
              <textarea className={`${styles.input} ${styles.area}`} name="physician" rows={3} value={form.physician} placeholder={ASSESSMENT.physicianHint} onChange={handle} />
            </label>
          </div>

          <div className={styles.column}>
            <div className={styles.field}>
              <div className={styles.remarksHead}>
                <span className={`${styles.label} ${styles.labelAccent}`}>
                  {icon('edit', styles.labelIcon)}
                  {ASSESSMENT.doctor}
                </span>
                <button
                  type="button"
                  className={`${styles.micBtn} ${listening ? styles.micOn : ''}`}
                  aria-label={listening ? ASSESSMENT.micStop : ASSESSMENT.micStart}
                  title={listening ? ASSESSMENT.micStop : ASSESSMENT.micStart}
                  onClick={toggleMic}
                >
                  {icon('mic')}
                </button>
              </div>
              <textarea
                className={`${styles.input} ${styles.area} ${styles.bigArea} ${listening ? styles.areaListening : ''}`}
                name="doctor"
                value={form.doctor}
                placeholder={ASSESSMENT.doctorHint}
                onChange={handle}
              />
            </div>

            <div className={styles.chipGrid}>
              <div className={styles.field}>
                <span className={styles.label}>{ASSESSMENT.mood}</span>
                <div className={styles.chips}>
                  {MOODS.map((m) => (
                    <button key={m} type="button" className={`${styles.chip} ${form.mood === m ? styles.chipOn : ''}`} onClick={() => set('mood', m)}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.field}>
                <span className={`${styles.label} ${styles.labelDanger}`}>{ASSESSMENT.risk}</span>
                <div className={styles.chips}>
                  {RISKS.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      className={`${styles.chip} ${r.danger ? styles.chipDanger : styles.chipSafe} ${form.risk === r.value ? styles.chipOn : ''}`}
                      onClick={() => set('risk', r.value)}
                    >
                      {r.value}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Follow-up management ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('calendarCheck', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FOLLOW_UP.title}</h2>
        </div>

        <div className={styles.followGrid}>
          <div className={styles.optionBox}>
            <span className={styles.label}>{FOLLOW_UP.option}</span>
            <div className={styles.radios}>
              <label className={styles.radio}>
                <input type="radio" name="schedule" value="system" checked={form.schedule === 'system'} onChange={handle} />
                {FOLLOW_UP.systemDefault}
              </label>
              <label className={styles.radio}>
                <input type="radio" name="schedule" value="custom" checked={form.schedule === 'custom'} onChange={handle} />
                {FOLLOW_UP.custom}
              </label>
            </div>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>{FOLLOW_UP.suggested}</span>
            <input className={`${styles.input} ${styles.mono}`} value={formatDate(suggested)} readOnly disabled={form.schedule !== 'system'} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>{FOLLOW_UP.customDate}</span>
            <input
              className={`${styles.input} ${styles.mono}`}
              type="date"
              name="customDate"
              min={today}
              value={form.customDate}
              disabled={form.schedule !== 'custom'}
              onChange={handle}
            />
          </label>
        </div>

        <div className={styles.actionRow}>
          <label className={styles.printBox}>
            <input type="checkbox" name="print" checked={form.print} onChange={handle} />
            {BUTTONS.print}
          </label>
          <div className={styles.btnRow}>
            <button type="button" className={styles.clearBtn} onClick={reset}>
              {icon('reset')}
              {BUTTONS.reset}
            </button>
            <button type="button" className={styles.saveBtn} onClick={save}>
              {icon('save')}
              {BUTTONS.save}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Search OPD Patient popup ---------- */}
      {searchOpen && (
        <div className={styles.overlay} onClick={() => setSearchOpen(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>{SEARCH.title}</h3>
              <button type="button" className={styles.closeBtn} aria-label={SEARCH.close} onClick={() => setSearchOpen(false)}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.searchGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.from}</span>
                  <input className={`${styles.input} ${styles.mono}`} type="date" value={search.from} onChange={(e) => setSearch((s) => ({ ...s, from: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.to}</span>
                  <input className={`${styles.input} ${styles.mono}`} type="date" value={search.to} onChange={(e) => setSearch((s) => ({ ...s, to: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.search}</span>
                  <input className={styles.input} value={search.text} placeholder={SEARCH.searchHint} autoFocus onChange={(e) => setSearch((s) => ({ ...s, text: e.target.value }))} />
                </label>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.length === 0 ? (
                      <tr>
                        <td colSpan={SEARCH.columns.length} className={styles.empty}>{SEARCH.empty}</td>
                      </tr>
                    ) : (
                      results.map((p) => (
                        <tr key={p.opdNo} className={styles.tr}>
                          <td className={styles.td}>
                            <button type="button" className={styles.selectBtn} onClick={() => pickPatient(p)}>
                              {icon('check', styles.smallIcon)}
                              {SEARCH.select}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.opdNo}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                          <td className={styles.td}>{p.service}</td>
                          <td className={styles.td}>{`${p.age} / ${p.gender[0]}`}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{formatDate(p.date)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.modalFoot}>{SEARCH.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${dialog.ok ? styles.dialogOk : styles.dialogWarn}`}>{dialog.ok ? icon('check', styles.dialogCheck) : '!'}</div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClinicalRemarks
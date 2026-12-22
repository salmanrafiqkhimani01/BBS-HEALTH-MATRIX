import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import styles from './RadiologyReporting.module.css'
import { PAGE, COUNTERS, PENDING_PATH, EMPTY_PATIENT, FORM_TITLE, FIELDS, EDITORS, FONTS, SIZES, ALIGNS, TOOL_TITLES, DOCTOR, UPLOAD, FINAL_LABEL, BUTTONS, TEMPLATE_TABLE, TEMPLATES, DIALOG_TEXT, TOAST, REPORTS, ICONS } from './RadiologyReportingData'

const RadiologyReporting = () => {
  const { state } = useLocation()
  const patient = (state && state.patient) || EMPTY_PATIENT

  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const editorRefs = { findings: useRef(null), impression: useRef(null) }
  const recognition = useRef(null)
  const fileInput = useRef(null)

  const [clinical, setClinical] = useState('')
  const [doctor, setDoctor] = useState(DOCTOR.options[0].name)
  const [image, setImage] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [finalDone, setFinalDone] = useState(false)
  const [listening, setListening] = useState('')
  const [alignStep, setAlignStep] = useState({ findings: 0, impression: 0 })
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(null)

  /* Stop the microphone and free the image when leaving the page */
  useEffect(
    () => () => {
      if (recognition.current) recognition.current.stop()
    },
    [],
  )
  useEffect(() => () => image && URL.revokeObjectURL(image.url), [image])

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

  const today = todayIso()
  const counts = {
    today: REPORTS.filter((r) => r.date === today).length,
    month: REPORTS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: REPORTS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const templates = TEMPLATES.filter((t) => t.service === patient.service)
  const doctorInfo = DOCTOR.options.find((d) => d.name === doctor)

  /* ---------- Rich text box ---------- */
  const run = (key, command, value) => {
    editorRefs[key].current.focus()
    document.execCommand(command, false, value)
  }

  const cycleAlign = (key) => {
    const next = (alignStep[key] + 1) % ALIGNS.length
    setAlignStep((prev) => ({ ...prev, [key]: next }))
    run(key, ALIGNS[next])
  }

  /* Speech to text (Chrome): adds the spoken words at the end of the box */
  const stopMic = () => {
    if (recognition.current) recognition.current.stop()
    recognition.current = null
    setListening('')
  }

  const toggleMic = (key) => {
    if (listening) {
      const same = listening === key
      stopMic()
      showToast(TOAST.micOff)
      if (same) return
    }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      showToast(TOAST.noMic)
      return
    }
    const rec = new Speech()
    rec.continuous = true
    rec.lang = 'en-US'
    rec.onresult = (e) => {
      const text = Array.from(e.results)
        .slice(e.resultIndex)
        .filter((r) => r.isFinal)
        .map((r) => r[0].transcript)
        .join(' ')
      if (text) editorRefs[key].current.append(document.createTextNode(` ${text.trim()}`))
    }
    rec.onend = () => setListening((prev) => (prev === key ? '' : prev))
    rec.start()
    recognition.current = rec
    setListening(key)
    showToast(TOAST.micOn)
  }

  const tool = (key, name) => {
    if (name === 'font') {
      return (
        <select key={name} className={styles.toolSelect} defaultValue={FONTS[0].value} onChange={(e) => run(key, 'fontName', e.target.value)}>
          {FONTS.map((f) => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      )
    }
    if (name === 'size') {
      return (
        <select key={name} className={styles.toolSelect} defaultValue={SIZES[1].value} onChange={(e) => run(key, 'fontSize', e.target.value)}>
          {SIZES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      )
    }
    const letters = { bold: 'B', italic: 'I', underline: 'U' }
    const commands = { bold: 'bold', italic: 'italic', underline: 'underline', ol: 'insertOrderedList', ul: 'insertUnorderedList', undo: 'undo', redo: 'redo' }
    return (
      <button
        key={name}
        type="button"
        className={`${styles.toolBtn} ${styles[`tool_${name}`] || ''}`}
        title={TOOL_TITLES[name]}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => (name === 'align' ? cycleAlign(key) : run(key, commands[name]))}
      >
        {letters[name] || icon(name, styles.toolIcon)}
      </button>
    )
  }

  const editor = (ed) => (
    <section key={ed.key} className={styles.editorCard}>
      <div className={styles.editorBar}>
        <h3 className={styles.editorTitle}>
          {ed.title}
          {ed.note && <span className={styles.editorNote}>{ed.note}</span>}
        </h3>
      </div>
      <div className={styles.toolbar}>{ed.tools.map((t) => tool(ed.key, t))}</div>
      <div className={styles.editorWrap}>
        <div ref={editorRefs[ed.key]} className={styles.editor} contentEditable suppressContentEditableWarning />
        <button
          type="button"
          className={`${styles.micBtn} ${listening === ed.key ? styles.micOn : ''}`}
          title={listening === ed.key ? TOOL_TITLES.stop : TOOL_TITLES.mic}
          onClick={() => toggleMic(ed.key)}
        >
          {icon(listening === ed.key ? 'stop' : 'mic', styles.micIcon)}
        </button>
      </div>
    </section>
  )

  /* ---------- Image upload ---------- */
  const pickFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImage({ name: file.name, url: URL.createObjectURL(file) })
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    pickFile(e.dataTransfer.files[0])
  }

  /* ---------- Handlers ---------- */
  const applyTemplate = (t) => {
    editorRefs.findings.current.innerHTML = t.findings
    editorRefs.impression.current.innerHTML = t.impression
    showToast(TOAST.template)
  }

  const clearAll = () => {
    stopMic()
    setClinical('')
    setDoctor('')
    setImage(null)
    setFinalDone(false)
    editorRefs.findings.current.innerHTML = ''
    editorRefs.impression.current.innerHTML = ''
  }

  const save = () => {
    if (!doctor) {
      setDialog({ success: false, title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.noDoctor })
      return
    }
    if (!editorRefs.findings.current.innerText.trim()) {
      setDialog({ success: false, title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.noFindings })
      return
    }
    const msg = finalDone ? DIALOG_TEXT.finalMsg : DIALOG_TEXT.successMsg
    clearAll()
    setDialog({ success: true, title: DIALOG_TEXT.successTitle, msg })
  }

  const reset = () => {
    clearAll()
    showToast(TOAST.reset)
  }

  const patientName = [patient.title, patient.name].filter(Boolean).join(' ')
  const relativeText = patient.relative ? `(${patient.relation} ${patient.relative})` : ''

    /* This page only opens from Radiology Pending (View). Opened any other way, go back there */
  if (!state || !state.patient) return <Navigate to={PENDING_PATH} replace />

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header (same as the other pages) ---------- */}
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

      {/* ---------- Patient card (always full width under the header) ---------- */}
      <div className={styles.patient}>
        <div className={styles.avatar}>{icon('user', styles.avatarIcon)}</div>
        <div className={styles.patientBody}>
          <div className={styles.patientTop}>
            <span className={styles.patientName}>
              {patientName}
              {relativeText && <span className={styles.relative}>{relativeText}</span>}
            </span>
            <span className={styles.idPill}>{patient.mrNo || '-'}</span>
            <span className={styles.idPill}>{patient.patientNo || '-'}</span>
          </div>
          <div className={styles.patientInfo}>
            <span>{icon('user', styles.infoIcon)}{patient.age || '-'}</span>
            <span>{icon('phone', styles.infoIcon)}{patient.phone || '-'}</span>
            <span>{icon('card', styles.infoIcon)}{patient.cnic || '-'}</span>
          </div>
        </div>
      </div>

      <div className={styles.layout}>
        {/* ---------- Report Registration ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('report', styles.barIcon)}
            <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.twoCol}>
              <label className={styles.field}>
                <span className={styles.label}>{FIELDS.examination}</span>
                <textarea className={`${styles.input} ${styles.exam}`} value={patient.service} readOnly rows={1} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{FIELDS.clinical}</span>
                <textarea className={`${styles.input} ${styles.textarea}`} value={clinical} onChange={(e) => setClinical(e.target.value)} rows={3} />
              </label>
            </div>

            {EDITORS.map((ed) => editor(ed))}

            <div className={styles.bottomGrid}>
              <label className={styles.field}>
                <span className={styles.label}>{DOCTOR.label}</span>
                <select className={styles.input} value={doctor} onChange={(e) => setDoctor(e.target.value)}>
                  <option value="">{DOCTOR.placeholder}</option>
                  {DOCTOR.options.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </label>

              <div className={styles.field}>
                <span className={styles.label}>{DOCTOR.signatureLabel}</span>
                <div className={styles.signature}>
                  {!doctorInfo ? (
                    <span className={styles.noSignature}>{DOCTOR.noSignature}</span>
                  ) : doctorInfo.signature ? (
                    <img className={styles.signImg} src={doctorInfo.signature} alt={doctorInfo.name} />
                  ) : (
                    <span className={styles.signPlaceholder}>{icon('userPlus', styles.signIcon)}</span>
                  )}
                </div>
              </div>

              <div
                className={`${styles.upload} ${dragging ? styles.uploadDrag : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => fileInput.current.click()}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <input ref={fileInput} className={styles.fileInput} type="file" accept="image/*" onChange={(e) => pickFile(e.target.files[0])} />
                {image ? (
                  <>
                    <img className={styles.preview} src={image.url} alt={image.name} />
                    <button
                      type="button"
                      className={styles.removeImg}
                      aria-label={UPLOAD.remove}
                      onClick={(e) => {
                        e.stopPropagation()
                        setImage(null)
                      }}
                    >
                      {icon('close')}
                    </button>
                  </>
                ) : (
                  <>
                    {icon('upload', styles.uploadIcon)}
                    <span className={styles.uploadTitle}>{UPLOAD.title}</span>
                    <span className={styles.uploadHint}>{UPLOAD.hint}</span>
                  </>
                )}
              </div>
            </div>

            <label className={styles.checkRow}>
              <span className={styles.label}>{FINAL_LABEL}</span>
              <input className={styles.checkInput} type="checkbox" checked={finalDone} onChange={(e) => setFinalDone(e.target.checked)} />
              <span className={`${styles.checkBox} ${finalDone ? styles.checkBoxOn : ''}`}>{finalDone && icon('check', styles.checkIcon)}</span>
            </label>

            <div className={styles.btnRow}>
              <button type="button" className={styles.saveBtn} onClick={save}>
                {icon('save')}
                {BUTTONS.save}
              </button>
              <button type="button" className={styles.resetBtn} onClick={reset}>
                {icon('reset')}
                {BUTTONS.reset}
              </button>
            </div>
          </div>
        </section>

        {/* ---------- Templates ---------- */}
        <section className={`${styles.card} ${styles.templateCard}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TEMPLATE_TABLE.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {templates.length === 0 ? (
                <tr>
                  <td colSpan={TEMPLATE_TABLE.columns.length} className={styles.empty}>{TEMPLATE_TABLE.empty}</td>
                </tr>
              ) : (
                templates.map((t) => (
                  <tr key={t.code} className={styles.row}>
                    <td className={styles.td}>
                      <button type="button" className={styles.selectBtn} onClick={() => applyTemplate(t)}>{TEMPLATE_TABLE.select}</button>
                    </td>
                    <td className={`${styles.td} ${styles.mono}`}>{t.code}</td>
                    <td className={styles.td}>{t.name}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${dialog.success ? styles.dialogOk : styles.dialogWarn}`}>
              {dialog.success ? icon('check', styles.dialogCheck) : '!'}
            </div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RadiologyReporting
import { useEffect, useRef, useState } from 'react'
import styles from './NursingCounter.module.css'
import {
  PAGE,
  COUNTERS,
  PATIENT_CARD,
    PATIENT_INFO,
  VITALS,
  EMPTY_VITALS,
  FORM_TEXT,
  MIC_TOAST,
  HISTORY,
  CHART,
  OPD_POPUP,
  DIALOG_TEXT,
  MONTHS,
  OPD_PATIENTS,
  ICONS,
} from './NursingCounterData'

const NursingCounter = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = toIso(new Date())

  const [patients, setPatients] = useState(OPD_PATIENTS)
  const [selectedId, setSelectedId] = useState(null)
  const [vitals, setVitals] = useState(EMPTY_VITALS)
  const [opdOpen, setOpdOpen] = useState(false)
  const [opdFilters, setOpdFilters] = useState({ from: todayIso, to: todayIso, search: '' })
  const [dialog, setDialog] = useState(null)
  const [listening, setListening] = useState(false)
  const [toast, setToast] = useState(null)
  const recRef = useRef(null)
  const toastTimer = useRef(null)

  /* Stop the microphone and the message timer when leaving the page */
  useEffect(
    () => () => {
      if (recRef.current) recRef.current.stop()
      clearTimeout(toastTimer.current)
    },
    [],
  )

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

  const ageText = (p) => (p.age ? `${p.age} ${p.ageUnit.toUpperCase()}` : '-')

  const patient = patients.find((p) => p.id === selectedId)
  const history = patient ? [...patient.vitals].sort((a, b) => a.date.localeCompare(b.date)) : []

  /* ---------- Counters ---------- */
  const allVitals = patients.flatMap((p) => p.vitals)
  const counts = {
    today: allVitals.filter((v) => v.date === todayIso).length,
    month: allVitals.filter((v) => v.date.slice(0, 7) === todayIso.slice(0, 7)).length,
    year: allVitals.filter((v) => v.date.slice(0, 4) === todayIso.slice(0, 4)).length,
  }

  /* ---------- Search O.P.D No popup ---------- */
  const opdRows = patients.filter((p) => {
    if (opdFilters.from && p.date < opdFilters.from) return false
    if (opdFilters.to && p.date > opdFilters.to) return false
    const q = opdFilters.search.trim().toLowerCase()
    if (!q) return true
    return [p.opdNo, p.mrNo, p.patientName, p.relationName, p.cnic, p.phone].some((v) => v.toLowerCase().includes(q))
  })

  const openOpd = () => {
    setOpdFilters({ from: todayIso, to: todayIso, search: '' })
    setOpdOpen(true)
  }

  const handleOpdFilter = (e) => {
    const { name, value } = e.target
    setOpdFilters((prev) => ({ ...prev, [name]: value }))
  }

  const choosePatient = (p) => {
    setSelectedId(p.id)
    setVitals(EMPTY_VITALS)
    setOpdOpen(false)
  }

  /* ---------- Voice typing (Nursing Note) ---------- */
  const showToast = (ok) => {
    clearTimeout(toastTimer.current)
    setToast(ok ? { ok, title: MIC_TOAST.onTitle, text: MIC_TOAST.onText } : { ok, title: MIC_TOAST.noSupportTitle, text: MIC_TOAST.noSupportText })
    toastTimer.current = setTimeout(() => setToast(null), 3000)
  }

  const toggleMic = () => {
    if (listening) {
      if (recRef.current) recRef.current.stop()
      return
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      showToast(false)
      return
    }
    const rec = new Recognition()
    rec.lang = MIC_TOAST.lang
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      let text = ''
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        if (e.results[i].isFinal) text += e.results[i][0].transcript
      }
      const spoken = text.trim()
      if (spoken) setVitals((prev) => ({ ...prev, note: prev.note ? `${prev.note} ${spoken}` : spoken }))
    }
    rec.onend = () => {
      setListening(false)
      recRef.current = null
    }
    rec.onerror = () => setListening(false)
    rec.start()
    recRef.current = rec
    setListening(true)
    showToast(true)
  }

  /* ---------- Handlers ---------- */
  const handleChange = (e) => {
    const { name, value } = e.target
    setVitals((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => {
    if (recRef.current) recRef.current.stop()
    setVitals(EMPTY_VITALS)
  }

  const handleSave = () => {
    if (!patient) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noPatient })
      return
    }
    const filled = Object.keys(EMPTY_VITALS).some((k) => String(vitals[k]).trim())
    if (!filled) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noVitals })
      return
    }
    setDialog({ kind: 'save', name: `${patient.prefix} ${patient.patientName}` })
  }

  const handleConfirm = () => {
    const lastRef = Math.max(0, ...allVitals.map((v) => Number(v.refNo.replace(/\D/g, '')) || 0))
    const record = { refNo: `VT-${String(lastRef + 1).padStart(4, '0')}`, date: todayIso }
    Object.keys(EMPTY_VITALS).forEach((k) => {
      record[k] = String(vitals[k]).trim()
    })
    setPatients((prev) => prev.map((p) => (p.id === selectedId ? { ...p, vitals: [...p.vitals, record] } : p)))
    if (recRef.current) recRef.current.stop()
    setVitals(EMPTY_VITALS)
    setDialog(null)
  }

  /* ---------- Chart (simple SVG lines) ---------- */
  const chartW = 640
  const chartH = 240
  const padL = 40
  const padR = 16
  const padT = 14
  const padB = 30
  const plotW = chartW - padL - padR
  const plotH = chartH - padT - padB
  const xAt = (i) => (history.length === 1 ? padL + plotW / 2 : padL + (plotW * i) / (history.length - 1))
  const yAt = (v) => padT + plotH - (Math.min(v, CHART.max) / CHART.max) * plotH
  const valueOf = (rec, key) => parseFloat(key === 'bp' ? String(rec.bp).split('/')[0] : rec[key])

  const seriesPoints = (key) =>
    history
      .map((rec, i) => ({ x: xAt(i), y: valueOf(rec, key), label: rec[key] }))
      .filter((pt) => !Number.isNaN(pt.y))
      .map((pt) => ({ ...pt, y: yAt(pt.y) }))

  /* ---------- Render helpers ---------- */
  

  const renderCell = (col, rec) => {
    if (col.key === 'print') {
      return (
        <td key={col.key} className={styles.td}>
          <button type="button" className={styles.printBtn} onClick={() => window.print()} aria-label={HISTORY.print}>
            {icon('print', styles.iconSvg)}
          </button>
        </td>
      )
    }
    if (col.key === 'date') return <td key={col.key} className={`${styles.td} ${styles.mono}`}>{formatDate(rec.date)}</td>
    return <td key={col.key} className={`${styles.td} ${styles.mono}`}>{rec[col.key] || '-'}</td>
  }

  const renderChart = () => {
    if (!patient || history.length === 0) return <p className={styles.chartEmpty}>{patient ? HISTORY.empty : CHART.empty}</p>

    return (
      <div className={styles.chartWrap}>
        <svg className={styles.chartSvg} viewBox={`0 0 ${chartW} ${chartH}`} role="img" aria-label={CHART.title}>
          {CHART.ticks.map((t) => (
            <g key={t}>
              <line className={styles.gridLine} x1={padL} x2={chartW - padR} y1={yAt(t)} y2={yAt(t)} />
              <text className={styles.axisText} x={padL - 8} y={yAt(t) + 4} textAnchor="end">{t}</text>
            </g>
          ))}
          {history.map((rec, i) => (
            <text key={rec.refNo} className={styles.axisText} x={xAt(i)} y={chartH - 8} textAnchor="middle">
              {formatDate(rec.date).slice(0, 6)}
            </text>
          ))}
          {CHART.series.map((s) => {
            const pts = seriesPoints(s.key)
            return (
              <g key={s.key} style={{ color: s.color }}>
                <polyline className={styles.line} points={pts.map((pt) => `${pt.x},${pt.y}`).join(' ')} />
                {pts.map((pt) => (
                  <circle key={`${s.key}-${pt.x}`} className={styles.dot} cx={pt.x} cy={pt.y} r="4">
                    <title>{`${s.label}: ${pt.label}`}</title>
                  </circle>
                ))}
              </g>
            )
          })}
        </svg>

        <div className={styles.legend}>
          {CHART.series.map((s) => (
            <span key={s.key} className={styles.legendItem}>
              <span className={styles.swatch} style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>
    )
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

            {/* ---------- Patient card ---------- */}
      <section className={styles.patientCard}>
        <button type="button" className={styles.avatar} onClick={openOpd} aria-label={PATIENT_CARD.openSearch} title={PATIENT_CARD.openSearch}>
          {icon(patient ? 'user' : 'userPlus', styles.avatarIcon)}
        </button>

        <div className={styles.patientMain}>
          <div className={styles.patientTop}>
            <h2 className={styles.patientName}>
              {patient ? `${patient.prefix} ${patient.patientName}` : PATIENT_CARD.empty}
              <span className={styles.patientAge}>{patient ? ageText(patient) : PATIENT_CARD.empty}</span>
            </h2>
            <div className={styles.pills}>
              <button type="button" className={styles.pillMr} onClick={openOpd}>
                {patient ? patient.mrNo : PATIENT_CARD.mrEmpty}
              </button>
              <button type="button" className={styles.pillOpd} onClick={openOpd}>
                {patient ? patient.opdNo : PATIENT_CARD.opdEmpty}
              </button>
            </div>
          </div>

          <div className={styles.patientInfo}>
            {PATIENT_INFO.map((info) => (
              <span key={info.key} className={styles.infoItem}>
                {icon(info.icon, styles.infoIcon)}
                {(patient && patient[info.key]) || PATIENT_CARD.empty}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Vitals + history ---------- */}
      <div className={styles.layout}>
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('heart', styles.cardIcon)}
            <h2 className={styles.cardTitle}>{FORM_TEXT.vitalsTitle}</h2>
          </div>

          <div className={styles.vitalsBody}>
            {VITALS.map((v) => (
              <label key={v.name} className={styles.vitalRow}>
                <span className={styles.vitalLabel}>{v.label}</span>
                <input className={`${styles.input} ${styles.inputMono}`} type="text" name={v.name} value={vitals[v.name]} onChange={handleChange} />
              </label>
            ))}

            <div className={styles.noteField}>
              <span className={styles.label}>{FORM_TEXT.note}</span>
              <div className={styles.noteWrap}>
                <textarea className={styles.textarea} name="note" value={vitals.note} onChange={handleChange} rows={4} aria-label={FORM_TEXT.note} />
                <button
                  type="button"
                  className={`${styles.micBtn} ${listening ? styles.micOn : ''}`}
                  onClick={toggleMic}
                  aria-label={listening ? FORM_TEXT.micStop : FORM_TEXT.micStart}
                  aria-pressed={listening}
                >
                  {icon(listening ? 'stop' : 'mic', styles.iconSvg)}
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.side}>
          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('list', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{HISTORY.title}</h2>
            </div>

            <div className={styles.tableBody}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {HISTORY.columns.map((c) => (
                        <th key={c.key} className={styles.th}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={HISTORY.columns.length} className={styles.empty}>{HISTORY.empty}</td>
                      </tr>
                    ) : (
                      history.map((rec) => (
                        <tr key={rec.refNo} className={styles.row}>
                          {HISTORY.columns.map((c) => renderCell(c, rec))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardBar}>
              {icon('chart', styles.cardIcon)}
              <h2 className={styles.cardTitle}>{CHART.title}</h2>
            </div>
            <div className={styles.chartBody}>{renderChart()}</div>
          </section>

          <div className={styles.actions}>
            <button type="button" className={styles.saveBtn} onClick={handleSave}>
              {icon('save')}
              {FORM_TEXT.save}
            </button>
            <button type="button" className={styles.clearBtn} onClick={handleClear}>
              {icon('refresh')}
              {FORM_TEXT.clear}
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Microphone message ---------- */}
      {toast && (
        <div className={`${styles.toast} ${toast.ok ? '' : styles.toastWarn}`} role="status">
          <span className={styles.toastIcon}>{icon(toast.ok ? 'check' : 'close', styles.iconSvg)}</span>
          <div>
            <strong className={styles.toastTitle}>{toast.title}</strong>
            <p className={styles.toastText}>{toast.text}</p>
          </div>
        </div>
      )}

      {/* ---------- Search O.P.D No popup ---------- */}
      {opdOpen && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true" aria-label={OPD_POPUP.title}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{OPD_POPUP.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setOpdOpen(false)} aria-label={OPD_POPUP.close}>
                {icon('close', styles.iconSvg)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalFilters}>
                <label className={styles.field}>
                  <span className={styles.label}>{OPD_POPUP.from}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={opdFilters.from} onChange={handleOpdFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{OPD_POPUP.to}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={opdFilters.to} onChange={handleOpdFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{OPD_POPUP.search}</span>
                  <input className={styles.input} type="text" name="search" value={opdFilters.search} onChange={handleOpdFilter} />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {OPD_POPUP.columns.map((c) => (
                        <th key={c.key} className={styles.th}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {opdRows.length === 0 ? (
                      <tr>
                        <td colSpan={OPD_POPUP.columns.length} className={styles.empty}>{OPD_POPUP.empty}</td>
                      </tr>
                    ) : (
                      opdRows.map((p) => (
                        <tr key={p.id} className={styles.row}>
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
                            if (c.key === 'patientName') return <td key={c.key} className={`${styles.td} ${styles.name}`}>{`${p.prefix} ${p.patientName}`}</td>
                            if (c.key === 'age') return <td key={c.key} className={`${styles.td} ${styles.mono}`}>{ageText(p)}</td>
                            const mono = ['mrNo', 'cnic', 'phone'].includes(c.key)
                            return <td key={c.key} className={`${styles.td} ${mono ? styles.mono : ''}`}>{p[c.key] || '-'}</td>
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

      {/* ---------- Required / Are you sure popup ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`}>
          <div className={styles.dialog} role="alertdialog" aria-modal="true">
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
                  <button type="button" className={styles.yesBtn} onClick={handleConfirm}>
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

export default NursingCounter
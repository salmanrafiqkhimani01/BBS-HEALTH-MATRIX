import { useRef, useState } from 'react'
import styles from './WardDischargeSummary.module.css'
import { SUMMARY, FIELDS, STORE, ICONS } from './WardDischargeSummaryData'

/* Saved summaries from the browser (empty list if missing or blocked) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

/* Time of saving, e.g. "2026-10-27T07:05:00.000Z" */
const nowIso = () => new Date().toISOString()

/* Empty form, or the summary saved before for this IPD No */
const startForm = (ipdNo) => {
  const old = readList().find((s) => s.ipdNo === ipdNo)
  return Object.fromEntries(FIELDS.map((f) => [f.key, old ? old[f.key] || '' : '']))
}

/*
  bed     = the bed from Ward Management ({ id, ... })
  patient = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  onClose = close the popup
  onToast = show a message (msg, type)
*/
const WardDischargeSummary = ({ bed, patient, onClose, onToast }) => {
  const [form, setForm] = useState(() => startForm(patient.ipdNo))
  const [listening, setListening] = useState('')
  const recognition = useRef(null)

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  /* ---------- Voice typing (one box at a time) ---------- */
  const stopMic = () => {
    if (recognition.current) recognition.current.stop()
  }

  const startMic = (key) => {
    stopMic()
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      onToast(SUMMARY.micNotSupported, 'error')
      return
    }
    const rec = new Speech()
    rec.lang = SUMMARY.micLang
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      const said = Array.from(e.results)
        .slice(e.resultIndex)
        .map((x) => x[0].transcript)
        .join(' ')
        .trim()
      if (said) {
        setForm((s) => {
          const now = s[key].trimEnd()
          return { ...s, [key]: now ? `${now} ${said}` : said }
        })
      }
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') onToast(SUMMARY.micBlocked, 'error')
    }
    rec.onend = () => {
      setListening('')
      recognition.current = null
    }
    recognition.current = rec
    rec.start()
    setListening(key)
    onToast(SUMMARY.micOn)
  }

  const close = () => {
    stopMic()
    onClose()
  }

  /* ---------- Save ---------- */
  const commit = () => {
    if (!form.finalDiagnosis.trim()) {
      onToast(SUMMARY.finalRequired, 'error')
      return
    }
    const next = [...readList().filter((s) => s.ipdNo !== patient.ipdNo), { ...form, ipdNo: patient.ipdNo, bedId: bed.id, savedAt: nowIso() }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: nothing more to do */
    }
    onToast(SUMMARY.saved)
    close()
  }

  const noteBox = (f) => {
    const on = listening === f.key
    return (
      <label key={f.key} className={styles.field}>
        <span className={styles.label}>{f.label}</span>
        <div className={styles.micWrap}>
          <textarea className={styles.textarea} value={form[f.key]} onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))} />
          <button
            type="button"
            className={`${styles.micBtn} ${on ? styles.micOn : ''}`}
            aria-label={on ? SUMMARY.micStop : SUMMARY.micStart}
            title={on ? SUMMARY.micStop : SUMMARY.micStart}
            onClick={(e) => {
              e.preventDefault()
              if (on) stopMic()
              else startMic(f.key)
            }}
          >
            {on ? <span className={styles.stopSquare} /> : icon('mic')}
          </button>
        </div>
      </label>
    )
  }

  const card = (side, iconName, title) => (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon(iconName)}</span>
        <h4 className={styles.cardTitle}>{title}</h4>
      </div>
      <div className={styles.cardBody}>{FIELDS.filter((f) => f.side === side).map(noteBox)}</div>
    </section>
  )

  const chips = [
    [SUMMARY.chips.ipd, patient.ipdNo],
    [SUMMARY.chips.mr, patient.mrNo],
    [SUMMARY.chips.name, patient.name.toUpperCase()],
    [SUMMARY.chips.bed, bed.id],
    [SUMMARY.chips.consultant, patient.consultant],
  ]

  return (
    <div className={styles.overlay} onClick={close}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('doc')}</span>
          <h3 className={styles.headTitle}>{SUMMARY.title}</h3>
          <button type="button" className={styles.closeBtn} aria-label={SUMMARY.close} onClick={close}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.scroll}>
          {/* ---------- Patient strip ---------- */}
          <div className={styles.strip}>
            <span className={styles.stripIcon}>{icon('doctor', styles.iconLg)}</span>
            <div className={styles.chips}>
              {chips.map(([label, value]) => (
                <span key={label} className={styles.chip}>
                  {`${label} `}
                  <b>{value || SUMMARY.empty}</b>
                </span>
              ))}
            </div>
          </div>

          <div className={styles.body}>
            <div className={styles.split}>
              {card('left', 'stethoscope', SUMMARY.leftCard)}
              {card('right', 'syringe', SUMMARY.rightCard)}
            </div>

            <div>
              <button type="button" className={styles.commitBtn} onClick={commit}>
                {icon('check')}
                {SUMMARY.commit}
              </button>
            </div>
          </div>
        </div>

        <div className={styles.brand}>{SUMMARY.brand}</div>
      </div>
    </div>
  )
}

export default WardDischargeSummary
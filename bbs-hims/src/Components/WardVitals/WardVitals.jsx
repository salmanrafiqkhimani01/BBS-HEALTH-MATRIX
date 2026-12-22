import { useRef, useState } from 'react'
import styles from './WardVitals.module.css'
import { VITALS, FIELDS, SERIES, PAIN_ALERT, STORE, SAMPLE, ICONS } from './WardVitalsData'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "2026-10-12T12:12:34" -> "12-Oct-2026 12:12:34" */
const showDateTime = (v) => {
  const [date, time = ''] = v.split('T')
  const [y, m, d] = date.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y} ${time.slice(0, 8)}`
}
/* "2026-10-12T..." -> "12-Oct" (chart labels) */
const shortDate = (v) => {
  const [, m, d] = v.split('T')[0].split('-')
  return `${d}-${MONTHS[Number(m) - 1]}`
}

/* Current local date and time "2026-10-26T13:38:05" */
const stamp = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 19)
}

/* Saved vitals from the browser (sample data if nothing is saved yet) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : SAMPLE
  } catch {
    return SAMPLE
  }
}

/* Number used for checks and the chart (BP uses the top number) */
const numberOf = (key, value) => parseFloat(key === 'bp' ? String(value).split('/')[0] : value)

/*
  bed     = the bed from Ward Management ({ id, ... })
  patient = the patient on the bed ({ name, ipdNo, mrNo })
  onClose = close the popup
  onToast = show a message (msg, type)
*/
const WardVitals = ({ bed, patient, onClose, onToast }) => {
  const blank = { ...Object.fromEntries(FIELDS.map((f) => [f.key, ''])), note: '' }
  const [form, setForm] = useState(blank)
  const [list, setList] = useState(readList)
  const [hidden, setHidden] = useState({})
  const [listening, setListening] = useState(false)
  const recognition = useRef(null)
  const noteBox = useRef(null)

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  const card = (iconName, title, body) => (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon(iconName)}</span>
        <h4 className={styles.cardTitle}>{title}</h4>
      </div>
      <div className={styles.cardBody}>{body}</div>
    </section>
  )

  const entries = list.filter((r) => r.ipdNo === patient.ipdNo)

  const save = () => {
    if (FIELDS.every((f) => !form[f.key].trim())) {
      onToast(VITALS.emptyError, 'error')
      return
    }
    const next = [...list, { ...form, ipdNo: patient.ipdNo, bedId: bed.id, at: stamp() }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    setForm(blank)
    onToast(VITALS.saved)
  }

  /* Value with a red arrow (outside normal range) or a green tick (normal) */
  const cell = (f, value) => {
    if (!value) return VITALS.empty
    const n = numberOf(f.key, value)
    if (!f.range || Number.isNaN(n)) return value
    const [min, max] = f.range
    const state = n > max ? 'up' : n < min ? 'down' : 'ok'
    const tip = state === 'up' ? VITALS.above : state === 'down' ? VITALS.below : VITALS.normal
    return (
      <span className={styles.value} title={tip}>
        {value}
        <span className={state === 'ok' ? styles.okMark : styles.alertMark}>{icon(state, styles.iconSm)}</span>
      </span>
    )
  }

  /* ---------- Voice typing for the nursing note ---------- */
  const stopMic = () => {
    if (recognition.current) recognition.current.stop()
  }

  const startMic = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      onToast(VITALS.micNotSupported, 'error')
      return
    }
    const rec = new Speech()
    rec.lang = VITALS.micLang
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      const said = Array.from(e.results)
        .slice(e.resultIndex)
        .map((x) => x[0].transcript)
        .join(' ')
        .trim()
      if (said) {
        const now = noteBox.current ? noteBox.current.value.trimEnd() : ''
        setForm((s) => ({ ...s, note: now ? `${now} ${said}` : said }))
      }
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') onToast(VITALS.micBlocked, 'error')
    }
    rec.onend = () => {
      setListening(false)
      recognition.current = null
    }
    recognition.current = rec
    rec.start()
    setListening(true)
    onToast(VITALS.micOn)
  }

  const closeAll = () => {
    stopMic()
    onClose()
  }

  /* ---------- Line chart (plain SVG, no extra package) ---------- */
  const W = 640
  const H = 260
  const pad = { l: 44, r: 16, t: 14, b: 30 }
  const shown = SERIES.filter((s) => !hidden[s.key])
  const points = shown.flatMap((s) => entries.map((e) => numberOf(s.key, e[s.key])).filter((n) => !Number.isNaN(n)))
  /* Y axis: 4 equal steps of a round size (10, 20, 30...) */
  const minY = points.length ? Math.floor(Math.min(...points) / 10) * 10 : 0
  const step = points.length ? Math.max(10, Math.ceil((Math.max(...points) - minY) / 40) * 10) : 25
  const spanY = step * 4
  const x = (i) => pad.l + (entries.length < 2 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (entries.length - 1))
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - (v - minY) / spanY)
  const ticks = Array.from({ length: 5 }, (_, i) => minY + step * i)

  const chart = (
    <>
      <div className={styles.legend}>
        {SERIES.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`${styles.legendBtn} ${hidden[s.key] ? styles.legendOff : ''}`}
            onClick={() => setHidden((h) => ({ ...h, [s.key]: !h[s.key] }))}
          >
            <span className={styles.swatch} style={{ background: s.color }} />
            {s.label}
          </button>
        ))}
      </div>
      {entries.length === 0 ? (
        <span className={styles.muted}>{VITALS.chartEmpty}</span>
      ) : (
        <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={VITALS.chartCard}>
          {ticks.map((t) => (
            <g key={t}>
              <line className={styles.gridLine} x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} />
              <text className={styles.axisText} x={pad.l - 6} y={y(t) + 3} textAnchor="end">
                {Math.round(t)}
              </text>
            </g>
          ))}
          {entries.map((e, i) => (
            <text key={e.at} className={styles.axisText} x={x(i)} y={H - 10} textAnchor="middle">
              {shortDate(e.at)}
            </text>
          ))}
          {shown.map((s) => {
            const pts = entries
              .map((e, i) => [x(i), numberOf(s.key, e[s.key])])
              .filter(([, v]) => !Number.isNaN(v))
              .map(([px, v]) => [px, y(v)])
            return (
              <g key={s.key}>
                <polyline points={pts.map((pt) => pt.join(',')).join(' ')} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" />
                {pts.map(([px, py]) => (
                  <circle key={`${px}-${py}`} cx={px} cy={py} r="3.5" fill="#FFFFFF" stroke={s.color} strokeWidth="2" />
                ))}
              </g>
            )
          })}
        </svg>
      )}
    </>
  )

  const chips = [
    [VITALS.chips.ipd, patient.ipdNo],
    [VITALS.chips.mr, patient.mrNo],
    [VITALS.chips.bed, bed.id],
  ]

  return (
    <div className={styles.overlay} onClick={closeAll}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('heart')}</span>
          <h3 className={styles.headTitle}>{VITALS.title}</h3>
          <button type="button" className={styles.closeBtn} aria-label={VITALS.close} onClick={closeAll}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.scroll}>
          {/* ---------- Patient strip ---------- */}
          <div className={styles.strip}>
            <span className={styles.stripIcon}>{icon('user')}</span>
            <strong className={styles.stripName}>{patient.name}</strong>
            <div className={styles.chips}>
              {chips.map(([label, value]) => (
                <span key={label} className={styles.chip}>
                  {`${label}: `}
                  <b>{value || VITALS.empty}</b>
                </span>
              ))}
            </div>
          </div>

          <div className={styles.body}>
            {/* ---------- Left: record vitals ---------- */}
            <div className={styles.stack}>
              {card(
                'stethoscope',
                VITALS.recordCard,
                <>
                  <div className={styles.rowList}>
                    {FIELDS.map((f) => (
                      <label key={f.key} className={styles.rowItem}>
                        <span className={styles.rowLabel}>{f.label}</span>
                        <input
                          className={styles.input}
                          value={form[f.key]}
                          placeholder={f.ph || ''}
                          onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                        />
                      </label>
                    ))}
                  </div>
                  <div className={styles.field}>
                    <span className={styles.label}>{VITALS.note}</span>
                    <div className={styles.micWrap}>
                      <textarea
                        ref={noteBox}
                        className={`${styles.input} ${styles.textarea}`}
                        value={form.note}
                        placeholder={VITALS.notePh}
                        onChange={(e) => setForm((s) => ({ ...s, note: e.target.value }))}
                      />
                      <button
                        type="button"
                        className={`${styles.micBtn} ${listening ? styles.micOn : ''}`}
                        aria-label={listening ? VITALS.micStop : VITALS.micStart}
                        title={listening ? VITALS.micStop : VITALS.micStart}
                        onClick={listening ? stopMic : startMic}
                      >
                        {listening ? <span className={styles.stopSquare} /> : icon('mic')}
                      </button>
                    </div>
                  </div>
                </>,
              )}
              <button type="button" className={styles.saveBtn} onClick={save}>
                {icon('save')}
                {VITALS.save}
              </button>
            </div>

            {/* ---------- Right: previous entries + chart ---------- */}
            <div className={styles.stack}>
              {card(
                'list',
                VITALS.previousCard,
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        {VITALS.columns.map((c) => (
                          <th key={c} className={styles.th}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {entries.length === 0 ? (
                        <tr>
                          <td colSpan={VITALS.columns.length} className={styles.emptyCell}>{VITALS.previousEmpty}</td>
                        </tr>
                      ) : (
                        entries.map((e) => (
                          <tr key={e.at}>
                            <td className={`${styles.td} ${styles.strong}`}>{e.ipdNo}</td>
                            <td className={`${styles.td} ${styles.date}`}>{showDateTime(e.at)}</td>
                            {FIELDS.slice(0, 7).map((f) => (
                              <td key={f.key} className={styles.td}>{cell(f, e[f.key])}</td>
                            ))}
                            <td className={styles.td}>
                              {e.pain ? (
                                <span className={`${styles.painBadge} ${Number(e.pain) >= PAIN_ALERT ? styles.painHigh : ''}`}>{e.pain}</span>
                              ) : (
                                VITALS.empty
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>,
              )}
              {card('chart', VITALS.chartCard, chart)}
            </div>
          </div>
        </div>

        <div className={styles.brand}>{VITALS.brand}</div>
      </div>
    </div>
  )
}

export default WardVitals
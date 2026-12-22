import { useState } from 'react'
import styles from './Colonoscopy.module.css'
import {
  PAGE, COUNTERS, ECG, PATIENT_CARD, SECTIONS, BOSTON, FINDINGS, POLYPS, BIOPSY, SECTIONS_2, IMAGES, TEAM,
  STRIP, MAP, PICKER, VISITS, PREVIEW, ALERT, MSG, STORE, ICONS,
} from './ColonoscopyData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const monthStart = () => `${todayIso().slice(0, 8)}01`

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06 → 06-Nov-2026 */
const showDate = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)}` : '-')

const fill = (text, values) => Object.keys(values).reduce((t, k) => t.replace(`{${k}}`, values[k]), text)

/* Every form field of the page, in screen order (used for defaults and required checks) */
const ALL_FIELDS = [
  ...SECTIONS.flatMap((s) => s.fields),
  ...BOSTON.fields,
  ...FINDINGS.cards.flatMap((c) => c.fields),
  ...BIOPSY.fields,
  ...BIOPSY.after,
  ...SECTIONS_2.flatMap((s) => s.fields),
  ...TEAM.fields,
]

const emptyForm = () =>
  ALL_FIELDS.reduce((acc, f) => {
    if (f.type === 'check') acc[f.key] = false
    else if (f.type === 'select' && !f.empty) acc[f.key] = f.options[0]
    else acc[f.key] = ''
    return acc
  }, {})

/* Empty row for a row table: select without blank option starts on its first option */
const emptyRow = (columns) => columns.reduce((acc, c) => ({ ...acc, [c.key]: c.type === 'select' && !c.empty ? c.options[0] : '' }), {})

/* Rows with something typed (used for the polyp count, map dots and the report) */
const used = (rows, columns) => rows.filter((r) => columns.some((c) => c.type !== 'select' && r[c.key].trim()))

const emptyImages = () => IMAGES.hints.map(() => null)

const readReports = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || []
  } catch {
    return []
  }
}

const writeReports = (list) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(list))
  } catch {
    /* storage full or blocked: keep in memory only */
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Colonoscopy */
const Colonoscopy = () => {
  const [patient, setPatient] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [polyps, setPolyps] = useState(() => [emptyRow(POLYPS.columns)])
  const [specimens, setSpecimens] = useState(() => [emptyRow(BIOPSY.columns)])
  const [images, setImages] = useState(emptyImages)
  const [locked, setLocked] = useState(false)
  const [savedId, setSavedId] = useState(null)
  const [reportId, setReportId] = useState(null)
  const [reports, setReports] = useState(readReports)
  const [picker, setPicker] = useState(false)
  const [search, setSearch] = useState({ type: PICKER.types[0], q: '', from: monthStart(), to: todayIso() })
  const [applied, setApplied] = useState(search)
  const [preview, setPreview] = useState(false)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState('')
  const [seg, setSeg] = useState(0)

  const today = todayIso()
  const dated = reports.filter((r) => r.form.date)
  const counts = {
    today: dated.filter((r) => r.form.date === today).length,
    month: dated.filter((r) => r.form.date.slice(0, 7) === today.slice(0, 7)).length,
    year: dated.filter((r) => r.form.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Boston total = Right + Transverse + Left */
  const bbpsTotal = BOSTON.fields.reduce((sum, f) => sum + (Number(form[f.key]) || 0), 0)

  /* Prep is adequate when all 3 parts are scored and each part is 2 or more */
  const scored = BOSTON.fields.every((f) => form[f.key] !== '')
  const goodPrep = scored && BOSTON.fields.every((f) => Number(form[f.key]) >= BOSTON.minEach)
  const prep = !scored
    ? { text: BOSTON.notScored, tone: 'muted' }
    : goodPrep
      ? { text: BOSTON.adequate, tone: 'green' }
      : { text: BOSTON.inadequate, tone: 'red' }

  /* ---------- Dark quality strip (live from the form) ---------- */
  const usedPolyps = used(polyps, POLYPS.columns)
  const withdrawalMin = parseFloat(form.withdrawal)
  const tiles = [
    { key: 'bbps', label: STRIP.bbps, value: `${bbpsTotal} / ${BOSTON.max}`, sub: prep.text, tone: prep.tone },
    {
      key: 'cecal',
      label: STRIP.cecal,
      value: form.cecal || '-',
      sub: form.extent || STRIP.noExtent,
      tone: form.cecal === STRIP.cecalOk ? 'green' : form.cecal ? 'red' : 'muted',
    },
    {
      key: 'withdrawal',
      label: STRIP.withdrawal,
      value: form.withdrawal || '-',
      sub: fill(STRIP.target, { n: STRIP.targetMin }),
      tone: Number.isNaN(withdrawalMin) ? 'muted' : withdrawalMin >= STRIP.targetMin ? 'green' : 'amber',
    },
    {
      key: 'polyps',
      label: STRIP.polyps,
      value: usedPolyps.length,
      sub: fill(STRIP.retrieved, { n: usedPolyps.filter((p) => p.retrieved === 'Yes').length }),
      tone: usedPolyps.length ? 'violet' : 'muted',
    },
  ]

  /* ---------- Colon map: polyp dots placed by the Site text ---------- */
  const spotUse = {}
  const dots = polyps
    .map((p, i) => {
      const site = p.site.toLowerCase()
      const n = MAP.spots.findIndex((sp) => sp.words.some((w) => site.includes(w)))
      if (n < 0) return null
      spotUse[n] = (spotUse[n] || 0) + 1
      const sp = MAP.spots[n]
      return { n: i + 1, x: sp.x + (spotUse[n] - 1) * sp.dx, y: sp.y + (spotUse[n] - 1) * sp.dy }
    })
    .filter(Boolean)

  /* A segment is marked when one of its select boxes says Abnormal */
  const abnormal = (card) => card.fields.some((f) => form[f.key] === MAP.abnormalValue)

  const showToast = (text) => {
    setToast(text)
    setTimeout(() => setToast(''), 2600)
  }

  /* Any change means the saved copy is old, so Preview needs a new save */
  const changed = () => setSavedId(null)

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    changed()
  }

  /* ---------- Patient ---------- */
  const q = applied.q.trim().toLowerCase()
  const visits = VISITS.filter(
    (v) =>
      v.type === applied.type &&
      (!applied.from || v.date >= applied.from) &&
      (!applied.to || v.date <= applied.to) &&
      (!q || `${v.mr} ${v.visit} ${v.name}`.toLowerCase().includes(q)),
  )

  const selectPatient = (v) => {
    setPatient(v)
    setPicker(false)
    changed()
  }

  /* ---------- Images ---------- */
  const pickImage = (i, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setImages((prev) => prev.map((img, n) => (n === i ? reader.result : img)))
      changed()
    }
    reader.readAsDataURL(file)
  }

  const removeImage = (i) => {
    setImages((prev) => prev.map((img, n) => (n === i ? null : img)))
    changed()
  }

  /* ---------- Clear / save ---------- */
  const clearAll = () => {
    setPatient(null)
    setForm(emptyForm())
    setPolyps([emptyRow(POLYPS.columns)])
    setSpecimens([emptyRow(BIOPSY.columns)])
    setImages(emptyImages())
    setLocked(false)
    setSavedId(null)
    setReportId(null)
    showToast(MSG.cleared)
  }

  const store = (status) => {
    const id = reportId || `CO-${Date.now()}`
    const record = { id, patient, form: { ...form, reportStatus: status || form.reportStatus }, bbpsTotal, polyps, specimens, images, locked, savedAt: new Date().toISOString() }
    const next = [record, ...reports.filter((r) => r.id !== id)]
    setReports(next)
    writeReports(next)
    setReportId(id)
    if (status) setForm((prev) => ({ ...prev, reportStatus: status }))
    return id
  }

  const saveDraft = () => {
    if (!patient) return setAlert(MSG.patient)
    store('Draft')
    setSavedId(null)
    showToast(MSG.draft)
  }

  const saveReport = () => {
    if (!patient) return setAlert(MSG.patient)
    const missing = ALL_FIELDS.find((f) => f.required && !String(form[f.key]).trim())
    if (missing) return setAlert({ title: MSG.required.title, text: fill(MSG.required.text, { label: missing.label }) })
    setSavedId(store())
    showToast(MSG.saved)
  }

  const openPreview = () => {
    if (!savedId) return setAlert(MSG.saveFirst)
    setPreview(true)
  }

  /* ---------- Field ---------- */
  const field = (f) => {
    const value = form[f.key]
    const span = { gridColumn: `span ${f.span}` }

    if (f.type === 'check')
      return (
        <label key={f.key} className={styles.check} style={span}>
          <input type="checkbox" checked={value} onChange={(e) => setField(f.key, e.target.checked)} />
          {f.label}
        </label>
      )

    let control
    if (f.type === 'select')
      control = (
        <select className={styles.input} value={value} onChange={(e) => setField(f.key, e.target.value)}>
          {f.empty && <option value="">{f.empty}</option>}
          {f.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    else if (f.type === 'textarea')
      control = <textarea className={`${styles.input} ${styles.area}`} rows={3} placeholder={f.hint} value={value} onChange={(e) => setField(f.key, e.target.value)} />
    else control = <input type={f.type} className={styles.input} placeholder={f.hint} value={value} onChange={(e) => setField(f.key, e.target.value)} />

    return (
      <label key={f.key} className={styles.field} style={span}>
        <span className={styles.label}>
          {f.label}
          {f.required && <b className={styles.req}> *</b>}
        </span>
        {control}
      </label>
    )
  }

  /* Collapsible section card (click the head to fold / open it) */
  const section = (title, iconName, children, tag) => (
    <details className={styles.section} open>
      <summary className={styles.sectionHead}>
        <span className={styles.secIcon}>{icon(iconName, styles.iconSm)}</span>
        <span className={styles.secTitle}>{title}</span>
        {tag && <small className={styles.headTag}>{tag}</small>}
        {icon('chevron', styles.chevron)}
      </summary>
      <div className={styles.sectionBody}>{children}</div>
    </details>
  )

  /* Keyboard support for the map segments and segment tabs */
  const pickKey = (i) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setSeg(i)
    }
  }

  const grid = (fields) => <div className={styles.grid}>{fields.map(field)}</div>

  /* Editable row table (Polyps / Specimens) with add + delete */
  const rowTable = (cfg, rows, setRows) => {
    const setCell = (i, key, value) => {
      setRows((prev) => prev.map((r, n) => (n === i ? { ...r, [key]: value } : r)))
      changed()
    }
    const addRow = () => {
      setRows((prev) => [...prev, emptyRow(cfg.columns)])
      changed()
    }
    const removeRow = (i) => {
      setRows((prev) => (prev.length === 1 ? [emptyRow(cfg.columns)] : prev.filter((_, n) => n !== i)))
      changed()
    }

    return (
      <>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>#</th>
                {cfg.columns.map((c) => (
                  <th key={c.key} className={styles.th}>{c.label}</th>
                ))}
                <th className={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td className={`${styles.td} ${styles.num}`}>{i + 1}</td>
                  {cfg.columns.map((c) => (
                    <td key={c.key} className={`${styles.td} ${c.small ? styles.tdSm : ''}`}>
                      {c.type === 'select' ? (
                        <select className={styles.input} value={r[c.key]} onChange={(e) => setCell(i, c.key, e.target.value)}>
                          {c.empty && <option value="">{c.empty}</option>}
                          {c.options.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <input className={styles.input} placeholder={c.hint} value={r[c.key]} onChange={(e) => setCell(i, c.key, e.target.value)} />
                      )}
                    </td>
                  ))}
                  <td className={`${styles.td} ${styles.num}`}>
                    <button type="button" className={styles.trashBtn} onClick={() => removeRow(i)} aria-label={cfg.remove}>
                      {icon('trash', styles.iconSm)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnNavy} ${styles.addBtn}`} onClick={addRow}>
          {icon('plus', styles.iconSm)}
          {cfg.add}
        </button>
      </>
    )
  }

  const modalHead = (title, iconName, onClose) => (
    <div className={styles.modalHead}>
      <span className={styles.modalIcon}>{icon(iconName)}</span>
      <h3>{title}</h3>
      <button type="button" className={styles.xBtn} onClick={onClose} aria-label={PICKER.close}>
        {icon('close')}
      </button>
    </div>
  )

  /* Value shown in the report preview */
  const show = (f) => {
    const v = form[f.key]
    if (f.type === 'check') return v ? 'Yes' : 'No'
    if (f.type === 'date') return showDate(v)
    return v || '-'
  }

  const previewGroups = [
    ...SECTIONS.map((s) => ({ title: s.title, fields: s.fields })),
    { title: BOSTON.title, fields: BOSTON.fields },
    ...FINDINGS.cards.map((c) => ({ title: c.title, fields: c.fields })),
    { title: BIOPSY.title, fields: [...BIOPSY.fields, ...BIOPSY.after] },
    ...SECTIONS_2.map((s) => ({ title: s.title, fields: s.fields })),
  ]

  /* Only rows with something typed go to the report */
  const previewTables = [
    { title: POLYPS.title, columns: POLYPS.columns, rows: used(polyps, POLYPS.columns) },
    { title: PREVIEW.specimens, columns: BIOPSY.columns, rows: used(specimens, BIOPSY.columns) },
  ]

  return (
    <div className={styles.page}>
      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={ECG} />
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

      {/* ---------- Breadcrumb + buttons (below the top bar) ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.crumbs}>
          {PAGE.crumbs.map((c, i) => (
            <span key={c} className={i === PAGE.crumbs.length - 1 ? styles.crumbOn : ''}>
              {i > 0 && <i>/</i>}
              {c}
            </span>
          ))}
        </p>
        <div className={styles.toolbarBtns}>
          <button type="button" className={`${styles.btn} ${styles.btnDashed}`} onClick={clearAll}>
            {icon('undo', styles.iconSm)}
            {PAGE.clear}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={saveDraft}>
            {icon('save', styles.iconSm)}
            {PAGE.saveDraft}
          </button>
        </div>
      </div>

      {/* ---------- Dark strip: patient + live quality tiles ---------- */}
      <div className={styles.strip}>
        <div className={styles.patientBlock}>
          <small>{PATIENT_CARD.label}</small>
          <strong>{patient ? patient.name : PATIENT_CARD.none}</strong>
          <div className={styles.chips}>
            <span className={styles.chip}>{icon('card', styles.iconXs)}<b>{PATIENT_CARD.mr}</b> {patient ? patient.mr : '-'}</span>
            <span className={styles.chip}>{icon('visit', styles.iconXs)}<b>{PATIENT_CARD.visit}</b> {patient ? patient.visit : '-'}</span>
            <span className={styles.chip}>{icon('gender', styles.iconXs)}{patient ? patient.gender : '-'}</span>
            <span className={styles.chip}>{icon('cake', styles.iconXs)}{patient ? patient.age : '-'}</span>
          </div>
          <button type="button" className={`${styles.btn} ${styles.btnCoral}`} onClick={() => setPicker(true)}>
            {icon('search', styles.iconSm)}
            {PATIENT_CARD.select}
          </button>
        </div>
        {tiles.map((t) => (
          <div key={t.key} className={`${styles.tile} ${styles[`tile_${t.tone}`]}`}>
            <span>{t.label}</span>
            <strong>{t.value}</strong>
            <small>{t.sub}</small>
          </div>
        ))}
      </div>

      {/* ---------- Form (locked report cannot be edited) ---------- */}
      <fieldset className={styles.formSet} disabled={locked}>
        {SECTIONS.map((s) => (
          <div key={s.key}>{section(s.title, s.icon, grid(s.fields))}</div>
        ))}

        {/* ---------- Colon map: Boston score + segment findings ---------- */}
        {section(
          MAP.title,
          FINDINGS.icon,
          <>
            <div className={styles.mapGrid}>
              <div className={styles.mapBox}>
                <svg className={styles.map} viewBox={MAP.viewBox} role="group" aria-label={MAP.title}>
                  {MAP.segments.map((sg, i) => {
                    const tone = FINDINGS.cards[i].tone
                    return (
                      <g
                        key={sg.label}
                        role="button"
                        tabIndex={0}
                        aria-label={FINDINGS.cards[i].title}
                        aria-pressed={seg === i}
                        className={`${styles.seg} ${seg === i ? styles.segOn : ''}`}
                        onClick={() => setSeg(i)}
                        onKeyDown={pickKey(i)}
                      >
                        {sg.paths.map((d) => (
                          <path key={d} d={d} className={`${styles.segPath} ${styles[`stroke_${tone}`]}`} />
                        ))}
                        {(sg.thin || []).map((d) => (
                          <path key={d} d={d} className={`${styles.segPath} ${styles.segThin} ${styles[`stroke_${tone}`]}`} />
                        ))}
                      </g>
                    )
                  })}
                  {/* Labels sit outside the segments so they stay fully readable */}
                  {MAP.segments.map((sg, i) => (
                    <text key={sg.label} x={sg.x} y={sg.y} className={`${styles.segLabel} ${styles[`fill_${FINDINGS.cards[i].tone}`]}`} aria-hidden="true">
                      {sg.label}
                    </text>
                  ))}
                  {dots.map((d) => (
                    <g key={d.n} className={styles.dot}>
                      <circle cx={d.x} cy={d.y} r="10" />
                      <text x={d.x} y={d.y + 3}>{`P${d.n}`}</text>
                    </g>
                  ))}
                </svg>
                <small className={styles.mapHint}>{MAP.hint}</small>
              </div>

              <div className={styles.prep}>
                <h4 className={styles.blockTitle}>
                  {icon(BOSTON.icon, styles.iconSm)}
                  {BOSTON.title}
                  <small>{BOSTON.tag}</small>
                </h4>
                <div className={styles.scoreGrid}>
                  {BOSTON.fields.map((f) => (
                    <div key={f.key} className={`${styles.scoreCard} ${styles[`top_${f.tone}`]}`}>
                      <span className={styles.label}>{f.label}</span>
                      <div className={styles.scoreBtns} role="group" aria-label={f.label}>
                        {f.options.map((o) => (
                          <button
                            key={o}
                            type="button"
                            className={`${styles.scoreBtn} ${form[f.key] === o ? styles.scoreOn : ''}`}
                            aria-pressed={form[f.key] === o}
                            onClick={() => setField(f.key, form[f.key] === o ? '' : o)}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className={`${styles.totalTile} ${styles[`total_${prep.tone}`]}`}>
                    <span>{BOSTON.total}</span>
                    <strong>{`${bbpsTotal} / ${BOSTON.max}`}</strong>
                    <small>{prep.text}</small>
                  </div>
                </div>
              </div>
            </div>

            <h4 className={styles.blockTitle}>
              {icon(FINDINGS.icon, styles.iconSm)}
              {FINDINGS.title}
            </h4>
            <div className={styles.segTabs} role="tablist" aria-label={FINDINGS.title}>
              {FINDINGS.cards.map((c, i) => (
                <span
                  key={c.title}
                  role="tab"
                  tabIndex={0}
                  aria-selected={seg === i}
                  className={`${styles.segTab} ${seg === i ? styles.segTabOn : ''}`}
                  onClick={() => setSeg(i)}
                  onKeyDown={pickKey(i)}
                >
                  <i className={`${styles.organDot} ${styles[`tone_${c.tone}`]}`} />
                  {c.title}
                  {abnormal(c) && <b className={styles.abTag}>{MAP.abnormal}</b>}
                </span>
              ))}
            </div>
            <div className={`${styles.subCard} ${styles[`left_${FINDINGS.cards[seg].tone}`]}`}>
              <h4 className={styles.subHead}>
                <i className={`${styles.organDot} ${styles[`tone_${FINDINGS.cards[seg].tone}`]}`} />
                {FINDINGS.cards[seg].title}
              </h4>
              <div className={styles.subBody}>{grid(FINDINGS.cards[seg].fields)}</div>
            </div>
          </>,
          FINDINGS.tag,
        )}

        {section(POLYPS.title, POLYPS.icon, rowTable(POLYPS, polyps, setPolyps))}

        {section(
          BIOPSY.title,
          BIOPSY.icon,
          <>
            {grid(BIOPSY.fields)}
            {rowTable(BIOPSY, specimens, setSpecimens)}
            <hr className={styles.divider} />
            {grid(BIOPSY.after)}
          </>,
        )}

        {SECTIONS_2.map((s) => (
          <div key={s.key}>{section(s.title, s.icon, grid(s.fields))}</div>
        ))}

        {section(
          IMAGES.title,
          IMAGES.icon,
          <div className={styles.uploads}>
            {images.map((img, i) => (
              <div key={i} className={styles.uploadWrap}>
                <label className={styles.upload}>
                  <input type="file" accept="image/*" hidden onChange={(e) => pickImage(i, e.target.files[0])} />
                  {img ? <img src={img} alt={fill(IMAGES.slot, { n: i + 1 })} className={styles.uploadImg} /> : icon('upload', styles.uploadIcon)}
                  <strong>{fill(IMAGES.slot, { n: i + 1 })}</strong>
                  <small>{img ? IMAGES.change : IMAGES.hints[i]}</small>
                </label>
                {img && (
                  <button type="button" className={styles.removeImg} onClick={() => removeImage(i)}>
                    {icon('close', styles.iconXs)}
                    {IMAGES.remove}
                  </button>
                )}
              </div>
            ))}
          </div>,
          IMAGES.tag,
        )}
      </fieldset>

      {/* ---------- Team & finalization ---------- */}
      {section(
        TEAM.title,
        TEAM.icon,
        <>
          <fieldset className={styles.formSet} disabled={locked}>
            {grid(TEAM.fields)}
          </fieldset>
          <div className={styles.finalRow}>
            <div className={styles.subCard}>
              <h4 className={styles.cardTitle}>
                {icon('sign', styles.iconSm)}
                {TEAM.signTitle}
              </h4>
              {form.colonoscopist ? <p className={styles.signName}>{form.colonoscopist}</p> : <p className={styles.noSign}>{TEAM.noSign}</p>}
            </div>
            <div className={`${styles.subCard} ${locked ? styles.lockedCard : ''}`}>
              <h4 className={styles.cardTitle}>
                {icon('checkCircle', styles.iconSm)}
                {TEAM.finalTitle}
              </h4>
              <label className={styles.switchRow}>
                <input
                  type="checkbox"
                  className={styles.switch}
                  checked={locked}
                  onChange={(e) => {
                    setLocked(e.target.checked)
                    changed()
                  }}
                />
                {TEAM.lock}
              </label>
              <small className={styles.lockNote}>{TEAM.lockNote}</small>
            </div>
          </div>
        </>,
      )}

      {/* ---------- Sticky dark action dock ---------- */}
      <div className={styles.dock}>
        {locked && (
          <span className={styles.lockTag}>
            {icon('checkCircle', styles.iconXs)}
            {TEAM.lockedTag}
          </span>
        )}
        <button type="button" className={`${styles.btn} ${styles.btnLight}`} onClick={() => (locked ? setAlert(MSG.locked) : clearAll())}>
          {icon('undo', styles.iconSm)}
          {TEAM.reset}
        </button>
        <button type="button" className={`${styles.btn} ${styles.btnCoral}`} onClick={openPreview}>
          {icon('preview', styles.iconSm)}
          {TEAM.preview}
        </button>
        <button type="button" className={`${styles.btn} ${styles.btnSlate}`} onClick={saveReport}>
          {icon('save', styles.iconSm)}
          {TEAM.save}
        </button>
      </div>

      {/* ---------- Select Patient popup ---------- */}
      {picker && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true">
            {modalHead(PICKER.title, 'users', () => setPicker(false))}
            <div className={styles.modalBody}>
              <div className={styles.pickRow}>
                <label className={styles.field}>
                  <span className={styles.label}>{PICKER.type}</span>
                  <select className={styles.input} value={search.type} onChange={(e) => setSearch({ ...search, type: e.target.value })}>
                    {PICKER.types.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className={`${styles.field} ${styles.wide}`}>
                  <span className={styles.label}>{PICKER.search}</span>
                  <input
                    className={styles.input}
                    placeholder={PICKER.hint}
                    value={search.q}
                    onChange={(e) => setSearch({ ...search, q: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && setApplied(search)}
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{PICKER.from}</span>
                  <input type="date" className={styles.input} value={search.from} onChange={(e) => setSearch({ ...search, from: e.target.value })} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{PICKER.to}</span>
                  <input type="date" className={styles.input} value={search.to} onChange={(e) => setSearch({ ...search, to: e.target.value })} />
                </label>
                <button type="button" className={`${styles.btn} ${styles.btnNavy} ${styles.wide}`} onClick={() => setApplied(search)}>
                  {icon('search', styles.iconSm)}
                  {PICKER.button}
                </button>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {PICKER.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visits.length === 0 ? (
                      <tr>
                        <td colSpan={PICKER.columns.length} className={styles.emptyCell}>{PICKER.empty}</td>
                      </tr>
                    ) : (
                      visits.map((v) => (
                        <tr key={v.visit} className={`${styles.tr} ${patient?.visit === v.visit ? styles.on : ''}`}>
                          <td className={styles.tdRow}>{v.mr}</td>
                          <td className={styles.tdRow}>{v.visit}</td>
                          <td className={styles.tdRow}>{v.name}</td>
                          <td className={styles.tdRow}>{v.age}</td>
                          <td className={styles.tdRow}>{v.gender}</td>
                          <td className={`${styles.tdRow} ${styles.num}`}>
                            <button type="button" className={styles.selectBtn} onClick={() => selectPatient(v)}>
                              {icon('check', styles.iconSm)}
                              {PICKER.select}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Report preview popup ---------- */}
      {preview && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true">
            {modalHead(PREVIEW.title, 'preview', () => setPreview(false))}
            <div className={styles.modalBody}>
              <div className={`${styles.sheet} printArea`}>
                <div className={styles.sheetHead}>
                  <span>{PREVIEW.eyebrow}</span>
                  <h2>{PREVIEW.title.toUpperCase()}</h2>
                  <small>{form.reportStatus}</small>
                </div>
                <div className={styles.sheetGrid}>
                  {PREVIEW.patient.map((p) => (
                    <div key={p.key} className={styles.sheetCell}>
                      <span>{p.label}</span>
                      <strong>{p.key === 'ageSex' ? `${patient.age} / ${patient.gender}` : patient[p.key]}</strong>
                    </div>
                  ))}
                </div>
                {previewGroups.map((g) => (
                  <div key={g.title}>
                    <h3 className={styles.sheetTitle}>{g.title}</h3>
                    <div className={styles.sheetGrid}>
                      {g.fields.map((f) => (
                        <div key={f.key} className={styles.sheetCell} style={{ gridColumn: f.type === 'textarea' ? '1 / -1' : undefined }}>
                          <span>{f.label}</span>
                          <strong>{show(f)}</strong>
                        </div>
                      ))}
                      {g.title === BOSTON.title && (
                        <div className={styles.sheetCell}>
                          <span>{BOSTON.total}</span>
                          <strong>{`${bbpsTotal} / ${BOSTON.max}`}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {previewTables
                  .filter((t) => t.rows.length > 0)
                  .map((t) => (
                    <div key={t.title}>
                      <h3 className={styles.sheetTitle}>{t.title}</h3>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th className={styles.th}>#</th>
                            {t.columns.map((c) => (
                              <th key={c.key} className={styles.th}>{c.label}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {t.rows.map((r, i) => (
                            <tr key={i}>
                              <td className={styles.tdRow}>{i + 1}</td>
                              {t.columns.map((c) => (
                                <td key={c.key} className={styles.tdRow}>{r[c.key] || '-'}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                {images.some(Boolean) && (
                  <>
                    <h3 className={styles.sheetTitle}>{PREVIEW.images}</h3>
                    <div className={styles.sheetImages}>
                      {images.filter(Boolean).map((img, i) => (
                        <img key={i} src={img} alt={fill(IMAGES.slot, { n: i + 1 })} />
                      ))}
                    </div>
                  </>
                )}
                <div className={styles.signs}>
                  {[form.colonoscopist, form.assistant, form.nurse].map((name, i) => (
                    <div key={PREVIEW.signs[i]} className={styles.sign}>
                      <strong>{name || '-'}</strong>
                      <small>{PREVIEW.signs[i]}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.modalFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnDashed}`} onClick={() => setPreview(false)}>
                {icon('close', styles.iconSm)}
                {PREVIEW.close}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => window.print()}>
                {icon('printer', styles.iconSm)}
                {PREVIEW.print}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={styles.okBtn} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast} role="status">
          {icon('checkCircle', styles.toastIcon)}
          {toast}
        </div>
      )}
    </div>
  )
}

export default Colonoscopy
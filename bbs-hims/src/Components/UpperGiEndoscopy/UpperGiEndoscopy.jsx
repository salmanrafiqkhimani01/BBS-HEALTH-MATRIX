import { useState } from 'react'
import styles from './UpperGiEndoscopy.module.css'
import {
  PAGE, COUNTERS, ECG, PATIENT_CARD, SECTIONS, FINDINGS, BIOPSY, EMPTY_SPECIMEN, SECTIONS_2, IMAGES, TEAM,
  NAV, PICKER, VISITS, HISTORY, PREVIEW, ALERT, MSG, STORE, ICONS,
} from './UpperGiEndoscopyData'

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
  ...FINDINGS.cards.flatMap((c) => c.fields),
  ...BIOPSY.fields,
  ...BIOPSY.after,
  ...SECTIONS_2.flatMap((s) => s.fields),
  ...TEAM.fields,
]

const emptyForm = () =>
  ALL_FIELDS.reduce((acc, f) => {
    if (f.today) acc[f.key] = todayIso()
    else if (f.type === 'check') acc[f.key] = false
    else if (f.type === 'select' && !f.empty) acc[f.key] = f.options[0]
    else acc[f.key] = ''
    return acc
  }, {})

const emptyImages = () => Array.from({ length: IMAGES.count }, () => null)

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

/* Upper GI Endoscopy */
const UpperGiEndoscopy = () => {
  const [patient, setPatient] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [specimens, setSpecimens] = useState([{ ...EMPTY_SPECIMEN }])
  const [images, setImages] = useState(emptyImages)
  const [locked, setLocked] = useState(false)
  const [savedId, setSavedId] = useState(null)
  const [reportId, setReportId] = useState(null)
  const [reports, setReports] = useState(readReports)
  const [picker, setPicker] = useState(false)
  const [search, setSearch] = useState({ type: PICKER.types[0], q: '', from: monthStart(), to: todayIso() })
  const [applied, setApplied] = useState(search)
  const [history, setHistory] = useState(false)
  const [preview, setPreview] = useState(false)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState('')
  const [active, setActive] = useState(1)

  const today = todayIso()
  const counts = {
    today: reports.filter((r) => r.form.date === today).length,
    month: reports.filter((r) => r.form.date.slice(0, 7) === today.slice(0, 7)).length,
    year: reports.filter((r) => r.form.date.slice(0, 4) === today.slice(0, 4)).length,
  }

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

  /* ---------- Specimens ---------- */
  const setSpecimen = (i, key, value) => {
    setSpecimens((prev) => prev.map((s, n) => (n === i ? { ...s, [key]: value } : s)))
    changed()
  }

  const addSpecimen = () => {
    setSpecimens((prev) => [...prev, { ...EMPTY_SPECIMEN }])
    changed()
  }

  const removeSpecimen = (i) => {
    setSpecimens((prev) => (prev.length === 1 ? [{ ...EMPTY_SPECIMEN }] : prev.filter((_, n) => n !== i)))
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
    setSpecimens([{ ...EMPTY_SPECIMEN }])
    setImages(emptyImages())
    setLocked(false)
    setSavedId(null)
    setReportId(null)
    showToast(MSG.cleared)
  }

  const store = (status) => {
    const id = reportId || `EN-${Date.now()}`
    const record = { id, patient, form: { ...form, reportStatus: status || form.reportStatus }, specimens, images, locked, savedAt: new Date().toISOString() }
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

  const loadReport = (r) => {
    setPatient(r.patient)
    setForm({ ...emptyForm(), ...r.form })
    setSpecimens(r.specimens.length ? r.specimens : [{ ...EMPTY_SPECIMEN }])
    setImages(r.images || emptyImages())
    setLocked(r.locked)
    setReportId(r.id)
    setSavedId(r.id)
    setHistory(false)
    showToast(MSG.loaded)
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

  /* Numbered section card (the id lets the left menu jump to it) */
  const section = (n, title, iconName, children, tag) => (
    <section id={`endo-sec-${n}`} className={styles.section}>
      <div className={styles.sectionHead}>
        <span className={styles.secNo}>{n}</span>
        {icon(iconName, styles.secIcon)}
        <span className={styles.secTitle}>{title}</span>
        {tag && <small className={styles.headTag}>{tag}</small>}
      </div>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  )

  /* ---------- Left menu: the 9 sections in screen order ---------- */
  const blank = emptyForm()
  const filled = (fields) => fields.some((f) => !f.today && form[f.key] !== blank[f.key])
  const navItems = [
    ...SECTIONS.map((s) => ({ title: s.title, done: filled(s.fields) })),
    { title: FINDINGS.title, done: filled(FINDINGS.cards.flatMap((c) => c.fields)) },
    { title: BIOPSY.title, done: filled([...BIOPSY.fields, ...BIOPSY.after]) || specimens.some((sp) => BIOPSY.specimenKeys.some((k) => sp[k].trim())) },
    ...SECTIONS_2.map((s) => ({ title: s.title, done: filled(s.fields) })),
    { title: IMAGES.title, done: images.some(Boolean) },
    { title: TEAM.title, done: filled(TEAM.fields) || locked },
  ]

  const goTo = (n) => {
    setActive(n)
    document.getElementById(`endo-sec-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const grid = (fields) => <div className={styles.grid}>{fields.map(field)}</div>

  const modalHead = (title, iconName, onClose) => (
    <div className={styles.modalHead}>
      <span className={styles.modalIcon}>{icon(iconName)}</span>
      <h3>{title}</h3>
      <button type="button" className={styles.xBtn} onClick={onClose} aria-label={HISTORY.close}>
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
    ...FINDINGS.cards.map((c) => ({ title: c.title, fields: c.fields })),
    { title: BIOPSY.title, fields: [...BIOPSY.fields, ...BIOPSY.after] },
    ...SECTIONS_2.map((s) => ({ title: s.title, fields: s.fields })),
  ]

  const usedSpecimens = specimens.filter((s) => BIOPSY.specimenKeys.some((k) => s[k].trim()))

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

      <div className={styles.layout}>
        {/* ---------- Dark left rail: patient + section menu + buttons ---------- */}
        <aside className={styles.rail}>
          <div className={styles.patientCard}>
            <small>{PATIENT_CARD.label}</small>
            <strong>{patient ? patient.name : PATIENT_CARD.none}</strong>
            <div className={styles.chips}>
              <span className={styles.chip}>{icon('card', styles.iconXs)}<b>{PATIENT_CARD.mr}</b> {patient ? patient.mr : '-'}</span>
              <span className={styles.chip}>{icon('visit', styles.iconXs)}<b>{PATIENT_CARD.visit}</b> {patient ? patient.visit : '-'}</span>
              <span className={styles.chip}>{icon('gender', styles.iconXs)}{patient ? patient.gender : '-'}</span>
              <span className={styles.chip}>{icon('cake', styles.iconXs)}{patient ? patient.age : '-'}</span>
            </div>
            <button type="button" className={`${styles.btn} ${styles.btnCoral} ${styles.full}`} onClick={() => setPicker(true)}>
              {icon('search', styles.iconSm)}
              {PATIENT_CARD.select}
            </button>
          </div>

          <h3 className={styles.railTitle}>{NAV.title}</h3>
          <nav className={styles.nav}>
            {navItems.map((item, i) => (
              <button
                key={item.title}
                type="button"
                className={`${styles.navItem} ${active === i + 1 ? styles.navOn : ''}`}
                aria-current={active === i + 1 ? 'step' : undefined}
                onClick={() => goTo(i + 1)}
              >
                <span className={`${styles.navNo} ${item.done ? styles.navDone : ''} ${active === i + 1 ? styles.navNoOn : ''}`}>
                  {item.done ? icon('check', styles.iconXs) : i + 1}
                </span>
                {item.title}
              </button>
            ))}
          </nav>

          <div className={styles.railBtns}>
            <button type="button" className={`${styles.btn} ${styles.btnSlate}`} onClick={clearAll}>
              {icon('undo', styles.iconSm)}
              {PAGE.clear}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnSlate}`} onClick={() => setHistory(true)}>
              {icon('history', styles.iconSm)}
              {PAGE.history}
            </button>
          </div>
          <button type="button" className={`${styles.btn} ${styles.btnCream} ${styles.full}`} onClick={saveDraft}>
            {icon('save', styles.iconSm)}
            {PAGE.saveDraft}
          </button>
        </aside>

        <div className={styles.main}>
          {/* ---------- Breadcrumb ---------- */}
          <p className={styles.crumbs}>
            {PAGE.crumbs.map((c, i) => (
              <span key={c} className={i === PAGE.crumbs.length - 1 ? styles.crumbOn : ''}>
                {i > 0 && <i>/</i>}
                {c}
              </span>
            ))}
          </p>

          {/* ---------- Form (locked report cannot be edited) ---------- */}
          <fieldset className={styles.formSet} disabled={locked}>
            {SECTIONS.map((s, i) => (
              <div key={s.key}>{section(i + 1, s.title, s.icon, grid(s.fields))}</div>
            ))}

            {section(
              4,
              FINDINGS.title,
              FINDINGS.icon,
              <div className={styles.findings}>
                {FINDINGS.cards.map((c) => (
                  <div key={c.title} className={styles.subCard}>
                    <h4 className={styles.subHead}>
                      <span className={`${styles.organDot} ${styles[`tone_${c.tone}`]}`} />
                      {c.title}
                    </h4>
                    <div className={styles.subBody}>{grid(c.fields)}</div>
                  </div>
                ))}
              </div>,
              FINDINGS.tag,
            )}

            {section(
              5,
              BIOPSY.title,
              BIOPSY.icon,
              <>
                {grid(BIOPSY.fields)}
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        {BIOPSY.columns.map((c) => (
                          <th key={c} className={styles.th}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {specimens.map((sp, i) => (
                        <tr key={i}>
                          <td className={`${styles.td} ${styles.num}`}>{i + 1}</td>
                          {BIOPSY.specimenKeys.map((k) => (
                            <td key={k} className={styles.td}>
                              <input className={styles.input} value={sp[k]} aria-label={k} onChange={(e) => setSpecimen(i, k, e.target.value)} />
                            </td>
                          ))}
                          <td className={`${styles.td} ${styles.num}`}>
                            <button type="button" className={styles.trashBtn} onClick={() => removeSpecimen(i)} aria-label={BIOPSY.removeLabel}>
                              {icon('trash', styles.iconSm)}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button type="button" className={`${styles.btn} ${styles.btnNavy} ${styles.addBtn}`} onClick={addSpecimen}>
                  {icon('plus', styles.iconSm)}
                  {BIOPSY.add}
                </button>
                <hr className={styles.divider} />
                {grid(BIOPSY.after)}
              </>,
            )}

            {SECTIONS_2.map((s, i) => (
              <div key={s.key}>{section(6 + i, s.title, s.icon, grid(s.fields))}</div>
            ))}

            {section(
              8,
              IMAGES.title,
              IMAGES.icon,
              <div className={styles.uploads}>
                {images.map((img, i) => (
                  <div key={i} className={styles.uploadWrap}>
                    <label className={styles.upload}>
                      <input type="file" accept="image/*" hidden onChange={(e) => pickImage(i, e.target.files[0])} />
                      {img ? (
                        <img src={img} alt={fill(IMAGES.slot, { n: i + 1 })} className={styles.uploadImg} />
                      ) : (
                        icon('upload', styles.uploadIcon)
                      )}
                      <strong>{fill(IMAGES.slot, { n: i + 1 })}</strong>
                      <small>{img ? IMAGES.change : IMAGES.hint}</small>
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
            )}
          </fieldset>

          {/* ---------- Team & finalization ---------- */}
          {section(
            9,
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
                  {form.endoscopist ? <p className={styles.signName}>{form.endoscopist}</p> : <p className={styles.noSign}>{TEAM.noSign}</p>}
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
                {NAV.locked}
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
        </div>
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

      {/* ---------- History popup ---------- */}
      {history && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true">
            {modalHead(HISTORY.title, 'history', () => setHistory(false))}
            <div className={styles.modalBody}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {HISTORY.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reports.length === 0 ? (
                      <tr>
                        <td colSpan={HISTORY.columns.length} className={styles.emptyCell}>{HISTORY.empty}</td>
                      </tr>
                    ) : (
                      reports.map((r) => (
                        <tr key={r.id} className={styles.tr}>
                          <td className={styles.tdRow}>{showDate(r.form.date)}</td>
                          <td className={styles.tdRow}>{r.patient.mr}</td>
                          <td className={styles.tdRow}>{r.patient.visit}</td>
                          <td className={styles.tdRow}>{r.patient.name}</td>
                          <td className={styles.tdRow}>{r.form.procType}</td>
                          <td className={styles.tdRow}>{r.form.endoscopist || '-'}</td>
                          <td className={styles.tdRow}>
                            <span className={`${styles.status} ${r.form.reportStatus === 'Draft' ? styles.statusDraft : ''}`}>{r.form.reportStatus}</span>
                          </td>
                          <td className={`${styles.tdRow} ${styles.num}`}>
                            <button type="button" className={styles.selectBtn} onClick={() => loadReport(r)}>
                              {icon('check', styles.iconSm)}
                              {HISTORY.load}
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
                    </div>
                  </div>
                ))}
                {usedSpecimens.length > 0 && (
                  <>
                    <h3 className={styles.sheetTitle}>{PREVIEW.specimens}</h3>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          {BIOPSY.columns.slice(0, 5).map((c) => (
                            <th key={c} className={styles.th}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {usedSpecimens.map((s, i) => (
                          <tr key={i}>
                            <td className={styles.tdRow}>{i + 1}</td>
                            {BIOPSY.specimenKeys.map((k) => (
                              <td key={k} className={styles.tdRow}>{s[k] || '-'}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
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
                  {[form.endoscopist, form.assistant, form.nurse].map((name, i) => (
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

export default UpperGiEndoscopy
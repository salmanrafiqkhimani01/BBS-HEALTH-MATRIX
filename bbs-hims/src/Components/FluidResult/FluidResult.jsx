import { useState } from 'react'
import styles from './FluidResult.module.css'
import { PAGE, COUNTERS, ECG, FORM, FLUID_TYPES, PARAMS, GROUPS, ALERT, MSG, STORE, SAMPLES, ICONS } from './FluidResultData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowLocal = () => {
  const d = new Date()
  return `${todayIso()}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

const writeStore = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const blankForm = { lab: '', fluidType: FLUID_TYPES[0], specimen: '', color: '', appearance: '', clot: '', impression: '' }

/* Fluid Examination Result */
const FluidResult = () => {
  const [saved, setSaved] = useState(readStore)
  const [form, setForm] = useState(blankForm)
  const [sample, setSample] = useState(null)
  const [finals, setFinals] = useState({})
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const popup = (m, v = {}) => setAlert({ title: m.title, text: fill(m.text, v) })
  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const params = PARAMS[form.fluidType] || []
  const machine = sample?.machine || {}

  const today = todayIso()
  const done = Object.values(saved)
  const counts = {
    today: done.filter((r) => r.at.slice(0, 10) === today).length,
    month: done.filter((r) => r.at.slice(0, 7) === today.slice(0, 7)).length,
    year: done.filter((r) => r.at.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Enter on LAB No loads the sample (and any saved result) */
  const loadLab = () => {
    const lab = form.lab.trim()
    if (!lab) return popup(MSG.labNo)
    const s = SAMPLES.find((x) => x.lab === lab || x.lab.replace(/-/g, '') === lab.replace(/-/g, ''))
    if (!s) return popup(MSG.notFound, { lab })
    const old = saved[s.lab]
    setSample(s)
    setForm(old ? { ...blankForm, ...old.form } : { ...blankForm, lab: s.lab, fluidType: s.fluidType, specimen: s.specimen })
    /* Final result starts as the machine result */
    setFinals(old ? old.finals : { ...s.machine })
    showToast(fill(MSG.loaded, { lab: s.lab }), 'info')
  }

  const saveResult = () => {
    const lab = form.lab.trim()
    if (!lab) return popup(MSG.labNo)
    const hasResult = params.some((p) => (finals[p.code] || '').trim()) || form.color.trim() || form.appearance.trim() || form.clot.trim()
    if (!hasResult) return popup(MSG.empty)
    const next = { ...saved, [lab]: { form: { ...form, lab }, finals, at: nowLocal() } }
    writeStore(next)
    setSaved(next)
    showToast(fill(MSG.saved, { lab }))
  }

  const clearAll = () => {
    setForm(blankForm)
    setSample(null)
    setFinals({})
    showToast(MSG.cleared, 'info')
  }

  /* Dark field for the sample panel */
  const field = (label, control) => (
    <label className={styles.field}>
      <span className={styles.labelDark}>{label}</span>
      {control}
    </label>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'info' ? 'info' : 'checkCircle', styles.toastIcon)}
          {toast.msg}
        </div>
      )}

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

      <p className={styles.subtitle}>{PAGE.subtitle}</p>

      <div className={styles.layout}>
        {/* ---------- Dark sample panel ---------- */}
        <aside className={styles.side}>
          <div className={styles.sideHead}>
            <span className={styles.sideIcon}>{icon('drop', styles.icon)}</span>
            <div className={styles.sideText}>
              <h2>{FORM.sample}</h2>
              <small>{FORM.sampleSub}</small>
            </div>
          </div>

          {sample && (
            <span className={styles.patient}>
              {icon('user', styles.iconXs)}
              {fill(FORM.patient, { patient: sample.patient, ageSex: sample.ageSex, mr: sample.mr })}
            </span>
          )}

          {field(
            FORM.labNo,
            <span className={styles.searchBox}>
              <input
                className={styles.searchInput}
                value={form.lab}
                placeholder={FORM.labNoHint}
                onChange={(e) => setF('lab', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    loadLab()
                  }
                }}
              />
              <button type="button" className={styles.searchBtn} aria-label={FORM.load} title={FORM.load} onClick={loadLab}>
                {icon('search', styles.icon)}
              </button>
            </span>,
          )}
          {field(
            FORM.fluidType,
            <select className={styles.input} value={form.fluidType} onChange={(e) => setF('fluidType', e.target.value)}>
              {FLUID_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>,
          )}
          {field(FORM.specimen, <input className={styles.input} value={form.specimen} onChange={(e) => setF('specimen', e.target.value)} />)}

          <div className={styles.physical}>
            <h3 className={styles.section}>{FORM.physical}</h3>
            {field(FORM.color, <input className={styles.input} value={form.color} placeholder={FORM.color} onChange={(e) => setF('color', e.target.value)} />)}
            {field(FORM.appearance, <input className={styles.input} value={form.appearance} placeholder={FORM.appearance} onChange={(e) => setF('appearance', e.target.value)} />)}
            {field(FORM.clot, <input className={styles.input} value={form.clot} placeholder={FORM.clot} onChange={(e) => setF('clot', e.target.value)} />)}
          </div>
        </aside>

        {/* ---------- Chemistry / Microscopy ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('flask', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{FORM.chemistry}</h2>
            <span className={styles.paramCount}>{fill(FORM.paramCount, { n: params.length })}</span>
          </div>

          <div className={styles.cardBody}>
            {params.length === 0 ? (
              <p className={styles.empty}>{FORM.noParams}</p>
            ) : (
              <div className={styles.paramGrid}>
                {params.map((p) => {
                  const group = GROUPS[p.code] || 'CHEM'
                  return (
                    <div key={p.code} className={styles.paramCard}>
                      <div className={styles.paramTop}>
                        <strong className={styles.paramName}>{p.name}</strong>
                        <span className={`${styles.tag} ${group === 'CELLS' ? styles.tagCells : styles.tagChem}`}>{group}</span>
                      </div>
                      <div className={styles.paramMid}>
                        <label className={styles.finalField}>
                          <span className={styles.label}>{FORM.columns[2]}</span>
                          <input className={`${styles.input} ${styles.finalInput}`} value={finals[p.code] ?? ''} aria-label={p.name} onChange={(e) => setFinals((f) => ({ ...f, [p.code]: e.target.value }))} />
                        </label>
                        <div className={styles.unitBox}>
                          <span className={styles.label}>{FORM.columns[3]}</span>
                          <strong>{p.unit || '—'}</strong>
                        </div>
                      </div>
                      <div className={styles.paramFoot}>
                        <span>
                          {FORM.machine} <b>{machine[p.code] ?? '—'}</b>
                        </span>
                        <span>
                          {FORM.ref} <b>{p.ref}</b>
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <label className={styles.impression}>
              <span className={styles.label}>{FORM.impression}</span>
              <textarea className={`${styles.input} ${styles.textarea}`} value={form.impression} placeholder={FORM.impression} onChange={(e) => setF('impression', e.target.value)} />
            </label>
          </div>

          {/* ---------- Dark action bar ---------- */}
          <div className={styles.actions}>
            <button type="button" className={`${styles.btn} ${styles.btnLight}`} onClick={clearAll}>
              {icon('eraser', styles.iconSm)}
              {FORM.clear}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveResult}>
              {icon('save', styles.iconSm)}
              {FORM.save}
            </button>
          </div>
        </section>
      </div>

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={styles.overlay} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default FluidResult
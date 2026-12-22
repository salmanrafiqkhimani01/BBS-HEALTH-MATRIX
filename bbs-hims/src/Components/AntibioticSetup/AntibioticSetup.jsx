import { useState } from 'react'
import styles from './AntibioticSetup.module.css'
import { PAGE, COUNTERS, ECG, FORM, FIELDS, STATUSES, DIRECTORY, CLASS_TONES, ALERT, MSG, STORE, SEED, ICONS } from './AntibioticSetupData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */

const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : SEED
  } catch {
    return SEED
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

/* Next code: AB-0008 */
const nextCode = (list) => `AB-${String(list.reduce((m, a) => Math.max(m, Number(a.code.slice(3)) || 0), 0) + 1).padStart(4, '0')}`

const blankForm = { code: '', name: '', short: '', drugClass: '', potency: '', micUnit: 'µg/mL', order: '0', status: STATUSES[0] }

/* Antibiotic Setup */
const AntibioticSetup = () => {
  const [list, setList] = useState(readStore)
  const [form, setForm] = useState(blankForm)
  const [editCode, setEditCode] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  /* Sorted by display order, then name */
  const rows = [...list].sort((a, b) => Number(a.order) - Number(b.order) || a.name.localeCompare(b.name))

  /* Header counters: antibiotics added (by created date) */
  const today = todayIso()
  const counts = {
    today: list.filter((a) => (a.createdAt || '').slice(0, 10) === today).length,
    month: list.filter((a) => (a.createdAt || '').slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((a) => (a.createdAt || '').slice(0, 4) === today.slice(0, 4)).length,
  }

  const clearForm = () => {
    setForm(blankForm)
    setEditCode(null)
  }

  const saveAntibiotic = () => {
    const name = form.name.trim()
    if (!name) return setAlert(MSG.name)
    if (list.some((a) => a.code !== editCode && a.name.toLowerCase() === name.toLowerCase())) return setAlert({ title: MSG.duplicate.title, text: fill(MSG.duplicate.text, { name }) })
    const code = editCode || nextCode(list)
    const record = { ...form, code, name, createdAt: form.createdAt || today, short: form.short.trim().toUpperCase(), drugClass: form.drugClass.trim(), potency: form.potency.trim(), micUnit: form.micUnit.trim(), order: form.order || '0' }

    const next = editCode ? list.map((a) => (a.code === editCode ? record : a)) : [...list, record]
    writeStore(next)
    setList(next)
    showToast(fill(editCode ? MSG.updated : MSG.saved, { code }))
    clearForm()
  }

  const editRow = (a) => {
    setForm({ ...blankForm, ...a })
    setEditCode(a.code)
    showToast(fill(MSG.loaded, { code: a.code }), 'info')
  }

  /* Colour of the drug class chip */
  const classTone = (c) => CLASS_TONES[c] || 'stone'

  const control = (f) => {
    if (f.type === 'auto') return <input className={`${styles.input} ${styles.readOnly}`} value={editCode || ''} placeholder={f.hint} readOnly />
    if (f.type === 'select')
      return (
        <select className={styles.input} value={form[f.key]} onChange={(e) => setF(f.key, e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      )
    return <input type={f.type === 'number' ? 'number' : 'text'} className={styles.input} value={form[f.key]} placeholder={f.hint} onChange={(e) => setF(f.key, e.target.value)} />
  }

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

      {/* ---------- Subtitle + tag ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <span className={styles.tag}>
          {icon('shield', styles.iconXs)}
          {PAGE.tag}
        </span>
      </div>

      <div className={styles.layout}>
        {/* ---------- Dark antibiotic master panel ---------- */}
        <section className={styles.side}>
          <div className={styles.sideHead}>
            <span className={styles.sideBadge}>{FORM.badge}</span>
            <div className={styles.sideText}>
              <h2>{FORM.title}</h2>
              <small>{FORM.sub}</small>
            </div>
            <span className={`${styles.pill} ${editCode ? styles.pillEdit : ''}`}>{editCode ? FORM.editMode : FORM.newEntry}</span>
          </div>

          <div className={styles.grid2}>
            {FIELDS.map((f) => (
              <label key={f.key} className={styles.field}>
                <span className={styles.label}>
                  {icon(f.icon, styles.iconXs)}
                  {f.label}
                  {f.required && <b className={styles.req}>*</b>}
                </span>
                {control(f)}
                <small className={styles.help}>{f.help}</small>
              </label>
            ))}
          </div>

          <div className={styles.actions}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveAntibiotic}>
              {icon('save', styles.iconSm)}
              {editCode ? FORM.update : FORM.save}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnSlate}`} onClick={clearForm}>
              {icon('undo', styles.iconSm)}
              {FORM.clear}
            </button>
          </div>

          <p className={styles.note}>
            {icon('info', styles.iconXs)}
            {FORM.note}
          </p>
        </section>

        {/* ---------- Directory as cards ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>
                {icon('list', styles.iconSm)}
                {DIRECTORY.title}
              </h2>
              <small>{DIRECTORY.sub}</small>
            </div>
            <span className={styles.count}>{fill(DIRECTORY.records, { n: list.length })}</span>
          </div>

          <div className={styles.cardBody}>
            <p className={styles.noteSm}>
              {icon('shield', styles.iconXs)}
              {DIRECTORY.note}
            </p>

            {rows.length === 0 ? (
              <p className={styles.empty}>{DIRECTORY.empty}</p>
            ) : (
              /* Scroll box: long lists scroll inside the card */
              <div className={styles.listScroll}>
                {rows.map((a) => (
                  <article key={a.code} className={`${styles.abx} ${a.code === editCode ? styles.abxOn : ''}`}>
                    <div className={styles.abxTop}>
                      <span className={styles.shortTile}>{a.short || '—'}</span>
                      <div className={styles.abxName}>
                        <strong title={a.name}>{a.name}</strong>
                        <code>{a.code}</code>
                      </div>
                      <span className={`${styles.status} ${a.status === 'Active' ? styles.active : styles.inactive}`}>{a.status}</span>
                    </div>

                    {a.drugClass && (
                      <span className={`${styles.classChip} ${styles[`class_${classTone(a.drugClass)}`]}`} title={a.drugClass}>
                        {a.drugClass}
                      </span>
                    )}

                    <div className={styles.abxFoot}>
                      <span>
                        {DIRECTORY.potency} <b>{a.potency || '—'}</b>
                      </span>
                      <span>
                        {DIRECTORY.mic} <b>{a.micUnit || '—'}</b>
                      </span>
                      <button type="button" className={styles.smallBtn} onClick={() => editRow(a)}>
                        {icon('edit', styles.iconXs)}
                        {DIRECTORY.edit}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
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

export default AntibioticSetup
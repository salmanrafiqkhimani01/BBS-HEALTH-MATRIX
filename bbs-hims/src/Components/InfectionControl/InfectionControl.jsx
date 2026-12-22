import { useEffect, useRef, useState } from 'react'
import styles from './InfectionControl.module.css'
import { PAGE, COUNTERS, ECG, FORM, TABS, ALERTS, STORE, ALERT_LIST, ICONS } from './InfectionControlData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Every field starts with the first option (selects) or empty */
const blankForm = () => {
  const form = {}
  TABS.forEach((t) =>
    (t.fields || []).forEach((f) => {
      form[f.key] = f.options ? f.options[0] : ''
    }),
  )
  return form
}

/* Read a saved list from the browser (fallback if missing or blocked) */
const readList = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return Array.isArray(v) ? v : fallback
  } catch {
    return fallback
  }
}

const writeList = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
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

/* Infection Control & Biosecurity (Wards > Ward Services > Infection Control) */
const InfectionControl = () => {
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(blankForm)
  const [list, setList] = useState(() => readList(STORE, []))
  const [toast, setToast] = useState(null)
  const saveRef = useRef(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Header counters: saved surveillance logs (by date) */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const current = TABS.find((t) => t.key === tab)

  /* ---------- Save surveillance log (button or F10): saves every tab's values ---------- */
  const save = () => {
    const next = [...readList(STORE, []), { ...form, date: today }]
    writeList(STORE, next)
    setList(next)
    showToast(FORM.saved)
  }

  /* F10 calls the latest save (kept in a ref so the key listener is added once) */
  useEffect(() => {
    saveRef.current = save
  })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F10') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const reset = () => {
    setForm(blankForm())
    showToast(FORM.cleared, 'info')
  }

  const control = (f) => {
    const value = form[f.key]
    if (f.area) return <textarea className={`${styles.input} ${styles.area}`} rows={4} value={value} placeholder={f.ph} onChange={(e) => set(f.key, e.target.value)} />
    if (f.options) {
      return (
        <select className={styles.input} value={value} onChange={(e) => set(f.key, e.target.value)}>
          {f.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )
    }
    return (
      <input
        className={styles.input}
        value={value}
        placeholder={f.ph}
        onChange={(e) => set(f.key, e.target.value)}
      />
    )
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'error' ? 'x' : 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Infection control form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('shield')}</span>
          <h2 className={styles.cardTitle}>{FORM.title}</h2>
          <span className={styles.unitChip}>
            <span className={styles.unitDot} />
            {FORM.live}
          </span>
        </div>

        <div className={styles.tabRow}>
          {TABS.map((t) => (
            <button key={t.key} type="button" className={`${styles.tabBtn} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => setTab(t.key)}>
              {icon(t.icon, styles.iconSm)}
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.cardBody}>
          <div className={styles.section}>
            <h3 className={styles.sectionHead}>
              {icon(current.icon, styles.iconSm)}
              {current.section}
            </h3>

            {current.notice && (
              <div className={`${styles.notice} ${styles[`notice_${current.notice.tone}`]}`}>
                {icon(current.notice.icon, styles.iconSm)}
                {current.notice.text}
              </div>
            )}

            {current.fields && (
              <div className={styles.grid}>
                {current.fields.map((f) => (
                  <label key={f.key} className={`${styles.field} ${styles[`span${f.span}`]}`}>
                    <span className={styles.label}>{f.label}</span>
                    {control(f)}
                  </label>
                ))}
              </div>
            )}

            {current.alerts && (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {ALERTS.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ALERT_LIST.length === 0 ? (
                      <tr>
                        <td colSpan={ALERTS.columns.length} className={styles.emptyCell}>{ALERTS.empty}</td>
                      </tr>
                    ) : (
                      ALERT_LIST.map((a) => (
                        <tr key={a.bed} className={styles.tr}>
                          <td className={`${styles.td} ${styles.strong}`}>{a.patient}</td>
                          <td className={styles.td}>{a.bed}</td>
                          <td className={styles.td}>
                            <span className={`${styles.pill} ${styles.pillRed}`}>{a.flag}</span>
                          </td>
                          <td className={styles.td}>
                            <span className={`${styles.pill} ${styles.pillDark}`}>{a.isolation}</span>
                          </td>
                          <td className={styles.td}>{a.ppe}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={reset}>
            {icon('reset')}
            {FORM.cancel}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
            {icon('save')}
            {FORM.save}
          </button>
        </div>
      </section>
    </div>
  )
}

export default InfectionControl
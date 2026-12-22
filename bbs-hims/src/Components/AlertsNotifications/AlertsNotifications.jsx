import { useEffect, useRef, useState } from 'react'
import styles from './AlertsNotifications.module.css'
import { PAGE, COUNTERS, ECG, FORM, TABS, STORE, ICONS } from './AlertsNotificationsData'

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
    t.fields.forEach((f) => {
      form[f.key] = f.options ? f.options[0] : ''
    }),
  )
  return form
}

/* Broadcast notifications kept in the browser */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Alerts & Notifications (Wards > Ward Services > Alerts Notifications) */
const AlertsNotifications = () => {
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(blankForm)
  const [list, setList] = useState(readList)
  const [toast, setToast] = useState(null)
  const broadcastRef = useRef(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Header counters: broadcast notifications (by date) */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const current = TABS.find((t) => t.key === tab)

  /* ---------- Broadcast (button or F10): saves the open tab's alert ---------- */
  const broadcast = () => {
    const first = current.fields[0]
    if (!first.options && !form[first.key].trim()) {
      showToast(`${FORM.required} ${first.label}`, 'error')
      return
    }
    const values = {}
    current.fields.forEach((f) => {
      values[f.key] = form[f.key]
    })
    const next = [...readList(), { type: current.key, ...values, date: today }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    setForm((f) => {
      const blank = blankForm()
      const reset = { ...f }
      current.fields.forEach((fl) => {
        reset[fl.key] = blank[fl.key]
      })
      return reset
    })
    showToast(FORM.sent.replace('{type}', current.label))
  }

  /* F10 calls the latest broadcast (kept in a ref so the key listener is added once) */
  useEffect(() => {
    broadcastRef.current = broadcast
  })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F10') {
        e.preventDefault()
        broadcastRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const clearLogs = () => {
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
        className={`${styles.input} ${f.alert ? styles.alert : ''}`}
        type={f.type || 'text'}
        inputMode={f.numeric ? 'numeric' : undefined}
        value={value}
        placeholder={f.ph}
        onChange={(e) => set(f.key, f.numeric ? e.target.value.replace(/[^\d.]/g, '') : e.target.value)}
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

      {/* ---------- Alerts form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('bell')}</span>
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
            <h3 className={`${styles.sectionHead} ${current.tone ? styles[`tone_${current.tone}`] : ''}`}>
              {icon(current.icon, styles.iconSm)}
              {current.section}
            </h3>
            <div className={styles.grid}>
              {current.fields.map((f) => (
                <label key={f.key} className={`${styles.field} ${styles[`span${f.span}`]}`}>
                  <span className={styles.label}>{f.label}</span>
                  {control(f)}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={clearLogs}>
            {icon('reset')}
            {FORM.clear}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={broadcast}>
            {icon('send')}
            {FORM.broadcast}
          </button>
        </div>
      </section>
    </div>
  )
}

export default AlertsNotifications
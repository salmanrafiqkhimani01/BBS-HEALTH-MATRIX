import { useState } from 'react'
import styles from './ThalassemiaDashboard.module.css'
import { PAGE, COUNTERS, ECG, DASH, STATS, QUEUE, TONES, PATIENTS, VISITS, ICONS } from './ThalassemiaDashboardData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Coloured label for a queue value (colour picked from TONES) */
const pill = (value) => <span className={`${styles.pill} ${styles[`pill_${TONES[value] || 'navy'}`]}`}>{value}</span>

/* Thalassemia Management Dashboard (Wards > Thalassemia Management > Thalassemia Dashboard) */
const ThalassemiaDashboard = () => {
  const today = todayIso()
  const [date, setDate] = useState(today)
  const [toast, setToast] = useState(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2400)
  }

  /* Visits of the chosen day, emergency patients first */
  const visits = VISITS.filter((v) => v.date === date).sort((a, b) => (a.priority === b.priority ? a.token - b.token : a.priority === DASH.emergency ? -1 : 1))

  const values = {
    registered: PATIENTS.length,
    visits: visits.length,
    emergency: visits.filter((v) => v.priority === DASH.emergency).length,
    nursing: visits.filter((v) => v.nursing === DASH.pending).length,
    consultant: visits.filter((v) => v.nursing === DASH.done && v.doctor === DASH.pending).length,
    blood: visits.filter((v) => v.doctor === DASH.done && v.blood === DASH.pending).length,
    transfusing: visits.filter((v) => v.transfusion === DASH.running).length,
    completed: visits.filter((v) => v.status === DASH.completed).length,
  }

  /* Header counters: thalassemia visits (by visit date) */
  const counts = {
    today: VISITS.filter((v) => v.date === today).length,
    month: VISITS.filter((v) => v.date.slice(0, 7) === today.slice(0, 7)).length,
    year: VISITS.filter((v) => v.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast}>
          {icon('checkCircle', styles.toastIcon)}
          {toast}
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

      {/* ---------- Subtitle and date ---------- */}
      <div className={styles.toolbar}>
        <p className={styles.subtitle}>{DASH.subtitle}</p>
        <label className={styles.dateBox}>
          {DASH.date}
          <input type="date" className={styles.input} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${s.tone ? styles[`tone_${s.tone}`] : ''}`}>
            <span className={styles.statIcon}>{icon(s.icon, styles.statSvg)}</span>
            <span className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{values[s.key]}</span>
            </span>
          </div>
        ))}
      </div>

      {/* ---------- Today's live queue ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('list')}</span>
          <h2 className={styles.cardTitle}>{QUEUE.title}</h2>
          <button type="button" className={styles.refreshBtn} onClick={() => showToast(QUEUE.refreshed)}>
            {icon('refresh', styles.iconSm)}
            {QUEUE.refresh}
          </button>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {QUEUE.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visits.length === 0 ? (
                <tr>
                  <td colSpan={QUEUE.columns.length} className={styles.emptyCell}>{QUEUE.empty}</td>
                </tr>
              ) : (
                visits.map((v) => (
                  <tr key={v.token} className={styles.tr}>
                    <td className={styles.td}>{pill(v.priority)}</td>
                    <td className={`${styles.td} ${styles.mono} ${styles.strong}`}>{v.token}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{v.mrNo}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{v.thalNo}</td>
                    <td className={styles.td}>{v.visitType}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{v.bloodGroup}</td>
                    <td className={styles.td}>{pill(v.nursing)}</td>
                    <td className={styles.td}>{pill(v.doctor)}</td>
                    <td className={styles.td}>{pill(v.blood)}</td>
                    <td className={styles.td}>{pill(v.transfusion)}</td>
                    <td className={styles.td}>{pill(v.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default ThalassemiaDashboard
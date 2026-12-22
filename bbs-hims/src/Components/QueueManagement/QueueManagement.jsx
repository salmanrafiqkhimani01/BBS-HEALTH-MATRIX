import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './QueueManagement.module.css'
import { PAGE, STATS, STATUS_LABELS, TABLE, ACTIONS, CONSOLE_PATH, CONFIRM, TOAST, TOKEN_STORE, REFRESH_SECONDS, ICONS } from './QueueManagementData'
import { RECORDS } from '../TokenManagement/TokenManagementData'

const QueueManagement = () => {
  const navigate = useNavigate()
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  /* ---------- Shared token list (also used by Token Management and the Console) ---------- */
  const loadTokens = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(TOKEN_STORE))
      if (Array.isArray(saved)) return saved
    } catch {
      /* storage blocked: use the sample list */
    }
    return RECORDS
  }

  const [tokens, setTokens] = useState(loadTokens)
  const [now, setNow] = useState(() => new Date())
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState(null)

  /* Live: reloads the list every REFRESH_SECONDS and when another tab saves it */
  useEffect(() => {
    const reload = () => {
      setTokens(loadTokens())
      setNow(new Date())
    }
    const timer = setInterval(reload, REFRESH_SECONDS * 1000)
    const onStorage = (e) => e.key === TOKEN_STORE && reload()
    window.addEventListener('storage', onStorage)
    return () => {
      clearInterval(timer)
      window.removeEventListener('storage', onStorage)
    }
  })

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const toMinutes = (t) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }

  /* Wait = issue time until the call (or until now while still waiting) */
  const waitText = (t) => {
    const end = t.callTime ? toMinutes(t.callTime) : now.getHours() * 60 + now.getMinutes()
    const mins = Math.max(0, end - toMinutes(t.time))
    return mins < 60 ? `${mins} ${TABLE.minutes}` : `${Math.floor(mins / 60)}${TABLE.hours} ${mins % 60}${TABLE.minutes}`
  }

  const today = todayIso()
  const rows = tokens.filter((t) => t.date === today).sort((a, b) => a.time.localeCompare(b.time))
  const counts = Object.fromEntries(STATS.map((s) => [s.key, rows.filter((t) => t.status === s.status).length]))

  /* ---------- Buttons ---------- */
  const refresh = () => {
    setTokens(loadTokens())
    setNow(new Date())
    showToast(TOAST.refreshed)
  }

  const applyAction = () => {
    const { action, row } = confirm
    const list = tokens.map((t) => (t.id === row.id ? { ...t, status: ACTIONS.result[action] } : t))
    setTokens(list)
    try {
      localStorage.setItem(TOKEN_STORE, JSON.stringify(list))
    } catch {
      /* storage blocked: the change stays on this page only */
    }
    setConfirm(null)
    showToast(TOAST.updated.replace('{token}', row.tokenNo))
  }

  const openConsole = (t) => navigate(CONSOLE_PATH, { state: { room: t.room ? `${t.department}|${t.room}` : '', department: t.department } })

  const actionBtn = (t, action, cls, iconName) => (
    <button type="button" className={`${styles.rowBtn} ${cls}`} onClick={() => setConfirm({ action, row: t })}>
      {icon(iconName, styles.smallIcon)}
      {ACTIONS[action]}
    </button>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
          <span className={styles.subtitle}>{PAGE.subtitle}</span>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>

        <span className={styles.livePill}>
          <span className={styles.liveDot} />
          {PAGE.live}
        </span>
      </div>

      {/* ---------- Count boxes ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.key}`]}`}>
            <span className={styles.statLabel}>{s.label}</span>
            <span className={styles.statValue}>{counts[s.key]}</span>
          </div>
        ))}
      </div>

      {/* ---------- Today's queue ---------- */}
      <section className={styles.card}>
        <div className={styles.listBar}>
          <h2 className={styles.listTitle}>
            {icon('queue', styles.listIcon)}
            {TABLE.title}
          </h2>
          <button type="button" className={styles.refreshBtn} onClick={refresh}>
            {icon('refresh')}
            {TABLE.refresh}
          </button>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.empty}>{TABLE.empty}</td>
                </tr>
              ) : (
                rows.map((t) => (
                  <tr key={t.id} className={styles.row}>
                    <td className={`${styles.td} ${styles.token}`}>{t.tokenNo}</td>
                    <td className={styles.td}>
                      <span className={styles.name}>{t.name}</span>
                      <span className={styles.sub}>{t.mrNo}</span>
                    </td>
                    <td className={styles.td}>{t.department}</td>
                    <td className={styles.td}>{t.consultant || '-'}</td>
                    <td className={styles.td}>
                      <span>{t.room || '-'}</span>
                      <span className={styles.sub}>{t.counter || '-'}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={`${styles.status} ${styles[`status_${t.status}`]}`}>{STATUS_LABELS[t.status] || t.status}</span>
                    </td>
                    <td className={`${styles.td} ${styles.mono}`}>{waitText(t)}</td>
                    <td className={`${styles.td} ${styles.actions}`}>
                      {t.status === 'hold' && actionBtn(t, 'restore', styles.restoreBtn, 'undo')}
                      {ACTIONS.active.includes(t.status) && actionBtn(t, 'hold', styles.holdBtn, 'pause')}
                      {(ACTIONS.active.includes(t.status) || t.status === 'hold') && actionBtn(t, 'skip', styles.skipBtn, 'forward')}
                      <button type="button" className={styles.consoleBtn} title={ACTIONS.console} aria-label={ACTIONS.console} onClick={() => openConsole(t)}>
                        {icon('monitor', styles.smallIcon)}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Confirm Hold / Restore / Skip ---------- */}
      {confirm && (
        <div className={styles.overlay} onClick={() => setConfirm(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.dialogIcon}>{icon('question', styles.dialogSvg)}</div>
            <h3 className={styles.dialogTitle}>{CONFIRM.title.replace('{action}', confirm.action.toUpperCase())}</h3>
            <p className={styles.dialogText}>{CONFIRM.text}</p>
            <div className={styles.dialogBtns}>
              <button type="button" className={styles.yesBtn} onClick={applyAction}>{CONFIRM.yes}</button>
              <button type="button" className={styles.ghostBtn} onClick={() => setConfirm(null)}>{CONFIRM.cancel}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QueueManagement
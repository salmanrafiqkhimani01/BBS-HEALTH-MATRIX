import { useEffect, useState } from 'react'
import styles from './SessionExpired.module.css'
import { TEXT, LINKS, STORAGE, EVENT, SKIP_URLS, SESSION_MINUTES, CHECK_EVERY_MS, LEAVE_MS, ICONS } from './SessionExpiredData'

/* ---------- Browser storage (wrapped: storage can be blocked) ---------- */
const read = (area, key) => {
  try {
    return area.getItem(key)
  } catch {
    return null
  }
}

const write = (area, key, value) => {
  try {
    area.setItem(key, value)
  } catch {
    /* storage blocked */
  }
}

const remove = (area, key) => {
  try {
    area.removeItem(key)
  } catch {
    /* storage blocked */
  }
}

/* Login saves the user in sessionStorage (Login.jsx: sessionStorage.setItem(USER_KEY, ...)) */
const isLoggedIn = () => Boolean(read(sessionStorage, STORAGE.user))
const isExpired = () => read(sessionStorage, STORAGE.flag) === '1'

/* The session has ended: leave a mark (App.jsx then does not jump to Login) and show the popup */
const markExpired = () => {
  if (isExpired()) return
  write(sessionStorage, STORAGE.flag, '1')
  window.dispatchEvent(new Event(EVENT))
}

/* Watches every API call (installed once, before any page loads its data):
   - any answer other than 401 means the session is alive (the backend renews it), so the time is kept;
   - a 401 while the user is logged in means the session has ended. */
const installWatch = () => {
  if (window.__himsSessionWatch) return
  window.__himsSessionWatch = true

  const realFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const res = await realFetch(input, init)
    const url = typeof input === 'string' ? input : input?.url || ''
    if (!url.includes('/api/')) return res

    if (res.status !== 401) {
      write(localStorage, STORAGE.lastCall, String(Date.now()))
    } else if (!SKIP_URLS.some((u) => url.includes(u)) && isLoggedIn()) {
      markExpired()
    }
    return res
  }
}

installWatch()

/* "Session Expired" popup: shows on the page the user is on; OK logs out and opens the Login page */
const SessionExpired = () => {
  const [open, setOpen] = useState(isExpired)
  const [leaving, setLeaving] = useState(false)

  /* Show the popup when the session ends */
  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(EVENT, show)
    return () => window.removeEventListener(EVENT, show)
  }, [])

  /* The session also ends when nothing is sent to the backend for SESSION_MINUTES:
     check the time of the last API call (shared by all tabs) every few seconds */
  useEffect(() => {
    const check = () => {
      if (!isLoggedIn() || isExpired()) return
      const last = Number(read(localStorage, STORAGE.lastCall)) || 0
      if (last && Date.now() - last >= SESSION_MINUTES * 60 * 1000) markExpired()
    }
    const timer = setInterval(check, CHECK_EVERY_MS)
    return () => clearInterval(timer)
  }, [])

  /* OK: the card closes, then the user is forgotten, the backend session ends and the Login page opens */
  const handleOk = async () => {
    if (leaving) return
    setLeaving(true)
    remove(sessionStorage, STORAGE.flag)
    remove(sessionStorage, STORAGE.user)
    remove(localStorage, STORAGE.lastCall)
    const wait = new Promise((resolve) => setTimeout(resolve, LEAVE_MS))
    try {
      await fetch(LINKS.logout, { method: 'POST' })
    } catch {
      /* backend offline: still leave the app */
    }
    await wait
    window.location.replace(LINKS.login)
  }

  if (!open) return null

  return (
    <div className={`${styles.overlay} ${leaving ? styles.leaving : ''}`}>
      {/* Soft moving lights behind the card */}
      <span className={`${styles.orb} ${styles.orbOne}`} aria-hidden="true" />
      <span className={`${styles.orb} ${styles.orbTwo}`} aria-hidden="true" />

      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-expired-title"
        aria-describedby="session-expired-text"
      >
        <div className={styles.card}>
          <span className={styles.shine} aria-hidden="true" />

          {/* Clock with waves: the hands spin once and stop (time is up) */}
          <div className={styles.iconWrap} aria-hidden="true">
            <span className={styles.wave} />
            <span className={`${styles.wave} ${styles.waveTwo}`} />
            <div className={styles.icon}>
              <svg viewBox="0 0 24 24" fill="none">
                <path className={styles.face} d={ICONS.face} />
                <path className={styles.hourHand} d={ICONS.hour} />
                <path className={styles.minuteHand} d={ICONS.minute} />
              </svg>
            </div>
          </div>

          <span className={styles.eyebrow}>{TEXT.eyebrow}</span>
          <h3 id="session-expired-title" className={styles.title}>{TEXT.title}</h3>

          {/* Heartbeat line that goes flat */}
          <svg className={styles.ecg} viewBox="0 0 200 40" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path className={styles.ecgBase} d={ICONS.ecg} pathLength="100" />
            <path className={styles.ecgLine} d={ICONS.ecg} pathLength="100" />
          </svg>

          <p id="session-expired-text" className={styles.text}>{TEXT.message}</p>

          <button type="button" className={styles.okBtn} onClick={handleOk} disabled={leaving} autoFocus>
            <span className={styles.okLabel}>{leaving ? TEXT.leaving : TEXT.ok}</span>
            <svg className={styles.okArrow} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={ICONS.arrow} />
            </svg>
          </button>

          <p className={styles.note}>{TEXT.note}</p>
        </div>
      </div>
    </div>
  )
}

export default SessionExpired
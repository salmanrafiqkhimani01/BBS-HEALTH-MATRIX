import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import styles from './NotFound.module.css'
import { TEXT, LINKS, USER_KEY, ICONS, PARTICLES, MOTION } from './NotFoundData'

/* 404 page: shown for every address that has no page (see the "*" route in App.jsx) */
const NotFound = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const pageRef = useRef(null)
  const cardRef = useRef(null)

  /* Browser tab title while this page is open */
  useEffect(() => {
    const before = document.title
    document.title = TEXT.tabTitle
    return () => {
      document.title = before
    }
  }, [])

  /* Mouse effects: the light follows the pointer and the card tilts a little.
     Skipped on touch screens and when the user asked the system for less motion. */
  useEffect(() => {
    const page = pageRef.current
    const card = cardRef.current
    if (!page || !card) return undefined
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = window.matchMedia('(pointer: fine)').matches
    if (calm || !mouse) return undefined

    let frame = 0
    const onMove = (e) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = page.getBoundingClientRect()
        const x = (e.clientX - box.left) / box.width
        const y = (e.clientY - box.top) / box.height
        page.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
        page.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
        card.style.setProperty('--rx', `${((0.5 - y) * MOTION.tilt).toFixed(2)}deg`)
        card.style.setProperty('--ry', `${((x - 0.5) * MOTION.tilt).toFixed(2)}deg`)
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      card.style.setProperty('--rx', '0deg')
      card.style.setProperty('--ry', '0deg')
    }

    page.addEventListener('pointermove', onMove)
    page.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      page.removeEventListener('pointermove', onMove)
      page.removeEventListener('pointerleave', onLeave)
    }
  }, [])

    /* Go back one page; when this tab has no history, go to Main */
  const goBack = () => {
    if (window.history.length > 1) navigate(-1)
    else navigate(LINKS.home, { replace: true })
  }

  /* Back to Login: end the session first (like the old site's Login/Logout), then open the login page */
  const goLogin = async () => {
    try {
      await fetch(LINKS.logout, { method: 'POST' })
    } catch {
      /* The server could not be reached: still go to the login page */
    }
    try {
      localStorage.removeItem(USER_KEY)
    } catch {
      /* Storage is blocked in this browser: nothing to clear */
    }
    navigate(LINKS.login, { replace: true })
  }

  return (
    <main ref={pageRef} className={styles.page}>
      {/* ---------- Moving background (decoration only) ---------- */}
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.spotlight} aria-hidden="true" />
      <span className={`${styles.orb} ${styles.orbOne}`} aria-hidden="true" />
      <span className={`${styles.orb} ${styles.orbTwo}`} aria-hidden="true" />
      <div className={styles.particles} aria-hidden="true">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className={styles.particle}
            style={{ left: `${p.left}%`, '--size': `${p.size}px`, '--dur': `${p.dur}s`, '--delay': `${p.delay}s` }}
          />
        ))}
      </div>

      {/* ---------- Card ---------- */}
      <div className={styles.cardWrap}>
        <section ref={cardRef} className={styles.card} aria-labelledby="nf-title">
          <span className={`${styles.eyebrow} ${styles.reveal}`} style={{ '--i': 0 }}>
            {TEXT.eyebrow}
          </span>

          {/* Heartbeat that runs into an unplugged cable */}
          <svg className={`${styles.art} ${styles.reveal}`} style={{ '--i': 1 }} viewBox="0 0 320 100" fill="none" aria-hidden="true">
            <path className={styles.pulseShadow} d={ICONS.pulse} />
            <path className={styles.pulse} d={ICONS.pulse} />
            <circle className={styles.dot} r="4">
              <animateMotion dur={`${MOTION.dotSeconds}s`} repeatCount="indefinite" path={ICONS.pulse} />
            </circle>
            <g className={styles.plug}>
              <rect x="128" y="38" width="28" height="24" rx="6" className={styles.body} />
              <rect x="156" y="43" width="12" height="4" rx="1" className={styles.body} />
              <rect x="156" y="53" width="12" height="4" rx="1" className={styles.body} />
            </g>
            <path className={styles.spark} d={ICONS.spark} />
            <g className={styles.socket}>
              <rect x="196" y="36" width="30" height="28" rx="7" className={styles.body} />
              <rect x="202" y="43" width="7" height="4" rx="1" className={styles.hole} />
              <rect x="202" y="53" width="7" height="4" rx="1" className={styles.hole} />
            </g>
            <path className={styles.flat} d={ICONS.flat} />
          </svg>

          <h1 className={styles.code} aria-label="404">
            <span className={styles.digit} style={{ '--d': '0.45s' }}>4</span>
            <span className={styles.digit} style={{ '--d': '0.55s' }}>
              <span className={styles.zero}>0</span>
            </span>
            <span className={styles.digit} style={{ '--d': '0.65s' }}>4</span>
          </h1>

          <h2 id="nf-title" className={`${styles.title} ${styles.reveal}`} style={{ '--i': 5 }}>
            {TEXT.title}
          </h2>
          <p className={`${styles.text} ${styles.reveal}`} style={{ '--i': 6 }}>
            {TEXT.text}
          </p>

          {/* The address that was not found */}
          <code className={`${styles.path} ${styles.reveal}`} style={{ '--i': 7 }} title={pathname}>
            {pathname}
          </code>

          <div className={`${styles.actions} ${styles.reveal}`} style={{ '--i': 8 }}>
            <button type="button" className={styles.primaryBtn} onClick={goLogin}>
              <span>{TEXT.login}</span>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {ICONS.login.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
            </button>
            <button type="button" className={styles.ghostBtn} onClick={goBack}>
              <svg className={`${styles.btnIcon} ${styles.backIcon}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {ICONS.back.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
              <span>{TEXT.back}</span>
            </button>
          </div>

          <span className={`${styles.footer} ${styles.reveal}`} style={{ '--i': 9 }}>
            {TEXT.footer}
          </span>
        </section>
      </div>
    </main>
  )
}

export default NotFound
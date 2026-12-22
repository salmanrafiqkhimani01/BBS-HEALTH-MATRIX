import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import $ from 'jquery'
import select2 from 'select2'
import 'select2/dist/css/select2.min.css'
import styles from './Login.module.css'
import { BRAND, HERO, ECG, FORM, MSG, POPUP, TOAST, API, AFTER_LOGIN, USER_KEY, ICONS } from './LoginData'

/* Connect Select2 to jQuery once (Select2 is a jQuery plugin) */
select2(window, $)

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const icon = (paths, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {[].concat(paths).map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Builds one HTML element for the login message below */
const makeEl = (tag, cls, html = '') => {
  const el = document.createElement(tag)
  el.className = cls
  el.innerHTML = html
  return el
}

const svgHtml = (paths, cls) =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${[].concat(paths).map((d) => `<path d="${d}" />`).join('')}</svg>`

/* "Login Successful" message in the top right corner.
   It is added straight to the page body, so it stays on the dashboard after the login page closes. */
const showLoginToast = (name) => {
  document.querySelectorAll(`.${styles.toast}`).forEach((old) => old.remove())

  const toast = makeEl('div', styles.toast)
  toast.setAttribute('role', 'status')
  const body = makeEl('div', styles.toastBody)
  const title = makeEl('strong', styles.toastTitle)
  const text = makeEl('span', styles.toastText)
  /* textContent (not innerHTML) so a name is always shown as plain text */
  title.textContent = TOAST.title
  text.textContent = TOAST.text.replace('{name}', name)
  body.append(title, text)
  const close = makeEl('button', styles.toastClose, svgHtml(ICONS.close, styles.toastCloseIcon))
  close.type = 'button'
  close.setAttribute('aria-label', TOAST.close)
  const bar = makeEl('span', styles.toastBar)
  bar.style.animationDuration = `${TOAST.duration}ms`
  toast.append(makeEl('span', styles.toastIcon, svgHtml(ICONS.check, styles.toastTick)), body, close, bar)
  document.body.append(toast)

  /* Slide out, then remove (the second timer also removes it when animations are turned off) */
  let timer
  const hide = () => {
    clearTimeout(timer)
    toast.classList.add(styles.toastLeaving)
    setTimeout(() => toast.remove(), 400)
  }
  close.addEventListener('click', hide)
  timer = setTimeout(hide, TOAST.duration)
}

/* Calls the backend: returns { ok, status, data }; data is null when the backend cannot be reached */
const callApi = async (url, options) => {
  try {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options })
    const data = await res.json().catch(() => null)
    return { ok: res.ok, status: res.status, data }
  } catch {
    return { ok: false, status: 0, data: null }
  }
}

/* Login */
const Login = () => {
  const navigate = useNavigate()
  const [systemName, setSystemName] = useState('')
  /* The system whose locations are loaded: { name, sysId, locations } (null = not searched yet) */
  const [system, setSystem] = useState(null)
  const [location, setLocation] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  /* Popup message: { type, title, text } or null */
  const [popup, setPopup] = useState(null)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  /* true = the form shakes once (wrong username / password) */
  const [shake, setShake] = useState(false)
  /* The real <select>: Select2 is built on top of it */
  const locationRef = useRef(null)
  /* Username box: gets the cursor after a location is picked */
  const usernameRef = useRef(null)
  /* true = open the Location list as soon as the locations are loaded */
  const openNext = useRef(false)

  /* Ask SQL Server (HIMS_LOCATION) for the locations of a system name */
  const fetchLocations = async (name) => {
    setLoading(true)
    const { ok, data } = await callApi(`${API.locations}?system=${encodeURIComponent(name.trim())}`)
    setLoading(false)
    if (!data) return { popup: MSG.server }
    if (!ok) return { popup: { ...MSG.systemNotFound, text: data.message } }
    return { system: { ...data.system, locations: data.locations } }
  }

  /* Select2 on the Location dropdown: built again whenever the locations or the loading state change */
  useEffect(() => {
    const $select = $(locationRef.current)
    $select.select2({
      width: '100%',
      placeholder: loading ? FORM.loading : system ? FORM.locationHint : FORM.locationWait,
      minimumResultsForSearch: 0,
      language: { noResults: () => FORM.noLocation },
    })
    /* Select2 does not fire React's onChange, so the chosen location is copied into state here */
    $select.on('change.login', () => setLocation($select.val() || ''))
    /* A location is picked: move the cursor to the Username box */
    let focusTimer
    $select.on('select2:select.login', () => {
      focusTimer = setTimeout(() => usernameRef.current?.focus(), 0)
    })
    /* Locations just loaded: open the list so the user picks the location (nothing is auto selected) */
    let openTimer
    if (openNext.current && system && !loading) {
      openNext.current = false
      openTimer = setTimeout(() => $select.select2('open'), 0)
    }
    return () => {
      clearTimeout(focusTimer)
      clearTimeout(openTimer)
      $select.off('change.login select2:select.login')
      $select.select2('destroy')
    }
  }, [system, loading])

  /* Show the location inside Select2 when the code changes it (for example, cleared) */
  useEffect(() => {
    $(locationRef.current).val(location).trigger('change.select2')
  }, [location, system])

  /* Typing a new system name clears the loaded locations */
  const changeSystemName = (value) => {
    setSystemName(value)
    setSystem(null)
    setLocation('')
  }

  /* Search icon / Enter: load the locations of the typed system */
  const loadLocations = async () => {
    if (!systemName.trim()) return setPopup(MSG.systemRequired)
    if (loading) return
    const r = await fetchLocations(systemName)
    if (!r.system) {
      setSystem(null)
      setLocation('')
      return setPopup(r.popup)
    }
    const found = r.system
    openNext.current = true
    setSystem(found)
    setSystemName(found.name)
    setLocation('')
  }

  /* Check the fields, ask the backend, then open the dashboard */
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!systemName.trim()) return setPopup(MSG.systemRequired)
    if (!system) return setPopup(MSG.searchFirst)
    if (!location) return setPopup(MSG.locationRequired)
    if (!username.trim()) return setPopup(MSG.usernameRequired)
    if (!password) return setPopup(MSG.passwordRequired)

    setBusy(true)
    const { ok, data } = await callApi(API.login, {
      method: 'POST',
      body: JSON.stringify({ systemName: system.name, locaCode: location, username: username.trim(), password }),
    })
    setBusy(false)
    if (!data) return setPopup(MSG.server)
    if (!ok) {
      setShake(true)
      return setPopup({ ...MSG.loginFailed, text: data.message })
    }

    try {
      sessionStorage.setItem(USER_KEY, JSON.stringify(data.user))
    } catch {
      /* storage blocked: the sidebar keeps its default name */
    }
    /* Small "Login Successful" message on the dashboard */
            showLoginToast(`${data.user.firstName} ${data.user.lastName}`.trim() || data.user.username)
    navigate(AFTER_LOGIN, { replace: true })
  }

  return (
    <div className={styles.page}>
      {/* ---------- Dark brand panel ---------- */}
      <aside className={styles.brandPanel}>
        <span className={styles.ring} aria-hidden="true" />
        <span className={styles.glow} aria-hidden="true" />

        <div className={styles.logoRow}>
          <span className={styles.logoTile}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICONS.cross} />
            </svg>
          </span>
          <span className={styles.logoText}>
            <strong>{BRAND.name}</strong>
            <small>{BRAND.tagline}</small>
          </span>
        </div>

        <div className={styles.hero}>
          <span className={styles.heroEyebrow}>{HERO.eyebrow}</span>
          <h1 className={styles.heroTitle}>
            {HERO.title.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>
          <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
            {/* Faded line + a bright heartbeat that keeps running along it */}
            <path className={styles.ecgBase} d={ECG} pathLength="100" />
            <path className={styles.ecgPulse} d={ECG} pathLength="100" />
          </svg>
          <div className={styles.modules}>
            {HERO.modules.map((m) => (
              <span key={m} className={styles.module}>{m}</span>
            ))}
          </div>
        </div>

        <p className={styles.brandFooter}>{HERO.footer}</p>
      </aside>

      {/* ---------- Sign-in form ---------- */}
      <main className={styles.formSide}>
        <form
          className={`${styles.form} ${shake ? styles.shake : ''}`}
          onSubmit={handleSubmit}
          onAnimationEnd={(e) => e.target === e.currentTarget && setShake(false)}
          noValidate
        >
          <div className={styles.heading}>
            <span className={styles.eyebrow}>{FORM.eyebrow}</span>
            <h2 className={styles.title}>{FORM.title}</h2>
            <p className={styles.text}>{FORM.text}</p>
          </div>

          {/* System name + search icon (loads the locations) */}
          <div className={styles.field}>
            <label htmlFor="login-system" className={styles.label}>{FORM.system}</label>
            <span className={styles.inputBox}>
              {icon(ICONS.system)}
              <input
                id="login-system"
                className={styles.input}
                type="text"
                value={systemName}
                placeholder={FORM.systemHint}
                autoComplete="off"
                autoFocus
                onChange={(e) => changeSystemName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    loadLocations()
                  }
                }}
              />
              <button
                type="button"
                className={styles.iconBtn}
                onClick={loadLocations}
                disabled={loading}
                aria-label={FORM.systemSearch}
                title={FORM.systemSearch}
              >
                {icon(ICONS.search)}
              </button>
            </span>
          </div>

          <div className={styles.field}>
            <label htmlFor="login-location" className={styles.label}>{FORM.location}</label>
            <span className={`${styles.inputBox} ${!system ? styles.boxDisabled : ''}`}>
              {icon(ICONS.location)}
              <select
                id="login-location"
                ref={locationRef}
                className={styles.input}
                value={location}
                disabled={!system}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="">{loading ? FORM.loading : system ? FORM.locationHint : FORM.locationWait}</option>
                {(system?.locations || []).map((l) => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>
              {icon(ICONS.chevron, styles.chevron)}
            </span>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>{FORM.username}</span>
            <span className={styles.inputBox}>
              {icon(ICONS.user)}
              <input
                ref={usernameRef}
                className={styles.input}
                type="text"
                value={username}
                placeholder={FORM.usernameHint}
                autoComplete="username"
                onChange={(e) => setUsername(e.target.value)}
              />
            </span>
          </label>

          <div className={styles.field}>
            <label htmlFor="login-password" className={styles.label}>{FORM.password}</label>
            <span className={styles.inputBox}>
              {icon(ICONS.lock)}
              <input
                id="login-password"
                className={styles.input}
                type={showPassword ? 'text' : 'password'}
                value={password}
                placeholder={FORM.passwordHint}
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? FORM.hidePassword : FORM.showPassword}
              >
                {icon(showPassword ? ICONS.eyeOff : ICONS.eye)}
              </button>
            </span>
          </div>

          {/* Forgot password (right side) */}
          <div className={styles.optionsRow}>
            <button type="button" className={styles.forgot} onClick={() => setPopup(MSG.forgot)}>
              {FORM.forgot}
            </button>
          </div>

          <button type="submit" className={styles.loginBtn} disabled={busy}>
            {busy && <span className={styles.spinner} aria-hidden="true" />}
            {busy ? FORM.loggingIn : FORM.login}
            {!busy && icon(ICONS.arrow, `${styles.icon} ${styles.btnArrow}`)}
          </button>

          <p className={styles.note}>
            {icon(ICONS.shield, styles.noteIcon)}
            {FORM.note}
          </p>
        </form>
      </main>

      {/* ---------- Message popup (like the old site) ---------- */}
      {popup && (
        <div className={styles.overlay} onClick={() => setPopup(null)}>
          <div
            className={`${styles.popup} ${styles[`popup_${popup.type}`]}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="login-popup-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === 'Escape' && setPopup(null)}
          >
            <span className={styles.popupIcon}>
              {icon(ICONS[popup.type], styles.popupSvg)}
            </span>
            <h3 id="login-popup-title" className={styles.popupTitle}>{popup.title}</h3>
            <p className={styles.popupText}>{popup.text}</p>
            <button type="button" className={styles.okBtn} onClick={() => setPopup(null)} autoFocus>
              {POPUP.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Login
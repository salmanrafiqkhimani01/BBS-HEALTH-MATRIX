import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import styles from './PublicDisplay.module.css'
import { PAGE, COUNTERS, HEADER, DAYS, MONTHS, NOW_CALLING, ROOM_BOARD, UP_NEXT, ANNOUNCEMENT, FOOTER, TOKEN_STORE, REFRESH_SECONDS, ICONS } from './PublicDisplayData'
import { RECORDS } from '../TokenManagement/TokenManagementData'
import { STORE, DEFAULT_RULES, DEFAULT_DISPLAYS } from '../TokenConfiguration/TokenConfigurationData'

const PublicDisplay = () => {
  const pad = (n) => String(n).padStart(2, '0')

  /* ---------- Shared token list (Token Management, Queue Management and the Console save it) ---------- */
  const loadTokens = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(TOKEN_STORE))
      if (Array.isArray(saved)) return saved
    } catch {
      /* storage blocked: use the sample list */
    }
    return RECORDS
  }

  /* ---------- Display settings from Token Configuration (Public Displays tab) ----------
     Opened with ?displayId=1 (the Open button there). Without it, the first display is used */
  const [params] = useSearchParams()
  const loadList = (key, fallback) => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(saved)) return saved
    } catch {
      /* storage blocked: use the starting list */
    }
    return fallback
  }

  const screenRef = useRef(null)
  const lastSpoken = useRef('')
  const [tokens, setTokens] = useState(loadTokens)
  const [now, setNow] = useState(() => new Date())
  const [updated, setUpdated] = useState(() => new Date())
  const [voice, setVoice] = useState(false)
  const [fullScreen, setFullScreen] = useState(false)

  /* Clock every second, token list every REFRESH_SECONDS and straight away when another tab saves it */
  useEffect(() => {
    const reload = () => {
      setTokens(loadTokens())
      setUpdated(new Date())
    }
    const clock = setInterval(() => setNow(new Date()), 1000)
    const refresh = setInterval(reload, REFRESH_SECONDS * 1000)
    const onStorage = (e) => e.key === TOKEN_STORE && reload()
    const onFullScreen = () => setFullScreen(Boolean(document.fullscreenElement))
    window.addEventListener('storage', onStorage)
    document.addEventListener('fullscreenchange', onFullScreen)
    return () => {
      clearInterval(clock)
      clearInterval(refresh)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('fullscreenchange', onFullScreen)
    }
  }, [])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const clock = (d, withSeconds) => {
    const h = d.getHours()
    return `${pad(h % 12 || 12)}:${pad(d.getMinutes())}${withSeconds ? `:${pad(d.getSeconds())}` : ''} ${h < 12 ? 'AM' : 'PM'}`
  }
  const dateText = `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`
  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

  const roomText = (t) => `${t.counter} • ${t.room}`

  const displays = loadList(STORE.displays, DEFAULT_DISPLAYS)
  const display = displays.find((d) => d.id === Number(params.get('displayId'))) || displays[0] || DEFAULT_DISPLAYS[0]

  /* Queue mapping: only the mapped departments. None mapped, or the global queue mapped = all departments */
  const mappedRules = loadList(STORE.rules, DEFAULT_RULES).filter((r) => (display.ruleIds || []).includes(r.id))
  const showAll = mappedRules.length === 0 || mappedRules.some((r) => r.scope === 'global')
  const departments = mappedRules.map((r) => r.department)

  /* ---------- What to show ---------- */
  const today = tokens.filter((t) => t.date === todayIso && (showAll || departments.includes(t.department)))
  const inRooms = today.filter((t) => ['called', 'serving'].includes(t.status) && t.room)
  const waiting = today.filter((t) => t.status === 'waiting').sort((a, b) => a.time.localeCompare(b.time))

  /* Latest call = the one called (or recalled) last. announceAt is saved by the Console on Call Next / Recall */
  const callOrder = (t) => t.announceAt || new Date(`${t.date}T${t.callTime || '00:00'}`).getTime()
  const latest = [...inRooms].sort((a, b) => callOrder(b) - callOrder(a))[0]

  const counts = { today: today.length, waiting: waiting.length, rooms: inRooms.length }

  const english = latest ? ANNOUNCEMENT.englishCall.replace('{token}', latest.tokenNo).replace('{room}', roomText(latest)) : ANNOUNCEMENT.englishIdle
  const urdu = latest ? ANNOUNCEMENT.urduCall.replace('{token}', latest.tokenNo).replace('{room}', latest.room) : ANNOUNCEMENT.urduIdle

  /* ---------- Voice: reads every new call out loud once voice is enabled ---------- */
  const latestKey = latest ? `${latest.id}-${callOrder(latest)}` : ''

  /* Speaks in the display's voice language: English, Urdu or both */
  const speak = (en, ur) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const say = (words, lang) => {
      const u = new SpeechSynthesisUtterance(words)
      u.lang = lang
      window.speechSynthesis.speak(u)
    }
    if (display.voiceLanguage !== 'ur') say(en, 'en-US')
    if (display.voiceLanguage !== 'en') say(ur, 'ur-PK')
  }

  useEffect(() => {
    if (!voice || !latestKey || latestKey === lastSpoken.current) return
    lastSpoken.current = latestKey
    speak(english, urdu)
  })

  /* Browsers only allow speech after a click, so the screen asks for one (like the old site) */
  const enableVoice = () => {
    lastSpoken.current = latestKey
    setVoice(true)
    speak(ANNOUNCEMENT.englishIdle, ANNOUNCEMENT.urduIdle)
  }

  const toggleFullScreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (screenRef.current && screenRef.current.requestFullscreen) screenRef.current.requestFullscreen()
  }

  return (
    <div ref={screenRef} className={styles.screen}>
      {/* ---------- Header (same as the other pages) ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{`${PAGE.eyebrow} · ${display.code}`}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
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

      {/* ---------- Control bar: clock, message, auto, voice, full screen ---------- */}
      <section className={styles.controlBar}>
        <div className={styles.clock}>
          <span className={styles.date}>{dateText}</span>
          <span className={styles.time}>{clock(now, true)}</span>
        </div>

        <div className={styles.ticker}>
          <span className={styles.greenDot} />
          {display.active ? HEADER.ticker : HEADER.inactive}
        </div>

        <div className={styles.controls}>
          <span className={styles.autoPill}>
            <span className={styles.greenDot} />
            {HEADER.auto}
          </span>
          <button type="button" className={`${styles.voiceBtn} ${voice ? styles.voiceOn : ''}`} onClick={enableVoice} disabled={voice || !display.voice}>
            {icon('speaker', styles.smallIcon)}
            {!display.voice ? HEADER.voiceOff : voice ? HEADER.voiceArmed : HEADER.enableVoice}
          </button>
          <button type="button" className={styles.fullBtn} onClick={toggleFullScreen} title={fullScreen ? HEADER.exitFullScreen : HEADER.fullScreen} aria-label={fullScreen ? HEADER.exitFullScreen : HEADER.fullScreen}>
            {icon('expand', styles.smallIcon)}
          </button>
        </div>
      </section>

      <div className={styles.mainGrid}>
        {/* ---------- Now calling ---------- */}
        <section className={`${styles.card} ${styles.callCard}`}>
          <div className={styles.cardBar}>
            <span className={styles.barIcon}>{icon('speaker')}</span>
            <div className={styles.barText}>
              <span className={styles.barEyebrow}>{NOW_CALLING.eyebrow}</span>
              <h2 className={styles.barTitle}>{NOW_CALLING.title}</h2>
            </div>
            <span className={`${styles.statePill} ${latest ? styles.stateCalling : ''}`}>{latest ? NOW_CALLING.calling : NOW_CALLING.ready}</span>
          </div>

          <div className={styles.callBody}>
            <div className={styles.callTop}>
              <span className={styles.smallLabel}>{NOW_CALLING.tokenLabel}</span>
              <span className={styles.liveCall}>
                <span className={styles.blueDot} />
                {NOW_CALLING.liveCall}
              </span>
            </div>

            <div key={latestKey} className={`${styles.bigToken} ${latest ? styles.bigTokenOn : ''}`}>
              {latest ? latest.tokenNo : NOW_CALLING.noToken}
            </div>
            {latest && display.patientName && <div className={styles.callName}>{latest.name}</div>}

            <div className={styles.proceed}>
              <span className={styles.proceedIcon}>{icon('door')}</span>
              <div>
                <span className={styles.proceedLabel}>{NOW_CALLING.proceedLabel}</span>
                <span className={styles.proceedRoom}>{latest ? roomText(latest) : NOW_CALLING.waitingText}</span>
              </div>
            </div>

            <div className={styles.callInfo}>
              <div className={styles.infoBox}>
                <span className={styles.smallLabel}>{NOW_CALLING.department}</span>
                <span className={styles.infoValue}>{latest ? latest.department : '—'}</span>
              </div>
              <div className={styles.infoBox}>
                <span className={styles.smallLabel}>{NOW_CALLING.consultant}</span>
                <span className={styles.infoValue}>{latest ? latest.consultant : '—'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Currently called (room board) ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            <span className={styles.barIcon}>{icon('door')}</span>
            <div className={styles.barText}>
              <span className={styles.barEyebrow}>{ROOM_BOARD.eyebrow}</span>
              <h2 className={styles.barTitle}>{ROOM_BOARD.title}</h2>
            </div>
            <span className={styles.countPill}>
              <strong>{inRooms.length}</strong>
              {ROOM_BOARD.rooms}
            </span>
          </div>

          {inRooms.length === 0 ? (
            <div className={styles.emptyBoard}>
              <span className={styles.emptyIcon}>{icon('door', styles.emptySvg)}</span>
              <strong className={styles.emptyTitle}>{ROOM_BOARD.emptyTitle}</strong>
              <span className={styles.emptyText}>{ROOM_BOARD.emptyText}</span>
            </div>
          ) : (
            <div className={styles.roomGrid}>
              {inRooms.map((t) => (
                <div key={t.id} className={`${styles.roomCard} ${latest && t.id === latest.id ? styles.roomLatest : ''}`}>
                  <span className={styles.roomName}>{roomText(t)}</span>
                  <span className={styles.roomToken}>{t.tokenNo}</span>
                  <span className={styles.roomDept}>{t.department}</span>
                  <span className={`${styles.roomState} ${t.status === 'serving' ? styles.roomServing : ''}`}>
                    {t.status === 'serving' ? ROOM_BOARD.serving : ROOM_BOARD.called}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ---------- Up next ---------- */}
      <section className={styles.card}>
        <div className={styles.waitBar}>
          <span className={styles.waitIcon}>{icon('users')}</span>
          <div className={styles.barText}>
            <span className={styles.waitEyebrow}>{UP_NEXT.eyebrow}</span>
            <h2 className={styles.waitTitle}>{UP_NEXT.title}</h2>
          </div>
          <span className={styles.waitCount}>
            {UP_NEXT.waiting}
            <strong>{waiting.length}</strong>
          </span>
        </div>

        {waiting.length === 0 ? (
          <div className={styles.queueClear}>
            <span className={styles.clearIcon}>{icon('check', styles.smallIcon)}</span>
            {UP_NEXT.empty}
          </div>
        ) : (
          <div className={styles.waitGrid}>
            {waiting.map((t, i) => (
              <div key={t.id} className={`${styles.waitItem} ${i === 0 ? styles.waitFirst : ''}`}>
                <span className={styles.waitNo}>{i + 1}</span>
                <span className={styles.waitToken}>{t.tokenNo}</span>
                <span className={styles.waitDept}>{t.department}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---------- English / Urdu announcement ---------- */}
      <section className={styles.announce}>
        <div className={styles.announceEn}>
          <span className={styles.barIcon}>{icon('speaker')}</span>
          <div>
            <span className={styles.barEyebrow}>{ANNOUNCEMENT.englishLabel}</span>
            <p className={styles.announceText}>{english}</p>
          </div>
        </div>
        <div className={styles.announceUr} dir="rtl" lang="ur">
          <span className={styles.urduLabel}>{ANNOUNCEMENT.urduLabel}</span>
          <p className={styles.urduText}>{urdu}</p>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className={styles.footer}>
        <div className={styles.legends}>
          {FOOTER.legends.map((l) => (
            <span key={l.key} className={styles.legend}>
              <span className={`${styles.legendDot} ${styles[`legend_${l.key}`]}`} />
              {l.label}
            </span>
          ))}
        </div>
        <span className={styles.footBrand}>{FOOTER.brand}</span>
        <span className={styles.footUpdated}>{`${FOOTER.updated} ${clock(updated, false)}`}</span>
      </footer>
    </div>
  )
}

export default PublicDisplay
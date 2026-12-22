import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import styles from './DoctorCounterConsole.module.css'
import { PAGE, SELECT, BUTTONS, INFO, CURRENT, NOTES, PATIENT_ACTIONS, ANNOUNCE, QUEUE, DIALOG_TEXT, TOAST, TOKEN_STORE, ICONS } from './DoctorCounterConsoleData'
import { RECORDS } from '../TokenManagement/TokenManagementData'
import { STORE, DEFAULT_ROOMS, ROUTING_COMMON, DEPARTMENT_CONSULTANTS } from '../TokenConfiguration/TokenConfigurationData'

const DoctorCounterConsole = () => {
  const { state } = useLocation()
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }
  const nowTime = () => {
    const d = new Date()
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  /* ---------- Shared token list (also used by Token Management and Queue Management) ---------- */
  const loadTokens = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(TOKEN_STORE))
      if (Array.isArray(saved)) return saved
    } catch {
      /* storage blocked: use the sample list */
    }
    return RECORDS
  }

  /* ---------- Rooms come from Token Configuration (Rooms / Counters tab), active rooms only ---------- */
  const loadRooms = () => {
    let list = DEFAULT_ROOMS
    try {
      const saved = JSON.parse(localStorage.getItem(STORE.rooms))
      if (Array.isArray(saved)) list = saved
    } catch {
      /* storage blocked: use the starting rooms */
    }
    return list
      .filter((r) => r.active)
      .map((r) => {
        const roomNo = r.roomNo || r.code
        return {
          key: `${r.department}|${roomNo}`,
          department: r.department,
          room: roomNo,
          counter: r.name,
          label: `${r.name} • ${roomNo}`,
          routing: r.routing,
          consultant: r.routing === ROUTING_COMMON ? DEPARTMENT_CONSULTANTS[r.department] || '-' : r.routing,
        }
      })
  }
  const ROOMS = loadRooms()

  /* A room (or department) sent from Token Management is selected straight away */
  const startRoom = () => {
    if (!state) return ''
    if (ROOMS.some((r) => r.key === state.room)) return state.room
    const byDepartment = ROOMS.find((r) => r.department === state.department)
    return byDepartment ? byDepartment.key : ''
  }

  const [tokens, setTokens] = useState(loadTokens)
  const [roomKey, setRoomKey] = useState(startRoom)
  const [note, setNote] = useState(NOTES.ready)
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(null)

  /* Picks up changes saved from another tab (for example Token Management) */
  useEffect(() => {
    const onStorage = (e) => e.key === TOKEN_STORE && setTokens(loadTokens())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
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

  const time12 = (t) => {
    const [h, m] = t.split(':').map(Number)
    return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
  }

  const saveTokens = (list) => {
    setTokens(list)
    try {
      localStorage.setItem(TOKEN_STORE, JSON.stringify(list))
    } catch {
      /* storage blocked: the change stays on this page only */
    }
  }

  const updateToken = (id, changes) => saveTokens(tokens.map((t) => (t.id === id ? { ...t, ...changes } : t)))

  const today = todayIso()
  const room = ROOMS.find((r) => r.key === roomKey)

  /* Today's waiting tokens of the room's department, oldest first */
  const roomQueue = room
    ? tokens.filter((t) => t.date === today && t.status === 'waiting' && t.department === room.department).sort((a, b) => a.time.localeCompare(b.time))
    : []

  /* Patient now in this room = today's token in this room that is called or being served */
  const current = room ? tokens.find((t) => t.date === today && t.department === room.department && t.room === room.room && ['called', 'serving'].includes(t.status)) : null
  const currentView = current ? { ...current, roomLabel: `${current.counter} • ${current.room}` } : null

  const groups = [...new Set(ROOMS.map((r) => r.department))]

  /* Reads the token out loud with the browser voice (when the browser has one) */
  const announce = (token) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(ANNOUNCE.replace('{token}', token.tokenNo).replace('{room}', token.room)))
  }

  const pickRoom = (e) => {
    setRoomKey(e.target.value)
    setNote(NOTES.ready)
  }

  /* ---------- Call Next ---------- */
  const callNext = () => {
    if (!room) {
      setDialog({ kind: 'warn', title: DIALOG_TEXT.counterTitle, msg: DIALOG_TEXT.counterMsg })
      return
    }
    if (current) {
      setDialog({ kind: 'warn', title: DIALOG_TEXT.busyTitle, msg: DIALOG_TEXT.busyMsg })
      return
    }
    if (!roomQueue.length) {
      setDialog({ kind: 'info', title: DIALOG_TEXT.queueTitle, msg: DIALOG_TEXT.queueMsg })
      return
    }
    /* announceAt tells the Public Display to show and read out this call */
    const next = { ...roomQueue[0], status: 'called', room: room.room, counter: room.counter, consultant: room.consultant, callTime: nowTime(), announceAt: Date.now() }
    updateToken(next.id, next)
    setNote(NOTES.called.replace('{token}', next.tokenNo))
    announce(next)
  }

  /* ---------- Buttons under the current patient ---------- */
  const patientAction = (key) => {
    const token = current.tokenNo
    if (key === 'recall') {
      updateToken(current.id, { announceAt: Date.now() })
      setNote(NOTES.recalled.replace('{token}', token))
      announce(current)
      return
    }
    if (key === 'serve') {
      updateToken(current.id, { status: 'serving', serveTime: nowTime() })
      setNote(NOTES.serving.replace('{token}', token))
      return
    }
    /* Hold, Skip and Complete free the room for the next patient */
    const changes = { hold: { status: 'hold' }, skip: { status: 'skipped' }, complete: { status: 'completed', completeTime: nowTime() } }
    updateToken(current.id, changes[key])
    setNote(NOTES[key].replace('{token}', token))
  }

  /* Reloads the shared list so changes made on the other token pages show here */
  const refresh = () => {
    setTokens(loadTokens())
    showToast(TOAST.refreshed)
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.headLeft}>
          <span className={styles.headIcon}>{icon('doctor', styles.headSvg)}</span>
          <div className={styles.titles}>
            <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
            <h1 className={styles.title}>{PAGE.title}</h1>
            <span className={styles.subtitle}>{PAGE.subtitle}</span>
          </div>
        </div>
        <span className={styles.livePill}>
          <span className={styles.liveDot} />
          {PAGE.live}
        </span>
      </div>

      {/* ---------- Room picker + Call Next ---------- */}
      <section className={`${styles.card} ${styles.controlCard}`}>
        <div className={styles.controls}>
          <label className={styles.field}>
            <span className={styles.label}>{SELECT.label}</span>
            <select className={styles.input} value={roomKey} onChange={pickRoom}>
              <option value="">{SELECT.placeholder}</option>
              {groups.map((g) => (
                <optgroup key={g} label={g}>
                  {ROOMS.filter((r) => r.department === g).map((r) => (
                    <option key={r.key} value={r.key}>{r.label}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <button type="button" className={styles.callBtn} onClick={callNext}>
            {icon('megaphone')}
            {BUTTONS.callNext}
          </button>
          <button type="button" className={styles.refreshBtn} onClick={refresh}>
            {icon('refresh')}
            {BUTTONS.refresh}
          </button>
        </div>
      </section>

      {/* ---------- Selected room strip ---------- */}
      {room && (
        <div className={styles.infoStrip}>
          <div className={styles.infoCell}>
            <span className={styles.infoLabel}>{INFO.department}</span>
            <span className={styles.infoValue}>{room.department}</span>
          </div>
          <div className={styles.infoCell}>
            <span className={styles.infoLabel}>{INFO.room}</span>
            <span className={styles.infoValue}>{room.label}</span>
          </div>
          <div className={styles.infoCell}>
            <span className={styles.infoLabel}>{INFO.routing}</span>
            <span className={styles.infoValue}>{room.routing}</span>
          </div>
          <div className={`${styles.infoCell} ${styles.infoWaiting}`}>
            <span className={styles.infoLabel}>{INFO.waiting}</span>
            <span className={styles.waitingValue}>{roomQueue.length}</span>
          </div>
        </div>
      )}

      <div className={styles.layout}>
        {/* ---------- Current patient ---------- */}
        <section className={`${styles.card} ${styles.currentCard}`}>
          <span className={styles.cardEyebrow}>{CURRENT.title}</span>
          <span className={styles.cardSub}>{CURRENT.subtitle}</span>

          <div className={styles.tokenBig}>{currentView ? currentView.tokenNo : CURRENT.noToken}</div>
          <h2 className={styles.patientName}>{currentView ? currentView.name : CURRENT.noPatient}</h2>
          {currentView && <span className={`${styles.statusPill} ${styles[`status_${currentView.status}`]}`}>{currentView.status}</span>}

          <div className={styles.boxes}>
            {CURRENT.fields.map((f) => (
              <div key={f.key} className={styles.box}>
                <span className={styles.boxLabel}>{f.label}</span>
                <span className={styles.boxValue}>{currentView ? currentView[f.key] : '-'}</span>
              </div>
            ))}
          </div>

          <div className={styles.note}>{note}</div>

          <div className={styles.actionRow}>
            {PATIENT_ACTIONS.map((a) => (
              <button
                key={a.key}
                type="button"
                className={`${styles.actionBtn} ${styles[`action_${a.key}`]}`}
                disabled={!current || (a.key === 'serve' && current.status === 'serving')}
                onClick={() => patientAction(a.key)}
              >
                {icon(a.icon)}
                {a.label}
              </button>
            ))}
          </div>
        </section>

        {/* ---------- Live queue ---------- */}
        <section className={`${styles.card} ${styles.queueCard}`}>
          <div className={styles.queueBar}>
            <div>
              <h3 className={styles.queueTitle}>
                {icon('users', styles.queueIcon)}
                {QUEUE.title}
              </h3>
              <span className={styles.queueSub}>{room ? `${room.department} • ${room.room}` : QUEUE.noRoomSub}</span>
            </div>
            <div className={styles.queueCount}>
              <span className={styles.queueCountLabel}>{QUEUE.waiting}</span>
              <span className={styles.queueCountValue}>{roomQueue.length}</span>
            </div>
          </div>

          <div className={styles.queueBody}>
            {!room && (
              <div className={styles.queueEmpty}>
                {icon('door', styles.emptyIcon)}
                <strong className={styles.emptyTitle}>{QUEUE.noRoomTitle}</strong>
                <span className={styles.emptyText}>{QUEUE.noRoomText}</span>
              </div>
            )}

            {room && roomQueue.length === 0 && (
              <div className={styles.queueEmpty}>
                <span className={styles.clearIcon}>{icon('check', styles.clearSvg)}</span>
                <strong className={styles.emptyTitle}>{QUEUE.clearTitle}</strong>
                <span className={styles.emptyText}>{QUEUE.clearText}</span>
              </div>
            )}

            {room &&
              roomQueue.map((t, i) => (
                <div key={t.id} className={`${styles.queueItem} ${i === 0 ? styles.queueNext : ''}`}>
                  <span className={styles.queueNo}>{i + 1}</span>
                  <div className={styles.queueInfo}>
                    <span className={styles.queueToken}>{t.tokenNo}</span>
                    <span className={styles.queueName}>{t.name}</span>
                    <span className={styles.queueMeta}>{`${t.mrNo} · ${t.opdNo}`}</span>
                  </div>
                  <div className={styles.queueRight}>
                    <span className={styles.queueTime}>{time12(t.time)}</span>
                    <span className={styles.priority}>{t.priority}</span>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </div>

      {/* ---------- Counter Required / Patient In Room / Queue dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${styles[`dialog_${dialog.kind}`]}`}>{dialog.kind === 'info' ? 'i' : '!'}</div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DoctorCounterConsole
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './MdeAssessment.module.css'
import { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, QUESTIONS, DEFAULTS, AUTO, EXCLUSIVE, SUICIDE_LINK, AUTO_TAG, RESULT, BUTTONS, DIALOG_TEXT, TOAST, STORE, SCREEN_STORE, SCREEN_QUESTIONS, PATIENTS, ICONS } from './MdeAssessmentData'

const MdeAssessment = () => {
  const navigate = useNavigate()

  const pad = (n) => String(n).padStart(2, '0')
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = () => isoOf(new Date())
  const monthsAgo = (n) => {
    const d = new Date()
    d.setMonth(d.getMonth() - n)
    return isoOf(d)
  }

  /* Read a saved object from the browser (empty if missing or blocked) */
  const readStore = (key) => {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (value && typeof value === 'object' && !Array.isArray(value)) return value
    } catch {
      /* storage blocked: start empty */
    }
    return {}
  }

  const [saved, setSaved] = useState(() => readStore(STORE))
  const [patient, setPatient] = useState(null)
  const [answers, setAnswers] = useState(DEFAULTS)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState({ from: monthsAgo(SEARCH.monthsBack), to: todayIso(), text: '' })
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(null)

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

  const formatDate = (iso) => iso.split('-').reverse().join('-')

  const today = todayIso()
  const savedDates = Object.values(saved).map((s) => s.savedOn)
  const counts = {
    today: savedDates.filter((d) => d === today).length,
    month: savedDates.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: savedDates.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Links with the Screening page */
  const screening = patient ? readStore(SCREEN_STORE)[patient.opdNo] : null
  /* "yes" if any of the matching Screening questions was Yes */
  const screenAnswer = screening && screening.values ? (SCREEN_QUESTIONS.some((id) => screening.values[id] === 'yes') ? 'yes' : 'no') : null
  const isSaved = patient ? Boolean(saved[patient.opdNo]) : false

  /* Result guide */
  const yesCount = Object.values(answers).filter((a) => a === 'yes').length
  const met = Object.entries(RESULT.rule).every(([id, value]) => answers[id] === value)

  /* ---------- Search OPD patient ---------- */
  const text = search.text.trim().toLowerCase()
  const results = PATIENTS.filter(
    (p) =>
      (!search.from || p.date >= search.from) &&
      (!search.to || p.date <= search.to) &&
      (!text || [p.name, p.opdNo, p.mrNo].some((v) => v.toLowerCase().includes(text))),
  )

  const pickPatient = (p) => {
    setPatient(p)
    setSearchOpen(false)
    const old = saved[p.opdNo]
    setAnswers(old ? { ...DEFAULTS, ...old.values } : DEFAULTS)
    if (old) showToast(TOAST.loaded)
  }

  /* ---------- Answers ---------- */
  const answer = (id, value) =>
    setAnswers((prev) => {
      const next = { ...prev, [id]: value }
      /* Only one of "current" / "past" can be Yes */
      const other = EXCLUSIVE.find((pair) => pair.includes(id))
      if (other && value === 'yes') next[other.find((q) => q !== id)] = 'no'
      /* A5b follows the other answers: enough "Yes" in the group and A4 = Yes */
      if (AUTO.group.includes(id) || AUTO.also.includes(id)) {
        const yes = AUTO.group.filter((q) => next[q] === 'yes').length
        const also = AUTO.also.every((q) => next[q] === 'yes')
        next[AUTO.target] = yes >= AUTO.needed && also ? 'yes' : 'no'
      }
      return next
    })

  const save = () => {
    if (!patient) {
      setDialog({ ok: false, title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.requiredMsg })
      return
    }
    const isUpdate = Boolean(saved[patient.opdNo])
    const next = { ...saved, [patient.opdNo]: { values: answers, yesCount, criteriaMet: met, savedOn: today } }
    setSaved(next)
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setDialog({ ok: true, title: DIALOG_TEXT.savedTitle, msg: isUpdate ? DIALOG_TEXT.updatedMsg : DIALOG_TEXT.savedMsg })
  }

  const clear = () => {
    setAnswers(DEFAULTS)
    setPatient(null)
    showToast(TOAST.cleared)
  }

  const show = (v) => v || PATIENT.empty

  const screenPill = () => {
    if (!screenAnswer) return <span className={`${styles.linkPill} ${styles.linkMissing}`}>{PATIENT.notScreened}</span>
    const yes = screenAnswer === 'yes'
    return <span className={`${styles.linkPill} ${yes ? styles.linkWarn : styles.linkOk}`}>{yes ? PATIENT.screenYes : PATIENT.screenNo}</span>
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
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

      {/* ---------- Patient strip ---------- */}
      <section className={`${styles.card} ${styles.patientCard}`}>
        <button type="button" className={styles.searchPatient} onClick={() => setSearchOpen(true)}>
          <span className={styles.searchCircle}>{icon('userSearch', styles.searchSvg)}</span>
          {PATIENT.searchBtn}
        </button>

        <div className={styles.patientInfo}>
          <div className={styles.patientTop}>
            <span className={styles.patientName}>
              {patient ? `${patient.title} ${patient.name}` : PATIENT.empty}
              <span className={styles.relative}>{patient ? `${patient.relation} ${patient.relative}` : PATIENT.empty}</span>
            </span>
            <span className={`${styles.idPill} ${styles.mrPill}`}>{patient ? patient.mrNo : PATIENT.mrEmpty}</span>
            <span className={`${styles.idPill} ${styles.opdPill}`}>{patient ? patient.opdNo : PATIENT.opdEmpty}</span>
            <span className={`${styles.idPill} ${styles.activePill}`}>{PATIENT.active}</span>
          </div>
          <div className={styles.patientMeta}>
            <span>{icon('user', styles.metaIcon)}{patient ? `${patient.gender} / ${patient.age} Y` : PATIENT.empty}</span>
            <span>{icon('calendar', styles.metaIcon)}{patient ? formatDate(patient.dob) : PATIENT.empty}</span>
            <span>{icon('phone', styles.metaIcon)}{show(patient && patient.phone)}</span>
            <span>{icon('card', styles.metaIcon)}{show(patient && patient.cnic)}</span>
          </div>
          {patient && (
            <div className={styles.linkRow}>
              {screenPill()}
              {isSaved && <span className={`${styles.linkPill} ${styles.linkOk}`}>{PATIENT.saved}</span>}
            </div>
          )}
        </div>

        <div className={styles.scanBox}>
          {icon('qr', styles.qrSvg)}
          <span className={styles.scanLabel}>{PATIENT.scan}</span>
        </div>
      </section>

      {/* ---------- Questions table (Urdu) ---------- */}
      <section className={`${styles.card} ${styles.urduTable}`} dir="rtl">
        <div className={styles.qHead}>
          <span>{TABLE_HEAD.no}</span>
          <span>{TABLE_HEAD.question}</span>
          <span className={styles.answerHead}>{TABLE_HEAD.answer}</span>
        </div>
        {QUESTIONS.map((q) => (
          <div key={q.id} className={`${styles.qRow} ${answers[q.id] === 'yes' ? styles.qRowYes : ''}`}>
            <span className={styles.qNo} dir="ltr">
              {q.id}
              {q.id === AUTO.target && <span className={styles.autoTag}>{AUTO_TAG}</span>}
            </span>
            <p className={styles.qText}>{q.text}</p>
            <div className={styles.toggle}>
              <button
                type="button"
                className={`${styles.ynBtn} ${styles.yesBtn} ${answers[q.id] === 'yes' ? styles.ynOn : ''}`}
                aria-pressed={answers[q.id] === 'yes'}
                onClick={() => answer(q.id, 'yes')}
              >
                {TABLE_HEAD.yes}
              </button>
              <button
                type="button"
                className={`${styles.ynBtn} ${styles.noBtn} ${answers[q.id] === 'no' ? styles.ynOn : ''}`}
                aria-pressed={answers[q.id] === 'no'}
                onClick={() => answer(q.id, 'no')}
              >
                {TABLE_HEAD.no2}
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* ---------- Result guide ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('clipboard', styles.barIcon)}
          <h2 className={styles.cardTitle}>{RESULT.title}</h2>
          <span className={styles.yesPill}>{`${RESULT.yesCount}: ${yesCount} / ${QUESTIONS.length}`}</span>
        </div>
        <div className={styles.resultBody}>
          <span className={`${styles.resultBadge} ${met ? styles.resultMet : styles.resultNot}`}>
            {met ? RESULT.met : RESULT.notMet}
          </span>
          <div className={styles.checkList}>
            {RESULT.checks.map((c) => (
              <span key={c.id} className={`${styles.checkPill} ${answers[c.id] === RESULT.rule[c.id] ? styles.checkOk : ''}`}>
                {answers[c.id] === RESULT.rule[c.id] && icon('check', styles.smallIcon)}
                {c.label}
              </span>
            ))}
          </div>
          {answers[SUICIDE_LINK.id] === 'yes' && (
            <div className={styles.alertBox}>
              <span>{SUICIDE_LINK.text}</span>
              <button type="button" className={styles.alertBtn} onClick={() => navigate(SUICIDE_LINK.path)}>
                {SUICIDE_LINK.button}
                {icon('arrow')}
              </button>
            </div>
          )}
          <span className={styles.hint}>{RESULT.note}</span>
        </div>
      </section>

      <div className={styles.btnRow}>
        <button type="button" className={styles.saveBtn} onClick={save}>
          {icon('save')}
          {BUTTONS.save}
        </button>
        <button type="button" className={styles.clearBtn} onClick={clear}>
          {icon('reset')}
          {BUTTONS.clear}
        </button>
      </div>

      {/* ---------- Search OPD Patient popup ---------- */}
      {searchOpen && (
        <div className={styles.overlay} onClick={() => setSearchOpen(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>{SEARCH.title}</h3>
              <button type="button" className={styles.closeBtn} aria-label={SEARCH.close} onClick={() => setSearchOpen(false)}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.searchGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.from}</span>
                  <input className={`${styles.input} ${styles.mono}`} type="date" value={search.from} onChange={(e) => setSearch((s) => ({ ...s, from: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.to}</span>
                  <input className={`${styles.input} ${styles.mono}`} type="date" value={search.to} onChange={(e) => setSearch((s) => ({ ...s, to: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{SEARCH.search}</span>
                  <input className={styles.input} value={search.text} placeholder={SEARCH.searchHint} autoFocus onChange={(e) => setSearch((s) => ({ ...s, text: e.target.value }))} />
                </label>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.length === 0 ? (
                      <tr>
                        <td colSpan={SEARCH.columns.length} className={styles.empty}>{SEARCH.empty}</td>
                      </tr>
                    ) : (
                      results.map((p) => (
                        <tr key={p.opdNo} className={styles.tr}>
                          <td className={styles.td}>
                            <button type="button" className={styles.selectBtn} onClick={() => pickPatient(p)}>
                              {icon('check', styles.smallIcon)}
                              {SEARCH.select}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.opdNo}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                          <td className={styles.td}>{p.service}</td>
                          <td className={styles.td}>{`${p.age} / ${p.gender[0]}`}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{formatDate(p.date)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.modalFoot}>{SEARCH.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${dialog.ok ? styles.dialogOk : styles.dialogWarn}`}>{dialog.ok ? icon('check', styles.dialogCheck) : '!'}</div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default MdeAssessment
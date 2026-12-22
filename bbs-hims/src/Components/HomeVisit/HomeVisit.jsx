import { useState } from 'react'
import styles from './HomeVisit.module.css'
import { PAGE, COUNTERS, PATIENT, SEARCH, TABLE_HEAD, SELECT_HINT, QUESTIONS, DEFAULTS, BUTTONS, DIALOG_TEXT, TOAST, STORE, SOCIAL_STORE, PATIENTS, ICONS } from './HomeVisitData'

const HomeVisit = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = () => isoOf(new Date())
  const monthsAgo = (n) => {
    const d = new Date()
    d.setMonth(d.getMonth() - n)
    return isoOf(d)
  }

  /* Read a saved list/object from the browser (empty if missing or blocked) */
  const readStore = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (value && typeof value === 'object') return value
    } catch {
      /* storage blocked: use the fallback */
    }
    return fallback
  }

  const [visits, setVisits] = useState(() => {
    const list = readStore(STORE, [])
    return Array.isArray(list) ? list : []
  })
  const [patient, setPatient] = useState(null)
  const [form, setForm] = useState(DEFAULTS)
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
  const counts = {
    today: visits.filter((v) => v.savedOn === today).length,
    month: visits.filter((v) => v.savedOn.slice(0, 7) === today.slice(0, 7)).length,
    year: visits.filter((v) => v.savedOn.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Linked with the Social History page */
  const socialSaved = patient ? Boolean(readStore(SOCIAL_STORE, {})[patient.opdNo]) : false
  const patientVisits = patient ? visits.filter((v) => v.opdNo === patient.opdNo).length : 0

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
    setForm(DEFAULTS)
    setSearchOpen(false)
  }

  /* ---------- Form ---------- */
  const isOpen = (q) => !q.onlyIf || form[q.onlyIf.name] === q.onlyIf.value

  const handle = (e) => {
    const { name, value } = e.target
    setForm((prev) => {
      const next = { ...prev, [name]: value }
      /* Empty any answer that is now closed (e.g. reason when usage is Regular) */
      QUESTIONS.forEach((q) => {
        if (q.onlyIf && q.onlyIf.name === name && value !== q.onlyIf.value) next[q.name] = ''
      })
      return next
    })
  }

  const save = () => {
    if (!patient) {
      setDialog({ ok: false, title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.requiredMsg })
      return
    }
    if (!Object.values(form).some((v) => v.trim())) {
      setDialog({ ok: false, title: DIALOG_TEXT.emptyTitle, msg: DIALOG_TEXT.emptyMsg })
      return
    }
    const next = [...visits, { opdNo: patient.opdNo, mrNo: patient.mrNo, name: patient.name, values: form, savedOn: today }]
    setVisits(next)
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setForm(DEFAULTS)
    setDialog({ ok: true, title: DIALOG_TEXT.savedTitle, msg: DIALOG_TEXT.savedMsg })
  }

  const clear = () => {
    setForm(DEFAULTS)
    setPatient(null)
    showToast(TOAST.cleared)
  }

  const answer = (q) => {
    if (q.type === 'select') {
      return (
        <select className={styles.input} name={q.name} value={form[q.name]} onChange={handle}>
          <option value="">{SELECT_HINT}</option>
          {q.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }
    return (
      <input
        className={styles.input}
        name={q.name}
        value={form[q.name]}
        placeholder={q.placeholder}
        disabled={!isOpen(q)}
        onChange={handle}
      />
    )
  }

  const show = (v) => v || PATIENT.empty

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
              <span className={`${styles.linkPill} ${socialSaved ? styles.linkOk : styles.linkMissing}`}>
                {socialSaved ? PATIENT.socialSaved : PATIENT.socialMissing}
              </span>
              <span className={styles.linkPill}>{`${PATIENT.visits}: ${patientVisits}`}</span>
            </div>
          )}
        </div>

        <div className={styles.scanBox}>
          {icon('qr', styles.qrSvg)}
          <span className={styles.scanLabel}>{PATIENT.scan}</span>
        </div>
      </section>

      {/* ---------- Questions table ---------- */}
      <section className={styles.card}>
        <div className={styles.qHead}>
          <span>{TABLE_HEAD.no}</span>
          <span>{TABLE_HEAD.question}</span>
          <span className={styles.answerHead}>{TABLE_HEAD.answer}</span>
        </div>
        {QUESTIONS.map((q, i) => (
          <label key={q.name} className={styles.qRow}>
            <span className={styles.qNo}>{i + 1}</span>
            <span className={styles.qText}>{q.label}</span>
            <span className={styles.qAnswer}>{answer(q)}</span>
          </label>
        ))}
      </section>

      <div className={styles.btnRow}>
        <button type="button" className={styles.saveBtn} onClick={save}>
          {icon('save')}
          {BUTTONS.save}
        </button>
        <button type="button" className={styles.clearBtn} onClick={clear}>
          {icon('eraser')}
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

export default HomeVisit
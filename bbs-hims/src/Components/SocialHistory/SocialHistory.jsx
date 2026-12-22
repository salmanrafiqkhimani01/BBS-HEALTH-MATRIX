import { useState } from 'react'
import styles from './SocialHistory.module.css'
import { PAGE, COUNTERS, PATIENT, SEARCH, FORM_TITLE, ROWS, DEFAULTS, BUTTONS, DIALOG_TEXT, TOAST, STORE, PATIENTS, ICONS } from './SocialHistoryData'

const SocialHistory = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = () => isoOf(new Date())
  const monthsAgo = (n) => {
    const d = new Date()
    d.setMonth(d.getMonth() - n)
    return isoOf(d)
  }

  /* ---------- Saved social histories (by OPD No) ---------- */
  const loadSaved = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE))
      if (saved && typeof saved === 'object') return saved
    } catch {
      /* storage blocked: start empty */
    }
    return {}
  }

  const [saved, setSaved] = useState(loadSaved)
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
  const savedDates = Object.values(saved).map((s) => s.savedOn)
  const counts = {
    today: savedDates.filter((d) => d === today).length,
    month: savedDates.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: savedDates.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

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
    setForm(old ? { ...DEFAULTS, ...old.values } : DEFAULTS)
    if (old) showToast(TOAST.loaded)
  }

  /* ---------- Form ---------- */
  const handle = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const save = () => {
    if (!patient) {
      setDialog({ ok: false, title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.requiredMsg })
      return
    }
    const isUpdate = Boolean(saved[patient.opdNo])
    const next = { ...saved, [patient.opdNo]: { values: form, savedOn: today } }
    setSaved(next)
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setDialog({ ok: true, title: DIALOG_TEXT.savedTitle, msg: isUpdate ? DIALOG_TEXT.updatedMsg : DIALOG_TEXT.savedMsg })
  }

  const clear = () => {
    setForm(DEFAULTS)
    setPatient(null)
    showToast(TOAST.cleared)
  }

  const radioGroup = (f) => (
    <div className={styles.radioBox}>
      {f.options.map((o) => (
        <label key={o.value} className={styles.radio}>
          <input type="radio" name={f.name} value={o.value} checked={form[f.name] === o.value} onChange={handle} />
          <span className={styles.urdu}>{o.label}</span>
        </label>
      ))}
    </div>
  )

  const textBox = (name, placeholder, rtl, number) => (
    <input
      className={`${styles.input} ${rtl ? styles.rtl : ''}`}
      name={name}
      value={form[name]}
      placeholder={placeholder}
      dir={rtl ? 'auto' : 'ltr'}
      inputMode={number ? 'numeric' : undefined}
      onChange={handle}
    />
  )

  const field = (f) => (
    <div key={f.name} className={`${styles.field} ${styles[`span${f.span}`]}`}>
      <span className={styles.label}>{f.label}</span>
      {f.type === 'radio' && !f.text && radioGroup(f)}
      {f.type === 'radio' && f.text && (
        <div className={styles.radioText}>
          {radioGroup(f)}
          {textBox(f.text.name, f.text.placeholder, true)}
        </div>
      )}
      {f.type === 'text' && textBox(f.name, f.placeholder, f.rtl, f.number)}
      {f.type === 'select' && (
        <select className={styles.input} name={f.name} value={form[f.name]} onChange={handle}>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </div>
  )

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
          </div>
          <div className={styles.patientMeta}>
            <span>{icon('user', styles.metaIcon)}{patient ? `${patient.gender} / ${patient.age} Y` : PATIENT.empty}</span>
            <span>{icon('calendar', styles.metaIcon)}{patient ? formatDate(patient.dob) : ''}</span>
            <span>{icon('phone', styles.metaIcon)}{show(patient && patient.phone)}</span>
            <span>{icon('card', styles.metaIcon)}{show(patient && patient.cnic)}</span>
          </div>
        </div>
      </section>

      {/* ---------- Social history form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('users', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>
        <div className={styles.formBody}>
          {ROWS.map((row) => (
            <div key={row[0].name} className={styles.row}>
              {row.map((f) => field(f))}
            </div>
          ))}
        </div>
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

export default SocialHistory
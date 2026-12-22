import { useState } from 'react'
import styles from './TechnologistScreen.module.css'
import {
  PAGE, COUNTERS, ECG, FILTERS, DEPARTMENTS, PRIORITIES, STATUSES, WORKLIST, TECH, PATH, ENTRY, FLAGS, ALERT, MSG, STORE, MACHINE_STORE, TESTS, ICONS,
} from './TechnologistScreenData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowLocal = () => {
  const d = new Date()
  return `${todayIso()}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06T09:30 → 06-Nov-2026 09:30 */
const showAt = (v) => `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}`

const readJson = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

const flagOf = (p, value) => {
  if (value === '' || Number.isNaN(Number(value))) return ''
  const v = Number(value)
  return v < p.low ? 'L' : v > p.high ? 'H' : 'N'
}

/* Machine values released to the Technologist for this lab no + test */
const machineValues = (t) => {
  const sets = readJson(MACHINE_STORE).sets || {}
  const set = Object.values(sets).find((s) => s.lab === t.lab && s.test === t.testCode && s.status === 'RELEASED')
  if (!set) return null
  return { analyzer: set.analyzer, values: Object.fromEntries(set.rows.map((r) => [r.param, String(r.value)])) }
}

const blankFilter = { dept: '', priority: 'All', status: 'All', q: '' }

/* Technologist Screen */
const TechnologistScreen = () => {
  const [results, setResults] = useState(() => readJson(STORE))
  const [form, setForm] = useState(blankFilter)
  const [applied, setApplied] = useState(blankFilter)
  const [deptOpen, setDeptOpen] = useState(false)
  const [deptQuery, setDeptQuery] = useState('')
  const [selId, setSelId] = useState(null)
  const [open, setOpen] = useState(null)
  const [values, setValues] = useState({})
  const [remarks, setRemarks] = useState('')
  const [machine, setMachine] = useState(null)
  const [alert, setAlert] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const popup = (m, v = {}) => setAlert({ title: m.title, text: fill(m.text, v) })
  const save = (next) => {
    writeJson(STORE, next)
    setResults(next)
  }

  const techOf = (t) => results[t.id]?.tech || 'PENDING'
  const pathOf = (t) => results[t.id]?.path || 'PENDING'

  /* ---------- Worklist ---------- */
  const sorted = [...TESTS].sort((a, b) => b.received.localeCompare(a.received))
  const hasFilter = applied.dept || applied.priority !== 'All' || applied.status !== 'All' || applied.q.trim()
  /* Does a test match the given filters? */
  const matches = (t, f) => {
    const q = f.q.trim().toLowerCase()
    return (
      (!f.dept || t.dept === f.dept) &&
      (f.priority === 'All' || t.priority === f.priority) &&
      (f.status === 'All' || (f.status === 'Pending' ? techOf(t) !== 'VERIFIED' : techOf(t) === 'VERIFIED')) &&
      (!q || [t.lab, t.mr, t.patientNo, t.patient, t.test].join(' ').toLowerCase().includes(q))
    )
  }
  const filtered = sorted.filter((t) => matches(t, applied))
  /* Latest 10 by default; a search shows every match */
  const rows = hasFilter ? filtered : filtered.slice(0, WORKLIST.latest)

  /* Test shown in the detail panel (first row when none is picked) */
  const sel = rows.find((t) => t.id === selId) || rows[0]

  const today = todayIso()
  const counts = {
    today: TESTS.filter((t) => t.received.slice(0, 10) === today).length,
    month: TESTS.filter((t) => t.received.slice(0, 7) === today.slice(0, 7)).length,
    year: TESTS.filter((t) => t.received.slice(0, 4) === today.slice(0, 4)).length,
  }

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const search = () => {
    setApplied(form)
    setDeptOpen(false)
    setSelId(null)
    const n = sorted.filter((t) => matches(t, form)).length
    showToast(fill(MSG.found, { n }), 'info')
  }

  const refresh = () => {
    setForm(blankFilter)
    setApplied(blankFilter)
    setSelId(null)
    setResults(readJson(STORE))
    showToast(MSG.refreshed, 'info')
  }

  const pickDept = (d) => {
    setF('dept', d)
    setDeptOpen(false)
    setDeptQuery('')
  }

  const deptList = DEPARTMENTS.filter((d) => d.toLowerCase().includes(deptQuery.trim().toLowerCase()))

  /* ---------- Result entry ---------- */
  const openEntry = (t) => {
    const savedRes = results[t.id]
    const m = savedRes ? null : machineValues(t)
    setOpen(t)
    setMachine(m)
    setValues(savedRes?.values || m?.values || {})
    setRemarks(savedRes?.remarks || '')
  }

  const locked = open && techOf(open) === 'VERIFIED'

  const store = (tech) => save({ ...results, [open.id]: { tech, path: 'PENDING', values, remarks: remarks.trim(), at: nowLocal() } })

  const saveDraft = () => {
    store('DRAFT')
    showToast(fill(MSG.draft, { lab: open.lab }), 'info')
    setOpen(null)
  }

  const askVerify = () => {
    const missing = open.params.find((p) => (values[p.code] ?? '').trim() === '')
    if (missing) return popup(MSG.missing, { name: missing.name })
    const bad = open.params.find((p) => Number.isNaN(Number(values[p.code])))
    if (bad) return popup(MSG.number, { name: bad.name })
    setConfirm({ ...MSG.verifyAsk, text: fill(MSG.verifyAsk.text, { test: open.test, lab: open.lab }) })
  }

  const verify = () => {
    store('VERIFIED')
    showToast(fill(MSG.verified, { test: open.test, lab: open.lab }))
    setConfirm(null)
    setOpen(null)
  }

  /* Label + value row in the detail panel */
  const infoRow = (label, value) => (
    <div key={label} className={styles.infoRow}>
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  )

  const pill = (text, tone) => <span className={`${styles.pill} ${styles[`pill_${tone}`]}`}>{text}</span>
  const prTone = { Routine: 'muted', STAT: 'red', Urgent: 'amber' }
  const techTone = { PENDING: 'amber', DRAFT: 'violet', VERIFIED: 'green' }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'info' ? 'info' : 'checkCircle', styles.toastIcon)}
          {toast.msg}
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

      {/* ---------- Subtitle + Refresh ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={refresh}>
          {icon('refresh', styles.iconSm)}
          {PAGE.refresh}
        </button>
      </div>

      {/* ---------- Filters ---------- */}
      <section className={styles.filterBar} aria-label={FILTERS.title}>
        <div className={styles.filterGrid}>
          <div className={styles.field}>
            <span className={styles.labelDark}>{FILTERS.dept}</span>
            <div className={styles.combo}>
              <button type="button" className={`${styles.input} ${styles.inputDark} ${styles.comboBtn}`} onClick={() => setDeptOpen((o) => !o)} aria-expanded={deptOpen}>
                <span className={form.dept ? '' : styles.placeholder}>{form.dept || FILTERS.deptAll}</span>
                {icon('chevDown', styles.iconSm)}
              </button>
              {deptOpen && (
                <div className={styles.comboPanel}>
                  <input autoFocus className={`${styles.input} ${styles.comboSearch}`} value={deptQuery} placeholder={FILTERS.deptSearch} onChange={(e) => setDeptQuery(e.target.value)} />
                  <div className={styles.comboList}>
                    <button type="button" className={`${styles.comboItem} ${!form.dept ? styles.comboOn : ''}`} onClick={() => pickDept('')}>
                      {FILTERS.deptAll}
                    </button>
                    {deptList.map((d) => (
                      <button key={d} type="button" className={`${styles.comboItem} ${form.dept === d ? styles.comboOn : ''}`} onClick={() => pickDept(d)}>
                        {d}
                      </button>
                    ))}
                    {deptList.length === 0 && <span className={styles.comboNone}>{FILTERS.deptNone}</span>}
                  </div>
                </div>
              )}
            </div>
          </div>

          <label className={styles.field}>
            <span className={styles.labelDark}>{FILTERS.priority}</span>
            <select className={`${styles.input} ${styles.inputDark}`} value={form.priority} onChange={(e) => setF('priority', e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.labelDark}>{FILTERS.status}</span>
            <select className={`${styles.input} ${styles.inputDark}`} value={form.status} onChange={(e) => setF('status', e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.labelDark}>{FILTERS.search}</span>
            <input
              className={`${styles.input} ${styles.inputDark}`}
              value={form.q}
              placeholder={FILTERS.searchHint}
              onChange={(e) => setF('q', e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  search()
                }
              }}
            />
          </label>

          <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.searchBtn}`} onClick={search}>
            {icon('search', styles.iconSm)}
            {FILTERS.button}
          </button>
        </div>
      </section>

      {/* ---------- Worklist list + dark detail panel ---------- */}
      <div className={styles.layout}>
        <div className={styles.list}>
          <div className={styles.listHead}>
            <h2 className={styles.cardTitle}>{WORKLIST.title}</h2>
            <small className={styles.cardSub}>{WORKLIST.sub}</small>
          </div>
          {rows.length === 0 ? (
            <p className={styles.empty}>{WORKLIST.empty}</p>
          ) : (
                        <>
              {/* Rows scroll inside this box so the page does not get too long */}
              <div className={styles.listScroll}>
                {rows.map((t, i) => (
                  <button key={t.id} type="button" className={`${styles.caseRow} ${t.id === sel?.id ? styles.caseOn : ''}`} aria-pressed={t.id === sel?.id} onClick={() => setSelId(t.id)}>
                    <span className={styles.rowNo}>{i + 1}</span>
                    <code className={styles.code}>{t.lab}</code>
                    <span className={styles.caseText}>
                      <span className={styles.caseName}>
                        <strong>{t.test}</strong>
                        <small>{`· ${t.patient}`}</small>
                      </span>
                      <small>{`${t.dept} · ${showAt(t.received)}`}</small>
                    </span>
                    <span className={styles.caseEnd}>
                      {t.priority !== 'Routine' && pill(t.priority, prTone[t.priority])}
                      {pill(TECH[techOf(t)], techTone[techOf(t)])}
                    </span>
                  </button>
                ))}
              </div>
              <p className={styles.hint}>{WORKLIST.hint}</p>
            </>
          )}
        </div>

        {sel && (
          <aside className={styles.preview}>
            <div className={styles.previewHead}>
              <code className={styles.previewNo}>{sel.lab}</code>
              {pill(sel.priority, prTone[sel.priority])}
              <span className={styles.previewDate}>{showAt(sel.received)}</span>
            </div>
            <div className={styles.previewBody}>
              <div>
                <h2 className={styles.previewName}>{sel.test}</h2>
                <small className={styles.previewDept}>{sel.dept}</small>
              </div>
              <div>
                {infoRow(WORKLIST.columns[4], sel.patient)}
                {infoRow(WORKLIST.columns[2], sel.mr)}
                {infoRow(WORKLIST.columns[3], sel.patientNo)}
                {infoRow(WORKLIST.columns[7], showAt(sel.received))}
              </div>
              <div className={styles.statusGrid}>
                <div className={styles.statusBox}>
                  <span className={styles.labelDark}>{WORKLIST.columns[8]}</span>
                  {pill(TECH[techOf(sel)], techTone[techOf(sel)])}
                </div>
                <div className={styles.statusBox}>
                  <span className={styles.labelDark}>{WORKLIST.columns[9]}</span>
                  {pill(PATH[pathOf(sel)], pathOf(sel) === 'SIGNED' ? 'green' : 'muted')}
                </div>
              </div>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.openBtn}`} onClick={() => openEntry(sel)}>
                {icon(techOf(sel) === 'VERIFIED' ? 'eye' : 'edit', styles.iconSm)}
                {techOf(sel) === 'VERIFIED' ? WORKLIST.view : WORKLIST.enter}
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* ---------- Result entry popup ---------- */}
      {open && (
        <div className={styles.overlay} onClick={() => setOpen(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <span className={styles.cardIcon}>{icon('flask', styles.iconSm)}</span>
              <h2 className={styles.modalTitle}>{ENTRY.title}</h2>
              {pill(open.priority, prTone[open.priority])}
              <button type="button" className={styles.closeBtn} aria-label={ENTRY.close} onClick={() => setOpen(null)}>
                {icon('x', styles.iconSm)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.infoGrid}>
                {ENTRY.info.map((b) => (
                  <div key={b.key} className={styles.infoBox}>
                    <span>{b.label}</span>
                    <strong>{b.key === 'ageSex' ? `${open.age} / ${open.gender}` : open[b.key]}</strong>
                  </div>
                ))}
              </div>

              {machine && (
                <p className={styles.note}>
                  {icon('chip', styles.iconSm)}
                  {fill(ENTRY.machine, { analyzer: machine.analyzer })}
                </p>
              )}
              {locked && (
                <p className={`${styles.note} ${styles.noteOk}`}>
                  {icon('check', styles.iconSm)}
                  {ENTRY.locked}
                </p>
              )}

              <div className={styles.tableWrapBox}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {ENTRY.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {open.params.map((p) => {
                      const f = flagOf(p, values[p.code] ?? '')
                      return (
                        <tr key={p.code} className={styles.tr}>
                          <td className={styles.td}>
                            <span className={styles.stack}>
                              <strong>{p.name}</strong>
                              <small>{p.code}</small>
                            </span>
                          </td>
                          <td className={styles.td}>
                            <input
                              className={`${styles.input} ${styles.resultInput} ${f && f !== 'N' ? styles.resultOut : ''}`}
                              value={values[p.code] ?? ''}
                              disabled={locked}
                              inputMode="decimal"
                              aria-label={p.name}
                              onChange={(e) => setValues((v) => ({ ...v, [p.code]: e.target.value }))}
                            />
                          </td>
                          <td className={styles.td}>{p.unit || '—'}</td>
                          <td className={styles.td}>{`${p.low} - ${p.high}`}</td>
                          <td className={styles.td}>{f ? <span className={`${styles.flag} ${styles[`flag_${f}`]}`}>{FLAGS[f]}</span> : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <label className={styles.field}>
                <span className={styles.label}>{ENTRY.remarks}</span>
                <textarea className={`${styles.input} ${styles.textarea}`} value={remarks} disabled={locked} placeholder={ENTRY.remarksHint} onChange={(e) => setRemarks(e.target.value)} />
              </label>
            </div>

            <div className={styles.modalFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setOpen(null)}>
                {ENTRY.close}
              </button>
              {!locked && (
                <>
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={saveDraft}>
                    {icon('save', styles.iconSm)}
                    {ENTRY.save}
                  </button>
                  <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={askVerify}>
                    {icon('check', styles.iconSm)}
                    {ENTRY.verify}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Confirm popup ---------- */}
      {confirm && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setConfirm(null)}>
          <div className={styles.alertBox} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.alertIcon} ${styles.askIcon}`}>{icon('question')}</span>
            <h3 className={styles.alertTitle}>{confirm.title}</h3>
            <p className={styles.alertText}>{confirm.text}</p>
            <div className={styles.confirmBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={verify}>
                {confirm.ok}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGray}`} onClick={() => setConfirm(null)}>
                {ALERT.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TechnologistScreen
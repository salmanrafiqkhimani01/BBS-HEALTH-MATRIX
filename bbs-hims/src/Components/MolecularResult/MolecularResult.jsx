import { useState } from 'react'
import styles from './MolecularResult.module.css'
import {
  PAGE, COUNTERS, ECG, STATS, WORKLIST, STATUS_FILTERS, STATUS, CASE, RESULT, RESULT_TYPES, FLAGS, STEPS, TARGETS, TEXT, PREVIOUS, AUDIT, ACTIONS, REPORT,
  ALERT, MSG, STORE, TEST_DEFAULTS, CASES, HISTORY, ICONS,
} from './MolecularResultData'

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
/* 2026-11-06T09:40 → 06-Nov-2026 09:40 */
const showAt = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}` : '-')

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && v.results && v.defaults ? v : { results: {}, defaults: {} }
  } catch {
    return { results: {}, defaults: {} }
  }
}

const writeStore = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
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

const blankForm = {
  specimen: '', platform: '', method: '', resultType: '', final: '', flag: '', ct: '', cutoff: '', load: '', unit: '',
  principle: '', interpretation: '', comments: '', remarks: '',
}
const blankTarget = () => ({ target: '', machine: '', final: '', ct: '', cutoff: '', load: '', unit: '', flag: '', interp: '' })
const TARGET_KEYS = ['target', 'machine', 'final', 'ct', 'cutoff', 'load', 'unit', 'flag', 'interp']

/* Method fields that "Save as Test Default" remembers per test */
const DEFAULT_KEYS = ['specimen', 'platform', 'method', 'unit', 'cutoff', 'principle', 'comments']

/* Molecular / PCR Result Studio */
const MolecularResult = () => {
  const [db, setDb] = useState(readStore)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sel, setSel] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [targets, setTargets] = useState([])
  const [report, setReport] = useState(false)
  const [alert, setAlert] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const popup = (m) => setAlert({ title: m.title, text: m.text })
  const save = (next) => {
    writeStore(next)
    setDb(next)
  }

  const statusOf = (c) => db.results[c.id]?.status || 'NONE'
  const rec = sel ? db.results[sel.id] : null
  const status = sel ? statusOf(sel) : 'NONE'
  const locked = status === 'SIGNED'

  /* ---------- Worklist ---------- */
  const q = query.trim().toLowerCase()
  const inFilter = (c) => {
    const s = statusOf(c)
    if (statusFilter === 'TECH') return s === 'NONE' || s === 'DRAFT'
    if (statusFilter === 'PATH') return s === 'VERIFIED'
    if (statusFilter === 'FINAL') return s === 'SIGNED'
    return true
  }
  const list = CASES.filter((c) => inFilter(c) && (!q || [c.lab, c.mr, c.patient, c.test].join(' ').toLowerCase().includes(q))).sort((a, b) => b.received.localeCompare(a.received))

  const stats = {
    pending: CASES.filter((c) => ['NONE', 'DRAFT'].includes(statusOf(c))).length,
    verified: CASES.filter((c) => statusOf(c) === 'VERIFIED').length,
    signed: CASES.filter((c) => statusOf(c) === 'SIGNED').length,
    selected: sel ? sel.lab : '-',
  }

  const today = todayIso()
  const counts = {
    today: CASES.filter((c) => c.received.slice(0, 10) === today).length,
    month: CASES.filter((c) => c.received.slice(0, 7) === today.slice(0, 7)).length,
    year: CASES.filter((c) => c.received.slice(0, 4) === today.slice(0, 4)).length,
  }

  const refresh = () => {
    setDb(readStore())
    showToast(MSG.refreshed, 'info')
  }

  /* Load a case: saved result, else the saved test default, else the built-in default */
  const selectCase = (c) => {
    const saved = db.results[c.id]
    const def = db.defaults[c.testCode] || TEST_DEFAULTS[c.testCode] || {}
    setSel(c)
    setForm(saved ? { ...blankForm, ...saved.form } : { ...blankForm, ...def })
    setTargets(saved ? saved.targets : [])
    showToast(fill(MSG.selected, { lab: c.lab, test: c.test }), 'info')
  }

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const setT = (i, k, v) => setTargets((list) => list.map((t, j) => (j === i ? { ...t, [k]: v } : t)))

  /* ---------- Actions ---------- */
  /* Every action needs a case; changes are blocked once signed */
  const guard = () => {
    if (!sel) {
      popup(MSG.select)
      return false
    }
    if (locked) {
      popup(MSG.locked)
      return false
    }
    return true
  }

  const store = (patch) => save({ ...db, results: { ...db.results, [sel.id]: { ...rec, form, targets, ...patch } } })

  const saveDefault = () => {
    if (!guard()) return
    const def = Object.fromEntries(DEFAULT_KEYS.map((k) => [k, form[k]]))
    save({ ...db, defaults: { ...db.defaults, [sel.testCode]: def } })
    showToast(fill(MSG.defaultSaved, { test: sel.test }))
  }

  const saveDraft = () => {
    if (!guard()) return
    store({ status: status === 'VERIFIED' ? 'VERIFIED' : 'DRAFT', savedAt: nowLocal() })
    showToast(fill(MSG.draft, { lab: sel.lab }), 'info')
  }

  const askVerify = () => {
    if (!guard()) return
    if (!form.resultType || !form.final.trim()) return popup(MSG.final)
    setConfirm({ ...MSG.verifyAsk, text: fill(MSG.verifyAsk.text, { test: sel.test, lab: sel.lab }), action: 'verify' })
  }

  const askSign = () => {
    if (!guard()) return
    if (status !== 'VERIFIED') return popup(MSG.verifyFirst)
    setConfirm({ ...MSG.signAsk, text: fill(MSG.signAsk.text, { test: sel.test, lab: sel.lab }), action: 'sign' })
  }

  const runConfirm = () => {
    const now = nowLocal()
    if (confirm.action === 'verify') {
      store({ status: 'VERIFIED', techAt: now })
      showToast(fill(MSG.verified, { lab: sel.lab }))
    } else {
      store({ status: 'SIGNED', pathAt: now })
      showToast(fill(MSG.signed, { lab: sel.lab }))
    }
    setConfirm(null)
  }

  const openReport = () => {
    if (!sel) return popup(MSG.select)
    if (status !== 'SIGNED') return popup(MSG.notReady)
    setReport(true)
  }

  /* ---------- Render helpers ---------- */
  const caseValue = (key) => {
    if (!sel) return key === 'mode' ? CASE.auto : '-'
    if (key === 'ageSex') return `${sel.age} / ${sel.sex}`
    if (key === 'received') return showAt(sel.received)
    if (key === 'mode') return form.flag ? CASE.manual : CASE.auto
    return sel[key]
  }

  const field = (label, control, dark = false) => (
    <label className={styles.field}>
      <span className={dark ? styles.labelDark : styles.label}>{label}</span>
      {control}
    </label>
  )

  const input = (k, hint = '') => <input className={styles.input} value={form[k]} placeholder={hint} disabled={locked} onChange={(e) => setF(k, e.target.value)} />
  const area = (k) => <textarea className={`${styles.input} ${styles.textarea}`} value={form[k]} disabled={locked} onChange={(e) => setF(k, e.target.value)} />

  /* One numbered step of the result entry (number + line on the left) */
  const step = (n, title, right, body) => (
    <section className={styles.step}>
      <div className={styles.stepRail}>
        <span className={styles.stepNo}>{n}</span>
        <span className={styles.stepLine} />
      </div>
      <div className={styles.stepBody}>
        <div className={styles.stepHead}>
          <h3 className={styles.stepTitle}>{title}</h3>
          {right}
        </div>
        {body}
      </div>
    </section>
  )

  const badge = (text, tone = 'light') => <span className={`${styles.badge} ${styles[`badge_${tone}`]}`}>{text}</span>
  const statusTone = { NONE: 'light', DRAFT: 'violet', VERIFIED: 'navy', SIGNED: 'green' }
  /* Badge colours on a dark background */
  const darkTone = (tone) => (tone === 'light' ? 'dim' : tone)
  const previous = sel ? HISTORY.filter((h) => h.mr === sel.mr) : []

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

      {/* ---------- Subtitle + Dept + Refresh ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.toolbar}>
          <span className={styles.deptTag}>{PAGE.dept}</span>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={refresh}>
            {icon('refresh', styles.iconSm)}
            {PAGE.refresh}
          </button>
        </div>
      </div>

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]} ${s.key === 'selected' ? styles.statDark : ''}`}>
            <span className={styles.statIcon}>{icon(s.icon, styles.iconSm)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <strong className={styles.statValue}>{stats[s.key]}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.layout}>
        {/* ---------- Dark worklist panel ---------- */}
        <aside className={styles.worklist}>
          <div className={styles.workHead}>
            {icon('list', styles.headIcon)}
            <h2 className={styles.workTitle}>{WORKLIST.title}</h2>
            <span className={styles.count}>{fill(WORKLIST.cases, { n: list.length })}</span>
          </div>

          <div className={styles.workFilters}>
            {field(WORKLIST.search, <input className={`${styles.input} ${styles.inputDark}`} value={query} placeholder={WORKLIST.searchHint} onChange={(e) => setQuery(e.target.value)} />, true)}
            {field(
              WORKLIST.status,
              <select className={`${styles.input} ${styles.inputDark}`} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                {STATUS_FILTERS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>,
              true,
            )}
          </div>

          {/* Scroll box: long lists scroll inside the panel */}
          <div className={styles.listScroll}>
            {list.length === 0 ? (
              <p className={`${styles.empty} ${styles.emptyDark}`}>{WORKLIST.empty}</p>
            ) : (
              list.map((c) => {
                const on = sel?.id === c.id
                const tone = statusTone[statusOf(c)]
                return (
                  <button key={c.id} type="button" className={`${styles.workItem} ${on ? styles.workOn : ''}`} aria-pressed={on} onClick={() => selectCase(c)}>
                    <span className={styles.workTop}>
                      <code className={on ? styles.code : styles.codeDark}>{c.lab}</code>
                      {badge(STATUS[statusOf(c)], on ? tone : darkTone(tone))}
                    </span>
                    <strong>{c.patient}</strong>
                    <small>{`${c.mr} · ${c.test}`}</small>
                    <small className={styles.mono}>{`${showAt(c.received)} · ${c.priority}`}</small>
                  </button>
                )
              })
            )}
          </div>

          {/* ---------- Previous molecular results ---------- */}
          <div className={styles.prevBox}>
            <span className={styles.prevTitle}>
              {icon('history', styles.iconXs)}
              {PREVIOUS.title}
            </span>
            {!sel ? (
              <p className={`${styles.empty} ${styles.emptyDark}`}>{PREVIOUS.none}</p>
            ) : previous.length === 0 ? (
              <p className={`${styles.empty} ${styles.emptyDark}`}>{PREVIOUS.empty}</p>
            ) : (
              previous.map((h) => (
                <div key={h.lab} className={styles.prevItem}>
                  <small className={styles.prevMeta}>{`${h.lab} · ${showAt(h.at)}`}</small>
                  <strong>{h.test}</strong>
                  <small>{h.result}</small>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* ---------- Result entry card ---------- */}
        <div className={styles.entry}>
          {/* Selected case (dark head) */}
          <div className={styles.caseHead}>
            <div className={styles.caseTop}>
              <span className={styles.caseEyebrow}>{CASE.eyebrow}</span>
              <div className={styles.badges}>
                {badge(sel ? CASE.loaded : CASE.notLoaded, sel ? 'green' : 'dim')}
                {badge(sel ? sel.priority.toUpperCase() : 'ROUTINE', sel && sel.priority === 'STAT' ? 'red' : sel && sel.priority === 'Urgent' ? 'amber' : 'dim')}
              </div>
            </div>
            <div>
              <h2 className={styles.caseTitle}>{sel ? sel.patient : CASE.empty}</h2>
              <small className={styles.caseSub}>{sel ? sel.test : '-'}</small>
            </div>
            <div className={styles.infoGrid}>
              {CASE.info.map((b) => (
                <div key={b.key} className={styles.infoBox}>
                  <span>{b.label}</span>
                  <strong>{caseValue(b.key)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.steps}>
            {/* 1. Specimen & Method */}
            {step(
              1,
              STEPS.specimen,
              badge(STATUS[status], statusTone[status]),
              <div className={styles.grid2}>
                {field(RESULT.specimen, input('specimen'))}
                {field(RESULT.platform, input('platform', RESULT.platformHint))}
                {field(RESULT.method, input('method', RESULT.methodHint))}
                {field(
                  RESULT.type,
                  <select className={styles.input} value={form.resultType} disabled={locked} onChange={(e) => setF('resultType', e.target.value)}>
                    <option value="">{RESULT.typePick}</option>
                    {RESULT_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>,
                )}
              </div>,
            )}

            {/* 2. Final result */}
            {step(
              2,
              STEPS.final,
              null,
              <>
                <label className={styles.finalBox}>
                  <span className={styles.finalLabel}>{RESULT.final}</span>
                  <input className={styles.finalInput} value={form.final} placeholder={RESULT.finalHint} disabled={locked} onChange={(e) => setF('final', e.target.value)} />
                </label>
                <div className={styles.grid5}>
                  {field(
                    RESULT.flag,
                    <select className={styles.input} value={form.flag} disabled={locked} onChange={(e) => setF('flag', e.target.value)}>
                      {FLAGS.map((f) => (
                        <option key={f.label} value={f.value}>{f.label}</option>
                      ))}
                    </select>,
                  )}
                  {field(RESULT.ct, input('ct'))}
                  {field(RESULT.cutoff, input('cutoff'))}
                  {field(RESULT.load, input('load'))}
                  {field(RESULT.unit, input('unit'))}
                </div>
              </>,
            )}

            {/* 3. Targets / Genes */}
            {step(
              3,
              TARGETS.title,
              <button type="button" className={styles.addBtn} disabled={locked} onClick={() => (sel ? setTargets((l) => [...l, blankTarget()]) : popup(MSG.select))}>
                {icon('plus', styles.iconXs)}
                {TARGETS.add}
              </button>,
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {TARGETS.columns.map((c, i) => (
                        <th key={i} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {targets.length === 0 ? (
                      <tr>
                        <td colSpan={TARGETS.columns.length} className={styles.emptyCell}>{TARGETS.empty}</td>
                      </tr>
                    ) : (
                      targets.map((t, i) => (
                        <tr key={i}>
                          {TARGET_KEYS.map((k) => (
                            <td key={k} className={styles.tdInput}>
                              <input className={`${styles.input} ${styles.cellInput}`} value={t[k]} disabled={locked} aria-label={k} onChange={(e) => setT(i, k, e.target.value)} />
                            </td>
                          ))}
                          <td className={styles.tdInput}>
                            <button type="button" className={styles.removeBtn} disabled={locked} title={TARGETS.remove} aria-label={TARGETS.remove} onClick={() => setTargets((l) => l.filter((_, j) => j !== i))}>
                              {icon('x', styles.iconXs)}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>,
            )}

            {/* 4. Principle / Interpretation + Comments / Remarks */}
            {step(
              4,
              STEPS.text,
              null,
              <div className={styles.grid2}>
                <div className={styles.textCol}>
                  <span className={styles.subHead}>
                    {icon('book', styles.iconXs)}
                    {TEXT.principleTitle}
                  </span>
                  {field(TEXT.principle, area('principle'))}
                  {field(TEXT.interpretation, area('interpretation'))}
                </div>
                <div className={styles.textCol}>
                  <span className={styles.subHead}>
                    {icon('chat', styles.iconXs)}
                    {TEXT.commentsTitle}
                  </span>
                  {field(TEXT.comments, area('comments'))}
                  {field(TEXT.remarks, area('remarks'))}
                </div>
              </div>,
            )}

            {/* 5. Verification audit */}
            {step(
              5,
              AUDIT.title,
              null,
              <div className={styles.grid2}>
                <div className={`${styles.auditBox} ${rec?.techAt ? styles.auditDone : ''}`}>
                  <span>{AUDIT.tech}</span>
                  <strong>{rec?.techAt ? fill(AUDIT.verified, { at: showAt(rec.techAt) }) : AUDIT.pending}</strong>
                </div>
                <div className={`${styles.auditBox} ${styles.auditPath} ${rec?.pathAt ? styles.auditDone : ''}`}>
                  <span>{AUDIT.path}</span>
                  <strong>{rec?.pathAt ? fill(AUDIT.signed, { at: showAt(rec.pathAt) }) : AUDIT.pending}</strong>
                </div>
              </div>,
            )}
          </div>

          {/* ---------- Sticky dark action dock ---------- */}
          <div className={styles.actionBar}>
            <div className={styles.actionGroup}>
              <button type="button" className={`${styles.btn} ${styles.btnLight}`} onClick={saveDefault}>
                {icon('sliders', styles.iconSm)}
                {ACTIONS.saveDefault}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnSlate}`} onClick={saveDraft}>
                {icon('save', styles.iconSm)}
                {ACTIONS.saveDraft}
              </button>
            </div>
            <div className={styles.actionGroup}>
              <button type="button" className={`${styles.btn} ${styles.btnGreen}`} onClick={askVerify}>
                {icon('checkCircle', styles.iconSm)}
                {ACTIONS.verify}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={askSign}>
                {icon('user', styles.iconSm)}
                {ACTIONS.sign}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnCream}`} onClick={openReport}>
                {icon('printer', styles.iconSm)}
                {ACTIONS.report}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- PCR report preview (only the sheet is printed) ---------- */}
      {report && sel && (
        <div className={styles.overlay} onClick={() => setReport(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              {icon('printer', styles.headIcon)}
              <h2 className={styles.modalTitle}>{REPORT.preview}</h2>
              <button type="button" className={styles.closeBtn} aria-label={REPORT.close} onClick={() => setReport(false)}>
                {icon('x', styles.iconSm)}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={`${styles.sheet} printArea`}>
                <div className={styles.sheetHead}>
                  <strong>{REPORT.hospital}</strong>
                  <span>{REPORT.dept}</span>
                </div>
                <h3 className={styles.sheetTitle}>{REPORT.title}</h3>
                <div className={styles.sheetInfo}>
                  {REPORT.info.map((b) => (
                    <div key={b.key}>
                      <span>{b.label}</span>
                      <strong>{b.key === 'ageSex' ? `${sel.age} / ${sel.sex}` : b.key === 'received' ? showAt(sel.received) : sel[b.key]}</strong>
                    </div>
                  ))}
                </div>
                <div className={styles.sheetBlock}>
                  <h4>{REPORT.method}</h4>
                  <p>{[form.specimen, form.platform, form.method].filter(Boolean).join(' · ') || '-'}</p>
                </div>
                <div className={`${styles.sheetBlock} ${styles.sheetResult}`}>
                  <h4>{REPORT.result}</h4>
                  <p>
                    <strong>{form.final}</strong>
                    {[form.ct && `Ct ${form.ct}`, form.load && `${form.load} ${form.unit}`, form.cutoff && `Cutoff ${form.cutoff}`].filter(Boolean).map((x) => ` · ${x}`)}
                  </p>
                </div>
                {targets.length > 0 && (
                  <div className={styles.sheetBlock}>
                    <h4>{REPORT.targets}</h4>
                    <table className={styles.sheetTable}>
                      <thead>
                        <tr>
                          {TARGETS.columns.slice(0, 9).map((c) => (
                            <th key={c}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {targets.map((t, i) => (
                          <tr key={i}>
                            {TARGET_KEYS.map((k) => (
                              <td key={k}>{t[k] || '-'}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {[
                  [TEXT.principle, form.principle],
                  [TEXT.interpretation, form.interpretation],
                  [TEXT.comments, form.comments],
                  [TEXT.remarks, form.remarks],
                ]
                  .filter(([, v]) => v)
                  .map(([l, v]) => (
                    <div key={l} className={styles.sheetBlock}>
                      <h4>{l}</h4>
                      <p>{v}</p>
                    </div>
                  ))}
                <div className={styles.sheetFoot}>
                  <span>{`${REPORT.techBy} · ${showAt(rec?.techAt)}`}</span>
                  <span>{`${REPORT.pathBy} · ${showAt(rec?.pathAt)}`}</span>
                </div>
              </div>
            </div>
            <div className={styles.modalFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setReport(false)}>
                {REPORT.close}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => window.print()}>
                {icon('printer', styles.iconSm)}
                {REPORT.print}
              </button>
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
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={runConfirm}>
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

export default MolecularResult
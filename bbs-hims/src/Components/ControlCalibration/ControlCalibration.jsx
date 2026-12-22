import { useState } from 'react'
import styles from './ControlCalibration.module.css'
import {
  PAGE, TAGS, COUNTERS, ECG, STATS, CONTEXT, TABS, SETUP, LEVELS, FREQUENCIES, RULES, CONFIGURED, RUN, SOURCES, RECENT, LJ, POINT_OPTIONS,
  CAL, CAL_TYPES, CAL_STATUSES, CAL_HISTORY, AUDIT, ALERT, MSG, STORE, ANALYZERS, TESTS, SEED, ICONS,
} from './ControlCalibrationData'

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
/* 2026-08-11 → 11-Aug-2026 */
const showDay = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)}` : '—')
/* 2026-08-11T13:52 → 11-Aug-2026 13:52 */
const showAt = (v) => `${showDay(v.slice(0, 10))} ${v.slice(11, 16)}`

/* Round to a few decimals and drop trailing zeros */
const round = (v, d = 2) => Number(Number(v).toFixed(d))

/* QC batch number from the current time: QC-20261105-1517 */
const batchNo = () => `QC-${nowLocal().slice(0, 10).replace(/-/g, '')}-${nowLocal().slice(11, 16).replace(':', '')}`

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && Array.isArray(v.setups) && Array.isArray(v.runs) && Array.isArray(v.cals) ? v : SEED
  } catch {
    return SEED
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

const analyzerName = (code) => ANALYZERS.find((a) => a.code === code)?.name || code
const testOf = (analyzer, key) => TESTS.find((t) => t.analyzer === analyzer && t.key === key)
const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1

/* HIT1 • Creatinine • L1 — Control Lot = 123456 — Mean 1 / SD 0.1 */
const setupLabel = (s) => `${analyzerName(s.analyzer)} • ${testOf(s.analyzer, s.key)?.param || s.key} • ${s.level} — ${s.lot} — Mean ${s.mean} / SD ${s.sd}`

const zOf = (s, value) => (Number(value) - s.mean) / s.sd

/* Westgard checks on the Z-scores (oldest → newest, the last one is the new result) */
const CHECKS = {
  '12s': (z) => Math.abs(z.at(-1)) > 2,
  '13s': (z) => Math.abs(z.at(-1)) > 3,
  '22s': (z) => z.length >= 2 && ((z.at(-1) > 2 && z.at(-2) > 2) || (z.at(-1) < -2 && z.at(-2) < -2)),
  R4s: (z) => z.length >= 2 && ((z.at(-1) > 2 && z.at(-2) < -2) || (z.at(-1) < -2 && z.at(-2) > 2)),
  '41s': (z) => z.length >= 4 && (z.slice(-4).every((v) => v > 1) || z.slice(-4).every((v) => v < -1)),
  '10x': (z) => z.length >= 10 && (z.slice(-10).every((v) => v > 0) || z.slice(-10).every((v) => v < 0)),
}

/* Result status: any reject rule = FAIL, only the 1-2s warning = WARNING, else PASS */
const evaluate = (setup, value, prevZ) => {
  const all = [...prevZ, zOf(setup, value)]
  const hit = RULES.filter((r) => setup.rules?.[r.key] && CHECKS[r.key](all))
  const rejects = hit.filter((r) => r.type === 'reject')
  const ordered = [...rejects, ...hit.filter((r) => r.type === 'warn')]
  return { status: rejects.length ? 'FAIL' : hit.length ? 'WARNING' : 'PASS', rules: ordered.map((r) => r.name) }
}

const blankSetup = () => ({
  level: LEVELS[0].value, lot: '', name: '', maker: '', expiry: '', frequency: 'Daily', mean: '', sd: '', unit: '', min: '', max: '',
  rules: Object.fromEntries(RULES.map((r) => [r.key, true])), active: true,
})
const blankRun = (setupId) => ({ setupId, batch: batchNo(), source: SOURCES[0], value: '', comments: '', action: '' })
const blankCal = () => ({ type: CAL_TYPES[0], status: CAL_STATUSES[0], calLot: '', reagentLot: '', at: nowLocal(), nextDue: '', expiry: '', by: '', verifiedBy: '', remarks: '' })
const blankPoint = (n) => ({ name: `Point ${n}`, expected: '', observed: '', limit: '', remarks: '' })

/* Point status from Expected vs Observed and the ± limit */
const pointCheck = (p) => {
  if (p.expected === '' || p.observed === '' || p.limit === '') return null
  const deviation = round(Math.abs(Number(p.observed) - Number(p.expected)), 3)
  return { deviation, status: deviation <= Math.abs(Number(p.limit)) ? 'PASS' : 'FAIL' }
}

/* Levey-Jennings chart size */
const W = 1000
const H = 360
const PAD = { l: 96, r: 24, t: 20, b: 46 }
const LINES = [3, 2, 1, 0, -1, -2, -3]

/* Laboratory Control & Calibration */
const ControlCalibration = () => {
  const [db, setDb] = useState(readStore)
  const [sel, setSel] = useState({ analyzer: '', dept: '', key: '' })
  const [loaded, setLoaded] = useState(null)
  const [tab, setTab] = useState('setup')
  const [form, setForm] = useState(blankSetup)
  const [editId, setEditId] = useState(null)
  const [run, setRun] = useState(() => blankRun(readStore().setups[0]?.id ?? ''))
  const [ljPick, setLjPick] = useState(() => ({ setupId: readStore().setups[0]?.id ?? '', points: 30 }))
  const [ljShown, setLjShown] = useState(ljPick)
  const [cal, setCal] = useState(blankCal)
  const [points, setPoints] = useState(() => [blankPoint(1)])
  const [calView, setCalView] = useState(null)
  const [histPick, setHistPick] = useState(() => readStore().setups[0]?.id ?? '')
  const [histShown, setHistShown] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const popup = (m, values = {}) => setAlert({ title: m.title, text: fill(m.text, values) })
  const save = (next) => {
    writeStore(next)
    setDb(next)
  }

  const setupBy = (id) => db.setups.find((s) => String(s.id) === String(id))
  const runsOf = (id) => db.runs.filter((r) => String(r.setupId) === String(id)).sort((a, b) => a.at.localeCompare(b.at))
  const latestRun = (id) => runsOf(id).at(-1)

  /* Context options */
  const depts = [...new Set(TESTS.filter((t) => t.analyzer === sel.analyzer).map((t) => t.dept))]
  const tests = TESTS.filter((t) => t.analyzer === sel.analyzer && t.dept === sel.dept)
  const ctxTest = testOf(sel.analyzer, sel.key)
  const inContext = (x) => !loaded || (x.analyzer === loaded.analyzer && x.key === loaded.key)

  /* Header counters and stat cards */
  const today = todayIso()
  const counts = {
    today: db.runs.filter((r) => r.at.slice(0, 10) === today).length,
    month: db.runs.filter((r) => r.at.slice(0, 7) === today.slice(0, 7)).length,
    year: db.runs.filter((r) => r.at.slice(0, 4) === today.slice(0, 4)).length,
  }
  const active = db.setups.filter((s) => s.active)
  const latestCals = Object.values(
    db.cals.reduce((m, c) => {
      const k = `${c.analyzer}|${c.key}`
      return !m[k] || m[k].at < c.at ? { ...m, [k]: c } : m
    }, {}),
  )
  const overdue = (c) => c.nextDue && c.nextDue < today
  const stats = {
    active: active.length,
    pass: active.filter((s) => latestRun(s.id)?.status === 'PASS').length,
    qc: active.filter((s) => ['WARNING', 'FAIL'].includes(latestRun(s.id)?.status)).length,
    cal: latestCals.filter((c) => c.status === 'FAIL' || overdue(c)).length,
  }

  /* ---------- Context actions ---------- */
  const loadContext = () => {
    if (!sel.analyzer) return popup(MSG.machine)
    if (!sel.dept) return popup(MSG.dept)
    if (!sel.key) return popup(MSG.test)
    setLoaded({ analyzer: sel.analyzer, key: sel.key })
    showToast(fill(MSG.loaded, { analyzer: sel.analyzer, test: ctxTest.param }))
  }

  /* Machine and test must be selected before saving a setup or a calibration */
  const needContext = () => {
    if (!sel.analyzer) {
      popup(MSG.machine)
      return false
    }
    if (!sel.key) {
      popup(MSG.test)
      return false
    }
    return true
  }

  /* ---------- QC Control Setup ---------- */
  const setF = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const newSetup = () => {
    setForm(blankSetup())
    setEditId(null)
    showToast(MSG.formCleared, 'info')
  }

  const saveSetup = () => {
    if (!needContext()) return
    const lot = form.lot.trim()
    const mean = Number(form.mean)
    const sd = Number(form.sd)
    if (!lot) return popup(MSG.lot)
    if (form.mean === '' || form.sd === '' || Number.isNaN(mean) || !(sd > 0)) return popup(MSG.target)
    const level = LEVELS.find((l) => l.value === form.level)
    if (db.setups.some((s) => s.id !== editId && s.analyzer === sel.analyzer && s.key === sel.key && s.level === form.level && s.lot.toLowerCase() === lot.toLowerCase())) {
      return popup(MSG.duplicate, { level: level.label, lot })
    }
    const record = {
      ...form,
      lot,
      analyzer: sel.analyzer,
      dept: sel.dept,
      key: sel.key,
      mean,
      sd,
      unit: form.unit.trim() || ctxTest.unit,
      min: form.min === '' ? round(mean - 3 * sd, 3) : Number(form.min),
      max: form.max === '' ? round(mean + 3 * sd, 3) : Number(form.max),
    }
    const setups = editId ? db.setups.map((s) => (s.id === editId ? { ...s, ...record } : s)) : [...db.setups, { ...record, id: nextId(db.setups) }]
    save({ ...db, setups })
    showToast(fill(editId ? MSG.setupUpdated : MSG.setupSaved, { lot }))
    setForm(blankSetup())
    setEditId(null)
  }

  const editSetup = (s) => {
    setForm({ ...blankSetup(), ...s, mean: String(s.mean), sd: String(s.sd), min: String(s.min), max: String(s.max), rules: { ...s.rules } })
    setEditId(s.id)
    setSel({ analyzer: s.analyzer, dept: s.dept, key: s.key })
    setLoaded({ analyzer: s.analyzer, key: s.key })
    showToast(fill(MSG.setupLoaded, { lot: s.lot }), 'info')
  }

  /* ---------- Daily QC Run ---------- */
  const runSetup = setupBy(run.setupId)
  const liveZ = runSetup && run.value !== '' && !Number.isNaN(Number(run.value)) ? round(zOf(runSetup, run.value), 2) : null

  const saveRun = () => {
    if (!runSetup) return popup(MSG.setup)
    if (run.value === '') return popup(MSG.result)
    if (Number.isNaN(Number(run.value))) return popup(MSG.resultNumber)
    if (!runSetup.active) return popup(MSG.inactive)
    if (runSetup.expiry && runSetup.expiry < today) return popup(MSG.expired, { lot: runSetup.lot, date: showDay(runSetup.expiry) })
    const prev = runsOf(runSetup.id).map((r) => zOf(runSetup, r.value))
    const ev = evaluate(runSetup, run.value, prev)
    const record = {
      id: nextId(db.runs), setupId: runSetup.id, at: nowLocal(), batch: run.batch.trim() || batchNo(), source: run.source, value: Number(run.value),
      status: ev.status, rules: ev.rules, comments: run.comments.trim(), action: run.action.trim(),
    }
    save({ ...db, runs: [...db.runs, record] })
    setRun(blankRun(runSetup.id))
    if (ev.status === 'FAIL') popup(MSG.qcFail, { rules: ev.rules.join(', ') })
    showToast(fill(MSG.qcSaved, { status: ev.status, z: round(zOf(runSetup, record.value), 1) }), ev.status === 'PASS' ? 'ok' : 'warn')
  }

  /* ---------- Levey-Jennings ---------- */
  const ljSetup = setupBy(ljShown.setupId)
  const ljRuns = ljSetup ? runsOf(ljSetup.id).slice(-ljShown.points) : []

  const drawChart = () => {
    if (!setupBy(ljPick.setupId)) return popup(MSG.setup)
    setLjShown(ljPick)
  }

  const yOf = (z) => PAD.t + ((3.6 - Math.max(-3.6, Math.min(3.6, z))) / 7.2) * (H - PAD.t - PAD.b)
  const xOf = (i, n) => (n === 1 ? (PAD.l + W - PAD.r) / 2 : PAD.l + (i * (W - PAD.l - PAD.r)) / (n - 1))
  const lineTone = (z) => (z === 0 ? 'mean' : Math.abs(z) === 1 ? 'sd1' : Math.abs(z) === 2 ? 'sd2' : 'sd3')
  const lineLabel = (z) => (z === 0 ? `${LJ.mean} ${ljSetup.mean.toFixed(2)}` : `${z > 0 ? '+' : ''}${z} SD ${(ljSetup.mean + z * ljSetup.sd).toFixed(2)}`)

  /* ---------- Calibration ---------- */
  const setC = (key, value) => setCal((c) => ({ ...c, [key]: value }))
  const setP = (i, key, value) => setPoints((list) => list.map((p, j) => (j === i ? { ...p, [key]: value } : p)))

  const saveCal = () => {
    if (!needContext()) return
    if (!cal.calLot.trim()) return popup(MSG.calLot)
    const filled = points.filter((p) => p.expected !== '' || p.observed !== '')
    const missing = filled.find((p) => p.limit === '')
    if (missing) return popup(MSG.pointLimit, { name: missing.name || CAL.pointName })
    const pts = filled.map((p) => ({ name: p.name, expected: Number(p.expected), observed: Number(p.observed), limit: Math.abs(Number(p.limit)), remarks: p.remarks, ...pointCheck(p) }))
    const forced = pts.some((p) => p.status === 'FAIL')
    const status = forced ? 'FAIL' : cal.status
    const record = { ...cal, id: nextId(db.cals), analyzer: sel.analyzer, key: sel.key, calLot: cal.calLot.trim(), status, points: pts }
    save({ ...db, cals: [...db.cals, record] })
    setCal(blankCal())
    setPoints([blankPoint(1)])
    setCalView(record.id)
    showToast(forced && cal.status === 'PASS' ? MSG.calForced : fill(MSG.calSaved, { status }), status === 'PASS' ? 'ok' : 'warn')
  }

  const calRows = db.cals.filter(inContext).sort((a, b) => b.at.localeCompare(a.at))
  const calSel = db.cals.find((c) => c.id === calView)

  /* ---------- History ---------- */
  const histSetup = setupBy(histShown)
  const histRows = histSetup ? [...runsOf(histSetup.id)].reverse() : []

  const loadHistory = () => {
    if (!setupBy(histPick)) return popup(MSG.setup)
    setHistShown(histPick)
    showToast(fill(MSG.historyLoaded, { n: runsOf(histPick).length }), 'info')
  }

  /* ---------- Small render helpers ---------- */
  const field = (label, control, cls = '') => (
    <label className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  /* Field with a light label for the dark side panel */
  const darkField = (label, control) => (
    <label className={styles.field}>
      <span className={styles.labelDark}>{label}</span>
      {control}
    </label>
  )

  const head = (iconName, title, extra, sub) => (
    <div className={styles.cardHead}>
      <span className={styles.cardIcon}>{icon(iconName, styles.iconSm)}</span>
      <div className={styles.headText}>
        <h2 className={styles.cardTitle}>{title}</h2>
        {sub && <small>{sub}</small>}
      </div>
      {extra}
    </div>
  )

  const pill = (status) => <span className={`${styles.pill} ${styles[`st_${status.replace(' ', '_')}`]}`}>{status}</span>

  const setupSelect = (value, onChange) => (
    <select className={styles.input} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{RUN.setupPick}</option>
      {db.setups.map((s) => (
        <option key={s.id} value={s.id}>{setupLabel(s)}</option>
      ))}
    </select>
  )

  const table = (columns, body, cls = '') => (
    <div className={`${styles.tableWrap} ${cls}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} className={styles.th}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{body}</tbody>
      </table>
    </div>
  )

  const emptyRow = (n, text) => (
    <tr>
      <td colSpan={n} className={styles.emptyCell}>{text}</td>
    </tr>
  )

  /* ---------- Tabs ---------- */
  const setupTab = (
    <div className={styles.layout}>
      <section className={styles.card}>
        {head(
          'sliders',
          SETUP.title,
          <button type="button" className={`${styles.btn} ${styles.btnGhost} ${styles.btnSm}`} onClick={newSetup}>
            {icon('plus', styles.iconSm)}
            {SETUP.new}
          </button>,
        )}
        <div className={`${styles.cardBody} ${styles.grid6}`}>
          {field(
            SETUP.level,
            <select className={styles.input} value={form.level} onChange={(e) => setF('level', e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>,
            styles.span2,
          )}
          {field(SETUP.lot, <input className={styles.input} value={form.lot} onChange={(e) => setF('lot', e.target.value)} />, styles.span4)}
          {field(SETUP.name, <input className={styles.input} value={form.name} onChange={(e) => setF('name', e.target.value)} />, styles.span3)}
          {field(SETUP.maker, <input className={styles.input} value={form.maker} onChange={(e) => setF('maker', e.target.value)} />, styles.span3)}
          {field(SETUP.expiry, <input type="date" className={styles.input} value={form.expiry} onChange={(e) => setF('expiry', e.target.value)} />, styles.span3)}
          {field(
            SETUP.frequency,
            <select className={styles.input} value={form.frequency} onChange={(e) => setF('frequency', e.target.value)}>
              {FREQUENCIES.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>,
            styles.span3,
          )}
          <div className={`${styles.targets} ${styles.span6}`}>
            <span className={styles.targetsTitle}>{SETUP.targets}</span>
            <div className={styles.grid5}>
              {field(SETUP.mean, <input type="number" step="any" className={styles.input} value={form.mean} onChange={(e) => setF('mean', e.target.value)} />)}
              {field(SETUP.sd, <input type="number" step="any" min="0" className={styles.input} value={form.sd} onChange={(e) => setF('sd', e.target.value)} />)}
              {field(SETUP.unit, <input className={styles.input} value={form.unit} placeholder={ctxTest?.unit || ''} onChange={(e) => setF('unit', e.target.value)} />)}
              {field(SETUP.min, <input type="number" step="any" className={styles.input} value={form.min} placeholder={SETUP.minHint} onChange={(e) => setF('min', e.target.value)} />)}
              {field(SETUP.max, <input type="number" step="any" className={styles.input} value={form.max} placeholder={SETUP.maxHint} onChange={(e) => setF('max', e.target.value)} />)}
            </div>
          </div>

          <div className={`${styles.field} ${styles.span6}`}>
            <span className={styles.label}>{SETUP.rules}</span>
            <div className={styles.rules}>
              {RULES.map((r) => (
                <label key={r.key} className={`${styles.ruleCard} ${form.rules[r.key] ? styles.ruleOn : ''}`}>
                  <span className={styles.ruleTop}>
                    <b className={styles.ruleName}>{r.name}</b>
                    <input type="checkbox" className={styles.switch} checked={!!form.rules[r.key]} aria-label={r.label} onChange={(e) => setF('rules', { ...form.rules, [r.key]: e.target.checked })} />
                  </span>
                  <small className={styles.ruleType}>{r.label.slice(r.name.length).trim()}</small>
                </label>
              ))}
            </div>
          </div>

          <div className={`${styles.span6} ${styles.formFoot}`}>
            <label className={styles.check}>
              <input type="checkbox" className={styles.box} checked={form.active} onChange={(e) => setF('active', e.target.checked)} />
              {SETUP.active}
            </label>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveSetup}>
              {icon('save', styles.iconSm)}
              {editId ? SETUP.update : SETUP.save}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        {head('list', CONFIGURED.title, loaded && <span className={styles.countTag}>{loaded.analyzer}</span>)}
        <div className={styles.cardBody}>
          {table(
            CONFIGURED.columns,
            db.setups.filter(inContext).length === 0
              ? emptyRow(CONFIGURED.columns.length, CONFIGURED.empty)
              : db.setups.filter(inContext).map((s) => {
                  const last = latestRun(s.id)
                  return (
                    <tr key={s.id} className={`${styles.tr} ${s.id === editId ? styles.editing : ''}`}>
                      <td className={`${styles.td} ${styles.strong}`}>{s.level}</td>
                      <td className={styles.td}>
                        <span className={styles.stack}>
                          <strong>{s.lot}</strong>
                          <small>{`${analyzerName(s.analyzer)} · ${testOf(s.analyzer, s.key)?.param || s.key}`}</small>
                        </span>
                      </td>
                      <td className={styles.td}>{s.mean}</td>
                      <td className={styles.td}>{s.sd}</td>
                      <td className={styles.td}>{`${s.min} - ${s.max} ${s.unit}`}</td>
                      <td className={styles.td}>{last ? showAt(last.at) : '—'}</td>
                      <td className={styles.td}>{!s.active ? pill(CONFIGURED.inactive) : pill(last?.status || CONFIGURED.noQc)}</td>
                      <td className={styles.td}>
                        <button type="button" className={styles.smallBtn} onClick={() => editSetup(s)}>
                          {icon('edit', styles.iconXs)}
                          {CONFIGURED.edit}
                        </button>
                      </td>
                    </tr>
                  )
                }),
          )}
        </div>
      </section>
    </div>
  )

  const recent = runSetup ? [...runsOf(runSetup.id)].reverse().slice(0, 10) : []
  const runTab = (
    <div className={styles.layout}>
      <section className={styles.card}>
        {head('play', RUN.title)}
        <div className={`${styles.cardBody} ${styles.grid2}`}>
          {field(RUN.setup, setupSelect(run.setupId, (v) => setRun((r) => ({ ...r, setupId: v }))), styles.wide)}
          {field(RUN.batch, <input className={styles.input} value={run.batch} onChange={(e) => setRun((r) => ({ ...r, batch: e.target.value }))} />)}
          {field(
            RUN.source,
            <select className={styles.input} value={run.source} onChange={(e) => setRun((r) => ({ ...r, source: e.target.value }))}>
              {SOURCES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>,
          )}
          {field(
            RUN.value,
            <input
              type="number"
              step="any"
              className={styles.input}
              value={run.value}
              placeholder={runSetup?.unit || ''}
              onChange={(e) => setRun((r) => ({ ...r, value: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  saveRun()
                }
              }}
            />,
          )}
          <div className={styles.field}>
            <span className={styles.label}>{RUN.z}</span>
            <div className={`${styles.zBox} ${liveZ === null ? '' : Math.abs(liveZ) > 3 ? styles.zFail : Math.abs(liveZ) > 2 ? styles.zWarn : styles.zOk}`}>
              <strong>{liveZ === null ? '—' : liveZ}</strong>
              <small>{runSetup ? fill(RUN.zInfo, { mean: runSetup.mean, sd: runSetup.sd }) : '—'}</small>
            </div>
          </div>
          {field(RUN.comments, <textarea className={`${styles.input} ${styles.textarea}`} value={run.comments} onChange={(e) => setRun((r) => ({ ...r, comments: e.target.value }))} />, styles.wide)}
          {field(RUN.action, <textarea className={`${styles.input} ${styles.textarea}`} value={run.action} onChange={(e) => setRun((r) => ({ ...r, action: e.target.value }))} />, styles.wide)}
          <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.wide} ${styles.full}`} onClick={saveRun}>
            {icon('checkCircle', styles.iconSm)}
            {RUN.save}
          </button>
        </div>
      </section>

      <section className={styles.card}>
        {head('list', RECENT.title)}
        <div className={styles.cardBody}>
          {table(
            RECENT.columns,
            !runSetup
              ? emptyRow(RECENT.columns.length, RECENT.noSetup)
              : recent.length === 0
                ? emptyRow(RECENT.columns.length, RECENT.empty)
                : recent.map((r) => (
                    <tr key={r.id} className={styles.tr}>
                      <td className={styles.td}>{showAt(r.at)}</td>
                      <td className={styles.td}>{runSetup.level}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{`${r.value} ${runSetup.unit}`}</td>
                      <td className={styles.td}>{round(zOf(runSetup, r.value), 1)}</td>
                      <td className={styles.td}>{pill(r.status)}</td>
                      <td className={styles.td}>{r.rules.length ? r.rules.join(', ') : '—'}</td>
                      <td className={styles.td}>{r.source.toUpperCase()}</td>
                    </tr>
                  )),
          )}
        </div>
      </section>
    </div>
  )

  const ljTab = (
    <section className={styles.card}>
      <div className={styles.ljHead}>
        <div className={styles.headText}>
          <h2 className={styles.cardTitle}>{LJ.title}</h2>
          {ljSetup && <small className={styles.ljSub}>{fill(LJ.sub, { test: testOf(ljSetup.analyzer, ljSetup.key)?.param || '', level: ljSetup.level, lot: ljSetup.lot, mean: ljSetup.mean, sd: ljSetup.sd })}</small>}
        </div>
        <div className={styles.ljTools}>
          {field(LJ.setup, setupSelect(ljPick.setupId, (v) => setLjPick((p) => ({ ...p, setupId: v }))), styles.ljSetup)}
          {field(
            LJ.points,
            <select className={styles.input} value={ljPick.points} onChange={(e) => setLjPick((p) => ({ ...p, points: Number(e.target.value) }))}>
              {POINT_OPTIONS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>,
          )}
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={drawChart}>
            {icon('chart', styles.iconSm)}
            {LJ.draw}
          </button>
        </div>
      </div>
      <div className={styles.chartWrap}>
        {!ljSetup ? (
          <p className={styles.emptyCell}>{LJ.empty}</p>
        ) : ljRuns.length === 0 ? (
          <p className={styles.emptyCell}>{LJ.noData}</p>
        ) : (
          <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={LJ.title}>
            {LINES.map((z) => (
              <g key={z} className={styles[`ln_${lineTone(z)}`]}>
                <line x1={PAD.l} x2={W - PAD.r} y1={yOf(z)} y2={yOf(z)} />
                <text x={PAD.l - 8} y={yOf(z) + 4} textAnchor="end">{lineLabel(z)}</text>
              </g>
            ))}
            <polyline className={styles.trend} points={ljRuns.map((r, i) => `${xOf(i, ljRuns.length)},${yOf(zOf(ljSetup, r.value))}`).join(' ')} />
            {ljRuns.map((r, i) => (
              <g key={r.id}>
                <circle className={styles[`dot_${r.status}`]} cx={xOf(i, ljRuns.length)} cy={yOf(zOf(ljSetup, r.value))} r="6">
                  <title>{`${showAt(r.at)} · ${r.value} ${ljSetup.unit} · Z ${round(zOf(ljSetup, r.value), 1)} · ${r.status}`}</title>
                </circle>
                <text className={styles.xLabel} x={xOf(i, ljRuns.length)} y={H - 18} textAnchor="middle">{r.at.slice(11, 16)}</text>
                <text className={styles.xDate} x={xOf(i, ljRuns.length)} y={H - 4} textAnchor="middle">{showDay(r.at.slice(0, 10)).slice(0, 6)}</text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </section>
  )

  const calTab = (
    <div className={styles.layout}>
      <section className={styles.card}>
        {head('gauge', CAL.title)}
        <div className={`${styles.cardBody} ${styles.grid2}`}>
          {field(
            CAL.type,
            <select className={styles.input} value={cal.type} onChange={(e) => setC('type', e.target.value)}>
              {CAL_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>,
          )}
          {field(
            CAL.status,
            <select className={styles.input} value={cal.status} onChange={(e) => setC('status', e.target.value)}>
              {CAL_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>,
          )}
          {field(CAL.calLot, <input className={styles.input} value={cal.calLot} onChange={(e) => setC('calLot', e.target.value)} />)}
          {field(CAL.reagentLot, <input className={styles.input} value={cal.reagentLot} onChange={(e) => setC('reagentLot', e.target.value)} />)}
          {field(CAL.at, <input type="datetime-local" className={styles.input} value={cal.at} onChange={(e) => setC('at', e.target.value)} />)}
          {field(CAL.nextDue, <input type="date" className={styles.input} value={cal.nextDue} onChange={(e) => setC('nextDue', e.target.value)} />)}
          {field(CAL.expiry, <input type="date" className={styles.input} value={cal.expiry} onChange={(e) => setC('expiry', e.target.value)} />)}
          {field(CAL.by, <input className={styles.input} value={cal.by} onChange={(e) => setC('by', e.target.value)} />)}
          {field(CAL.verifiedBy, <input className={styles.input} value={cal.verifiedBy} onChange={(e) => setC('verifiedBy', e.target.value)} />)}
          <span />
          {field(CAL.remarks, <textarea className={`${styles.input} ${styles.textarea}`} value={cal.remarks} onChange={(e) => setC('remarks', e.target.value)} />, styles.wide)}

          <div className={`${styles.pointsHead} ${styles.wide}`}>
            <span className={styles.label}>{CAL.points}</span>
            <button type="button" className={`${styles.btn} ${styles.btnGhost} ${styles.btnSm}`} onClick={() => setPoints((list) => [...list, blankPoint(list.length + 1)])}>
              {CAL.addPoint}
            </button>
          </div>
          {points.map((p, i) => {
            const res = pointCheck(p)
            return (
              <div key={i} className={`${styles.point} ${styles.wide}`}>
                <input className={styles.input} value={p.name} placeholder={CAL.pointName} onChange={(e) => setP(i, 'name', e.target.value)} aria-label={CAL.pointName} />
                <input type="number" step="any" className={styles.input} value={p.expected} placeholder={CAL.expected} onChange={(e) => setP(i, 'expected', e.target.value)} aria-label={CAL.expected} />
                <input type="number" step="any" className={styles.input} value={p.observed} placeholder={CAL.observed} onChange={(e) => setP(i, 'observed', e.target.value)} aria-label={CAL.observed} />
                <input type="number" step="any" className={styles.input} value={p.limit} placeholder={CAL.limit} onChange={(e) => setP(i, 'limit', e.target.value)} aria-label={CAL.limit} />
                <input className={styles.input} value={p.remarks} placeholder={CAL.pointRemarks} onChange={(e) => setP(i, 'remarks', e.target.value)} aria-label={CAL.pointRemarks} />
                <span className={styles.pointEnd}>
                  {res ? pill(res.status) : <span className={styles.muted}>—</span>}
                  <button type="button" className={styles.removeBtn} title={CAL.removePoint} aria-label={CAL.removePoint} disabled={points.length === 1} onClick={() => setPoints((list) => list.filter((_, j) => j !== i))}>
                    {icon('x', styles.iconXs)}
                  </button>
                </span>
              </div>
            )
          })}
          <p className={`${styles.note} ${styles.wide}`}>{CAL.note}</p>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.wide} ${styles.full}`} onClick={saveCal}>
            {icon('save', styles.iconSm)}
            {CAL.save}
          </button>
        </div>
      </section>

      <section className={styles.card}>
        {head('history', CAL_HISTORY.title, loaded && <span className={styles.countTag}>{loaded.analyzer}</span>)}
        <div className={`${styles.cardBody} ${styles.stackBody}`}>
          {table(
            CAL_HISTORY.columns,
            calRows.length === 0
              ? emptyRow(CAL_HISTORY.columns.length, CAL_HISTORY.empty)
              : calRows.map((c) => (
                  <tr key={c.id} className={`${styles.tr} ${c.id === calView ? styles.editing : ''}`}>
                    <td className={styles.td}>
                      <span className={styles.stack}>
                        <strong>{showAt(c.at)}</strong>
                        <small>{`${analyzerName(c.analyzer)} · ${testOf(c.analyzer, c.key)?.param || c.key}`}</small>
                      </span>
                    </td>
                    <td className={styles.td}>{c.calLot}</td>
                    <td className={styles.td}>{c.type}</td>
                    <td className={styles.td}>
                      <span className={styles.stack}>
                        <span>{showDay(c.nextDue)}</span>
                        {overdue(c) && <b className={styles.overdue}>{CAL_HISTORY.overdue}</b>}
                      </span>
                    </td>
                    <td className={styles.td}>{pill(c.status)}</td>
                    <td className={styles.td}>{c.by || '—'}</td>
                    <td className={styles.td}>
                      <button type="button" className={styles.smallBtn} onClick={() => setCalView(c.id)}>
                        {fill(CAL_HISTORY.pointsBtn, { n: c.points.length })}
                      </button>
                    </td>
                  </tr>
                )),
          )}
          <h3 className={styles.subTitle}>{CAL_HISTORY.detail}</h3>
          {table(
            CAL_HISTORY.detailColumns,
            !calSel
              ? emptyRow(CAL_HISTORY.detailColumns.length, CAL_HISTORY.detailEmpty)
              : calSel.points.length === 0
                ? emptyRow(CAL_HISTORY.detailColumns.length, CAL_HISTORY.noPoints)
                : calSel.points.map((p) => (
                    <tr key={p.name} className={styles.tr}>
                      <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                      <td className={styles.td}>{p.expected}</td>
                      <td className={styles.td}>{p.observed}</td>
                      <td className={styles.td}>{p.deviation}</td>
                      <td className={styles.td}>{`± ${p.limit}`}</td>
                      <td className={styles.td}>{pill(p.status)}</td>
                    </tr>
                  )),
          )}
        </div>
      </section>
    </div>
  )

  const historyTab = (
    <section className={styles.card}>
      <div className={styles.ljHead}>
        <div className={styles.headText}>
          <h2 className={styles.cardTitle}>{AUDIT.title}</h2>
          <small className={styles.ljSub}>{AUDIT.sub}</small>
        </div>
        <div className={styles.ljTools}>
          <div className={styles.ljSetup}>{setupSelect(histPick, setHistPick)}</div>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={loadHistory}>
            {icon('download', styles.iconSm)}
            {AUDIT.load}
          </button>
        </div>
      </div>
      <div className={styles.cardBody}>
        {table(
          AUDIT.columns,
          !histSetup
            ? emptyRow(AUDIT.columns.length, AUDIT.empty)
            : histRows.length === 0
              ? emptyRow(AUDIT.columns.length, AUDIT.noRuns)
              : histRows.map((r) => (
                  <tr key={r.id} className={styles.tr}>
                    <td className={styles.td}>{showAt(r.at)}</td>
                    <td className={styles.td}>{r.batch}</td>
                    <td className={styles.td}>{`${histSetup.level} / ${histSetup.lot}`}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{`${r.value} ${histSetup.unit}`}</td>
                    <td className={styles.td}>{round(zOf(histSetup, r.value), 1)}</td>
                    <td className={styles.td}>{pill(r.status)}</td>
                    <td className={styles.td}>{r.rules.length ? r.rules.join(', ') : '—'}</td>
                    <td className={styles.td}>{r.source.toUpperCase()}</td>
                    <td className={`${styles.td} ${styles.wrap}`}>{r.comments || '—'}</td>
                    <td className={`${styles.td} ${styles.wrap}`}>{r.action || '—'}</td>
                  </tr>
                )),
        )}
      </div>
    </section>
  )

  const tabs = { setup: setupTab, run: runTab, lj: ljTab, cal: calTab, history: historyTab }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Subtitle + tags ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.tags}>
          {TAGS.map((t) => (
            <span key={t} className={styles.tag}>{t}</span>
          ))}
        </div>
      </div>

      <div className={styles.shell}>
        {/* ---------- Dark side panel: working analyzer / test context + stats ---------- */}
        <aside className={styles.side}>
          <h2 className={styles.sideHead}>
            {icon('flask')}
            {CONTEXT.title}
          </h2>

          <div className={`${styles.sidePart} ${styles.ctxPart}`}>
            {darkField(
              CONTEXT.machine,
              <select className={`${styles.input} ${styles.inputDark}`} value={sel.analyzer} onChange={(e) => setSel({ analyzer: e.target.value, dept: '', key: '' })}>
                <option value="">{CONTEXT.machinePick}</option>
                {ANALYZERS.map((a) => (
                  <option key={a.code} value={a.code}>{`${a.code} - ${a.name}`}</option>
                ))}
              </select>,
            )}
            {darkField(CONTEXT.analyzerId, <input className={`${styles.input} ${styles.inputDark} ${styles.darkRead}`} value={sel.analyzer} placeholder={CONTEXT.analyzerIdHint} readOnly />)}
            {darkField(
              CONTEXT.dept,
              <select className={`${styles.input} ${styles.inputDark}`} value={sel.dept} onChange={(e) => setSel((s) => ({ ...s, dept: e.target.value, key: '' }))}>
                <option value="">{sel.analyzer ? CONTEXT.deptPick : CONTEXT.deptFirst}</option>
                {depts.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>,
            )}
            {darkField(
              CONTEXT.test,
              <select className={`${styles.input} ${styles.inputDark}`} value={sel.key} onChange={(e) => setSel((s) => ({ ...s, key: e.target.value }))}>
                <option value="">{!sel.analyzer ? CONTEXT.testFirst : !sel.dept ? CONTEXT.testDept : CONTEXT.testPick}</option>
                {tests.map((t) => (
                  <option key={t.key} value={t.key}>{`${t.test} → ${t.param}`}</option>
                ))}
              </select>,
            )}
            <button type="button" className={`${styles.btn} ${styles.btnCream}`} onClick={loadContext}>
              {icon('download', styles.iconSm)}
              {CONTEXT.load}
            </button>
            {loaded && <p className={styles.loadedNote}>{fill(CONTEXT.loaded, { analyzer: loaded.analyzer, test: testOf(loaded.analyzer, loaded.key)?.param || '' })}</p>}
          </div>

          <div className={`${styles.sidePart} ${styles.infoPart}`}>
            {CONTEXT.boxes.map((b) => (
              <div key={b.key} className={styles.infoRow}>
                <span>{b.label}</span>
                <strong>{ctxTest?.[b.key] || '—'}</strong>
              </div>
            ))}
          </div>

          {/* Stat tiles */}
          <div className={styles.statGrid}>
            {STATS.map((s) => (
              <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
                <span className={styles.statTop}>
                  {icon(s.icon, styles.iconXs)}
                  <span className={styles.statLabel}>{s.label}</span>
                </span>
                <strong className={styles.statValue}>{stats[s.key]}</strong>
              </div>
            ))}
          </div>
        </aside>

        <div className={styles.main}>
          {/* ---------- Tabs ---------- */}
          <div className={styles.tabs} role="tablist">
            {TABS.map((t) => (
              <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`${styles.tab} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => setTab(t.key)}>
                {t.label}
              </button>
            ))}
          </div>

          {tabs[tab]}
        </div>
      </div>

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={styles.overlay} onClick={() => setAlert(null)}>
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
    </div>
  )
}

export default ControlCalibration 
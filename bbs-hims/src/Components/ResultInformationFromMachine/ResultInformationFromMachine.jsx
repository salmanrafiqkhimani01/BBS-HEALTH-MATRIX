import { useState } from 'react'
import styles from './ResultInformationFromMachine.module.css'
import {
  PAGE, TAGS, COUNTERS, ECG, TABS, LOAD, BADGE, STATS, REVIEW, ROW_STATUS, FLAGS, MAPPING, MSG, ALERT, STORE,
  ANALYZERS, TESTS, PARAMS, SAMPLES, MACHINE_DATA, SEED, ICONS, RESULT_TYPES, EXAMPLES,
} from './ResultInformationFromMachineData'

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
/* 2026-11-05T10:12 → 05-Nov-2026 10:12 */
const showAt = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}` : '—')

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && Array.isArray(v.mappings) && v.sets ? v : SEED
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

const testName = (code) => TESTS.find((t) => t.code === code)?.name || code
const paramOf = (test, code) => (PARAMS[test] || []).find((p) => p.code === code)
const setKey = (lab, test, analyzer) => `${lab}|${test}|${analyzer}`
const flagOf = (p, value) => (value < p.low ? 'L' : value > p.high ? 'H' : 'N')

const blankSel = { lab: '', test: '', analyzer: '', analyzerId: '' }
const blankMap = { analyzer: '', code: '', name: '', test: '', param: '', resultType: RESULT_TYPES[0], unit: '', active: true }

/* Lab Result Information From Machine */
const ResultInformationFromMachine = () => {
  const [db, setDb] = useState(readStore)
  const [tab, setTab] = useState('results')
  const [sel, setSel] = useState(blankSel)
  const [loaded, setLoaded] = useState(null)
  const [fetched, setFetched] = useState(null)
  const [remarks, setRemarks] = useState('')
  const [mapForm, setMapForm] = useState(blankMap)
  const [editMapId, setEditMapId] = useState(null)
  const [alert, setAlert] = useState(null)
  const [confirm, setConfirm] = useState(null)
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

  /* ---------- Result rows of the loaded sample ---------- */
  const key = loaded && fetched ? setKey(loaded.lab, loaded.test, fetched.analyzer) : ''
  const saved = key ? db.sets[key] : null
  const received = fetched ? MACHINE_DATA.filter((m) => m.lab === loaded.lab && m.analyzer === fetched.analyzer) : []
  /* Only active mappings are used to read machine results */
  const mapsOf = (analyzer) => db.mappings.filter((m) => m.analyzer === analyzer && m.active !== false)

  const params = loaded ? PARAMS[loaded.test] || [] : []
  const rows = params.map((p) => {
    const map = fetched && mapsOf(fetched.analyzer).find((m) => m.test === loaded.test && m.param === p.code)
    const hit = map && received.find((r) => r.code === map.code)
    return {
      id: p.code,
      param: p,
      code: map?.code || '',
      value: hit ? hit.value : null,
      flag: hit ? flagOf(p, hit.value) : '',
      at: hit?.at || '',
      /* A row takes the saved status only if it was in the saved set */
      status: !hit ? 'NO_RESULT' : saved?.rows.some((x) => x.param === p.code) ? saved.status : 'FETCHED',
    }
  })
  /* Codes sent by the analyzer that have no mapping at all */
  const unmapped = received.filter((r) => !mapsOf(fetched.analyzer).some((m) => m.code === r.code))
  const withResult = rows.filter((r) => r.value !== null)

  const stats = {
    params: params.length,
    results: withResult.length,
    released: rows.filter((r) => r.status === 'RELEASED').length,
    draft: rows.filter((r) => ['DRAFT', 'HOLD'].includes(r.status)).length,
    unmapped: unmapped.length,
  }

  /* Header counters: saved result sets by save date */
  const today = todayIso()
  const sets = Object.values(db.sets)
  const counts = {
    today: sets.filter((s) => s.at.slice(0, 10) === today).length,
    month: sets.filter((s) => s.at.slice(0, 7) === today.slice(0, 7)).length,
    year: sets.filter((s) => s.at.slice(0, 4) === today.slice(0, 4)).length,
  }

  const badge = fetched ? 'FETCHED' : loaded ? 'LOADED' : 'READY'

  /* ---------- Load / Fetch ---------- */
  const setS = (k, v) => {
    setSel((s) => ({ ...s, [k]: v }))
    /* A new machine needs a new fetch */
    if (k === 'analyzer') setFetched(null)
  }

  const loadSample = () => {
    const lab = sel.lab.trim()
    if (!lab) return popup(MSG.labNo)
    if (!sel.test) return popup(MSG.test)
    const sample = SAMPLES.find((s) => s.lab === lab || s.lab.replace(/-/g, '') === lab.replace(/-/g, ''))
    if (!sample) return popup(MSG.notFound, { lab })
    if (!sample.tests.includes(sel.test)) return popup(MSG.notOrdered, { test: testName(sel.test), lab: sample.lab })
    setSel((s) => ({ ...s, lab: sample.lab }))
    setLoaded({ ...sample, test: sel.test })
    setFetched(null)
    setRemarks('')
    showToast(fill(MSG.loaded, { lab: sample.lab, n: (PARAMS[sel.test] || []).length }), 'info')
  }

  const fetchResult = () => {
    if (!loaded || !sel.analyzer) return popup(MSG.required)
    const k = setKey(loaded.lab, loaded.test, sel.analyzer)
    setFetched({ analyzer: sel.analyzer, at: nowLocal() })
    setRemarks(db.sets[k]?.remarks || '')
    const n = MACHINE_DATA.filter((m) => m.lab === loaded.lab && m.analyzer === sel.analyzer).length
    showToast(fill(n ? MSG.fetched : MSG.fetchedNone, { n, analyzer: sel.analyzer }), n ? 'ok' : 'warn')
  }

  /* ---------- Save Draft / Hold / Release ---------- */
  const canSave = () => {
    if (!loaded || !sel.analyzer || !fetched) {
      popup(MSG.required)
      return false
    }
    if (withResult.length === 0) {
      popup(MSG.noResult)
      return false
    }
    return true
  }

  const saveSet = (status, msg) => {
    const record = {
      lab: loaded.lab, test: loaded.test, analyzer: fetched.analyzer, analyzerId: sel.analyzerId.trim(), status, remarks: remarks.trim(), at: nowLocal(),
      rows: withResult.map((r) => ({ param: r.param.code, code: r.code, value: r.value, flag: r.flag })),
    }
    save({ ...db, sets: { ...db.sets, [key]: record } })
    showToast(fill(msg, { n: withResult.length }), status === 'RELEASED' ? 'ok' : 'warn')
  }

  const saveDraft = () => canSave() && saveSet('DRAFT', MSG.draftSaved)

  /* Hold and Release ask first, then check (same as the old site) */
  const ask = (m, action) => setConfirm({ ...m, action })
  const hold = () => ask(MSG.holdAsk, () => canSave() && saveSet('HOLD', MSG.held))
  const release = () => ask(MSG.releaseAsk, () => canSave() && saveSet('RELEASED', MSG.released))

  const clearAll = () => {
    setSel(blankSel)
    setLoaded(null)
    setFetched(null)
    setRemarks('')
    showToast(MSG.cleared, 'info')
  }

  const runConfirm = () => {
    const action = confirm.action
    setConfirm(null)
    action()
  }

  /* ---------- Mapping ---------- */
  const setM = (k, v) => setMapForm((f) => ({ ...f, [k]: v, ...(k === 'test' ? { param: '' } : {}) }))

  const clearMapping = () => {
    setMapForm((f) => ({ ...blankMap, analyzer: f.analyzer }))
    setEditMapId(null)
  }

  const saveMapping = () => {
    const code = mapForm.code.trim().toUpperCase()
    if (!mapForm.analyzer || !code || !mapForm.test || !mapForm.param) return popup(MSG.mapRequired)
    if (db.mappings.some((m) => m.id !== editMapId && m.analyzer === mapForm.analyzer && m.code === code)) return popup(MSG.mapDuplicate, { code, analyzer: mapForm.analyzer })
    const record = { ...mapForm, code, name: mapForm.name.trim(), unit: mapForm.unit.trim() }
    const mappings = editMapId
      ? db.mappings.map((m) => (m.id === editMapId ? { ...m, ...record } : m))
      : [...db.mappings, { ...record, id: db.mappings.reduce((m, x) => Math.max(m, x.id), 0) + 1 }]
    save({ ...db, mappings })
    showToast(fill(editMapId ? MSG.mapUpdated : MSG.mapSaved, { code }))
    clearMapping()
  }

  /* Click a row to load it back into the form */
  const editMapping = (m) => {
    setMapForm({ ...blankMap, ...m })
    setEditMapId(m.id)
    showToast(fill(MSG.mapLoaded, { code: m.code }), 'info')
  }

  const mapRows = mapForm.analyzer ? db.mappings.filter((m) => m.analyzer === mapForm.analyzer) : []

  /* ---------- Small render helpers ---------- */
  const field = (label, control, extra) => (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {extra && <em className={styles.optional}>{extra}</em>}
      </span>
      {control}
    </label>
  )

  /* Field with a light label for the dark side panel */
  const darkField = (label, control, extra) => (
    <label className={styles.field}>
      <span className={styles.labelDark}>
        {label}
        {extra && <em className={styles.optionalDark}>{extra}</em>}
      </span>
      {control}
    </label>
  )

  const head = (iconName, title, sub, right) => (
    <div className={styles.cardHead}>
      <span className={styles.cardIcon}>{icon(iconName, styles.iconSm)}</span>
      <div className={styles.headText}>
        <h2 className={styles.cardTitle}>{title}</h2>
        {sub && <small>{sub}</small>}
      </div>
      {right}
    </div>
  )

  const pill = (status) => <span className={`${styles.pill} ${styles[`st_${status}`]}`}>{ROW_STATUS[status]}</span>

  const testSelect = (value, onChange, pick, cls = '') => (
    <select className={`${styles.input} ${cls}`} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{pick}</option>
      {TESTS.map((t) => (
        <option key={t.code} value={t.code}>{`${t.code} - ${t.name}`}</option>
      ))}
    </select>
  )

  const machineSelect = (value, onChange, pick, cls = '') => (
    <select className={`${styles.input} ${cls}`} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{pick}</option>
      {ANALYZERS.map((a) => (
        <option key={a.code} value={a.code}>{a.label}</option>
      ))}
    </select>
  )

  /* ---------- Tabs ---------- */
  const resultsTab = (
    <>
      {/* ---------- Analyzer result review ---------- */}
      <section className={styles.card}>
        {head(
          'table',
          REVIEW.title,
          REVIEW.sub,
          <div className={styles.legend}>
            <span><i className={styles.dotAmber} />{REVIEW.legendDraft}</span>
            <span><i className={styles.dotGreen} />{REVIEW.legendReleased}</span>
          </div>,
        )}
        <div className={`${styles.cardBody} ${styles.stackBody}`}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {REVIEW.columns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && unmapped.length === 0 ? (
                  <tr>
                    <td colSpan={REVIEW.columns.length} className={styles.emptyCell}>{REVIEW.empty}</td>
                  </tr>
                ) : (
                  <>
                    {rows.map((r, i) => (
                      <tr key={r.id} className={styles.tr}>
                        <td className={styles.td}>{i + 1}</td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong>{r.param.name}</strong>
                            <small>{r.param.code}</small>
                          </span>
                        </td>
                        <td className={styles.td}>{r.code ? <code className={styles.code}>{r.code}</code> : fetched ? <span className={styles.muted}>{REVIEW.notMapped}</span> : '—'}</td>
                        <td className={`${styles.td} ${styles.value} ${r.flag && r.flag !== 'N' ? styles.valueOut : ''}`}>{r.value ?? '—'}</td>
                        <td className={styles.td}>{r.param.unit}</td>
                        <td className={styles.td}>{`${r.param.low} - ${r.param.high}`}</td>
                        <td className={styles.td}>{r.flag ? <span className={`${styles.flag} ${styles[`flag_${r.flag}`]}`}>{FLAGS[r.flag]}</span> : '—'}</td>
                        <td className={styles.td}>{pill(r.status)}</td>
                        <td className={styles.td}>
                          {r.at ? (
                            <span className={styles.stack}>
                              <strong>{fetched.analyzer}</strong>
                              <small>{showAt(r.at)}</small>
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                    {unmapped.map((u) => (
                      <tr key={u.code} className={`${styles.tr} ${styles.unmappedRow}`}>
                        <td className={styles.td}>!</td>
                        <td className={styles.td}><span className={styles.muted}>{REVIEW.unmappedParam}</span></td>
                        <td className={styles.td}><code className={styles.code}>{u.code}</code></td>
                        <td className={`${styles.td} ${styles.value}`}>{u.value}</td>
                        <td className={styles.td}>—</td>
                        <td className={styles.td}>—</td>
                        <td className={styles.td}>—</td>
                        <td className={styles.td}>{pill('UNMAPPED')}</td>
                        <td className={styles.td}>
                          <span className={styles.stack}>
                            <strong>{u.analyzer}</strong>
                            <small>{showAt(u.at)}</small>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------- Remarks + Save Draft / Hold / Release ---------- */}
      <section className={styles.card}>
        <div className={`${styles.cardBody} ${styles.stackBody}`}>
          <div className={styles.remarkRow}>
            <label className={styles.field}>
              <span className={styles.label}>{REVIEW.remarks}</span>
              <textarea className={`${styles.input} ${styles.textarea}`} value={remarks} placeholder={REVIEW.remarksHint} onChange={(e) => setRemarks(e.target.value)} />
            </label>
            <div className={styles.note}>
              <span className={styles.noteIcon}>{icon('info', styles.iconSm)}</span>
              <div>
                <strong>{REVIEW.infoTitle}</strong>
                <small>{REVIEW.infoText}</small>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <div className={styles.actionGroup}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={saveDraft}>
                {icon('save', styles.iconSm)}
                {REVIEW.saveDraft}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnHold}`} onClick={hold}>
                {icon('pause', styles.iconSm)}
                {REVIEW.hold}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={release}>
                {icon('send', styles.iconSm)}
                {REVIEW.release}
              </button>
            </div>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => ask(MSG.clearAsk, clearAll)}>
              {icon('eraser', styles.iconSm)}
              {REVIEW.clear}
            </button>
          </div>
        </div>
      </section>
    </>
  )

  const mapParams = PARAMS[mapForm.test] || []
  const mappingTab = (
    <div className={styles.layout}>
      <section className={styles.card}>
        {head('branch', MAPPING.title, MAPPING.sub, <span className={`${styles.badge} ${styles.badge_READY}`}>{editMapId ? MAPPING.editing : MAPPING.badge}</span>)}
        <div className={`${styles.cardBody} ${styles.stackBody}`}>
          <div className={styles.grid2}>
            {field(MAPPING.machine, machineSelect(mapForm.analyzer, (v) => setM('analyzer', v), MAPPING.machinePick))}
            {field(MAPPING.code, <input className={styles.input} value={mapForm.code} placeholder={MAPPING.codeHint} onChange={(e) => setM('code', e.target.value)} />)}
            {field(MAPPING.name, <input className={styles.input} value={mapForm.name} placeholder={MAPPING.nameHint} onChange={(e) => setM('name', e.target.value)} />)}
            {field(MAPPING.test, testSelect(mapForm.test, (v) => setM('test', v), MAPPING.testPick))}
            {field(
              MAPPING.param,
              <select className={styles.input} value={mapForm.param} onChange={(e) => setM('param', e.target.value)}>
                <option value="">{MAPPING.paramPick}</option>
                {mapParams.map((p) => (
                  <option key={p.code} value={p.code}>{`${p.code} - ${p.name}`}</option>
                ))}
              </select>,
            )}
            {field(
              MAPPING.resultType,
              <select className={styles.input} value={mapForm.resultType} onChange={(e) => setM('resultType', e.target.value)}>
                {RESULT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>,
            )}
            {field(MAPPING.unit, <input className={styles.input} value={mapForm.unit} placeholder={MAPPING.unitHint} onChange={(e) => setM('unit', e.target.value)} />, MAPPING.optional)}
            <label className={styles.check}>
              <input type="checkbox" className={styles.box} checked={mapForm.active} onChange={(e) => setM('active', e.target.checked)} />
              {MAPPING.active}
            </label>
          </div>

          <div className={styles.actionGroup}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveMapping}>
              {icon('save', styles.iconSm)}
              {editMapId ? MAPPING.update : MAPPING.save}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={clearMapping}>
              {icon('eraser', styles.iconSm)}
              {MAPPING.clear}
            </button>
          </div>

          <div className={styles.examples}>
            <div className={styles.exRow}>
              <strong>{MAPPING.examples}</strong>
              {EXAMPLES.map((e) => (
                <code key={e} className={styles.chip}>{e}</code>
              ))}
            </div>
            <small>{MAPPING.exNote}</small>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        {head('nodes', MAPPING.listTitle, MAPPING.listSub, <span className={styles.countTag}>{mapRows.length}</span>)}
        <div className={styles.cardBody}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {MAPPING.columns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mapRows.length === 0 ? (
                  <tr>
                    <td colSpan={MAPPING.columns.length} className={styles.emptyCell}>{mapForm.analyzer ? MAPPING.empty : MAPPING.pickMachine}</td>
                  </tr>
                ) : (
                  mapRows.map((m) => (
                    <tr key={m.id} className={`${styles.tr} ${styles.clickRow} ${m.id === editMapId ? styles.editing : ''}`} onClick={() => editMapping(m)} title={MAPPING.rowHint}>
                      <td className={styles.td}>
                        <span className={styles.stack}>
                          <code className={styles.code}>{m.code}</code>
                          {m.name && <small>{m.name}</small>}
                        </span>
                      </td>
                      <td className={styles.td}>{`${m.test} - ${testName(m.test)}`}</td>
                      <td className={styles.td}>
                        <span className={styles.stack}>
                          <strong>{paramOf(m.test, m.param)?.name || m.param}</strong>
                          <small>{`${m.param} · ${m.resultType}`}</small>
                        </span>
                      </td>
                      <td className={styles.td}>{m.unit || paramOf(m.test, m.param)?.unit || '—'}</td>
                      <td className={styles.td}>
                        <span className={`${styles.pill} ${m.active ? styles.st_RELEASED : styles.st_NO_RESULT}`}>{m.active ? MAPPING.activeTag : MAPPING.inactiveTag}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )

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
            <span key={t.label} className={styles.tag}>
              {icon(t.icon, styles.iconXs)}
              {t.label}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.shell}>
        {/* ---------- Dark side panel: load patient sample + stats ---------- */}
        <aside className={styles.side}>
          <div className={styles.sideHead}>
            <h2 className={styles.sideTitle}>
              {icon('barcode')}
              {LOAD.title}
            </h2>
            <span className={`${styles.badge} ${styles[`badge_${badge}`]}`}>{BADGE[badge]}</span>
          </div>

          <div className={`${styles.sidePart} ${styles.loadPart}`}>
            <p className={styles.sideSub}>{LOAD.sub}</p>
            {darkField(
              LOAD.labNo,
              <input
                className={`${styles.input} ${styles.inputDark}`}
                value={sel.lab}
                placeholder={LOAD.labNoHint}
                onChange={(e) => setS('lab', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    loadSample()
                  }
                }}
              />,
            )}
            {darkField(LOAD.test, testSelect(sel.test, (v) => setS('test', v), LOAD.testPick, styles.inputDark))}
            {darkField(LOAD.machine, machineSelect(sel.analyzer, (v) => setS('analyzer', v), LOAD.machinePick, styles.inputDark))}
            {darkField(LOAD.analyzerId, <input className={`${styles.input} ${styles.inputDark}`} value={sel.analyzerId} placeholder={LOAD.analyzerIdHint} onChange={(e) => setS('analyzerId', e.target.value)} />, LOAD.optional)}
            <div className={styles.loadBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnCream}`} onClick={loadSample}>
                {icon('search', styles.iconSm)}
                {LOAD.load}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={fetchResult}>
                {icon('refresh', styles.iconSm)}
                {LOAD.fetch}
              </button>
            </div>
          </div>

          {/* Patient details of the loaded sample */}
          {loaded && (
            <div className={`${styles.sidePart} ${styles.infoPart}`}>
              {[
                [LOAD.patient, loaded.patient],
                [LOAD.mrNo, loaded.mr],
                [LOAD.ageSex, loaded.ageSex],
                [LOAD.test, `${loaded.test} - ${testName(loaded.test)}`],
                [LOAD.collected, showAt(loaded.collected)],
              ].map(([l, v]) => (
                <div key={l} className={styles.infoRow}>
                  <span>{l}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          )}

          {/* Stat rows */}
          <div className={`${styles.sidePart} ${styles.statPart}`}>
            {STATS.map((s) => (
              <div key={s.key} className={`${styles.statRow} ${styles[`tone_${s.tone}`]}`}>
                <span className={styles.statLabel}>
                  {icon(s.icon, styles.iconXs)}
                  {s.label}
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
                {icon(t.icon, styles.iconSm)}
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'results' ? resultsTab : mappingTab}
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

      {/* ---------- Confirm popup ---------- */}
      {confirm && (
        <div className={styles.overlay} onClick={() => setConfirm(null)}>
          <div className={styles.alertBox} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.alertIcon} ${confirm.icon === 'question' ? styles.askIcon : ''}`}>{icon(confirm.icon)}</span>
            <h3 className={styles.alertTitle}>{confirm.title}</h3>
            <p className={styles.alertText}>{confirm.text}</p>
            <div className={styles.confirmBtns}>
              <button type="button" className={`${styles.btn} ${confirm.tone === 'amber' ? styles.btnAmber : styles.btnNavy}`} onClick={runConfirm}>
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

export default ResultInformationFromMachine
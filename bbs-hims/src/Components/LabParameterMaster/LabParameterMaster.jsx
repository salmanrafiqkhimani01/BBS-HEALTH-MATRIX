import { useState } from 'react'
import styles from './LabParameterMaster.module.css'
import {
  PAGE, COUNTERS, ECG, TABS, GENDERS, AGE_UNITS, RESULT_TYPES, GROUP, PARAM, MAPPING, PROFILE, AMAP, RANGE, PREVIEW, ALERT, MSG,
  STORE, TESTS, LAB_PATIENTS, SEED, ICONS,
} from './LabParameterMasterData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Saved master data (starting data for any list not saved yet) */
const readDb = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE)) || {}
    return Object.fromEntries(Object.keys(SEED).map((k) => [k, Array.isArray(v[k]) ? v[k] : SEED[k]]))
  } catch {
    return SEED
  }
}

const writeDb = (value) => {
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

/* Numbers only (one dot allowed) */
const numeric = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')

const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

const testBySer = (ser) => TESTS.find((t) => t.ser === ser)
const testLabel = (t) => `${t.name} [SER ${t.ser}] · DEPT ${t.dept}`
const TEST_OPTIONS = TESTS.map((t) => ({ value: t.ser, label: testLabel(t) }))

/* Age in days for range matching */
const DAYS = { Years: 365, Months: 30, Weeks: 7, Days: 1 }
const toDays = (v, unit) => (v === '' || v === undefined ? null : Number(v) * DAYS[unit])

const ageText = (r) => {
  if (r.ageFrom === '' && r.ageTo === '') return 'All Ages'
  return `${r.ageFrom === '' ? '0' : r.ageFrom} - ${r.ageTo === '' ? '∞' : r.ageTo} ${r.ageUnit}`
}

const rangeText = (r) => {
  if (r.low !== '' || r.high !== '') return [r.low !== '' && `${r.low}`, r.high !== '' && `${r.high}`].filter(Boolean).join(' - ') || '-'
  return r.text || '-'
}

const blankGroup = () => ({ code: '', name: '', dept: '', order: '1', active: true })
const blankParam = () => ({ code: '', name: '', unit: '', type: RESULT_TYPES[0], decimals: '', active: true })
const blankMap = (order = 1) => ({ param: '', group: '', order: String(order), print: true, required: false, active: true })
const blankProfile = () => ({
  code: '', name: '', kitCode: '', kitName: '', methodCode: '', methodName: '', analyzer: '', machine: '', priority: '100', active: true,
})
const blankAmap = (ser = '') => ({ ser, scope: '', profile: '', isDefault: false, active: true })
const blankRange = (unit = '') => ({
  ser: '', profile: '', gender: GENDERS[0], ageUnit: AGE_UNITS[0], ageFrom: '', ageTo: '', unit, priority: '100', low: '', high: '', text: '', active: true,
})

/* Test Parameter & Reference Range Master */
const LabParameterMaster = () => {
  const [db, setDb] = useState(readDb)
  const [tab, setTab] = useState(TABS[0].key)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)
  const [combo, setCombo] = useState(null)

  /* Groups */
  const [gForm, setGForm] = useState(blankGroup)
  const [gEdit, setGEdit] = useState(null)
  /* Parameters */
  const [pForm, setPForm] = useState(blankParam)
  const [pEdit, setPEdit] = useState(null)
  const [pQuery, setPQuery] = useState('')
  /* Test mapping */
  const [tmSer, setTmSer] = useState('')
  const [tmAdd, setTmAdd] = useState(false)
  const [tmForm, setTmForm] = useState(blankMap)
  const [tmEdit, setTmEdit] = useState(null)
  /* Analytical profiles */
  const [prForm, setPrForm] = useState(blankProfile)
  const [prEdit, setPrEdit] = useState(null)
  const [amForm, setAmForm] = useState(blankAmap)
  const [amEdit, setAmEdit] = useState(null)
  /* Reference ranges */
  const [rrParam, setRrParam] = useState('')
  const [rrForm, setRrForm] = useState(blankRange)
  const [rrEdit, setRrEdit] = useState(null)
  const [pv, setPv] = useState({ lab: '', ser: '', profile: '' })
  const [pvResult, setPvResult] = useState(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }
  const warn = (title, text) => setAlert({ title, text })

  const commit = (key, list) => {
    const next = { ...db, [key]: list }
    writeDb(next)
    setDb(next)
  }

  const paramBy = (code) => db.params.find((p) => p.code === code)
  const groupBy = (code) => db.groups.find((g) => g.code === code)
  const profileBy = (code) => db.profiles.find((p) => p.code === code)

  /* Header counters: records added by date */
  const today = todayIso()
  const created = Object.values(db).flat().map((r) => r.created).filter(Boolean)
  const counts = {
    today: created.filter((d) => d === today).length,
    month: created.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: created.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Small render helpers ---------- */
  const field = (label, control, help, cls = '') => (
    <label className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
      {help && <small className={styles.help}>{help}</small>}
    </label>
  )

  /* Searchable dropdowns sit in a div: a label would re-open the list on every click inside it */
  const comboField = (label, control, help) => (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      {control}
      {help && <small className={styles.help}>{help}</small>}
    </div>
  )

  const text = (value, onChange, opts = {}) => (
    <input
      className={styles.input}
      value={value}
      placeholder={opts.placeholder}
      inputMode={opts.numeric ? 'decimal' : undefined}
      onChange={(e) => onChange(opts.numeric ? numeric(e.target.value) : e.target.value)}
    />
  )

  const select = (value, onChange, options, placeholder) => (
    <select className={styles.input} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  )

  const check = (label, checked, onChange) => (
    <label className={styles.check}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )

  const status = (active) => <span className={`${styles.pill} ${active ? styles.pillOn : styles.pillOff}`}>{active ? 'Active' : 'Inactive'}</span>

  const editBtn = (onClick) => (
    <button type="button" className={styles.smallBtn} onClick={onClick}>
      {icon('edit', styles.iconXs)}
      Edit
    </button>
  )

  /* Searchable dropdown (one open at a time) */
  const searchSelect = (id, value, options, onPick, placeholder, opts = {}) => {
    const open = combo?.id === id
    const picked = options.find((o) => o.value === value)
    const q = open ? combo.q.trim().toLowerCase() : ''
    const list = options.filter((o) => !q || o.label.toLowerCase().includes(q))
    return (
      <div className={styles.combo}>
        <button
          type="button"
          className={`${styles.input} ${styles.comboBtn} ${opts.clearable && picked ? styles.comboWithClear : ''}`}
          disabled={opts.disabled}
          onClick={() => setCombo(open ? null : { id, q: '' })}
        >
          <span className={picked ? styles.comboValue : styles.comboHint}>{picked ? picked.label : placeholder}</span>
          {icon(open ? 'chevronUp' : 'chevronDown', styles.iconSm)}
        </button>
        {opts.clearable && picked && (
          <button type="button" className={styles.comboClear} aria-label="Clear" onClick={() => onPick('')}>
            {icon('x', styles.iconXs)}
          </button>
        )}
        {open && (
          <>
            <div className={styles.comboShade} onClick={() => setCombo(null)} />
            <div className={styles.comboMenu}>
              <input autoFocus className={styles.input} value={combo.q} onChange={(e) => setCombo({ id, q: e.target.value })} aria-label={placeholder} />
              <div className={styles.comboList}>
                {list.length === 0 ? (
                  <span className={styles.comboEmpty}>{MSG.noMatch}</span>
                ) : (
                  list.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className={`${styles.comboItem} ${o.value === value ? styles.comboOn : ''}`}
                      onClick={() => {
                        onPick(o.value)
                        setCombo(null)
                      }}
                    >
                      {o.label}
                    </button>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  const table = (columns, rows, empty) => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={`${c}${i}`} className={styles.th}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.emptyCell}>{empty}</td>
            </tr>
          ) : (
            rows
          )}
        </tbody>
      </table>
    </div>
  )

  const cardHead = (title, sub, right) => (
    <div className={styles.cardHead}>
      <div className={styles.cardTitles}>
        <h2 className={styles.cardTitle}>{title}</h2>
        {sub && <small className={styles.cardSub}>{sub}</small>}
      </div>
      {right}
    </div>
  )

  /* ---------- Parameter Groups ---------- */
  const saveGroup = () => {
    const code = gForm.code.trim()
    const name = gForm.name.trim()
    if (!code || !name) return warn(GROUP.title, MSG.groupRequired)
    if (db.groups.some((g) => same(g.code, code) && g.code !== gEdit)) return warn(GROUP.title, fill(MSG.groupTaken, { code }))
    const record = { ...gForm, code, name, dept: gForm.dept.trim(), order: Number(gForm.order) || 0 }
    const list = gEdit ? db.groups.map((g) => (g.code === gEdit ? { ...g, ...record } : g)) : [...db.groups, { ...record, created: today }]
    const next = { ...db, groups: list.sort((a, b) => a.order - b.order) }
    /* A renamed group code is updated in the test mappings too */
    if (gEdit && gEdit !== code) next.mappings = db.mappings.map((m) => (m.group === gEdit ? { ...m, group: code } : m))
    writeDb(next)
    setDb(next)
    setGForm(blankGroup())
    setGEdit(null)
    showToast(fill(MSG.groupSaved, { code }))
  }

  /* ---------- Parameters ---------- */
  const saveParam = () => {
    const code = pForm.code.trim()
    const name = pForm.name.trim()
    if (!code || !name) return warn(PARAM.title, MSG.paramRequired)
    if (db.params.some((p) => same(p.code, code) && p.code !== pEdit)) return warn(PARAM.title, fill(MSG.paramTaken, { code }))
    const record = { ...pForm, code, name, unit: pForm.unit.trim() }
    const list = pEdit
      ? db.params.map((p) => (p.code === pEdit ? { ...p, ...record } : p))
      : [...db.params, { ...record, source: PARAM.manual, created: today }]
    commit('params', list.sort((a, b) => a.name.localeCompare(b.name)))
    setPForm(blankParam())
    setPEdit(null)
    showToast(fill(MSG.paramSaved, { code }))
  }

  const pq = pQuery.trim().toLowerCase()
  const paramRows = db.params.filter((p) => !pq || [p.code, p.name, p.unit, p.source].join(' ').toLowerCase().includes(pq))

  /* ---------- Test mapping ---------- */
  const tmTest = testBySer(tmSer)
  const testMaps = db.mappings.filter((m) => m.ser === tmSer).sort((a, b) => a.order - b.order)
  const testGroups = [...new Set(testMaps.map((m) => m.group))]

  const pickTest = (ser) => {
    setTmSer(ser)
    setTmAdd(false)
    setTmEdit(null)
    setTmForm(blankMap(db.mappings.filter((m) => m.ser === ser).length + 1))
  }

  const loadMapping = (m) => {
    setTmAdd(false)
    setTmEdit(m.id)
    setTmForm({ param: m.param, group: m.group, order: String(m.order), print: m.print, required: m.required, active: m.active })
  }

  const tmParamOptions = (tmAdd ? db.params.filter((p) => p.active && !testMaps.some((m) => m.param === p.code)) : testMaps.map((m) => paramBy(m.param)))
    .filter(Boolean)
    .map((p) => ({ value: p.code, label: `${p.name} (${p.code})` }))
  const tmGroupOptions = (tmAdd ? db.groups.filter((g) => g.active && (!g.dept || g.dept === tmTest?.dept)) : testGroups.map(groupBy))
    .filter(Boolean)
    .map((g) => ({ value: g.code, label: `${g.name} (${g.code})` }))

  const saveMapping = () => {
    if (!tmSer) return warn(MAPPING.title, MSG.selectTest)
    if (!tmForm.param || !tmForm.group) return warn(MAPPING.title, MSG.mapRequired)
    const record = { ...tmForm, order: Number(tmForm.order) || 1 }
    if (tmAdd) {
      commit('mappings', [...db.mappings, { ...record, id: nextId(db.mappings), ser: tmSer, created: today }])
      showToast(fill(MSG.mapAdded, { param: paramBy(tmForm.param)?.name, test: tmTest.name }))
      setTmAdd(false)
    } else {
      commit('mappings', db.mappings.map((m) => (m.id === tmEdit ? { ...m, ...record } : m)))
      showToast(fill(MSG.mapSaved, { test: tmTest.name }))
    }
    setTmEdit(null)
    setTmForm(blankMap(testMaps.length + (tmAdd ? 2 : 1)))
  }

  const startAdd = () => {
    setTmAdd(true)
    setTmEdit(null)
    setTmForm(blankMap(testMaps.length + 1))
  }

  /* ---------- Analytical profiles ---------- */
  const saveProfile = () => {
    const code = prForm.code.trim()
    const name = prForm.name.trim()
    if (!code || !name) return warn(ALERT.profile, MSG.profileRequired)
    if (db.profiles.some((p) => same(p.code, code) && p.code !== prEdit)) return warn(ALERT.profile, fill(MSG.profileTaken, { code }))
    const record = { ...prForm, code, name, priority: Number(prForm.priority) || 0 }
    const list = prEdit ? db.profiles.map((p) => (p.code === prEdit ? { ...p, ...record } : p)) : [...db.profiles, { ...record, created: today }]
    commit('profiles', list)
    setPrForm(blankProfile())
    setPrEdit(null)
    showToast(fill(MSG.profileSaved, { code }))
  }

  const amMaps = db.amaps.filter((a) => a.ser === amForm.ser)
  const amScopeOptions = [
    { value: '', label: AMAP.allParams },
    ...db.mappings
      .filter((m) => m.ser === amForm.ser)
      .map((m) => paramBy(m.param))
      .filter(Boolean)
      .map((p) => ({ value: p.code, label: `${p.name} (${p.code})` })),
  ]
  const profileOptions = db.profiles.filter((p) => p.active).map((p) => ({ value: p.code, label: p.name }))

  const saveAmap = () => {
    if (!amForm.ser || !amForm.profile) return warn(ALERT.amap, MSG.amapRequired)
    const dupe = db.amaps.some((a) => a.id !== amEdit && a.ser === amForm.ser && a.scope === amForm.scope && a.profile === amForm.profile)
    if (dupe) return warn(ALERT.amap, MSG.amapTaken)
    /* Only one default profile per test / parameter scope */
    let list = amForm.isDefault
      ? db.amaps.map((a) => (a.ser === amForm.ser && a.scope === amForm.scope ? { ...a, isDefault: false } : a))
      : db.amaps
    list = amEdit ? list.map((a) => (a.id === amEdit ? { ...a, ...amForm } : a)) : [...list, { ...amForm, id: nextId(db.amaps), created: today }]
    commit('amaps', list)
    setAmForm(blankAmap(amForm.ser))
    setAmEdit(null)
    showToast(MSG.amapSaved)
  }

  /* ---------- Reference ranges ---------- */
  const rrRules = db.ranges.filter((r) => r.param === rrParam).sort((a, b) => a.priority - b.priority)

  const pickRangeParam = (code) => {
    setRrParam(code)
    setRrEdit(null)
    setRrForm(blankRange(paramBy(code)?.unit || ''))
  }

  const saveRange = () => {
    if (!rrParam) return warn(ALERT.range, MSG.rangeParam)
    const f = rrForm
    if (f.ageFrom !== '' && f.ageTo !== '' && Number(f.ageFrom) > Number(f.ageTo)) return warn(ALERT.range, MSG.rangeAge)
    if (f.low === '' && f.high === '' && !f.text.trim()) return warn(ALERT.range, MSG.rangeValue)
    if (f.low !== '' && f.high !== '' && Number(f.low) > Number(f.high)) return warn(ALERT.range, MSG.rangeLowHigh)
    const record = { ...f, text: f.text.trim(), priority: Number(f.priority) || 0, param: rrParam }
    const list = rrEdit ? db.ranges.map((r) => (r.id === rrEdit ? { ...r, ...record } : r)) : [...db.ranges, { ...record, id: nextId(db.ranges), created: today }]
    commit('ranges', list)
    setRrForm(blankRange(paramBy(rrParam)?.unit || ''))
    setRrEdit(null)
    showToast(MSG.rangeSaved)
  }

  /* Profile used for one parameter: chosen one, else parameter default, else test default, else any active mapping */
  const profileFor = (ser, param) => {
    if (pv.profile) return pv.profile
    const maps = db.amaps.filter((a) => a.ser === ser && a.active)
    const pick =
      maps.find((a) => a.scope === param && a.isDefault) || maps.find((a) => a.scope === param) ||
      maps.find((a) => !a.scope && a.isDefault) || maps.find((a) => !a.scope)
    return pick?.profile || ''
  }

  /* Best reference range: test override > profile > gender, then lowest priority */
  const resolveRange = (param, ser, profile, patient) =>
    db.ranges
      .filter((r) => r.active && r.param === param)
      .filter((r) => (!r.ser || r.ser === ser) && (!r.profile || r.profile === profile))
      .filter((r) => r.gender === 'All' || r.gender === patient.gender)
      .filter((r) => {
        const from = toDays(r.ageFrom, r.ageUnit)
        const to = toDays(r.ageTo, r.ageUnit)
        return (from === null || patient.ageDays >= from) && (to === null || patient.ageDays <= to)
      })
      .sort((a, b) => {
        const score = (r) => (r.ser ? 4 : 0) + (r.profile ? 2 : 0) + (r.gender !== 'All' ? 1 : 0)
        return score(b) - score(a) || a.priority - b.priority
      })[0]

  const resolvePreview = () => {
    const lab = pv.lab.trim()
    if (!lab || !pv.ser) return warn(PREVIEW.title, MSG.previewRequired)
    const patient = LAB_PATIENTS.find((p) => same(p.lab, lab))
    if (!patient) return warn(PREVIEW.title, fill(MSG.labNotFound, { lab }))
    const rows = db.mappings
      .filter((m) => m.ser === pv.ser && m.active)
      .sort((a, b) => a.order - b.order)
      .map((m) => {
        const p = paramBy(m.param) || {}
        const profile = profileFor(pv.ser, m.param)
        const r = resolveRange(m.param, pv.ser, profile, patient)
        return {
          id: m.id,
          group: groupBy(m.group)?.name || m.group,
          param: p.name || m.param,
          profile: profileBy(r?.profile || profile)?.name || PREVIEW.generic,
          unit: r?.unit || p.unit || '-',
          range: r ? rangeText(r) : PREVIEW.notDefined,
          source: r ? (r.ser ? PREVIEW.sources.test : PREVIEW.sources.param) : PREVIEW.sources.none,
        }
      })
    setPvResult({ patient, rows })
  }

  /* ---------- Tabs ---------- */
  const groupsTab = (
    <div className={styles.split}>
      <section className={styles.card}>
        {cardHead(GROUP.title, GROUP.sub)}
        <div className={styles.cardBody}>
          <div className={styles.grid2}>
            {field(GROUP.code, text(gForm.code, (v) => setGForm((f) => ({ ...f, code: v }))))}
            {field(GROUP.name, text(gForm.name, (v) => setGForm((f) => ({ ...f, name: v }))))}
            {field(GROUP.dept, text(gForm.dept, (v) => setGForm((f) => ({ ...f, dept: v })), { numeric: true }))}
            {field(GROUP.order, text(gForm.order, (v) => setGForm((f) => ({ ...f, order: v })), { numeric: true }))}
          </div>
          {check(GROUP.active, gForm.active, (v) => setGForm((f) => ({ ...f, active: v })))}
          <div className={styles.btnRow}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveGroup}>
              {icon('save', styles.iconSm)}
              {GROUP.save}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => (setGForm(blankGroup()), setGEdit(null))}>
              {GROUP.clear}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        {cardHead(GROUP.listTitle)}
        {table(
          GROUP.columns,
          db.groups.map((g) => (
            <tr key={g.code} className={`${styles.tr} ${g.code === gEdit ? styles.editing : ''}`}>
              <td className={`${styles.td} ${styles.strong}`}>{g.code}</td>
              <td className={styles.td}>{g.name}</td>
              <td className={styles.td}>{g.dept || '-'}</td>
              <td className={styles.td}>{g.order}</td>
              <td className={styles.td}>{status(g.active)}</td>
              <td className={styles.td}>
                {editBtn(() => {
                  setGEdit(g.code)
                  setGForm({ code: g.code, name: g.name, dept: g.dept, order: String(g.order), active: g.active })
                })}
              </td>
            </tr>
          )),
          GROUP.empty,
        )}
      </section>
    </div>
  )

  const paramsTab = (
    <div className={styles.split}>
      <section className={styles.card}>
        {cardHead(PARAM.title, PARAM.sub)}
        <div className={styles.cardBody}>
          <div className={styles.grid2}>
            {field(PARAM.code, text(pForm.code, (v) => setPForm((f) => ({ ...f, code: v }))))}
            {field(PARAM.name, text(pForm.name, (v) => setPForm((f) => ({ ...f, name: v }))))}
            {field(PARAM.unit, text(pForm.unit, (v) => setPForm((f) => ({ ...f, unit: v }))))}
            {field(PARAM.type, select(pForm.type, (v) => setPForm((f) => ({ ...f, type: v })), RESULT_TYPES))}
            {field(PARAM.decimals, text(pForm.decimals, (v) => setPForm((f) => ({ ...f, decimals: v.replace(/\D/g, '') })), { numeric: true }))}
            <div className={styles.checkCell}>{check(PARAM.active, pForm.active, (v) => setPForm((f) => ({ ...f, active: v })))}</div>
          </div>
          <div className={styles.btnRow}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveParam}>
              {icon('save', styles.iconSm)}
              {PARAM.save}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => (setPForm(blankParam()), setPEdit(null))}>
              {PARAM.clear}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        {cardHead(
          PARAM.listTitle,
          PARAM.listSub,
          <span className={styles.searchBox}>
            {icon('search', styles.searchIcon)}
            <input className={`${styles.input} ${styles.searchInput}`} placeholder={PARAM.search} value={pQuery} onChange={(e) => setPQuery(e.target.value)} />
          </span>,
        )}
        <div className={styles.scrollList}>
          {table(
            PARAM.columns,
            paramRows.map((p) => (
              <tr key={p.code} className={`${styles.tr} ${p.code === pEdit ? styles.editing : ''}`}>
                <td className={`${styles.td} ${styles.strong}`}>{p.code}</td>
                <td className={styles.td}>{p.name}</td>
                <td className={styles.td}>{p.unit || '-'}</td>
                <td className={styles.td}>{p.type.toUpperCase()}</td>
                <td className={styles.td}>{p.source}</td>
                <td className={styles.td}>
                  {editBtn(() => {
                    setPEdit(p.code)
                    setPForm({ code: p.code, name: p.name, unit: p.unit, type: p.type, decimals: p.decimals, active: p.active })
                  })}
                </td>
              </tr>
            )),
            PARAM.empty,
          )}
        </div>
      </section>
    </div>
  )

  const mappingTab = (
    <>
      <section className={styles.card}>
        {cardHead(MAPPING.title, MAPPING.sub, <span className={styles.badge}>{tmSer ? MAPPING.badgeTest : MAPPING.badgeEmpty}</span>)}
        <div className={styles.cardBody}>
          {comboField(MAPPING.test, searchSelect('tmTest', tmSer, TEST_OPTIONS, pickTest, MAPPING.testHint, { clearable: true }))}
          <div className={styles.testPanel}>
            <span className={styles.testIcon}>{icon('tube')}</span>
            <div className={styles.testText}>
              <small>{MAPPING.selected}</small>
              <strong>{tmTest ? tmTest.name : MAPPING.noTest}</strong>
              <span>{tmTest ? fill(MAPPING.testSub, { ser: tmTest.ser, dept: tmTest.dept }) : MAPPING.noTestSub}</span>
            </div>
            <div className={styles.countBox}>
              <strong>{testMaps.length}</strong>
              <small>{MAPPING.parameters}</small>
            </div>
            <div className={styles.countBox}>
              <strong>{testGroups.length}</strong>
              <small>{MAPPING.groups}</small>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.split}>
        <section className={styles.card}>
          {cardHead(
            tmAdd ? MAPPING.addTitle : MAPPING.formTitle,
            tmAdd ? MAPPING.addSub : tmSer ? MAPPING.formSub : MAPPING.formSubEmpty,
            <button type="button" className={styles.addBtn} disabled={!tmSer} onClick={startAdd}>
              {icon('plus', styles.iconSm)}
              {MAPPING.addBtn}
            </button>,
          )}
          <div className={styles.cardBody}>
            {tmAdd && (
              <div className={styles.addMode}>
                {icon('plus', styles.addModeIcon)}
                <span>
                  <strong>{MAPPING.addMode}</strong>
                  {MAPPING.addModeText}
                </span>
              </div>
            )}
            <div className={styles.grid2}>
              {comboField(
                MAPPING.param,
                searchSelect(
                  'tmParam',
                  tmForm.param,
                  tmParamOptions,
                  (v) => {
                    const m = testMaps.find((x) => x.param === v)
                    if (!tmAdd && m) loadMapping(m)
                    else setTmForm((f) => ({ ...f, param: v }))
                  },
                  !tmSer ? MAPPING.pickFirst : tmAdd ? MAPPING.paramAddHint : MAPPING.paramHint,
                  { disabled: !tmSer },
                ),
                tmAdd ? MAPPING.paramAddHelp : MAPPING.paramHelp,
              )}
              {comboField(
                MAPPING.group,
                searchSelect('tmGroup', tmForm.group, tmGroupOptions, (v) => setTmForm((f) => ({ ...f, group: v })), !tmSer ? MAPPING.pickFirst : MAPPING.groupHint, {
                  disabled: !tmSer,
                }),
                tmAdd ? MAPPING.groupAddHelp : MAPPING.groupHelp,
              )}
              {field(MAPPING.order, text(tmForm.order, (v) => setTmForm((f) => ({ ...f, order: v.replace(/\D/g, '') })), { numeric: true }))}
              <div className={styles.checkGrid}>
                {check(MAPPING.print, tmForm.print, (v) => setTmForm((f) => ({ ...f, print: v })))}
                {check(MAPPING.required, tmForm.required, (v) => setTmForm((f) => ({ ...f, required: v })))}
                {check(MAPPING.active, tmForm.active, (v) => setTmForm((f) => ({ ...f, active: v })))}
              </div>
            </div>
            <div className={styles.btnRow}>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={!tmSer} onClick={saveMapping}>
                {icon('save', styles.iconSm)}
                {tmAdd ? MAPPING.add : MAPPING.save}
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnGhost}`}
                onClick={() => {
                  setTmEdit(null)
                  setTmForm(blankMap(testMaps.length + 1))
                }}
              >
                {MAPPING.clear}
              </button>
              {tmAdd && (
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => pickTest(tmSer)}>
                  {MAPPING.cancelAdd}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(
            MAPPING.listTitle,
            tmTest ? fill(MAPPING.listSub, { n: testMaps.length, test: tmTest.name }) : MAPPING.listSubEmpty,
            testGroups.length > 0 && (
              <span className={styles.badges}>
                {testGroups.map((g) => (
                  <span key={g} className={styles.badge}>{g}</span>
                ))}
              </span>
            ),
          )}
          {table(
            MAPPING.columns,
            testMaps.map((m, i) => {
              const p = paramBy(m.param) || {}
              return (
                <tr key={m.id} className={`${styles.tr} ${m.id === tmEdit ? styles.editing : ''}`}>
                  <td className={styles.td}>{i + 1}</td>
                  <td className={styles.td}>{groupBy(m.group)?.name || m.group}</td>
                  <td className={`${styles.td} ${styles.muted}`}>{m.param}</td>
                  <td className={`${styles.td} ${styles.strong}`}>{p.name || '-'}</td>
                  <td className={styles.td}>{p.unit || '-'}</td>
                  <td className={styles.td}>
                    <span className={`${styles.pill} ${m.required ? styles.pillOn : styles.pillGrey}`}>{m.required ? 'YES' : 'NO'}</span>
                  </td>
                  <td className={styles.td}>{status(m.active)}</td>
                  <td className={styles.td}>{editBtn(() => loadMapping(m))}</td>
                </tr>
              )
            }),
            tmSer ? MAPPING.empty : MAPPING.emptyNoTest,
          )}
        </section>
      </div>
    </>
  )

  const kitTab = (
    <>
      <div className={styles.split}>
        <section className={styles.card}>
          {cardHead(PROFILE.title, PROFILE.sub)}
          <div className={styles.cardBody}>
            <div className={styles.grid2}>
              {PROFILE.fields.map((f) => (
                <span key={f.key} className={styles.contents}>{field(f.label, text(prForm[f.key], (v) => setPrForm((x) => ({ ...x, [f.key]: v }))))}</span>
              ))}
              {field(PROFILE.priority, text(prForm.priority, (v) => setPrForm((x) => ({ ...x, priority: v.replace(/\D/g, '') })), { numeric: true }))}
              <div className={styles.checkCell}>{check(PROFILE.active, prForm.active, (v) => setPrForm((x) => ({ ...x, active: v })))}</div>
            </div>
            <div className={styles.btnRow}>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveProfile}>
                {icon('save', styles.iconSm)}
                {PROFILE.save}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => (setPrForm(blankProfile()), setPrEdit(null))}>
                {PROFILE.clear}
              </button>
            </div>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(PROFILE.listTitle, PROFILE.listSub)}
          {table(
            PROFILE.columns,
            db.profiles.map((p) => (
              <tr key={p.code} className={`${styles.tr} ${p.code === prEdit ? styles.editing : ''}`}>
                <td className={styles.td}>
                  <span className={styles.stack}>
                    <strong>{p.name}</strong>
                    <small>{p.code}</small>
                  </span>
                </td>
                <td className={styles.td}>{p.kitName || '-'}</td>
                <td className={styles.td}>{p.methodName || '-'}</td>
                <td className={styles.td}>{p.machine || p.analyzer || '-'}</td>
                <td className={styles.td}>{status(p.active)}</td>
                <td className={styles.td}>
                  {editBtn(() => {
                    setPrEdit(p.code)
                    setPrForm({ ...blankProfile(), ...p, priority: String(p.priority) })
                  })}
                </td>
              </tr>
            )),
            PROFILE.empty,
          )}
        </section>
      </div>

      <section className={styles.card}>
        {cardHead(AMAP.title, AMAP.sub)}
        <div className={styles.cardBody}>
          <div className={styles.grid3}>
            {comboField(AMAP.test, searchSelect('amTest', amForm.ser, TEST_OPTIONS, (v) => (setAmForm(blankAmap(v)), setAmEdit(null)), MAPPING.testHint, { clearable: true }))}
            {field(AMAP.scope, select(amForm.scope, (v) => setAmForm((f) => ({ ...f, scope: v })), amScopeOptions))}
            {field(AMAP.profile, select(amForm.profile, (v) => setAmForm((f) => ({ ...f, profile: v })), profileOptions, AMAP.profilePick))}
          </div>
          <div className={styles.checkRow}>
            {check(AMAP.isDefault, amForm.isDefault, (v) => setAmForm((f) => ({ ...f, isDefault: v })))}
            {check(AMAP.active, amForm.active, (v) => setAmForm((f) => ({ ...f, active: v })))}
          </div>
          <div className={styles.btnRow}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveAmap}>
              {icon('save', styles.iconSm)}
              {AMAP.save}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => (setAmForm(blankAmap(amForm.ser)), setAmEdit(null))}>
              {AMAP.clear}
            </button>
          </div>
        </div>
        {table(
          AMAP.columns,
          amMaps.map((a) => {
            const p = profileBy(a.profile) || {}
            return (
              <tr key={a.id} className={`${styles.tr} ${a.id === amEdit ? styles.editing : ''}`}>
                <td className={`${styles.td} ${styles.strong}`}>{a.scope ? `${paramBy(a.scope)?.name || a.scope} (${a.scope})` : AMAP.allParams}</td>
                <td className={styles.td}>{p.name || a.profile}</td>
                <td className={styles.td}>{p.kitName || '-'}</td>
                <td className={styles.td}>{p.methodName || '-'}</td>
                <td className={styles.td}>{[p.analyzer, p.machine].filter(Boolean).join(' / ') || '-'}</td>
                <td className={styles.td}>
                  <span className={`${styles.pill} ${a.isDefault ? styles.pillOn : styles.pillGrey}`}>{a.isDefault ? 'YES' : 'NO'}</span>
                </td>
                <td className={styles.td}>{status(a.active)}</td>
                <td className={styles.td}>
                  {editBtn(() => {
                    setAmEdit(a.id)
                    setAmForm({ ser: a.ser, scope: a.scope, profile: a.profile, isDefault: a.isDefault, active: a.active })
                  })}
                </td>
              </tr>
            )
          }),
          amForm.ser ? AMAP.empty : AMAP.emptyNoTest,
        )}
      </section>
    </>
  )

  const set = (key) => (v) => setRrForm((f) => ({ ...f, [key]: v }))
  const rangesTab = (
    <>
      <section className={styles.card}>
        {cardHead(RANGE.title, RANGE.sub)}
        <div className={styles.cardBody}>
          {field(
            RANGE.param,
            select(rrParam, pickRangeParam, db.params.map((p) => ({ value: p.code, label: `${p.name} (${p.code})` })), RANGE.paramPick),
          )}
        </div>
      </section>

      <div className={styles.split}>
        <section className={styles.card}>
          {cardHead(RANGE.formTitle)}
          <div className={styles.cardBody}>
            <div className={styles.grid2}>
              {comboField(RANGE.scope, searchSelect('rrTest', rrForm.ser, TEST_OPTIONS, set('ser'), RANGE.scopeHint, { clearable: true }), RANGE.scopeHelp)}
              {field(RANGE.profile, select(rrForm.profile, set('profile'), profileOptions, RANGE.anyProfile), RANGE.profileHelp)}
            </div>
            <div className={styles.grid4}>
              {field(RANGE.gender, select(rrForm.gender, set('gender'), GENDERS))}
              {field(RANGE.ageUnit, select(rrForm.ageUnit, set('ageUnit'), AGE_UNITS))}
              {field(RANGE.ageFrom, text(rrForm.ageFrom, set('ageFrom'), { numeric: true }))}
              {field(RANGE.ageTo, text(rrForm.ageTo, set('ageTo'), { numeric: true }))}
              {field(RANGE.unit, text(rrForm.unit, set('unit')))}
              {field(RANGE.priority, text(rrForm.priority, (v) => set('priority')(v.replace(/\D/g, '')), { numeric: true }))}
              {field(RANGE.low, text(rrForm.low, set('low'), { numeric: true }))}
              {field(RANGE.high, text(rrForm.high, set('high'), { numeric: true }))}
            </div>
            <div className={styles.grid2}>
              {field(RANGE.text, text(rrForm.text, set('text'), { placeholder: RANGE.textHint }))}
              <div className={styles.checkCell}>{check(RANGE.active, rrForm.active, set('active'))}</div>
            </div>
            <div className={styles.btnRow}>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveRange}>
                {icon('save', styles.iconSm)}
                {RANGE.save}
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnGhost}`}
                onClick={() => {
                  setRrForm(blankRange(paramBy(rrParam)?.unit || ''))
                  setRrEdit(null)
                }}
              >
                {RANGE.clear}
              </button>
            </div>
          </div>
        </section>

        <section className={styles.card}>
          {cardHead(RANGE.listTitle)}
          {table(
            RANGE.columns,
            rrRules.map((r) => (
              <tr key={r.id} className={`${styles.tr} ${r.id === rrEdit ? styles.editing : ''}`}>
                <td className={styles.td}>{r.ser ? testBySer(r.ser)?.name || r.ser : RANGE.allTests}</td>
                <td className={styles.td}>{profileBy(r.profile)?.name || RANGE.anyProfile}</td>
                <td className={styles.td}>{r.gender}</td>
                <td className={styles.td}>{ageText(r)}</td>
                <td className={styles.td}>{r.unit || '-'}</td>
                <td className={`${styles.td} ${styles.strong}`}>{rangeText(r)}</td>
                <td className={styles.td}>{status(r.active)}</td>
                <td className={styles.td}>
                  {editBtn(() => {
                    setRrEdit(r.id)
                    setRrForm({ ...blankRange(), ...r, priority: String(r.priority) })
                  })}
                </td>
              </tr>
            )),
            rrParam ? RANGE.empty : RANGE.emptyNoParam,
          )}
        </section>
      </div>

      <section className={styles.card}>
        {cardHead(PREVIEW.title, PREVIEW.sub)}
        <div className={styles.cardBody}>
          <div className={styles.previewBar}>
            {field(PREVIEW.lab, text(pv.lab, (v) => setPv((p) => ({ ...p, lab: v.toUpperCase() }))))}
            {comboField(PREVIEW.test, searchSelect('pvTest', pv.ser, TEST_OPTIONS, (v) => setPv((p) => ({ ...p, ser: v })), PREVIEW.testHint, { clearable: true }))}
            {field(PREVIEW.profile, select(pv.profile, (v) => setPv((p) => ({ ...p, profile: v })), profileOptions, PREVIEW.auto))}
            <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.resolveBtn}`} onClick={resolvePreview}>
              {icon('target', styles.iconSm)}
              {PREVIEW.resolve}
            </button>
          </div>
          {pvResult && (
            <p className={styles.patientLine}>
              {fill(PREVIEW.patient, {
                lab: pvResult.patient.lab,
                name: pvResult.patient.name,
                gender: pvResult.patient.gender,
                age: pvResult.patient.age,
                days: pvResult.patient.ageDays,
              })}
            </p>
          )}
        </div>
        {table(
          PREVIEW.columns,
          (pvResult?.rows || []).map((r) => (
            <tr key={r.id} className={styles.tr}>
              <td className={styles.td}>{r.group}</td>
              <td className={`${styles.td} ${styles.strong}`}>{r.param}</td>
              <td className={styles.td}>{pvResult.patient.gender}</td>
              <td className={styles.td}>{pvResult.patient.ageDays}</td>
              <td className={styles.td}>{r.profile}</td>
              <td className={styles.td}>{r.unit}</td>
              <td className={`${styles.td} ${styles.strong}`}>{r.range}</td>
              <td className={styles.td}>
                <span className={`${styles.pill} ${r.source === PREVIEW.sources.none ? styles.pillOff : styles.pillOn}`}>{r.source}</span>
              </td>
            </tr>
          )),
          pvResult ? PREVIEW.noParams : PREVIEW.empty,
        )}
      </section>
    </>
  )

  const tabs = { groups: groupsTab, params: paramsTab, mapping: mappingTab, kit: kitTab, ranges: rangesTab }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast}>
          {icon('checkCircle', styles.toastIcon)}
          {toast}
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

      {/* ---------- Subtitle + badge ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <span className={styles.masterTag}>
          <i className={styles.dot} />
          {PAGE.badge}
        </span>
      </div>

      {/* ---------- Tabs ---------- */}
      <nav className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t.key} type="button" className={`${styles.tab} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => setTab(t.key)}>
            {icon(t.icon, styles.iconSm)}
            {t.label}
          </button>
        ))}
      </nav>

      {tabs[tab]}

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={styles.overlay} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setAlert(null)} autoFocus>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default LabParameterMaster
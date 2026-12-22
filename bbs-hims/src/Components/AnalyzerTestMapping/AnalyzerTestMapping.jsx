import { useState } from 'react'
import styles from './AnalyzerTestMapping.module.css'
import { PAGE, COUNTERS, ECG, TOOLBAR, TOP, STATUSES, RESULT_TYPES, MACHINE, RULE, LIST, MSG, STORE, ANALYZERS, TESTS, MAPPINGS, ICONS } from './AnalyzerTestMappingData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : MAPPINGS
  } catch {
    return MAPPINGS
  }
}

const writeList = (value) => {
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

const testBySer = (ser) => TESTS.find((t) => t.ser === ser)
const paramOf = (ser, code) => testBySer(ser)?.params.find((p) => p.code === code)
const analyzerName = (code) => ANALYZERS.find((a) => a.code === code)?.name || code
const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1

const blankForm = (analyzer = '') => ({
  analyzer, ser: '', param: '', status: STATUSES[0], code: '', name: '', type: RESULT_TYPES[0], unit: '',
})

/* Analyzer Test Mapping */
const AnalyzerTestMapping = () => {
  const [list, setList] = useState(readList)
  const [form, setForm] = useState(blankForm)
  const [editId, setEditId] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  /* Picking a test clears the parameter; a test with one parameter selects it */
  const pickTest = (ser) => {
    const params = testBySer(ser)?.params || []
    const only = params.length === 1 ? params[0] : null
    setForm((f) => ({ ...f, ser, param: only?.code || '', unit: f.unit || only?.unit || '' }))
  }

  /* Picking a parameter fills its unit when the unit is still empty */
  const pickParam = (code) => setForm((f) => ({ ...f, param: code, unit: f.unit || paramOf(f.ser, code)?.unit || '' }))

  const test = testBySer(form.ser)
  const rows = list.filter((m) => m.analyzer === form.analyzer)

  /* Header counters */
  const today = todayIso()
  const counts = {
    today: list.filter((m) => m.created === today).length,
    month: list.filter((m) => m.created?.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((m) => m.created?.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Actions ---------- */
  const newForm = () => {
    setForm((f) => blankForm(f.analyzer))
    setEditId(null)
  }

  const save = () => {
    const code = form.code.trim().toUpperCase()
    if (!form.analyzer || !form.ser || !form.param || !code) {
      showToast(MSG.required, 'warn')
      return
    }
    if (list.some((m) => m.id !== editId && m.analyzer === form.analyzer && m.code === code)) {
      showToast(fill(MSG.codeTaken, { code, analyzer: analyzerName(form.analyzer) }), 'error')
      return
    }
    const record = { ...form, code, name: form.name.trim(), unit: form.unit.trim() }
    const next = editId ? list.map((m) => (m.id === editId ? { ...m, ...record } : m)) : [...list, { ...record, id: nextId(list), created: today }]
    writeList(next)
    setList(next)
    showToast(fill(editId ? MSG.updated : MSG.saved, { code }))
    newForm()
  }

  const editRow = (m) => {
    setForm({ ...blankForm(), ...m })
    setEditId(m.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast(fill(MSG.loaded, { code: m.code }), 'info')
  }

  const actions = {
    new: () => {
      newForm()
      showToast(MSG.cleared, 'info')
    },
    refresh: () => {
      setList(readList())
      showToast(MSG.refreshed, 'info')
    },
    save,
  }

  const field = (label, control) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  const select = (value, onChange, options, placeholder, disabled) => (
    <select className={styles.input} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  )

  const text = (key, placeholder, upper) => (
    <input className={styles.input} value={form[key]} placeholder={placeholder} onChange={(e) => set(key, upper ? e.target.value.toUpperCase() : e.target.value)} />
  )

  const param = paramOf(form.ser, form.param)

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ error: 'xCircle', warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Subtitle + toolbar ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.toolbar}>
          {TOOLBAR.map((t) => (
            <button key={t.key} type="button" className={`${styles.btn} ${t.primary ? styles.btnPrimary : styles.btnGhost}`} onClick={actions[t.key]}>
              {icon(t.icon, styles.iconSm)}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Analyzer / test / parameter ---------- */}
      <section className={styles.card}>
        <div className={`${styles.cardBody} ${styles.grid4}`}>
          {field(
            TOP.analyzer,
            select(
              form.analyzer,
              (v) => {
                setForm((f) => ({ ...f, analyzer: v }))
                setEditId(null)
              },
              ANALYZERS.map((a) => ({ value: a.code, label: `${a.code} - ${a.name}` })),
              TOP.analyzerPick,
            ),
          )}
          {field(TOP.test, select(form.ser, pickTest, TESTS.map((t) => ({ value: t.ser, label: `${t.ser} - ${t.name}` })), TOP.testPick))}
          {field(
            TOP.param,
            select(form.param, pickParam, (test?.params || []).map((p) => ({ value: p.code, label: `${p.name} (${p.code})` })), test ? TOP.paramPick : TOP.paramFirst, !test),
          )}
          {field(TOP.status, select(form.status, (v) => set('status', v), STATUSES))}
        </div>
      </section>

      <div className={styles.layout}>
        {/* ---------- Machine code ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('code', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{MACHINE.title}</h2>
            {editId && <span className={styles.countTag}>{form.code}</span>}
          </div>
          <div className={`${styles.cardBody} ${styles.grid2}`}>
            {field(MACHINE.code, text('code', MACHINE.codeHint, true))}
            {field(MACHINE.name, text('name'))}
            {field(MACHINE.type, select(form.type, (v) => set('type', v), RESULT_TYPES))}
            {field(MACHINE.unit, text('unit', MACHINE.unitHint))}
          </div>
        </section>

        {/* ---------- Mapping rule ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('info', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{RULE.title}</h2>
          </div>
          <div className={styles.cardBody}>
            <p className={styles.note}>
              {RULE.before} <strong>{RULE.code} = {RULE.value}</strong>. {RULE.after}
            </p>
            {(form.code || test) && (
              <p className={`${styles.note} ${styles.noteLive}`}>
                <strong>{RULE.current}</strong>{' '}
                {fill(RULE.preview, { code: form.code || MACHINE.codeHint, test: test?.name || '-', param: param?.name || '-' })}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* ---------- Existing mappings ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('table', styles.iconSm)}</span>
          <h2 className={styles.cardTitle}>{LIST.title}</h2>
          {form.analyzer && <span className={styles.countTag}>{fill(LIST.count, { n: rows.length })}</span>}
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {LIST.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={LIST.columns.length} className={styles.emptyCell}>{form.analyzer ? LIST.empty : LIST.noAnalyzer}</td>
                </tr>
              ) : (
                rows.map((m) => (
                  <tr key={m.id} className={`${styles.tr} ${m.id === editId ? styles.editing : ''}`}>
                    <td className={styles.td}>{analyzerName(m.analyzer)}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{m.code}</td>
                    <td className={styles.td}>{m.name || '-'}</td>
                    <td className={styles.td}>{testBySer(m.ser)?.name || m.ser}</td>
                    <td className={styles.td}>{paramOf(m.ser, m.param)?.name || m.param}</td>
                    <td className={styles.td}>{m.unit || '-'}</td>
                    <td className={styles.td}>{m.type}</td>
                    <td className={styles.td}>
                      <span className={`${styles.pill} ${m.status === 'Active' ? styles.pillOn : styles.pillOff}`}>{m.status.toUpperCase()}</span>
                    </td>
                    <td className={styles.td}>
                      <button type="button" className={styles.smallBtn} onClick={() => editRow(m)}>
                        {icon('edit', styles.iconXs)}
                        {LIST.edit}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default AnalyzerTestMapping
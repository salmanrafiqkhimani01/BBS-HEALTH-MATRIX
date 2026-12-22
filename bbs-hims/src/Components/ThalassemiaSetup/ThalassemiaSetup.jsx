import { useState } from 'react'
import styles from './ThalassemiaSetup.module.css'
import { PAGE, COUNTERS, ECG, FORM, LIST, SETUP_TYPES, STATUSES, STORE, SETUPS, ICONS } from './ThalassemiaSetupData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const blankForm = () => ({ type: SETUP_TYPES[0], code: '', name: '', order: '0', status: STATUSES[0] })

/* Saved setup values (sample list if nothing saved yet) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : SETUPS
  } catch {
    return SETUPS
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

/* List order: by setup type (as in the dropdown), then by order number */
const sorted = (list) =>
  [...list].sort((a, b) => SETUP_TYPES.indexOf(a.type) - SETUP_TYPES.indexOf(b.type) || Number(a.order) - Number(b.order))

/* Thalassemia Setup (Wards > Thalassemia Management > Thalassemia Setup) */
const ThalassemiaSetup = () => {
  const [form, setForm] = useState(blankForm)
  const [list, setList] = useState(readList)
  const [editId, setEditId] = useState(null)
  const [toast, setToast] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Header counters: setup values added (by date) */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const clear = () => {
    setForm(blankForm())
    setEditId(null)
  }

  /* Save a new value, or update the one being edited */
  const save = () => {
    const code = form.code.trim()
    const name = form.name.trim()
    if (!code || !name) {
      showToast(FORM.required, 'error')
      return
    }
    const clash = list.some((r) => r.id !== editId && r.type === form.type && r.code.toLowerCase() === code.toLowerCase())
    if (clash) {
      showToast(FORM.duplicate, 'error')
      return
    }
    const row = { ...form, code, name, order: form.order || '0' }
    const next = editId
      ? list.map((r) => (r.id === editId ? { ...r, ...row } : r))
      : [...list, { ...row, id: `s${Date.now()}`, date: today }]
    writeList(next)
    setList(next)
    showToast(editId ? FORM.updated : FORM.saved)
    clear()
  }

  const edit = (r) => {
    setForm({ type: r.type, code: r.code, name: r.name, order: String(r.order), status: r.status })
    setEditId(r.id)
  }

  const remove = (r) => {
    if (!window.confirm(LIST.confirm.replace('{name}', r.name))) return
    const next = list.filter((x) => x.id !== r.id)
    writeList(next)
    setList(next)
    if (editId === r.id) clear()
    showToast(LIST.deleted, 'info')
  }

  const refresh = () => {
    setList(readList())
    showToast(LIST.refreshed, 'info')
  }

  const label = (text, required) => (
    <span className={styles.label}>
      {text}
      {required && <span className={styles.req}> *</span>}
    </span>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'error' ? 'x' : 'checkCircle', styles.toastIcon)}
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

      <p className={styles.subtitle}>{PAGE.subtitle}</p>

      {/* ---------- Setup entry ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('edit')}</span>
          <h2 className={styles.cardTitle}>{editId ? FORM.editTitle : FORM.title}</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.grid}>
            <label className={styles.field}>
              {label(FORM.type, true)}
              <select className={styles.input} value={form.type} onChange={(e) => set('type', e.target.value)}>
                {SETUP_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              {label(FORM.code, true)}
              <input className={styles.input} value={form.code} onChange={(e) => set('code', e.target.value)} />
            </label>
            <label className={styles.field}>
              {label(FORM.name, true)}
              <input className={styles.input} value={form.name} onChange={(e) => set('name', e.target.value)} />
            </label>
            <label className={styles.field}>
              {label(FORM.order)}
              <input className={styles.input} inputMode="numeric" value={form.order} onChange={(e) => set('order', e.target.value.replace(/\D/g, ''))} />
            </label>
            <label className={styles.field}>
              {label(FORM.status)}
              <select className={styles.input} value={form.status} onChange={(e) => set('status', e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <div className={styles.btnRow}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
              {icon('save', styles.iconSm)}
              {editId ? FORM.update : FORM.save}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={clear}>
              {icon('reset', styles.iconSm)}
              {FORM.clear}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Setup list ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('list')}</span>
          <h2 className={styles.cardTitle}>{LIST.title}</h2>
          <button type="button" className={styles.refreshBtn} onClick={refresh}>
            {icon('refresh', styles.iconSm)}
            {LIST.refresh}
          </button>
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
              {list.length === 0 ? (
                <tr>
                  <td colSpan={LIST.columns.length} className={styles.emptyCell}>{LIST.empty}</td>
                </tr>
              ) : (
                sorted(list).map((r) => (
                  <tr key={r.id} className={`${styles.tr} ${editId === r.id ? styles.editing : ''}`}>
                    <td className={styles.td}>{r.type}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{r.code}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{r.name}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{r.order}</td>
                    <td className={styles.td}>
                      <span className={`${styles.pill} ${styles[`pill_${r.status}`]}`}>{r.status}</span>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.actions}>
                        <button type="button" className={styles.iconBtn} aria-label={LIST.edit} title={LIST.edit} onClick={() => edit(r)}>
                          {icon('edit', styles.iconSm)}
                        </button>
                        <button type="button" className={`${styles.iconBtn} ${styles.iconDanger}`} aria-label={LIST.remove} title={LIST.remove} onClick={() => remove(r)}>
                          {icon('trash', styles.iconSm)}
                        </button>
                      </div>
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

export default ThalassemiaSetup
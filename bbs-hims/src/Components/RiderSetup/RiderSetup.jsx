import { useRef, useState } from 'react'
import styles from './RiderSetup.module.css'
import { PAGE, COUNTERS, ECG, FORM, STATS, LIST, AVATAR_TONES, CONFIRM, MSG, STORE, ID_PREFIX, RIDERS, ICONS } from './RiderSetupData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const readRiders = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : RIDERS
  } catch {
    return RIDERS
  }
}

const writeRiders = (value) => {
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

const digits = (v) => v.replace(/\D/g, '')

/* 12345-1234567-1 */
const maskCnic = (v) => {
  const d = digits(v).slice(0, 13)
  return [d.slice(0, 5), d.slice(5, 12), d.slice(12)].filter(Boolean).join('-')
}

/* 0300-1234567 */
const maskPhone = (v) => {
  const d = digits(v).slice(0, 11)
  return [d.slice(0, 4), d.slice(4)].filter(Boolean).join('-')
}

/* Next Rider ID: RID-0001 */
const nextId = (list) => {
  const max = list.reduce((m, r) => Math.max(m, Number(r.id.replace(ID_PREFIX, '')) || 0), 0)
  return `${ID_PREFIX}${String(max + 1).padStart(4, '0')}`
}

const blankForm = () => ({ name: '', cnic: '', empCode: '', phone: '' })

/* Muhammad Asif → MA */
const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

/* Same rider always gets the same circle colour */
const avatarTone = (id) => AVATAR_TONES[(Number(id.replace(ID_PREFIX, '')) || 0) % AVATAR_TONES.length]

/* Rider Setup */
const RiderSetup = () => {
  const [riders, setRiders] = useState(readRiders)
  const [form, setForm] = useState(blankForm)
  const [editId, setEditId] = useState(null)
  const [query, setQuery] = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [toast, setToast] = useState(null)
  const searchRef = useRef(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  /* Header counters */
  const today = todayIso()
  const counts = {
    today: riders.filter((r) => r.created === today).length,
    month: riders.filter((r) => r.created?.slice(0, 7) === today.slice(0, 7)).length,
    year: riders.filter((r) => r.created?.slice(0, 4) === today.slice(0, 4)).length,
  }
  const stats = { total: riders.length, month: counts.month }

  const q = query.trim().toLowerCase()
  const rows = riders.filter((r) => !q || [r.id, r.name, r.cnic, r.empCode, r.phone].join(' ').toLowerCase().includes(q))

  /* ---------- Actions ---------- */
  const newRider = () => {
    setForm(blankForm())
    setEditId(null)
  }

  const save = () => {
    const name = form.name.trim()
    const empCode = form.empCode.trim()
    const checks = [
      [!name, MSG.nameRequired],
      [digits(form.cnic).length !== 13, MSG.cnicInvalid],
      [!empCode, MSG.empRequired],
      [digits(form.phone).length !== 11, MSG.phoneInvalid],
    ]
    const failed = checks.find(([bad]) => bad)
    if (failed) {
      showToast(failed[1], 'warn')
      return
    }
    const others = riders.filter((r) => r.id !== editId)
    const empTaken = others.find((r) => r.empCode.toLowerCase() === empCode.toLowerCase())
    if (empTaken) {
      showToast(fill(MSG.empTaken, { code: empCode, name: empTaken.name }), 'error')
      return
    }
    const cnicTaken = others.find((r) => r.cnic === form.cnic)
    if (cnicTaken) {
      showToast(fill(MSG.cnicTaken, { cnic: form.cnic, name: cnicTaken.name }), 'error')
      return
    }
    const id = editId || nextId(riders)
    const record = { ...form, name, empCode, id }
    const next = editId
      ? riders.map((r) => (r.id === editId ? { ...r, ...record } : r))
      : [...riders, { ...record, created: todayIso() }]
    writeRiders(next)
    setRiders(next)
    showToast(fill(editId ? MSG.updated : MSG.saved, { id }))
    newRider()
  }

  const editRow = (r) => {
    setForm({ name: r.name, cnic: r.cnic, empCode: r.empCode, phone: r.phone })
    setEditId(r.id)
    showToast(fill(MSG.loaded, { id: r.id }), 'info')
  }

  const deleteRider = () => {
    const next = riders.filter((r) => r.id !== confirmId)
    writeRiders(next)
    setRiders(next)
    if (editId === confirmId) newRider()
    showToast(fill(MSG.deleted, { id: confirmId }), 'info')
    setConfirmId(null)
  }

  const toDelete = riders.find((r) => r.id === confirmId)

  const input = (key, label, hint, mask) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input
        className={styles.input}
        placeholder={hint}
        value={form[key]}
        inputMode={mask ? 'numeric' : undefined}
        onChange={(e) => set(key, mask ? mask(e.target.value) : e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && save()}
      />
    </label>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`] || ''}`} role="status">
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

      <div className={styles.layout}>
        {/* ---------- Dark form panel ---------- */}
        <aside className={styles.panel}>
          <div className={styles.panelHead}>
            <span className={styles.panelIcon}>{icon('bike')}</span>
            <div className={styles.panelTitles}>
              <h2>{FORM.title}</h2>
              <p>{PAGE.subtitle}</p>
            </div>
          </div>
          {editId && (
            <span className={styles.editTag}>
              {icon('edit', styles.iconXs)}
              {fill(FORM.editTag, { id: editId })}
            </span>
          )}

          <label className={styles.field}>
            <span className={styles.label}>{FORM.id}</span>
            <input
              className={`${styles.input} ${styles.readonly}`}
              readOnly
              value={editId || ''}
              placeholder={fill(FORM.idNext, { hint: FORM.idHint, id: nextId(riders) })}
            />
          </label>
          {input('name', FORM.name, FORM.nameHint)}
          {input('cnic', FORM.cnic, FORM.cnicHint, maskCnic)}
          {input('empCode', FORM.empCode, FORM.empCodeHint)}
          {input('phone', FORM.phone, FORM.phoneHint, maskPhone)}

          <div className={styles.formBtns}>
            {editId && (
              <button type="button" className={`${styles.btn} ${styles.btnSlate}`} onClick={newRider}>
                {icon('x', styles.iconSm)}
                {FORM.cancel}
              </button>
            )}
            <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnWide}`} onClick={save}>
              {icon('save', styles.iconSm)}
              {editId ? FORM.update : FORM.save}
            </button>
          </div>

          <div className={styles.stats}>
            {STATS.map((s) => (
              <div key={s.key} className={`${styles.stat} ${styles[`stat_${s.tone}`]}`}>
                <span>{s.label}</span>
                <strong>{stats[s.key]}</strong>
              </div>
            ))}
          </div>
        </aside>

        {/* ---------- Rider list ---------- */}
        <section className={styles.listCard}>
          <div className={styles.listHead}>
            <span className={styles.listIcon}>{icon('list', styles.iconSm)}</span>
            <h2>{LIST.title}</h2>
            <span className={styles.countTag}>{fill(LIST.count, { n: rows.length })}</span>
          </div>

          {/* The list filters while typing; the icon puts the cursor in the box */}
          <span className={styles.searchBox}>
            <input
              ref={searchRef}
              className={styles.searchInput}
              placeholder={LIST.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="button" className={styles.searchBtn} onClick={() => searchRef.current?.focus()} aria-label={LIST.searchBtn}>
              {icon('search')}
            </button>
          </span>

          <div className={styles.list}>
            {rows.length === 0 ? (
              <div className={styles.empty}>
                {icon('bike', styles.emptyIcon)}
                <strong>{LIST.emptyTitle}</strong>
                <small>{LIST.emptyText}</small>
              </div>
            ) : (
              rows.map((r) => (
                <article key={r.id} className={`${styles.row} ${r.id === editId ? styles.editing : ''}`}>
                  <span className={`${styles.avatar} ${styles[`av_${avatarTone(r.id)}`]}`} aria-hidden="true">
                    {initials(r.name)}
                  </span>
                  <div className={styles.who}>
                    <strong title={LIST.labels.name}>{r.name}</strong>
                    <span title={LIST.labels.id}>{r.id}</span>
                  </div>
                  <div className={styles.cell}>
                    <span className={styles.cellLabel}>{LIST.labels.cnic}</span>
                    <strong>{r.cnic}</strong>
                  </div>
                  <div className={styles.cell}>
                    <span className={styles.cellLabel}>{LIST.labels.empCode}</span>
                    <span className={styles.empTag}>{r.empCode}</span>
                  </div>
                  <div className={styles.cell}>
                    <span className={styles.cellLabel}>{LIST.labels.phone}</span>
                    <strong>{r.phone}</strong>
                  </div>
                  <div className={styles.rowBtns} title={LIST.labels.action}>
                    <button type="button" className={styles.iconBtn} onClick={() => editRow(r)} aria-label={`${LIST.edit} ${r.id}`} title={LIST.edit}>
                      {icon('edit', styles.iconSm)}
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconDanger}`}
                      onClick={() => setConfirmId(r.id)}
                      aria-label={`${LIST.delete} ${r.id}`}
                      title={LIST.delete}
                    >
                      {icon('trash', styles.iconSm)}
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>

      {/* ---------- Delete confirm ---------- */}
      {toDelete && (
        <div className={styles.overlay} onClick={() => setConfirmId(null)}>
          <div className={styles.confirmBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.confirmIcon}>{icon('alert')}</span>
            <h3 className={styles.confirmTitle}>{CONFIRM.title}</h3>
            <p className={styles.confirmText}>{fill(CONFIRM.text, { name: toDelete.name, id: toDelete.id })}</p>
            <div className={styles.confirmBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={deleteRider}>
                {CONFIRM.yes}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setConfirmId(null)}>
                {CONFIRM.no}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RiderSetup
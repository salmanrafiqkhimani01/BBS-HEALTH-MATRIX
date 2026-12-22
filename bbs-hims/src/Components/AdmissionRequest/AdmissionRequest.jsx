import { useState } from 'react'
import styles from './AdmissionRequest.module.css'
import { PAGE, COUNTERS, ECG, FORM, TITLES, RELATIONS, AGE_UNITS, GENDERS, WARDS, MR_SEARCH, PATIENTS, STORE, ICONS } from './AdmissionRequestData'

const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const blankForm = () => ({
  mrNo: '',
  title: TITLES[0],
  name: '',
  relation: RELATIONS[0],
  father: '',
  age: '',
  ageUnit: AGE_UNITS[0],
  gender: GENDERS[0],
  cnic: '',
  phone: '',
  address: '',
  ward: '',
})

/* Saved requests from the browser (empty list if missing or blocked) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const AdmissionRequest = () => {
  const [form, setForm] = useState(blankForm)
  const [list, setList] = useState(readList)
  const [search, setSearch] = useState(null)
  const [wardOpen, setWardOpen] = useState(false)
  const [wardQuery, setWardQuery] = useState('')
  const [toast, setToast] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* ---------- Header counters ---------- */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.date === today).length,
    month: list.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Pick a patient from Search M.R.No ---------- */
  const pick = (p) => {
    const female = p.gender === 'Female'
    setForm({
      ...blankForm(),
      mrNo: p.mrNo,
      title: female ? 'Mrs.' : 'Mr.',
      name: p.name,
      relation: female ? 'W/O' : 'S/O',
      father: p.relative,
      age: p.age,
      gender: p.gender,
      cnic: p.cnic,
      phone: p.phone,
      address: p.address,
    })
    setSearch(null)
  }

  /* ---------- Save / update ---------- */
  const save = () => {
    if (!form.mrNo.trim() || !form.name.trim() || !form.father.trim() || !form.ward) {
      showToast(FORM.required, 'error')
      return
    }
    const old = readList()
    const exists = old.some((r) => r.mrNo === form.mrNo)
    const next = [...old.filter((r) => r.mrNo !== form.mrNo), { ...form, date: today }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    showToast(exists ? FORM.updated : FORM.saved)
  }

  const clear = () => {
    setForm(blankForm())
    showToast(FORM.cleared, 'info')
  }

  /* ---------- Small pieces ---------- */
  const select = (key, options, cls = '') => (
    <select className={`${styles.input} ${cls}`} value={form[key]} onChange={(e) => set(key, e.target.value)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  const text = (key, cls = '', extra = {}) => <input className={`${styles.input} ${cls}`} value={form[key]} onChange={(e) => set(key, e.target.value)} {...extra} />

  const field = (label, control, cls = '') => (
    <div className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </div>
  )

  const wards = WARDS.filter((w) => w.toLowerCase().includes(wardQuery.trim().toLowerCase()))

  /* ---------- Search M.R.No list ---------- */
  const found = search
    ? PATIENTS.filter((p) => {
        if (search.from && p.date < search.from) return false
        if (search.to && p.date > search.to) return false
        const q = search.query.trim().toLowerCase()
        return !q || [p.mrNo, p.name, p.relative, p.cnic, p.phone].some((v) => v.toLowerCase().includes(q))
      })
    : []
  const pages = Math.max(1, Math.ceil(found.length / MR_SEARCH.pageSize))
  const page = search ? Math.min(search.page, pages) : 1
  const rows = found.slice((page - 1) * MR_SEARCH.pageSize, page * MR_SEARCH.pageSize)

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

      {/* ---------- Patient information ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('user')}</span>
          <h2 className={styles.cardTitle}>{FORM.card}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.grid}>
            {field(
              FORM.mrNo,
              <div className={styles.mrBox}>
                {text('mrNo', styles.mrInput)}
                <button
                  type="button"
                  className={styles.mrBtn}
                  aria-label={FORM.searchMr}
                  title={FORM.searchMr}
                  onClick={() => setSearch({ from: today, to: today, query: '', page: 1 })}
                >
                  {icon('search')}
                </button>
              </div>,
              styles.span4,
            )}
            <div className={`${styles.span8} ${styles.spacer}`} />

            {field(
              FORM.name,
              <div className={styles.pair}>
                {select('title', TITLES, styles.pairSmall)}
                {text('name')}
              </div>,
              styles.span6,
            )}
            {field(
              FORM.father,
              <div className={styles.pair}>
                {select('relation', RELATIONS, styles.pairSmall)}
                {text('father')}
              </div>,
              styles.span6,
            )}

            {field(
              FORM.age,
              <div className={styles.pair}>
                {text('age', styles.ageInput, { inputMode: 'numeric' })}
                {select('ageUnit', AGE_UNITS)}
              </div>,
              styles.span3,
            )}
            {field(FORM.gender, select('gender', GENDERS), styles.span3)}
            {field(FORM.cnic, text('cnic'), styles.span3)}
            {field(FORM.phone, text('phone', '', { inputMode: 'tel' }), styles.span3)}

            {field(FORM.address, text('address'), styles.span6)}
            {field(
              FORM.ward,
              <div className={styles.drop}>
                <button
                  type="button"
                  className={`${styles.input} ${styles.dropBtn} ${wardOpen ? styles.dropOpen : ''}`}
                  onClick={() => {
                    setWardOpen((o) => !o)
                    setWardQuery('')
                  }}
                >
                  <span className={form.ward ? styles.dropValue : styles.dropPh}>{form.ward || FORM.wardPh}</span>
                  {icon('chevron', styles.iconSm)}
                </button>
                {wardOpen && (
                  <>
                    <div className={styles.dropShade} onClick={() => setWardOpen(false)} />
                    <div className={styles.dropMenu}>
                      <input className={styles.input} autoFocus value={wardQuery} onChange={(e) => setWardQuery(e.target.value)} />
                      {wards.length === 0 && <span className={styles.dropHint}>{FORM.noMatch}</span>}
                      {wards.map((w) => (
                        <button
                          key={w}
                          type="button"
                          className={`${styles.dropItem} ${form.ward === w ? styles.dropItemOn : ''}`}
                          onClick={() => {
                            set('ward', w)
                            setWardOpen(false)
                          }}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>,
              styles.span6,
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={clear}>
            {icon('reset')}
            {FORM.clear}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
            {icon('save')}
            {FORM.save}
          </button>
        </div>
      </section>

      {/* ---------- Search M.R.No popup ---------- */}
      {search && (
        <div className={styles.overlay} onClick={() => setSearch(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>{MR_SEARCH.title}</h3>
              <button type="button" className={styles.closeBtn} aria-label="Close" onClick={() => setSearch(null)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.searchTools}>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_SEARCH.from}</span>
                  <input type="date" className={styles.input} value={search.from} onChange={(e) => setSearch((s) => ({ ...s, from: e.target.value, page: 1 }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_SEARCH.to}</span>
                  <input type="date" className={styles.input} value={search.to} onChange={(e) => setSearch((s) => ({ ...s, to: e.target.value, page: 1 }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_SEARCH.search}</span>
                  <input className={styles.input} autoFocus value={search.query} onChange={(e) => setSearch((s) => ({ ...s, query: e.target.value, page: 1 }))} />
                </label>
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {MR_SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={MR_SEARCH.columns.length} className={styles.emptyCell}>{MR_SEARCH.empty}</td>
                      </tr>
                    ) : (
                      rows.map((p) => (
                        <tr key={p.mrNo} className={styles.tr}>
                          <td className={styles.td}>
                            <button type="button" className={styles.pickBtn} onClick={() => pick(p)}>
                              {icon('check', styles.iconSm)}
                              {MR_SEARCH.pick}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                          <td className={styles.td}>{p.relative}</td>
                          <td className={styles.td}>{p.gender}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.cnic}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                          <td className={styles.td}>{p.age}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className={styles.pager}>
                <button type="button" className={styles.pageBtn} disabled={page <= 1} onClick={() => setSearch((s) => ({ ...s, page: page - 1 }))}>
                  {MR_SEARCH.prev}
                </button>
                <span className={styles.pageNow}>{`${MR_SEARCH.page} ${page} ${MR_SEARCH.of} ${pages}`}</span>
                <button type="button" className={styles.pageBtn} disabled={page >= pages} onClick={() => setSearch((s) => ({ ...s, page: page + 1 }))}>
                  {MR_SEARCH.next}
                </button>
              </div>
            </div>
            <div className={styles.modalFoot}>{MR_SEARCH.footer}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdmissionRequest
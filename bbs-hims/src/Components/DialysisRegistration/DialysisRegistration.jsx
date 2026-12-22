import { useState } from 'react'
import styles from './DialysisRegistration.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, FORM, MODALITIES, SERVICES, NEPHROLOGISTS, ACCESS_GROUPS, ACCESS_OTHER, TESTS,
  LIST, LOOKUP, MSG, STORE, PATIENTS, REGISTRATIONS, ICONS,
} from './DialysisRegistrationData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Saved registrations (sample list if nothing saved yet) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : REGISTRATIONS
  } catch {
    return REGISTRATIONS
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

/* Numbers only (one dot allowed) */
const numeric = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')

const patientByMr = (mr) => PATIENTS.find((p) => p.mr === mr)

/* Next number: DR-2026-000007 */
const nextReg = (list) => {
  const year = todayIso().slice(0, 4)
  const max = list.reduce((m, r) => Math.max(m, Number(r.reg.split('-')[2]) || 0), 0)
  return `DR-${year}-${String(max + 1).padStart(6, '0')}`
}

const blankForm = () => ({
  mr: '', regDate: todayIso(), modality: MODALITIES[0], service: '', nephrologist: '', access: '', dryWeight: '',
  hbv: TESTS[0].results[0], hbvDate: '', hcv: TESTS[1].results[0], hcvDate: '', hiv: TESTS[2].results[0], hivDate: '',
  lastDialysis: '', lastConsultation: '', remarks: '', active: false,
})

/* Dialysis Registration */
const DialysisRegistration = () => {
  const [list, setList] = useState(readList)
  const [form, setForm] = useState(blankForm)
  const [editReg, setEditReg] = useState(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [lookup, setLookup] = useState(false)
  const [lookupQuery, setLookupQuery] = useState('')
  const [lookupType, setLookupType] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const patient = patientByMr(form.mr)
  const regOf = (mr) => list.find((r) => r.mr === mr)

  /* Header counters: registrations by registration date */
  const today = todayIso()
  const counts = {
    today: list.filter((r) => r.regDate === today).length,
    month: list.filter((r) => r.regDate.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((r) => r.regDate.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Registration list (newest number first) */
  const s = search.trim().toLowerCase()
  const rows = list
    .filter((r) => !status || (status === 'ACTIVE' ? r.active : !r.active))
    .filter((r) => {
      const p = patientByMr(r.mr) || {}
      return !s || [r.reg, r.mr, p.name || '', p.phone || ''].join(' ').toLowerCase().includes(s)
    })
    .sort((a, b) => b.reg.localeCompare(a.reg))

  /* Lookup rows */
  const lq = lookupQuery.trim().toLowerCase()
  const lookupRows = PATIENTS.filter((p) => !lookupType || p.type === lookupType)
    .filter((p) => !lq || [p.mr, p.name, p.phone, p.cnic, p.opd, p.ipd].join(' ').toLowerCase().includes(lq))
    .sort((a, b) => a.name.localeCompare(b.name))

  /* ---------- Actions ---------- */
  const newForm = () => {
    setForm(blankForm())
    setEditReg(null)
  }

  const refresh = () => {
    setList(readList())
    showToast(MSG.refreshed, 'info')
  }

  /* Pick from lookup: a registered patient opens their registration */
  const pickPatient = (p) => {
    const existing = regOf(p.mr)
    setLookup(false)
    if (existing) {
      editRow(existing)
      return
    }
    setEditReg(null)
    setForm((f) => ({ ...f, mr: p.mr }))
  }

  const editRow = (r) => {
    setForm({ ...blankForm(), ...r })
    setEditReg(r.reg)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast(fill(MSG.loaded, { reg: r.reg }), 'info')
  }

  const save = () => {
    if (!form.mr) {
      showToast(MSG.selectPatient, 'warn')
      return
    }
    if (!form.regDate) {
      showToast(MSG.dateRequired, 'warn')
      return
    }
    if (!form.modality) {
      showToast(MSG.modalityRequired, 'warn')
      return
    }
    const existing = regOf(form.mr)
    if (existing && existing.reg !== editReg) {
      showToast(fill(MSG.duplicate, { reg: existing.reg }), 'error')
      return
    }
    const { reg: _reg, schedules: _sch, ...fields } = form
    let next
    let reg = editReg
    if (editReg) {
      next = list.map((r) => (r.reg === editReg ? { ...r, ...fields } : r))
    } else {
      reg = nextReg(list)
      next = [...list, { ...fields, reg, schedules: 0 }]
    }
    writeList(next)
    setList(next)
    setEditReg(reg)
    showToast(fill(editReg ? MSG.updated : MSG.saved, { reg }))
  }

  const actions = { refresh, new: newForm, save }

  const select = (key, label, options, placeholder) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )

  const dateField = (key, label) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input type="date" className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)} />
    </label>
  )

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

      {/* ---------- Patient & registration ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('userPlus', styles.iconSm)}</span>
          <h2 className={styles.cardTitle}>{FORM.title}</h2>
          <span className={`${styles.countTag} ${editReg ? styles.tagReg : ''}`}>{editReg || FORM.newTag}</span>
        </div>

        <div className={styles.cardBody}>
          <label className={styles.field}>
            <span className={styles.label}>{FORM.patient}</span>
            <span className={styles.searchBox}>
              <input
                className={`${styles.input} ${styles.searchInput}`}
                readOnly
                placeholder={FORM.patientHint}
                value={patient ? `${patient.mr} - ${patient.name}` : ''}
                onClick={() => setLookup(true)}
              />
              <button type="button" className={styles.searchBtn} aria-label={FORM.lookup} title={FORM.lookup} onClick={() => setLookup(true)}>
                {icon('search', styles.iconSm)}
              </button>
            </span>
          </label>

          <div className={styles.banner}>
            <span className={styles.bannerIcon}>{icon('user')}</span>
            <div className={styles.bannerText}>
              <strong className={styles.bannerName}>{patient ? patient.name : FORM.emptyName}</strong>
              <span className={styles.bannerSub}>
                {patient
                  ? fill(FORM.patientSub, { type: patient.type, gender: patient.gender, age: patient.age, opd: patient.opd, ipd: patient.ipd })
                  : FORM.emptySub}
              </span>
            </div>
            {patient && <span className={`${styles.countTag} ${editReg ? styles.tagReg : styles.tagNew}`}>{editReg || FORM.newPatient}</span>}
          </div>

          <div className={styles.grid2}>
            {dateField('regDate', FORM.regDate)}
            {select('modality', FORM.modality, MODALITIES)}
            {select('service', FORM.service, SERVICES, FORM.servicePick)}
            {select('nephrologist', FORM.nephrologist, NEPHROLOGISTS, FORM.nephrologistPick)}
            <label className={styles.field}>
              <span className={styles.label}>{FORM.access}</span>
              <select className={styles.input} value={form.access} onChange={(e) => set('access', e.target.value)}>
                <option value="">{FORM.accessPick}</option>
                {ACCESS_GROUPS.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </optgroup>
                ))}
                <option>{ACCESS_OTHER}</option>
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{FORM.dryWeight}</span>
              <input className={styles.input} inputMode="decimal" value={form.dryWeight} onChange={(e) => set('dryWeight', numeric(e.target.value))} />
            </label>
          </div>

          {/* Virology screening */}
          <div className={styles.tests}>
            {TESTS.map((t) => (
              <div key={t.key} className={`${styles.testBox} ${styles[`tone_${t.tone}`]}`}>
                <span className={styles.testLabel}>
                  {icon('shield', styles.iconXs)}
                  {t.label}
                </span>
                <select className={styles.input} value={form[t.key]} onChange={(e) => set(t.key, e.target.value)} aria-label={t.label}>
                  {t.results.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
                <input type="date" className={styles.input} value={form[`${t.key}Date`]} onChange={(e) => set(`${t.key}Date`, e.target.value)} aria-label={`${t.label} date`} />
              </div>
            ))}
          </div>

          <div className={styles.grid2}>
            {dateField('lastDialysis', FORM.lastDialysis)}
            {dateField('lastConsultation', FORM.lastConsultation)}
          </div>

          <label className={styles.field}>
            <span className={styles.label}>{FORM.remarks}</span>
            <textarea className={`${styles.input} ${styles.textarea}`} placeholder={FORM.remarksHint} value={form.remarks} onChange={(e) => set('remarks', e.target.value)} />
          </label>

          <label className={styles.activeBox}>
            <input type="checkbox" className={styles.check} checked={form.active} onChange={(e) => set('active', e.target.checked)} />
            <span className={styles.activeText}>
              <strong>{FORM.active}</strong>
              <small>{FORM.activeHint}</small>
            </span>
          </label>
        </div>
      </section>

      {/* ---------- Registration list ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('list', styles.iconSm)}</span>
          <h2 className={styles.cardTitle}>{LIST.title}</h2>
          <span className={`${styles.countTag} ${styles.tagReg}`}>{fill(LIST.count, { n: rows.length })}</span>
        </div>
        <div className={styles.listBar}>
          <span className={styles.searchBox}>
            <input
              className={`${styles.input} ${styles.searchInput}`}
              placeholder={LIST.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setSearch(query)}
            />
            <button type="button" className={styles.searchBtn} aria-label={LIST.search} onClick={() => setSearch(query)}>
              {icon('search', styles.iconSm)}
            </button>
          </span>
          <select className={`${styles.input} ${styles.statusSelect}`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label={LIST.statuses[0].label}>
            {LIST.statuses.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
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
                  <td colSpan={LIST.columns.length} className={styles.emptyCell}>
                    <span className={styles.emptyInline}>
                      {icon('folder', styles.iconSm)}
                      {LIST.empty}
                    </span>
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const p = patientByMr(r.mr) || {}
                  return (
                    <tr key={r.reg} className={`${styles.tr} ${r.reg === editReg ? styles.editing : ''}`}>
                      <td className={`${styles.td} ${styles.strong}`}>{r.reg}</td>
                      <td className={`${styles.td} ${styles.link}`}>{r.mr}</td>
                      <td className={styles.td}>
                        <span className={styles.patientCell}>
                          <strong>{p.name || '-'}</strong>
                          <small>{p.phone || '-'}</small>
                        </span>
                      </td>
                      <td className={styles.td}>{r.modality.split(' ')[0].toUpperCase()}</td>
                      <td className={styles.td}>{r.service || '-'}</td>
                      <td className={styles.td}>{r.nephrologist || '-'}</td>
                      <td className={styles.td}>
                        <span className={`${styles.pill} ${r.active ? styles.pill_ACTIVE : styles.pill_INACTIVE}`}>{r.active ? 'ACTIVE' : 'INACTIVE'}</span>
                      </td>
                      <td className={styles.td}>{r.schedules ?? 0}</td>
                      <td className={styles.td}>
                        <button type="button" className={styles.smallBtn} onClick={() => editRow(r)}>
                          {icon('edit', styles.iconXs)}
                          {LIST.edit}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- HIMS patient lookup ---------- */}
      {lookup && (
        <div className={styles.overlay} onClick={() => setLookup(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <div className={styles.modalTitles}>
                <h2 className={styles.modalTitle}>
                  <span className={styles.modalIcon}>{icon('idCard')}</span>
                  {LOOKUP.title}
                </h2>
                <span className={styles.modalSub}>{LOOKUP.subtitle}</span>
              </div>
              <button type="button" className={styles.closeBtn} aria-label={LOOKUP.close} onClick={() => setLookup(false)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.lookupBar}>
                <label className={`${styles.field} ${styles.fieldGrow}`}>
                  <span className={styles.label}>{LOOKUP.search}</span>
                  <span className={styles.searchBox}>
                    <input
                      className={`${styles.input} ${styles.searchInput}`}
                      placeholder={LOOKUP.placeholder}
                      value={lookupQuery}
                      onChange={(e) => setLookupQuery(e.target.value)}
                      autoFocus
                    />
                    <span className={styles.searchBtn}>{icon('search', styles.iconSm)}</span>
                  </span>
                </label>
                <label className={`${styles.field} ${styles.typeField}`}>
                  <span className={styles.label}>{LOOKUP.type}</span>
                  <select className={styles.input} value={lookupType} onChange={(e) => setLookupType(e.target.value)}>
                    {LOOKUP.types.map((t) => (
                      <option key={t.key} value={t.key}>{t.label}</option>
                    ))}
                  </select>
                </label>
                <span className={styles.countPill}>
                  {icon('users', styles.iconSm)}
                  {fill(LOOKUP.count, { n: lookupRows.length })}
                </span>
              </div>

              <div className={`${styles.tableWrap} ${styles.lookupTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {LOOKUP.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lookupRows.length === 0 ? (
                      <tr>
                        <td colSpan={LOOKUP.columns.length} className={styles.emptyCell}>{LOOKUP.empty}</td>
                      </tr>
                    ) : (
                      lookupRows.map((p) => {
                        const r = regOf(p.mr)
                        return (
                          <tr key={p.mr} className={`${styles.tr} ${styles.clickRow} ${p.mr === form.mr ? styles.editing : ''}`} onClick={() => pickPatient(p)}>
                            <td className={styles.td}>
                              <button type="button" className={styles.pickBtn} aria-label={`${LOOKUP.columns[0]} ${p.name}`}>
                                {icon('check', styles.iconSm)}
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.strong}`}>{p.mr}</td>
                            <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                            <td className={styles.td}>{`${p.gender} / ${p.age}`}</td>
                            <td className={styles.td}>{p.phone}</td>
                            <td className={styles.td}>{p.cnic}</td>
                            <td className={styles.td}>{p.blood}</td>
                            <td className={styles.td}>{p.opd}</td>
                            <td className={styles.td}>{p.ipd}</td>
                            <td className={styles.td}>
                              <span className={`${styles.typePill} ${styles[`type_${p.type}`]}`}>{p.type}</span>
                            </td>
                            <td className={`${styles.td} ${styles.strong}`}>{r ? r.reg : LOOKUP.notRegistered}</td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DialysisRegistration
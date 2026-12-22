import { useState } from 'react'
import styles from './OutsideReferralSetup.module.css'
import { PAGE, COUNTERS, ECG, RULE, TABS, VENDOR, ROUTING, MAP, ALERT, MSG, STORE, TESTS, SEED, ICONS } from './OutsideReferralSetupData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Saved setup (starting data for any list not saved yet) */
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
const testBySer = (ser) => TESTS.find((t) => t.ser === ser)
const DEPTS = [...new Set(TESTS.map((t) => t.dept))].sort()

/* Default routing row for a test that was never saved */
const routeOf = (list, ser) => list.find((r) => r.ser === ser) || { ser, outside: false, reason: ROUTING.defaultReason, active: true }

const blankVendor = () => ({ code: '', name: '', contact: '', phone: '', email: '', city: '', tat: '', active: true, address: '' })
const blankMap = (ser = '') => ({ ser, vendor: '', vendorCode: '', rate: '', tat: '', isDefault: false, active: true })

/* Outside / Referral Laboratory Setup */
const OutsideReferralSetup = () => {
  const [db, setDb] = useState(readDb)
  const [tab, setTab] = useState(TABS[0].key)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(null)

  /* Vendors */
  const [vForm, setVForm] = useState(blankVendor)
  const [vEdit, setVEdit] = useState(null)
  const [vQuery, setVQuery] = useState('')
  /* Test routing: unsaved changes per test */
  const [dept, setDept] = useState('')
  const [tQuery, setTQuery] = useState('')
  const [drafts, setDrafts] = useState({})
  /* Vendor mapping */
  const [mForm, setMForm] = useState(blankMap)
  const [mEdit, setMEdit] = useState(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }
  const warn = (text) => setAlert(text)

  const commit = (key, list) => {
    const next = { ...db, [key]: list }
    writeDb(next)
    setDb(next)
  }

  const vendorBy = (code) => db.vendors.find((v) => v.code === code)
  const activeVendorCount = (ser) => db.maps.filter((m) => m.ser === ser && m.active && vendorBy(m.vendor)?.active).length

  /* Header counters */
  const today = todayIso()
  const created = Object.values(db).flat().map((r) => r.created).filter(Boolean)
  const counts = {
    today: created.filter((d) => d === today).length,
    month: created.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: created.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Small render helpers ---------- */
  const field = (label, control, cls = '') => (
    <label className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  const input = (value, onChange, placeholder, isNumeric) => (
    <input
      className={styles.input}
      value={value}
      placeholder={placeholder}
      inputMode={isNumeric ? 'decimal' : undefined}
      onChange={(e) => onChange(isNumeric ? numeric(e.target.value) : e.target.value)}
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
  const yesNo = (yes) => <span className={`${styles.pill} ${yes ? styles.pillOn : styles.pillGrey}`}>{yes ? 'YES' : 'NO'}</span>

  const editBtn = (onClick) => (
    <button type="button" className={styles.smallBtn} onClick={onClick}>
      {icon('edit', styles.iconXs)}
      Edit
    </button>
  )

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

  const cardHead = (iconName, title, sub, right) => (
    <div className={styles.cardHead}>
      <span className={styles.cardIcon}>{icon(iconName, styles.iconSm)}</span>
      <div className={styles.cardTitles}>
        <h2 className={styles.cardTitle}>{title}</h2>
        {sub && <small className={styles.cardSub}>{sub}</small>}
      </div>
      {right}
    </div>
  )

  const saveBtns = (label, onSave, onClear) => (
    <div className={styles.btnRow}>
      <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={onSave}>
        {icon('save', styles.iconSm)}
        {label}
      </button>
      <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={onClear}>
        {VENDOR.clear}
      </button>
    </div>
  )

  /* ---------- Vendors ---------- */
  const clearVendor = () => {
    setVForm(blankVendor())
    setVEdit(null)
  }

  const saveVendor = () => {
    const code = vForm.code.trim().toUpperCase()
    const name = vForm.name.trim()
    if (!code || !name) return warn(MSG.vendorRequired)
    if (vForm.email.trim() && !/^\S+@\S+\.\S+$/.test(vForm.email.trim())) return warn(MSG.emailInvalid)
    if (db.vendors.some((v) => v.code === code && v.code !== vEdit)) return warn(fill(MSG.vendorTaken, { code }))
    const record = { ...vForm, code, name, email: vForm.email.trim() }
    const next = { ...db }
    next.vendors = vEdit ? db.vendors.map((v) => (v.code === vEdit ? { ...v, ...record } : v)) : [...db.vendors, { ...record, created: today }]
    /* A changed vendor code is updated in the test mappings too */
    if (vEdit && vEdit !== code) next.maps = db.maps.map((m) => (m.vendor === vEdit ? { ...m, vendor: code } : m))
    writeDb(next)
    setDb(next)
    clearVendor()
    showToast(fill(MSG.vendorSaved, { code }))
  }

  const vq = vQuery.trim().toLowerCase()
  const vendorRows = db.vendors.filter((v) => !vq || [v.code, v.name, v.contact, v.city, v.phone].join(' ').toLowerCase().includes(vq))

  /* ---------- Test routing ---------- */
  const rowOf = (ser) => drafts[ser] || routeOf(db.tests, ser)
  const setDraft = (ser, key, value) => setDrafts((d) => ({ ...d, [ser]: { ...rowOf(ser), [key]: value } }))

  const saveRoute = (ser) => {
    const row = { ...rowOf(ser), reason: rowOf(ser).reason.trim() || ROUTING.defaultReason }
    const exists = db.tests.some((r) => r.ser === ser)
    commit('tests', exists ? db.tests.map((r) => (r.ser === ser ? { ...r, ...row } : r)) : [...db.tests, { ...row, created: today }])
    setDrafts((d) => {
      const rest = { ...d }
      delete rest[ser]
      return rest
    })
    showToast(fill(MSG.testSaved, { test: testBySer(ser).name, status: row.outside ? ROUTING.outside : ROUTING.internal }))
  }

  const tq = tQuery.trim().toLowerCase()
  const testRows = TESTS.filter((t) => (!dept || t.dept === dept) && (!tq || `${t.ser} ${t.name}`.toLowerCase().includes(tq)))
  const outsideSaved = db.tests.filter((r) => r.outside && r.active)
  const routeStats = {
    outside: outsideSaved.length,
    mapped: outsideSaved.filter((r) => activeVendorCount(r.ser) > 0).length,
    missing: outsideSaved.filter((r) => activeVendorCount(r.ser) === 0).length,
  }

  /* ---------- Vendor mapping ---------- */
  const outsideTests = outsideSaved.map((r) => testBySer(r.ser)).filter(Boolean)
  const mapRows = db.maps.filter((m) => m.ser === mForm.ser)
  const mapTest = testBySer(mForm.ser)

  /* Picking a vendor fills the TAT from the vendor's default TAT */
  const pickVendor = (code) => setMForm((f) => ({ ...f, vendor: code, tat: f.tat || vendorBy(code)?.tat || '' }))

  const clearMap = () => {
    setMForm(blankMap(mForm.ser))
    setMEdit(null)
  }

  const saveMap = () => {
    if (!mForm.ser || !mForm.vendor) return warn(MSG.mapRequired)
    if (db.maps.some((m) => m.id !== mEdit && m.ser === mForm.ser && m.vendor === mForm.vendor)) return warn(MSG.mapTaken)
    /* Only one default vendor per test */
    let list = mForm.isDefault ? db.maps.map((m) => (m.ser === mForm.ser ? { ...m, isDefault: false } : m)) : db.maps
    list = mEdit ? list.map((m) => (m.id === mEdit ? { ...m, ...mForm } : m)) : [...list, { ...mForm, id: nextId(db.maps), created: today }]
    commit('maps', list)
    showToast(fill(MSG.mapSaved, { vendor: vendorBy(mForm.vendor)?.name, test: mapTest?.name }))
    clearMap()
  }

  /* ---------- Tabs ---------- */
  const vendorsTab = (
    <div className={styles.split}>
      <section className={styles.card}>
        {cardHead('building', VENDOR.title, null, vEdit && <span className={styles.countTag}>{vEdit}</span>)}
        <div className={styles.cardBody}>
          <div className={styles.grid2}>
            {field(VENDOR.code, input(vForm.code, (v) => setVForm((f) => ({ ...f, code: v.toUpperCase() })), VENDOR.codeHint))}
            {field(VENDOR.name, input(vForm.name, (v) => setVForm((f) => ({ ...f, name: v })), VENDOR.nameHint))}
            {field(VENDOR.contact, input(vForm.contact, (v) => setVForm((f) => ({ ...f, contact: v }))))}
            {field(VENDOR.phone, input(vForm.phone, (v) => setVForm((f) => ({ ...f, phone: v.replace(/[^\d+\- ]/g, '') }))))}
            {field(VENDOR.email, input(vForm.email, (v) => setVForm((f) => ({ ...f, email: v }))))}
            {field(VENDOR.city, input(vForm.city, (v) => setVForm((f) => ({ ...f, city: v }))))}
            {field(VENDOR.tat, input(vForm.tat, (v) => setVForm((f) => ({ ...f, tat: v })), '', true))}
            <div className={styles.checkCell}>{check(VENDOR.active, vForm.active, (v) => setVForm((f) => ({ ...f, active: v })))}</div>
          </div>
          {field(
            VENDOR.address,
            <textarea className={`${styles.input} ${styles.textarea}`} value={vForm.address} onChange={(e) => setVForm((f) => ({ ...f, address: e.target.value }))} />,
          )}
          {saveBtns(VENDOR.save, saveVendor, clearVendor)}
        </div>
      </section>

      <section className={styles.card}>
        {cardHead(
          'list',
          VENDOR.listTitle,
          VENDOR.listSub,
          <span className={styles.searchBox}>
            {icon('search', styles.searchIcon)}
            <input className={`${styles.input} ${styles.searchInput}`} placeholder={VENDOR.search} value={vQuery} onChange={(e) => setVQuery(e.target.value)} />
          </span>,
        )}
        {table(
          VENDOR.columns,
          vendorRows.map((v) => (
            <tr key={v.code} className={`${styles.tr} ${v.code === vEdit ? styles.editing : ''}`}>
              <td className={`${styles.td} ${styles.strong}`}>{v.code}</td>
              <td className={styles.td}>
                <span className={styles.stack}>
                  <strong>{v.name}</strong>
                  <small>{v.city || '-'}</small>
                </span>
              </td>
              <td className={styles.td}>
                <span className={styles.stack}>
                  <span>{v.contact || '-'}</span>
                  <small>{v.phone || ''}</small>
                </span>
              </td>
              <td className={styles.td}>{v.tat ? fill(VENDOR.hours, { n: v.tat }) : '-'}</td>
              <td className={styles.td}>{status(v.active)}</td>
              <td className={styles.td}>
                {editBtn(() => {
                  setVEdit(v.code)
                  setVForm({ ...blankVendor(), ...v })
                })}
              </td>
            </tr>
          )),
          VENDOR.empty,
        )}
      </section>
    </div>
  )

  const testsTab = (
    <section className={styles.card}>
      {cardHead(
        'route',
        ROUTING.title,
        ROUTING.sub,
        <div className={styles.filterBox}>
          {select(dept, setDept, DEPTS, ROUTING.allDepts)}
          <span className={styles.searchBox}>
            {icon('search', styles.searchIcon)}
            <input className={`${styles.input} ${styles.searchInput}`} placeholder={ROUTING.search} value={tQuery} onChange={(e) => setTQuery(e.target.value)} />
          </span>
        </div>,
      )}
      <div className={styles.cardBody}>
        <div className={styles.stats}>
          {ROUTING.stats.map((s) => (
            <div key={s.key} className={`${styles.statBox} ${s.key === 'missing' && routeStats.missing ? styles.statWarn : ''}`}>
              <strong>{routeStats[s.key]}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.scrollList}>
        {table(
          ROUTING.columns,
          testRows.map((t) => {
            const r = rowOf(t.ser)
            const n = activeVendorCount(t.ser)
            return (
              <tr key={t.ser} className={`${styles.tr} ${drafts[t.ser] ? styles.editing : ''}`}>
                <td className={styles.td}>
                  <input type="checkbox" className={styles.box} checked={r.outside} onChange={(e) => setDraft(t.ser, 'outside', e.target.checked)} aria-label={`${ROUTING.columns[0]} ${t.name}`} />
                </td>
                <td className={`${styles.td} ${styles.strong}`}>{t.ser}</td>
                <td className={`${styles.td} ${styles.strong}`}>{t.name}</td>
                <td className={styles.td}>{t.dept}</td>
                <td className={styles.td}>
                  <input className={`${styles.input} ${styles.cellInput}`} value={r.reason} onChange={(e) => setDraft(t.ser, 'reason', e.target.value)} aria-label={ROUTING.columns[4]} />
                </td>
                <td className={`${styles.td} ${n ? styles.countOk : styles.countZero}`}>{n}</td>
                <td className={styles.td}>
                  <span className={styles.statusCell}>
                    <input type="checkbox" className={styles.box} checked={r.active} onChange={(e) => setDraft(t.ser, 'active', e.target.checked)} aria-label={ROUTING.columns[6]} />
                    <span className={`${styles.pill} ${r.outside ? styles.pillOutside : styles.pillOff}`}>{r.outside ? ROUTING.outside : ROUTING.internal}</span>
                  </span>
                </td>
                <td className={styles.td}>
                  <button type="button" className={styles.smallBtn} onClick={() => saveRoute(t.ser)}>
                    {ROUTING.save}
                  </button>
                </td>
              </tr>
            )
          }),
          ROUTING.empty,
        )}
      </div>
    </section>
  )

  const mappingTab = (
    <div className={styles.split}>
      <section className={styles.card}>
        {cardHead('link', MAP.title)}
        <div className={styles.cardBody}>
          {field(
            MAP.test,
            select(
              mForm.ser,
              (v) => {
                setMForm(blankMap(v))
                setMEdit(null)
              },
              outsideTests.map((t) => ({ value: t.ser, label: `${t.ser} - ${t.name}` })),
              MAP.testPick,
            ),
          )}
          {field(MAP.vendor, select(mForm.vendor, pickVendor, db.vendors.filter((v) => v.active).map((v) => ({ value: v.code, label: `${v.name} (${v.code})` })), MAP.vendorPick))}
          <div className={styles.grid2}>
            {field(MAP.vendorCode, input(mForm.vendorCode, (v) => setMForm((f) => ({ ...f, vendorCode: v }))))}
            {field(MAP.rate, input(mForm.rate, (v) => setMForm((f) => ({ ...f, rate: v })), '', true))}
            {field(MAP.tat, input(mForm.tat, (v) => setMForm((f) => ({ ...f, tat: v })), '', true))}
            <div className={styles.checkStack}>
              {check(MAP.isDefault, mForm.isDefault, (v) => setMForm((f) => ({ ...f, isDefault: v })))}
              {check(MAP.active, mForm.active, (v) => setMForm((f) => ({ ...f, active: v })))}
            </div>
          </div>
          {saveBtns(MAP.save, saveMap, clearMap)}
          <p className={styles.note}>
            {icon('checkCircle', styles.iconSm)}
            {MAP.note}
          </p>
        </div>
      </section>

      <section className={styles.card}>
        {cardHead('network', MAP.listTitle, mapTest ? fill(MAP.listSub, { n: mapRows.length, test: mapTest.name }) : MAP.listSubEmpty)}
        {table(
          MAP.columns,
          mapRows.map((m) => (
            <tr key={m.id} className={`${styles.tr} ${m.id === mEdit ? styles.editing : ''}`}>
              <td className={`${styles.td} ${styles.strong}`}>{vendorBy(m.vendor)?.name || m.vendor}</td>
              <td className={styles.td}>{m.vendorCode || '-'}</td>
              <td className={styles.td}>{m.rate ? Number(m.rate).toFixed(2) : '-'}</td>
              <td className={styles.td}>{m.tat ? fill(VENDOR.hours, { n: m.tat }) : '-'}</td>
              <td className={styles.td}>{yesNo(m.isDefault)}</td>
              <td className={styles.td}>{status(m.active)}</td>
              <td className={styles.td}>
                {editBtn(() => {
                  setMEdit(m.id)
                  setMForm({ ser: m.ser, vendor: m.vendor, vendorCode: m.vendorCode, rate: m.rate, tat: m.tat, isDefault: m.isDefault, active: m.active })
                })}
              </td>
            </tr>
          )),
          mForm.ser ? MAP.empty : MAP.emptyNoTest,
        )}
      </section>
    </div>
  )

  const tabs = { vendors: vendorsTab, tests: testsTab, mapping: mappingTab }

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

      {/* ---------- Routing rule ---------- */}
      <p className={styles.ruleBox}>
        {icon('info', styles.iconSm)}
        <span>{RULE.map((r, i) => (r.bold ? <strong key={i}>{r.bold}</strong> : <span key={i}>{r.text}</span>))}</span>
      </p>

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
            <h3 className={styles.alertTitle}>{ALERT.title}</h3>
            <p className={styles.alertText}>{alert}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setAlert(null)} autoFocus>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default OutsideReferralSetup
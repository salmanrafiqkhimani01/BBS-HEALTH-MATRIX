import { useState } from 'react'
import styles from './LmsPatientPortal.module.css'
import {
  PAGE, COUNTERS, ECG, GROUPS, CATEGORIES, SERVICES, PROFILE, PICKER, MODAL, FILTER, TABLES, SUMMARY, TIMELINE,
  MEDICINES, VACCINES, VITALS, EYE, APPOINTMENT, SPECIALTIES, SLOTS, REQUESTS, ALERT, MSG, STORE, PATIENTS, RECORDS, ICONS,
} from './LmsPatientPortalData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06 → 06-Nov-2026 */
const showDate = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)}` : '-')
/* 2026-11-06T14:00 → 06-Nov-2026 14:00 */
const showAt = (v) => (v ? `${showDate(v)} ${v.slice(11, 16)}` : '-')
/* 2026-11-03T15:38:46 → 03-Nov-2026 15:38:46 */
const showSec = (v) => (v ? `${showDate(v)} ${v.slice(11, 19)}` : '-')
/* 2026-11-06T14:00 → 06-Nov-2026 02:00 PM */
const show12 = (v) => {
  const h = Number(v.slice(11, 13))
  return `${showDate(v)} ${pad(h % 12 || 12)}:${v.slice(14, 16)} ${h < 12 ? 'AM' : 'PM'}`
}

const fill = (text, values) => Object.keys(values).reduce((t, k) => t.replace(`{${k}}`, values[k]), text)
const has = (row, text) => !text.trim() || Object.values(row).join(' ').toLowerCase().includes(text.trim().toLowerCase())

/* Apply From / To / text / select filters to rows */
const applyFilters = (rows, defs, values) =>
  rows.filter((r) =>
    defs.every((f) => {
      const v = values[f.key] || ''
      if (!v) return true
      if (f.type === 'from') return r.at.slice(0, 10) >= v
      if (f.type === 'to') return r.at.slice(0, 10) <= v
      if (f.type === 'select') return r[f.key] === v
      return has(r, v)
    }),
  )

const icon = (name, cls = styles.icon, color) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={color ? { color } : undefined}>
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const readAppointments = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || []
  } catch {
    return []
  }
}

const VITAL_FILTERS = [
  { key: 'from', type: 'from' },
  { key: 'to', type: 'to' },
  { key: 'q', type: 'text' },
]

/* Patient Portal */
const LmsPatientPortal = () => {
  const [picker, setPicker] = useState(null)
  const [query, setQuery] = useState('')
  const [applied, setApplied] = useState('')
  const [open, setOpen] = useState(null)
  const [filters, setFilters] = useState({})
  const [shown, setShown] = useState({})
  const [accordion, setAccordion] = useState(null)
  const [eye, setEye] = useState({})
  const [appt, setAppt] = useState({ specialty: '', doctor: '', date: '' })
  const [slots, setSlots] = useState(false)
  const [appointments, setAppointments] = useState(readAppointments)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0].key)

  const today = todayIso()
  const counts = {
    today: PATIENTS.filter((p) => p.last.slice(0, 10) === today).length,
    month: PATIENTS.filter((p) => p.last.slice(0, 7) === today.slice(0, 7)).length,
    year: PATIENTS.filter((p) => p.last.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Service board: online cards on the left, clinical cards filtered by group on the right */
  const online = GROUPS.find((g) => g.key === 'online')
  const clinical = GROUPS.find((g) => g.key === 'clinical')
  const totalServices = GROUPS.reduce((n, g) => n + g.cards.length, 0)
  const groupCount = (c) => (c.cards ? c.cards.length : clinical.cards.length)
  const activeCategory = CATEGORIES.find((c) => c.key === category)
  const clinicalCards = activeCategory.cards ? clinical.cards.filter((k) => activeCategory.cards.includes(k)) : clinical.cards

  const found = PATIENTS.filter((p) => has({ mr: p.mr, name: p.name, phone: p.phone }, applied))

  const showToast = (text) => {
    setToast(text)
    setTimeout(() => setToast(''), 2600)
  }

  /* ---------- Open / close ---------- */
  const openPicker = (key) => {
    setPicker(key)
    setQuery('')
    setApplied('')
  }

  const openService = (service, patient) => {
    setOpen({ service, patient })
    setFilters({})
    setShown({})
    setAccordion(null)
    setEye({})
    setAppt({ specialty: '', doctor: '', date: '' })
    setSlots(false)
  }

  const viewPatient = (p) => {
    const key = picker
    setPicker(null)
    openService(key, p)
  }

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }))
  const records = (key) => (open && RECORDS[open.patient.mr]?.[key]) || []

  /* ---------- Clinic appointment ---------- */
  const searchSlots = () => {
    if (!appt.specialty || !appt.doctor || !appt.date) return setAlert(MSG.slots)
    setSlots(true)
  }

  const bookSlot = (slot) => {
    const next = [...appointments, { mr: open.patient.mr, ...appt, slot }]
    setAppointments(next)
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: keep in memory only */
    }
    setSlots(false)
    showToast(fill(MSG.booked, { date: showDate(appt.date), slot }))
  }

  /* ---------- Small pieces ---------- */
  const ribbon = (text, iconName) => (
    <span className={styles.ribbon}>
      {iconName && icon(iconName, styles.iconSm)}
      {text}
    </span>
  )

  const emptyState = (iconName, text, title) => (
    <div className={styles.emptyState}>
      {icon(iconName, styles.emptyIcon)}
      {title && <strong>{title}</strong>}
      <span>{text}</span>
    </div>
  )

  const dateInput = (key, label) => (
    <label key={key} className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input type="date" className={styles.input} value={filters[key] || ''} onChange={(e) => setFilter(key, e.target.value)} />
    </label>
  )

  const searchBtn = (onClick, withIcon = true, text = FILTER.search) => (
    <button type="button" className={styles.searchBtn} onClick={onClick}>
      {withIcon && icon('search', styles.iconSm)}
      {text}
    </button>
  )

  const cell = (row, c) => {
    const v = row[c.key]
    if (c.type === 'date') return showAt(v)
    if (c.type === 'dateSec') return <strong>{showSec(v)}</strong>
    if (c.type === 'pill') return <span className={styles.modality}>{v}</span>
    if (c.type === 'status') return <span className={styles.statusPill}>{v}</span>
    if (c.type === 'report') return v || '-'
    if (c.type === 'dot') return <span className={styles.dot} title={v} />
    if (c.type === 'bold') return <strong>{v}</strong>
    if (c.type === 'sub')
      return (
        <>
          <strong>{v}</strong>
          <small className={styles.subText}>{row[c.sub]}</small>
        </>
      )
    return v
  }

  const table = (columns, rows, empty, labels) => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {(labels || columns.map((c) => c.label)).map((l) => (
              <th key={l} className={styles.th}>{l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={(labels || columns).length} className={styles.emptyCell}>{empty}</td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={i} className={styles.tr}>
                {columns.map((c) => (
                  <td key={c.key} className={`${styles.td} ${c.type === 'wrap' ? styles.wrap : ''}`}>{cell(r, c)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )

  /* ---------- Service bodies ---------- */
  const renderTable = (key) => {
    const cfg = TABLES[key]
    const rows = applyFilters(records(cfg.rows), cfg.filters, shown)
    return (
      <>
        {cfg.filters.length > 0 && (
          <div className={styles.filterRow}>
            {cfg.filters.map((f) => {
              if (f.type === 'from' || f.type === 'to') return dateInput(f.key, f.label)
              if (f.type === 'select')
                return (
                  <label key={f.key} className={`${styles.field} ${f.wide ? styles.wideField : ''}`}>
                    <span className={styles.label}>{f.label}</span>
                    <select className={styles.input} value={filters[f.key] || ''} onChange={(e) => setFilter(f.key, e.target.value)}>
                      <option value="">{f.all}</option>
                      {f.options.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                )
              return (
                <label key={f.key} className={`${styles.field} ${styles.wideField}`}>
                  <span className={styles.label}>{f.label}</span>
                  <input className={styles.input} placeholder={f.hint} value={filters[f.key] || ''} onChange={(e) => setFilter(f.key, e.target.value)} />
                </label>
              )
            })}
            {searchBtn(() => setShown(filters), cfg.searchIcon)}
          </div>
        )}
        {table(cfg.columns, rows, cfg.empty)}
      </>
    )
  }

  const renderSummary = () => {
    const v = records('summary')[0] || {}
    return (
      <>
        <div className={styles.grid3}>
          {SUMMARY.boxes.map((b) => (
            <div key={b.title} className={styles.softCard}>
              <h4 className={styles.boxTitle}>
                {icon(b.icon, styles.icon, b.color)}
                {b.title}
              </h4>
              <div className={styles.grid2}>
                {b.fields.map((f) => (
                  <label key={f.key} className={styles.field}>
                    <span className={styles.label}>{f.label}</span>
                    <input className={styles.input} value={v[f.key] || ''} readOnly />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        {ribbon(SUMMARY.tag)}
        <div className={styles.accordion}>
          {SUMMARY.items.map((a) => (
            <div key={a.key} className={styles.accItem}>
              <button
                type="button"
                className={`${styles.accHead} ${accordion === a.key ? styles.accOpen : ''}`}
                onClick={() => setAccordion(accordion === a.key ? null : a.key)}
              >
                {a.title}
                {icon('chevronDown', `${styles.icon} ${accordion === a.key ? styles.flip : ''}`)}
              </button>
              {accordion === a.key && <div className={styles.accBody}>{v[a.key] || a.empty}</div>}
            </div>
          ))}
        </div>
      </>
    )
  }

  const renderProfile = () => (
    <>
      {ribbon(PROFILE.tag)}
      <div className={styles.grid3}>
        {PROFILE.tiles.map((k) => (
          <button key={k} type="button" className={styles.tile} onClick={() => openService(k, open.patient)}>
            {icon(SERVICES[k].icon, styles.tileIcon, SERVICES[k].color)}
            <span>{SERVICES[k].title}</span>
          </button>
        ))}
      </div>
    </>
  )

  const renderTimeline = () => {
    const p = open.patient
    const info = { phone: p.phone, blood: p.blood, dob: showDate(p.dob) }
    const visits = records('visits').filter((r) => has({ ...r, date: show12(r.at) }, shown.q || ''))
    return (
      <>
        <div className={styles.selected}>
          <div className={styles.selectedHead}>
            <span className={styles.selectedAvatar}>{icon('user')}</span>
            <div>
              <small>{TIMELINE.selected}</small>
              <strong>{p.name}</strong>
              <span>{`${fill(PICKER.years, { n: p.age })} | ${p.gender}`}</span>
            </div>
            <span className={styles.mrPill}>{p.mr}</span>
          </div>
          <div className={styles.infoRow}>
            {TIMELINE.info.map((b) => (
              <div key={b.key} className={styles.infoBox}>
                <small>{b.label}</small>
                <strong>{info[b.key]}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.softCard}>
          <span className={styles.label}>{TIMELINE.searchLabel}</span>
          <div className={styles.searchLine}>
            <span className={styles.searchAddon}>{icon('search')}</span>
            <input
              className={styles.input}
              placeholder={TIMELINE.hint}
              value={filters.q || ''}
              onChange={(e) => setFilter('q', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setShown(filters)}
            />
            {searchBtn(() => setShown(filters))}
          </div>
        </div>

        {visits.length === 0 ? (
          <div className={styles.dashed}>{emptyState('calX', TIMELINE.emptyText, TIMELINE.emptyTitle)}</div>
        ) : (
          visits.map((v) => (
            <div key={v.opd} className={styles.visit}>
              <div className={styles.visitHead}>
                <span className={styles.visitIcon}>{icon('calendar')}</span>
                <div>
                  <strong>{show12(v.at)}</strong>
                  <small>{v.type}</small>
                </div>
                <span className={styles.visitStatus}>{v.status}</span>
              </div>
              <div className={styles.visitBody}>
                <span className={styles.visitIcon}>{icon('doctor')}</span>
                <div>
                  <strong>{v.doctor}</strong>
                  <span className={styles.visitDept}>{`${v.department} | ${TIMELINE.location} ${v.location}`}</span>
                  <small>
                    {icon('file', styles.iconXs)}
                    {TIMELINE.opdNo} <b>{v.opd}</b>
                  </small>
                </div>
              </div>
            </div>
          ))
        )}
      </>
    )
  }

  const renderMedicines = () => (
    <>
      {ribbon(MEDICINES.currentTag)}
      {table([], [], MEDICINES.empty, MEDICINES.columns)}
      {ribbon(MEDICINES.historyTag)}
      {emptyState('pill', MEDICINES.historyEmpty)}
    </>
  )

  const renderVaccines = () => (
    <div className={styles.split}>
      <div className={styles.stack}>
        {ribbon(VACCINES.historyTag)}
        {table([], [], VACCINES.empty, VACCINES.columns)}
      </div>
      <div className={styles.stack}>
        {ribbon(VACCINES.dueTag)}
        {emptyState('calOk', VACCINES.dueEmpty)}
      </div>
    </div>
  )

  const renderVitals = () => {
    const all = records('vitals')
    const last = all[0] || {}
    const rows = applyFilters(all, VITAL_FILTERS, shown)
    return (
      <>
        {ribbon(VITALS.latestTag, 'gauge')}
        <div className={styles.grid6}>
          {VITALS.latest.map((b) => (
            <div key={b.key} className={styles.vitalCard}>
              {icon(b.icon, styles.vitalIcon, b.color)}
              <span>{b.label}</span>
              <strong>{last[b.key] || '-'}</strong>
              <small>{b.unit}</small>
            </div>
          ))}
        </div>
        {ribbon(VITALS.measureTag, 'bag')}
        <div className={styles.grid3}>
          {VITALS.measures.map((b) => (
            <div key={b.key} className={styles.measureCard}>
              {icon(b.icon, styles.measureIcon, b.color)}
              <div>
                <span>{b.label}</span>
                <strong>{last[b.key] || '-'}</strong>
              </div>
            </div>
          ))}
        </div>
        <div className={`${styles.softCard} ${styles.filterRow}`}>
          {dateInput('from', FILTER.from)}
          {dateInput('to', FILTER.to)}
          <label className={`${styles.field} ${styles.wideField}`}>
            <span className={styles.label}>{FILTER.search}</span>
            <input className={styles.input} placeholder={VITALS.hint} value={filters.q || ''} onChange={(e) => setFilter('q', e.target.value)} />
          </label>
          {searchBtn(() => setShown(filters))}
        </div>
        {ribbon(VITALS.historyTag, 'history')}
        {table(VITALS.columns, rows, VITALS.empty)}
      </>
    )
  }

  const renderEye = () => (
    <>
      <div className={styles.grid4}>
        {EYE.fields.map((f) => (
          <label key={f.key} className={styles.field}>
            <span className={styles.label}>{f.label}</span>
            <input
              type={f.type || 'text'}
              className={styles.input}
              placeholder={f.hint}
              value={eye[f.key] || ''}
              onChange={(e) => setEye((prev) => ({ ...prev, [f.key]: e.target.value }))}
            />
          </label>
        ))}
      </div>
      {ribbon(EYE.historyTag)}
      {emptyState('eye', EYE.empty)}
    </>
  )

  const renderAppointment = () => {
    const doctors = SPECIALTIES.find((s) => s.name === appt.specialty)?.doctors || []
    const upcoming = appointments.filter((a) => a.mr === open.patient.mr && a.date >= today)
    return (
      <>
        <div className={styles.tabBar}>
          <span className={styles.tab}>{APPOINTMENT.tab}</span>
        </div>
        <div className={styles.grayPanel}>
          <div className={styles.filterRow}>
            <label className={styles.field}>
              <span className={styles.label}>{APPOINTMENT.specialty}</span>
              <select className={styles.input} value={appt.specialty} onChange={(e) => setAppt({ ...appt, specialty: e.target.value, doctor: '' })}>
                <option value="">{APPOINTMENT.specialtyHint}</option>
                {SPECIALTIES.map((s) => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{APPOINTMENT.doctor}</span>
              <select className={styles.input} value={appt.doctor} onChange={(e) => setAppt({ ...appt, doctor: e.target.value })}>
                <option value="">{APPOINTMENT.doctorHint}</option>
                {doctors.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{APPOINTMENT.date}</span>
              <input type="date" min={today} className={styles.input} value={appt.date} onChange={(e) => setAppt({ ...appt, date: e.target.value })} />
            </label>
            <button type="button" className={styles.searchBtn} onClick={searchSlots}>
              {icon('calCheck', styles.iconSm)}
              {APPOINTMENT.searchSlots}
            </button>
          </div>

          {slots && (
            <div className={styles.slots}>
              <span className={styles.label}>{APPOINTMENT.slotsTitle}</span>
              <div className={styles.slotGrid}>
                {SLOTS.map((s) => (
                  <button key={s} type="button" className={styles.slot} onClick={() => bookSlot(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {upcoming.length === 0
            ? emptyState('calendar', APPOINTMENT.empty)
            : upcoming.map((a) => (
                <div key={`${a.date}${a.slot}`} className={styles.visit}>
                  <div className={styles.visitHead}>
                    <span className={styles.visitIcon}>{icon('calendar')}</span>
                    <div>
                      <strong>{`${showDate(a.date)} ${a.slot}`}</strong>
                      <small>{`${a.doctor} · ${a.specialty}`}</small>
                    </div>
                    <span className={styles.visitStatus}>{APPOINTMENT.tab}</span>
                  </div>
                </div>
              ))}
        </div>
      </>
    )
  }

  const renderRequest = (key) => (
    <>
      <div className={styles.tabBar}>
        <span className={styles.tab}>{REQUESTS[key].tab}</span>
      </div>
      <div className={`${styles.grayPanel} ${styles.tall}`}>{emptyState('folder', REQUESTS[key].empty)}</div>
    </>
  )

  const renderBody = (key) => {
    if (TABLES[key]) return renderTable(key)
    if (key === 'summary') return renderSummary()
    if (key === 'profile') return renderProfile()
    if (key === 'timeline') return renderTimeline()
    if (key === 'medicines') return renderMedicines()
    if (key === 'vaccines') return renderVaccines()
    if (key === 'vitals') return renderVitals()
    if (key === 'eye') return renderEye()
    if (key === 'appointment') return renderAppointment()
    return renderRequest(key)
  }

  const modalHead = (title, iconName, onClose) => (
    <div className={styles.modalHead}>
      <span className={styles.modalIcon}>{icon(iconName)}</span>
      <h3>{title}</h3>
      <button type="button" className={styles.xBtn} onClick={onClose} aria-label={MODAL.close}>
        {icon('close')}
      </button>
    </div>
  )

  const modalFoot = (onClose) => (
    <div className={styles.modalFoot}>
      <button type="button" className={styles.closeBtn} onClick={onClose}>
        {icon('close', styles.iconSm)}
        {MODAL.close}
      </button>
    </div>
  )

  const service = open && SERVICES[open.service]
  const serviceTitle = service && (service.modal || service.title)

  return (
    <div className={styles.page}>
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

      {/* ---------- Digital Health Services ---------- */}
      <div className={styles.layout}>
        {/* Dark panel: online services + group filter */}
        <aside className={styles.side}>
          <div className={styles.sideHead}>
            <span className={styles.sideIcon}>{icon('userCog')}</span>
            <div className={styles.sideText}>
              <h2>{PAGE.board}</h2>
              <small>{fill(PAGE.boardSub, { n: totalServices })}</small>
            </div>
          </div>

          <h3 className={styles.sideTitle}>{online.title}</h3>
          {online.cards.map((k) => (
            <button key={k} type="button" className={styles.onlineCard} onClick={() => openPicker(k)}>
              <span className={styles.onlineIcon} style={{ background: `${SERVICES[k].color}26` }}>
                {icon(SERVICES[k].icon, styles.icon, SERVICES[k].color)}
              </span>
              <span className={styles.cardText}>
                <strong>{SERVICES[k].title}</strong>
                <small>{SERVICES[k].sub}</small>
              </span>
              {icon('chevron', `${styles.iconSm} ${styles.onlineArrow}`)}
            </button>
          ))}

          <div className={styles.groups}>
            <h3 className={styles.sideTitle}>{PAGE.groupsTitle}</h3>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                className={`${styles.groupBtn} ${category === c.key ? styles.groupOn : ''}`}
                aria-pressed={category === c.key}
                onClick={() => setCategory(c.key)}
              >
                {c.title}
                <span className={styles.groupCount}>{groupCount(c)}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Clinical services */}
        <section className={styles.board}>
          <div className={styles.boardHead}>
            {icon(clinical.icon)}
            <h2>{category === 'all' ? clinical.title : `${clinical.title} · ${activeCategory.title}`}</h2>
            <span className={styles.boardCount}>{fill(PAGE.servicesCount, { n: clinicalCards.length })}</span>
          </div>
          <div className={styles.cards3}>
            {clinicalCards.map((k) => (
              <button key={k} type="button" className={styles.serviceCard} onClick={() => openPicker(k)}>
                <span className={styles.cardIcon} style={{ background: `${SERVICES[k].color}1F` }}>
                  {icon(SERVICES[k].icon, styles.icon, SERVICES[k].color)}
                </span>
                <span className={styles.cardText}>
                  <strong>{SERVICES[k].title}</strong>
                  <small>{SERVICES[k].sub}</small>
                </span>
                <span className={styles.cardArrow}>{icon('chevron', styles.iconSm)}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* ---------- Select Patient popup ---------- */}
      {picker && (
        <div className={styles.overlay}>
          <div className={`${styles.modal} ${styles.modalSm}`} role="dialog" aria-modal="true">
            {modalHead(PICKER.title, 'users', () => setPicker(null))}
            <div className={styles.modalBody}>
              {ribbon(PICKER.tag, 'history')}
              <div className={styles.searchLine}>
                <span className={styles.searchAddon}>{icon('search')}</span>
                <input
                  className={styles.input}
                  placeholder={PICKER.hint}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && setApplied(query)}
                  autoFocus
                />
                <button type="button" className={styles.searchSm} onClick={() => setApplied(query)}>
                  {icon('search', styles.iconSm)}
                  {PICKER.search}
                </button>
              </div>

              {found.length === 0 ? (
                <p className={styles.pickEmpty}>{PICKER.empty}</p>
              ) : (
                <>
                  <p className={styles.pickCount}>{fill(PICKER.loaded, { n: found.length })}</p>
                  {found.map((p) => (
                    <div key={p.mr} className={styles.patientCard}>
                      <span className={styles.avatar}>{icon('user')}</span>
                      <div className={styles.patientInfo}>
                        <div className={styles.patientName}>
                          <strong>{p.name}</strong>
                          <span className={styles.mrChip}>
                            {icon('card', styles.iconXs)}
                            {p.mr}
                          </span>
                        </div>
                        <div className={styles.patientMeta}>
                          <span>{icon('hourglass', styles.iconXs)}{fill(PICKER.years, { n: p.age })}</span>
                          <span>{icon('gender', styles.iconXs)}{p.gender}</span>
                          <span>{icon('phone', styles.iconXs)}{p.phone}</span>
                        </div>
                        <small className={styles.lastActivity}>
                          {icon('calCheck', styles.iconXs)}
                          {PICKER.last} <b>{showAt(p.last)}</b>
                        </small>
                      </div>
                      <button type="button" className={styles.viewBtn} onClick={() => viewPatient(p)}>
                        {PICKER.view}
                        <span className={styles.viewArrow}>{icon('chevron', styles.iconSm)}</span>
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
            {modalFoot(() => setPicker(null))}
          </div>
        </div>
      )}

      {/* ---------- Service popup ---------- */}
      {open && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true">
            {modalHead(serviceTitle, service.icon, () => setOpen(null))}
            <div className={styles.modalBody}>
              <div className={styles.patientBar}>
                <span className={styles.barAvatar}>{icon('userCircle')}</span>
                <div>
                  <strong>{open.patient.short}</strong>
                  <span>
                    <b>{MODAL.mr}</b> {open.patient.mr} &nbsp;|&nbsp; {`${fill(PICKER.years, { n: open.patient.age })} | ${open.patient.gender}`}
                  </span>
                </div>
                <span className={styles.loadedPill}>
                  {icon('checkCircle', styles.iconSm)}
                  {MODAL.loaded}
                </span>
              </div>

              <div className={styles.serviceBox}>
                <div className={styles.serviceHead}>
                  {icon(service.icon)}
                  {serviceTitle}
                </div>
                <div className={styles.serviceBody}>{renderBody(open.service)}</div>
              </div>
            </div>
            {modalFoot(() => setOpen(null))}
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
            <button type="button" className={styles.okBtn} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast} role="status">
          {icon('checkCircle', styles.toastIcon)}
          {toast}
        </div>
      )}
    </div>
  )
}

export default LmsPatientPortal
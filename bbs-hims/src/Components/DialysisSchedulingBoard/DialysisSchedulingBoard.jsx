import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './DialysisSchedulingBoard.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, STATS, FILTERS, STATUSES, DIALYSIS_TYPES, NEPHROLOGISTS, ACCESS, FREQUENCIES, WEEK_DAYS,
  SHIFTS, DURATIONS, PRIORITIES, BOARD, FORM, DETAIL, CONFIRM, LOOKUP, MSG, REPORT, STORE, PATIENTS, SCHEDULES, ICONS,
} from './DialysisSchedulingBoardData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => toIso(new Date())
const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const addDays = (iso, n) => {
  const d = parse(iso)
  d.setDate(d.getDate() + n)
  return toIso(d)
}
const addMonth = (iso) => {
  const d = parse(iso)
  d.setMonth(d.getMonth() + 1)
  return toIso(d)
}
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000)

/* "Fri" + "Oct 30" for the board columns */
const dayName = (iso) => parse(iso).toLocaleDateString('en-US', { weekday: 'short' })
const monthDay = (iso) => parse(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
/* "30 Oct 2026" for the detail popup */
const longDate = (iso) => parse(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
const nowText = () => new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

/* 24h "14:00" → "02:00 PM" */
const time12 = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
}

/* "04:00 Hours" → "4 hrs", "03:30 Hours" → "3:30 hrs" */
const hrs = (duration) => {
  const [h, m] = duration.split(' ')[0].split(':').map(Number)
  return m ? `${h}:${pad(m)} hrs` : `${h} hrs`
}

/* Next schedule number: DS-2026-000001 */
const nextNo = (list) => {
  const year = todayIso().slice(0, 4)
  const max = list.reduce((m, s) => Math.max(m, Number(String(s.id).split('-')[2]) || 0), 0)
  return `DS-${year}-${String(max + 1).padStart(6, '0')}`
}

const readSchedules = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : SCHEDULES
  } catch {
    return SCHEDULES
  }
}

const writeSchedules = (value) => {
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
const statusColor = (key) => (STATUSES.find((s) => s.key === key) || STATUSES[0]).color

/* Week days a schedule runs on */
const weekDays = (s) => (s.frequency === 'Custom' ? s.customDays : FREQUENCIES.find((f) => f.key === s.frequency).days)

/* Expand a recurring schedule into dated sessions.
   A cancelled schedule keeps only the sessions before the cancel date. */
const expand = (s) => {
  const days = weekDays(s)
  const list = []
  const last = s.cancelledOn ? addDays(s.cancelledOn, -1) : s.endDate
  for (let d = s.startDate; d <= last && d <= s.endDate; d = addDays(d, 1)) {
    if (days.includes(parse(d).getDay())) {
      list.push({ ...s, key: `${s.id}|${d}`, date: d, status: s.status || (s.priority === 'Emergency' ? 'Emergency' : 'Scheduled') })
    }
  }
  return list
}

const defaultFilters = () => {
  const from = todayIso()
  return { from, to: addDays(from, FILTERS.days - 1), type: '', doctor: '', frequency: '', shift: '' }
}

const blankForm = () => {
  const start = todayIso()
  return {
    mr: '', type: '', doctor: '', access: '', startDate: start, endDate: addMonth(start), frequency: FREQUENCIES[0].key, customDays: [],
    shift: SHIFTS[0].key, startTime: SHIFTS[0].start, duration: DURATIONS[0], dryWeight: '', priority: PRIORITIES[0], notes: '',
  }
}

/* Dialysis Scheduling Board */
const DialysisSchedulingBoard = () => {
  const navigate = useNavigate()
  const [schedules, setSchedules] = useState(readSchedules)
  const [filters, setFilters] = useState(defaultFilters)
  const [loaded, setLoaded] = useState(defaultFilters)
  const [rangeError, setRangeError] = useState('')
  const [form, setForm] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [confirm, setConfirm] = useState(false)
  const [lookup, setLookup] = useState(false)
  const [lookupQuery, setLookupQuery] = useState('')
  const [lookupType, setLookupType] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }))
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  /* All dated sessions */
  const allSessions = schedules.flatMap(expand)

  /* Sessions on the loaded board (range + filters) */
  const shown = allSessions
    .filter((s) => s.date >= loaded.from && s.date <= loaded.to)
    .filter((s) => (!loaded.type || s.type === loaded.type) && (!loaded.doctor || s.doctor === loaded.doctor))
    .filter((s) => (!loaded.frequency || s.frequency === loaded.frequency) && (!loaded.shift || s.shift === loaded.shift))
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))

  const dates = rangeError ? [] : Array.from({ length: daysBetween(loaded.from, loaded.to) + 1 }, (_, i) => addDays(loaded.from, i))
  const rows = SHIFTS.filter((s) => !loaded.shift || s.key === loaded.shift)

  /* Header counters */
  const today = todayIso()
  const counts = {
    today: allSessions.filter((s) => s.date === today).length,
    month: allSessions.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).length,
    year: allSessions.filter((s) => s.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Stat cards */
  const todayList = allSessions.filter((s) => s.date === today)
  const byShift = (key) => todayList.filter((s) => s.shift === key).length
  const stats = {
    patients: PATIENTS.length,
    today: todayList.length,
    range: rangeError ? 0 : shown.length,
    doctors: rangeError ? 0 : new Set(shown.map((s) => s.doctor)).size,
  }
  const hints = { today: fill(STATS[1].hint, { m: byShift('Morning'), e: byShift('Evening'), n: byShift('Night') }) }

  /* Lookup rows */
  const lq = lookupQuery.trim().toLowerCase()
  const lookupRows = PATIENTS.filter((p) => !lookupType || p.type === lookupType).filter(
    (p) => !lq || [p.mr, p.name, p.phone, p.cnic, p.opd, p.ipd].join(' ').toLowerCase().includes(lq),
  )

  /* ---------- Board actions ---------- */
  const loadBoard = () => {
    if (filters.to < filters.from) {
      setRangeError(MSG.rangeOrder)
      setLoaded(filters)
      showToast(MSG.rangeOrder, 'error')
      return
    }
    if (daysBetween(filters.from, filters.to) + 1 > FILTERS.maxDays) {
      setRangeError(MSG.rangeMax)
      setLoaded(filters)
      showToast(MSG.rangeMax, 'error')
      return
    }
    setRangeError('')
    setLoaded(filters)
    const n = allSessions.filter((s) => s.date >= filters.from && s.date <= filters.to).length
    showToast(fill(MSG.loaded, { n }), 'info')
  }

  const reset = () => {
    const f = defaultFilters()
    setFilters(f)
    setLoaded(f)
    setRangeError('')
    showToast(MSG.reset, 'info')
  }

  /* Opens the Day by Day page for the board start date */
  const dayPlan = () => navigate(`${PAGE.dayPlanPath}?date=${loaded.from}`)

  /* ---------- Print (PDF) ---------- */
  const print = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' })
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    try {
      doc.addImage(logo, 'PNG', 36, 30, 60, 24)
    } catch {
      /* logo could not be loaded: print without it */
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(22, 32, 46)
    doc.text(REPORT.company, 106, 46)
    doc.setFontSize(10.5)
    doc.text(REPORT.title, 106, 62)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(70)
    doc.text(`${REPORT.printed} ${nowText()}`, W - 36, 46, { align: 'right' })
    doc.setDrawColor(194, 65, 12)
    doc.setLineWidth(1.5)
    doc.line(36, 74, W - 36, 74)
    doc.setFontSize(8.5)
    doc.text(
      fill(REPORT.filters, {
        from: loaded.from,
        to: loaded.to,
        type: loaded.type || FILTERS.allTypes,
        doctor: loaded.doctor || FILTERS.allDoctors,
        frequency: loaded.frequency || FILTERS.allFrequencies,
        shift: loaded.shift || FILTERS.allShifts,
      }),
      36,
      92,
    )
    doc.text(STATS.map((s) => `${s.label}: ${stats[s.key]}`).join('   |   '), 36, 106)

    const body = (rangeError ? [] : shown).map((s) => [
      s.date, dayName(s.date), s.shift, `${time12(s.startTime)} (${s.duration})`, s.mr, patientByMr(s.mr)?.name || '-', s.type, s.doctor, s.priority, s.status,
    ])
    autoTable(doc, {
      startY: 120,
      head: [REPORT.columns],
      body: body.length ? body : [[{ content: rangeError || REPORT.empty, colSpan: REPORT.columns.length, styles: { halign: 'center', textColor: 120 } }]],
      theme: 'grid',
      headStyles: { fillColor: [22, 32, 46], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 4, lineColor: [227, 220, 208], lineWidth: 0.5 },
      margin: { left: 36, right: 36, bottom: 60 },
    })

    const total = doc.getNumberOfPages()
    for (let i = 1; i <= total; i += 1) {
      doc.setPage(i)
      doc.setDrawColor(227, 220, 208)
      doc.setLineWidth(0.8)
      doc.line(36, H - 46, W - 36, H - 46)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(90)
      doc.text(REPORT.footer, 36, H - 32)
      doc.text(fill(REPORT.page, { p: i, n: total }), W - 36, H - 32, { align: 'right' })
    }
    window.open(doc.output('bloburl'), '_blank')
  }

  /* ---------- Schedule detail ---------- */
  const detail = schedules.find((s) => s.id === detailId)
  const detailPatient = detail ? patientByMr(detail.mr) : null
  const detailValues = detail
    ? {
        id: detail.id,
        mr: detail.mr,
        patient: detailPatient?.name || '-',
        source: detailPatient?.type || '-',
        opdIpd: `${detailPatient?.opd || '-'} / ${detailPatient?.ipd || '-'}`,
        type: detail.type,
        doctor: detail.doctor,
        dates: `${longDate(detail.startDate)} - ${longDate(detail.endDate)}`,
        frequency: detail.frequency === 'Custom' ? detail.customDays.map((d) => WEEK_DAYS[d]).join(', ') : detail.frequency,
        shiftTime: `${detail.shift} - ${time12(detail.startTime)}`,
        duration: hrs(detail.duration),
        access: detail.access || '-',
        dryWeight: detail.dryWeight ? `${detail.dryWeight} Kg` : '-',
        priority: detail.priority.toUpperCase(),
        total: expand(detail).length,
        notes: detail.notes || '-',
      }
    : {}

  const openEdit = () => {
    setForm({ ...blankForm(), ...detail, editId: detail.id })
    setDetailId(null)
  }

  const cancelSchedule = () => {
    const next = schedules.map((s) => (s.id === detailId ? { ...s, scheduleStatus: 'CANCELLED', cancelledOn: todayIso() } : s))
    writeSchedules(next)
    setSchedules(next)
    setConfirm(false)
    setDetailId(null)
    showToast(fill(MSG.cancelled, { no: detailId }), 'info')
  }

  /* ---------- Schedule popup ---------- */
  const openNew = () => setForm(blankForm())

  const pickPatient = (p) => {
    setForm((f) => ({ ...f, mr: p.mr, doctor: p.doctor || f.doctor }))
    setLookup(false)
  }

  /* Changing the shift moves the start time to that shift's default */
  const changeShift = (key) => setForm((f) => ({ ...f, shift: key, startTime: SHIFTS.find((s) => s.key === key).start }))

  const toggleDay = (d) =>
    setForm((f) => ({ ...f, customDays: f.customDays.includes(d) ? f.customDays.filter((x) => x !== d) : [...f.customDays, d] }))

  const saveSchedule = () => {
    const checks = [
      [!form.mr, MSG.selectPatient],
      [!form.type, MSG.typeRequired],
      [!form.doctor, MSG.doctorRequired],
      [!form.startDate || !form.endDate, MSG.datesRequired],
      [form.endDate < form.startDate, MSG.dateOrder],
      [form.frequency === 'Custom' && form.customDays.length === 0, MSG.customRequired],
      [!form.startTime, MSG.timeRequired],
    ]
    const failed = checks.find(([bad]) => bad)
    if (failed) {
      showToast(failed[1], 'warn')
      return
    }
    const { editId, ...fields } = form
    const schedule = editId ? { ...fields, id: editId } : { ...fields, id: nextNo(schedules), scheduleStatus: 'ACTIVE' }
    const fresh = expand(schedule)
    if (fresh.length === 0) {
      showToast(MSG.noSessions, 'warn')
      return
    }
    /* Same patient cannot have two sessions in the same shift on the same day */
    const others = allSessions.filter((s) => s.id !== editId)
    const clash = fresh.find((n) => others.some((s) => s.mr === n.mr && s.date === n.date && s.shift === n.shift))
    if (clash) {
      showToast(fill(MSG.clash, { name: patientByMr(clash.mr).name, shift: clash.shift, date: clash.date }), 'error')
      return
    }
    const next = editId ? schedules.map((s) => (s.id === editId ? schedule : s)) : [...schedules, schedule]
    writeSchedules(next)
    setSchedules(next)
    setForm(null)
    showToast(fill(editId ? MSG.updated : MSG.saved, { no: schedule.id, n: fresh.length }))
  }

  const actions = { new: openNew, dayPlan, print }

  const patient = form ? patientByMr(form.mr) : null
  const stripValues = patient ? { type: patient.type, opd: patient.opd, ipd: patient.ipd, genderAge: `${patient.gender} / ${patient.age}`, phone: patient.phone } : {}

  const select = (key, label, options, placeholder, onChange) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={styles.input} value={form[key]} onChange={(e) => (onChange ? onChange(e.target.value) : set(key, e.target.value))}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.key ?? o} value={o.key ?? o}>{o.label ?? o.key ?? o}</option>
        ))}
      </select>
    </label>
  )

  const filterSelect = (key, label, all, options) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={styles.input} value={filters[key]} onChange={(e) => setFilter(key, e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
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

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
            <span className={styles.statIcon}>{icon(s.icon)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <strong className={styles.statValue}>{stats[s.key]}</strong>
              <small className={styles.statHint}>{hints[s.key] || s.hint}</small>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- Filters ---------- */}
      <section className={styles.card}>
        <div className={styles.filters}>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.from}</span>
            <input type="date" className={styles.input} value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.to}</span>
            <input type="date" className={styles.input} value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
          </label>
          {filterSelect('type', FILTERS.type, FILTERS.allTypes, DIALYSIS_TYPES)}
          {filterSelect('doctor', FILTERS.doctor, FILTERS.allDoctors, NEPHROLOGISTS)}
          {filterSelect('frequency', FILTERS.frequency, FILTERS.allFrequencies, FREQUENCIES.map((f) => f.key))}
          {filterSelect('shift', FILTERS.shift, FILTERS.allShifts, SHIFTS.map((s) => s.key))}
        </div>
      </section>

      {/* ---------- Legend + Reset / Load ---------- */}
      <div className={styles.legendRow}>
        <div className={styles.legend}>
          {STATUSES.map((s) => (
            <span key={s.key} className={styles.legendItem}>
              <i className={styles.dot} style={{ background: s.color }} />
              {s.key}
            </span>
          ))}
        </div>
        <div className={styles.toolbar}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={reset}>
            {icon('reset', styles.iconSm)}
            {FILTERS.reset}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={loadBoard}>
            {icon('filter', styles.iconSm)}
            {FILTERS.load}
          </button>
        </div>
      </div>

      {/* ---------- Board ---------- */}
      {rangeError ? (
        <div className={styles.errorBox}>
          {icon('warning', styles.iconSm)}
          {rangeError}
        </div>
      ) : (
        <section className={styles.card}>
          <div className={styles.boardWrap}>
            <div className={styles.board} style={{ gridTemplateColumns: `190px repeat(${dates.length}, minmax(130px, 1fr))`, minWidth: 190 + dates.length * 130 }}>
              <div className={`${styles.boardHead} ${styles.corner}`}>{BOARD.corner}</div>
              {dates.map((d) => (
                <div key={d} className={`${styles.boardHead} ${d === today ? styles.todayHead : ''}`}>
                  <span>{dayName(d)}</span>
                  <span>{monthDay(d)}</span>
                </div>
              ))}

              {rows.map((r) => {
                const rowSessions = shown.filter((s) => s.shift === r.key)
                return [
                  <div key={r.key} className={`${styles.shiftCell} ${styles[`shift_${r.tone}`]}`}>
                    <span className={styles.shiftName}>
                      {icon(r.icon)}
                      {r.label}
                    </span>
                    <span className={styles.shiftTime}>{r.time}</span>
                    <span className={styles.shiftCount}>{fill(BOARD.sessions, { n: rowSessions.length })}</span>
                  </div>,
                  ...dates.map((d) => {
                    const list = rowSessions.filter((s) => s.date === d)
                    return (
                      <div key={`${r.key}${d}`} className={styles.boardCell}>
                        {list.length === 0 ? (
                          <span className={styles.noSession}>{BOARD.empty}</span>
                        ) : (
                          list.map((s) => (
                            <button
                              key={s.key}
                              type="button"
                              className={styles.session}
                              style={{ borderLeftColor: statusColor(s.status) }}
                              onClick={() => setDetailId(s.id)}
                            >
                              <strong className={styles.sessionName}>{`${s.mr} · ${patientByMr(s.mr)?.name}`}</strong>
                              <small className={styles.sessionMeta}>{`${s.type} · ${time12(s.startTime)} · ${hrs(s.duration)}`}</small>
                              <small className={styles.sessionMeta}>{s.doctor}</small>
                              <span className={styles.sessionTags}>
                                <span className={styles.sessionStatus} style={{ color: statusColor(s.status), borderColor: statusColor(s.status) }}>
                                  {s.status.toUpperCase()}
                                </span>
                                <span className={`${styles.priorityTag} ${styles[`prio_${s.priority}`]}`}>{s.priority.toUpperCase()}</span>
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )
                  }),
                ]
              })}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Create / edit schedule popup ---------- */}
      {form && (
        <div className={styles.overlay} onClick={() => setForm(null)}>
          <div className={`${styles.modal} ${styles.modalForm}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon(form.editId ? 'edit' : 'calendarPlus')}</span>
                {form.editId ? FORM.editTitle : FORM.title}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={FORM.cancel} onClick={() => setForm(null)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.grid2}>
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
                {select('type', FORM.type, DIALYSIS_TYPES, FORM.typePick)}
              </div>

              {patient && (
                <div className={styles.banner}>
                  <span className={styles.bannerIcon}>{icon('user')}</span>
                  <div className={styles.bannerText}>
                    <strong className={styles.bannerName}>{patient.name}</strong>
                    <small className={styles.bannerSub}>{patient.mr}</small>
                  </div>
                  <div className={styles.bannerTags}>
                    {FORM.strip.map((t) => (
                      <span key={t.key} className={styles.bannerTag}>
                        {t.label}: <strong>{stripValues[t.key]}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className={styles.grid2}>
                {select('doctor', FORM.doctor, NEPHROLOGISTS, FORM.doctorPick)}
                {select('access', FORM.access, ACCESS, FORM.accessPick)}
                <label className={styles.field}>
                  <span className={styles.label}>{FORM.startDate}</span>
                  <input type="date" className={styles.input} value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{FORM.endDate}</span>
                  <input type="date" className={styles.input} value={form.endDate} onChange={(e) => set('endDate', e.target.value)} />
                </label>
                {select('frequency', FORM.frequency, FREQUENCIES)}
                {select('shift', FORM.shift, SHIFTS.map((s) => ({ key: s.key, label: `${s.key} ${s.time}` })), null, changeShift)}
              </div>

              {form.frequency === 'Custom' && (
                <div className={styles.field}>
                  <span className={styles.label}>{FORM.customDays}</span>
                  <div className={styles.dayChips}>
                    {WEEK_DAYS.map((d, i) => (
                      <button
                        key={d}
                        type="button"
                        className={`${styles.dayChip} ${form.customDays.includes(i) ? styles.dayOn : ''}`}
                        onClick={() => toggleDay(i)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={styles.grid2}>
                <label className={styles.field}>
                  <span className={styles.label}>{FORM.startTime}</span>
                  <input type="time" className={styles.input} value={form.startTime} onChange={(e) => set('startTime', e.target.value)} />
                </label>
                {select('duration', FORM.duration, DURATIONS)}
                <label className={styles.field}>
                  <span className={styles.label}>{FORM.dryWeight}</span>
                  <input className={styles.input} inputMode="decimal" value={form.dryWeight} onChange={(e) => set('dryWeight', numeric(e.target.value))} />
                </label>
                {select('priority', FORM.priority, PRIORITIES)}
              </div>

              <label className={styles.field}>
                <span className={styles.label}>{FORM.notes}</span>
                <textarea className={`${styles.input} ${styles.textarea}`} placeholder={FORM.notesHint} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
              </label>
            </div>

            <div className={styles.modalFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setForm(null)}>
                {FORM.cancel}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveSchedule}>
                {icon('save', styles.iconSm)}
                {FORM.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Schedule detail popup ---------- */}
      {detail && (
        <div className={styles.overlay} onClick={() => setDetailId(null)}>
          <div className={`${styles.modal} ${styles.modalForm}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('calendarCheck')}</span>
                {DETAIL.title}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={DETAIL.close} onClick={() => setDetailId(null)}>
                {icon('x')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.detailGrid}>
                {DETAIL.fields.map((f) => (
                  <div key={f.key} className={`${styles.detailBox} ${f.wide ? styles.detailWide : ''}`}>
                    <span className={styles.detailLabel}>{f.label}</span>
                    {f.key === 'status' ? (
                      <span className={`${styles.statusPill} ${styles[`sched_${detail.scheduleStatus || 'ACTIVE'}`]}`}>{detail.scheduleStatus || 'ACTIVE'}</span>
                    ) : (
                      <strong className={styles.detailValue}>{detailValues[f.key]}</strong>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.modalFoot}>
              {detail.scheduleStatus !== 'CANCELLED' && (
                <>
                  <button type="button" className={`${styles.btn} ${styles.btnDanger}`} onClick={() => setConfirm(true)}>
                    {icon('ban', styles.iconSm)}
                    {DETAIL.cancel}
                  </button>
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={openEdit}>
                    {icon('edit', styles.iconSm)}
                    {DETAIL.edit}
                  </button>
                </>
              )}
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setDetailId(null)}>
                {DETAIL.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Cancel schedule confirm ---------- */}
      {confirm && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setConfirm(false)}>
          <div className={styles.confirmBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.confirmIcon}>{icon('alert')}</span>
            <h3 className={styles.confirmTitle}>{CONFIRM.title}</h3>
            <p className={styles.confirmText}>{CONFIRM.text}</p>
            <div className={styles.confirmBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={cancelSchedule}>
                {CONFIRM.yes}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setConfirm(false)}>
                {CONFIRM.no}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Patient / MR lookup ---------- */}
      {lookup && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setLookup(false)}>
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
                      lookupRows.map((p) => (
                        <tr key={p.mr} className={`${styles.tr} ${styles.clickRow} ${p.mr === form?.mr ? styles.picked : ''}`} onClick={() => pickPatient(p)}>
                          <td className={styles.td}>
                            <button type="button" className={styles.pickBtn} aria-label={`${LOOKUP.columns[0]} ${p.name}`}>
                              {icon('check', styles.iconSm)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.mr}</td>
                          <td className={styles.td}>{p.name}</td>
                          <td className={styles.td}>{`${p.gender} / ${p.age}`}</td>
                          <td className={styles.td}>{p.phone}</td>
                          <td className={styles.td}>{p.cnic}</td>
                          <td className={styles.td}>{p.blood}</td>
                          <td className={styles.td}>{p.opd}</td>
                          <td className={styles.td}>{p.ipd}</td>
                          <td className={styles.td}>
                            <span className={`${styles.typePill} ${styles[`type_${p.type}`]}`}>{p.type}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.modalFoot}>
              <span className={styles.footInfo}>
                {icon('info', styles.iconSm)}
                {LOOKUP.note}
              </span>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setLookup(false)}>
                {LOOKUP.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DialysisSchedulingBoard
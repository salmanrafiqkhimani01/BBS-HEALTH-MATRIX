import { useEffect, useRef, useState } from 'react'
import styles from './OpdAppointment.module.css'
import {
  PAGE,
  COUNTERS,
  FILTER,
  CALENDAR,
  LIST,
  STATUSES,
  CHARTS,
  GENDER_COLORS,
  AGE_GROUPS,
  FORM,
  OPTIONS,
  CITIES,
  FIELDS,
  EMPTY_FORM,
  MR_POPUP,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  APPOINTMENTS,
  ICONS,
} from './OpdAppointmentData'

const OpdAppointment = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const nowTime = () => {
    const d = new Date()
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  const todayIso = toIso(new Date())

  const [appointments, setAppointments] = useState(APPOINTMENTS)
  const [filter, setFilter] = useState(FILTER.options[0].value)
  const [view, setView] = useState(() => ({ year: new Date().getFullYear(), month: new Date().getMonth() }))
  const [selectedDate, setSelectedDate] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [openCombo, setOpenCombo] = useState('')
  const [menuUp, setMenuUp] = useState(false)
  const [query, setQuery] = useState('')
  const [mrOpen, setMrOpen] = useState(false)
  const [mrFilters, setMrFilters] = useState({ from: todayIso, to: todayIso, search: '' })
  const [dialog, setDialog] = useState(null)
  const comboRefs = useRef({})

  useEffect(() => {
    const handleOutside = (e) => {
      const box = comboRefs.current[openCombo]
      if (openCombo && box && !box.contains(e.target)) setOpenCombo('')
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [openCombo])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const formatDate = (iso) => {
    if (!iso) return ''
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const formatTime = (hhmm) => {
    if (!hhmm) return '-'
    const [h, m] = hhmm.split(':').map(Number)
    return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
  }

  const ageText = (a) => (a.age ? `${a.age} ${a.ageUnit.toUpperCase()}` : '-')
  const ageYears = (a) => (a.ageUnit === 'Years' ? Number(a.age) || 0 : 0)

  /* ---------- Filter (Today / This Week / This Month) + counters ---------- */
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const inRange = (date, key) => {
    if (key === 'today') return date === todayIso
    if (key === 'week') return date >= toIso(weekStart) && date <= toIso(weekEnd)
    if (key === 'month') return date.slice(0, 7) === todayIso.slice(0, 7)
    return date.slice(0, 4) === todayIso.slice(0, 4)
  }

  const counts = {
    today: appointments.filter((a) => inRange(a.date, 'today')).length,
    month: appointments.filter((a) => inRange(a.date, 'month')).length,
    year: appointments.filter((a) => inRange(a.date, 'year')).length,
  }

  const rows = appointments
    .filter((a) => inRange(a.date, filter))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))

  const filterLabel = FILTER.options.find((o) => o.value === filter).label

  /* ---------- Chart data (from the rows in the list) ---------- */
  const countBy = (keyOf) =>
    rows.reduce((acc, r) => {
      const k = keyOf(r)
      acc[k] = (acc[k] || 0) + 1
      return acc
    }, {})

  const statusCounts = countBy((r) => r.status)
  const statusItems = STATUSES.filter((s) => statusCounts[s.key]).map((s) => ({ key: s.key, label: s.label, color: s.color, count: statusCounts[s.key] }))

  const doctorCounts = countBy((r) => r.doctor)
  const doctorItems = Object.keys(doctorCounts)
    .map((d) => ({ key: d, label: d, count: doctorCounts[d] }))
    .sort((a, b) => b.count - a.count)

  const genderCounts = countBy((r) => r.gender)
  const genderItems = Object.keys(genderCounts).map((g) => ({ key: g, label: g, color: GENDER_COLORS[g] || 'var(--stone)', count: genderCounts[g] }))

  const ageItems = AGE_GROUPS.map((g) => ({
    key: g.label,
    label: g.label,
    count: rows.filter((r) => ageYears(r) >= g.min && ageYears(r) <= g.max).length,
  })).filter((g) => g.count > 0)

  const scaleOf = (items) => {
    const max = Math.max(1, ...items.map((i) => i.count))
    const step = Math.ceil(max / 5)
    const top = step * Math.ceil(max / step)
    return { top, ticks: Array.from({ length: top / step + 1 }, (_, i) => i * step) }
  }

  /* ---------- Calendar ---------- */
  const firstDay = new Date(view.year, view.month, 1).getDay()
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate()
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)

  const shiftMonth = (delta) => {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  /* ---------- Dropdowns ---------- */
  const toggleCombo = (name) => {
    if (openCombo === name) {
      setOpenCombo('')
      return
    }
    const rect = comboRefs.current[name].getBoundingClientRect()
    setMenuUp(window.innerHeight - rect.bottom < 290 && rect.top > 290)
    setQuery('')
    setOpenCombo(name)
  }

  const fieldOptions = (f) => {
    const base = f.options === 'cities' ? CITIES.filter((c) => c.province === form.province).map((c) => c.name) : OPTIONS[f.options]
    const list = base.map((v) => ({ value: v, label: v }))
    return f.placeholder ? [{ value: '', label: f.placeholder }, ...list] : list
  }

  /* ---------- Handlers ---------- */
  const openForm = (iso) => {
    setSelectedDate(iso)
    setForm({ ...EMPTY_FORM, date: iso, time: nowTime() })
    setOpenCombo('')
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setOpenCombo('')
  }

  const clearForm = () => setForm({ ...EMPTY_FORM, date: form.date, time: nowTime() })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pickField = (name, value) => {
    setForm((prev) => (name === 'province' ? { ...prev, province: value, city: '' } : { ...prev, [name]: value }))
  }

  const openMr = () => {
    setMrFilters({ from: todayIso, to: todayIso, search: '' })
    setOpenCombo('')
    setMrOpen(true)
  }

  const handleMrFilter = (e) => {
    const { name, value } = e.target
    setMrFilters((prev) => ({ ...prev, [name]: value }))
  }

  const mrRows = PATIENTS.filter((p) => {
    if (mrFilters.from && p.date < mrFilters.from) return false
    if (mrFilters.to && p.date > mrFilters.to) return false
    const q = mrFilters.search.trim().toLowerCase()
    if (!q) return true
    return [p.mrNo, p.oldMrNo, p.patientName, p.relationName, p.cnic, p.phone].some((v) => v.toLowerCase().includes(q))
  })

  const choosePatient = (p) => {
    setForm((prev) => ({
      ...prev,
      mrNo: p.mrNo,
      prefix: p.prefix,
      patientName: p.patientName,
      relation: p.relation,
      relationName: p.relationName,
      gender: p.gender,
      age: p.age,
      ageUnit: p.ageUnit,
      cnic: p.cnic,
      phone: p.phone,
      province: p.province,
      city: p.city,
      address: p.address,
    }))
    setMrOpen(false)
  }

  const handleSave = () => {
    const missing = FIELDS.find((f) => f.required && !String(form[f.name]).trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }
    setDialog({ kind: 'save', message: DIALOG_TEXT.saveMsg, name: `${form.prefix} ${form.patientName.trim()}` })
  }

  const askComplete = (a) => setDialog({ kind: 'complete', message: DIALOG_TEXT.completeMsg, name: a.name, id: a.id })

  const handleConfirm = () => {
    if (dialog.kind === 'save') {
      const nextId = Math.max(0, ...appointments.map((a) => a.id)) + 1
      setAppointments((prev) => [
        ...prev,
        {
          id: nextId,
          mrNo: form.mrNo.trim() || '-',
          name: dialog.name,
          doctor: form.doctor,
          date: form.date,
          time: form.time,
          status: STATUSES[1].key,
          gender: form.gender,
          cnic: form.cnic,
          phone: form.phone,
          age: form.age,
          ageUnit: form.ageUnit,
        },
      ])
      setFormOpen(false)
      setForm(EMPTY_FORM)
    }
    if (dialog.kind === 'complete') {
      setAppointments((prev) => prev.map((a) => (a.id === dialog.id ? { ...a, status: STATUSES[0].key } : a)))
    }
    setDialog(null)
  }

  /* ---------- Render helpers ---------- */
  const renderCombo = (name, options, value, onPick, opts = {}) => {
    const isOpen = openCombo === name
    const current = options.find((o) => o.value === value)
    const q = query.trim().toLowerCase()
    const matches = opts.search ? options.filter((o) => o.label.toLowerCase().includes(q)) : options

    return (
      <div className={styles.combo} ref={(el) => { comboRefs.current[name] = el }}>
        <button
          type="button"
          className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
          onClick={() => toggleCombo(name)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={opts.label}
        >
          <span className={current && current.value !== '' ? styles.comboValue : styles.comboPlaceholder}>{current ? current.label : ''}</span>
          <svg className={`${styles.chev} ${isOpen ? styles.chevUp : ''}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={ICONS.chevDown} />
          </svg>
        </button>

        {isOpen && (
          <div className={`${styles.menu} ${menuUp ? styles.menuUp : ''}`}>
            {opts.search && (
              <input
                className={styles.menuSearch}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setOpenCombo('')}
                placeholder={FORM.search}
                aria-label={`${FORM.search} ${opts.label}`}
                autoFocus
              />
            )}
            <ul className={styles.menuList} role="listbox">
              {matches.length === 0 ? (
                <li className={styles.noMatch}>{FORM.noMatch}</li>
              ) : (
                matches.map((o, i) => (
                  <li key={`${o.value}-${i}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={o.value === value}
                      className={`${styles.option} ${o.value === value ? styles.optionActive : ''}`}
                      onClick={() => {
                        onPick(o.value)
                        setOpenCombo('')
                      }}
                    >
                      {o.label}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const renderField = (f) => {
    let control
    if (f.type === 'lookup') {
      control = (
        <div className={`${styles.lookup} ${styles.lookupShort}`}>
          <input
            className={`${styles.input} ${styles.inputMono} ${styles.lookupInput}`}
            type="text"
            name={f.name}
            value={form[f.name]}
            onChange={handleChange}
            aria-label={f.label}
          />
          <button type="button" className={styles.lookupBtn} onClick={openMr} aria-label={MR_POPUP.title}>
            {icon('search', styles.iconSvg)}
          </button>
        </div>
      )
    } else if (f.type === 'select') {
      control = renderCombo(`form-${f.name}`, fieldOptions(f), form[f.name], (v) => pickField(f.name, v), { search: true, label: f.label })
    } else if (f.type === 'auto') {
      control = <input className={`${styles.input} ${styles.inputMono} ${styles.inputAuto}`} type="text" value={formatDate(form[f.name])} readOnly tabIndex={-1} aria-label={f.label} />
    } else {
      control = (
        <input
          className={`${styles.input} ${f.mono ? styles.inputMono : ''}`}
          type={f.type}
          name={f.name}
          value={form[f.name]}
          onChange={handleChange}
          maxLength={f.maxLength}
          min={f.type === 'number' ? 0 : undefined}
          aria-label={f.label}
        />
      )
    }

    return (
      <div key={f.name} className={`${styles.field} ${styles[`span${f.span}`]}`}>
        <span className={styles.label}>
          {f.label}
          {f.required && <span className={styles.req}>*</span>}
        </span>
        {control}
      </div>
    )
  }

  const renderCell = (col, r, i) => {
    if (col.key === 'no') return <td key={col.key} className={`${styles.td} ${styles.mono}`}>{i + 1}</td>
    if (col.key === 'name') return <td key={col.key} className={`${styles.td} ${styles.name}`}>{r.name}</td>
    if (col.key === 'doctor') return <td key={col.key} className={styles.td}><span className={styles.doctorPill}>{r.doctor}</span></td>
    if (col.key === 'date') return <td key={col.key} className={`${styles.td} ${styles.mono}`}>{formatDate(r.date)}</td>
    if (col.key === 'time') return <td key={col.key} className={`${styles.td} ${styles.mono}`}>{formatTime(r.time)}</td>
    if (col.key === 'age') return <td key={col.key} className={`${styles.td} ${styles.mono}`}>{ageText(r)}</td>
    if (col.key === 'status') {
      return (
        <td key={col.key} className={styles.td}>
          <span className={`${styles.statusPill} ${r.status === STATUSES[0].key ? styles.statusDone : styles.statusPending}`}>{r.status}</span>
        </td>
      )
    }
    if (col.key === 'action') {
      const done = r.status === STATUSES[0].key
      return (
        <td key={col.key} className={styles.td}>
          <button
            type="button"
            className={`${styles.actionBtn} ${done ? styles.actionDone : ''}`}
            onClick={() => askComplete(r)}
            disabled={done}
          >
            {r.status}
          </button>
        </td>
      )
    }
    const mono = ['mrNo', 'cnic', 'phone'].includes(col.key)
    return <td key={col.key} className={`${styles.td} ${mono ? styles.mono : ''}`}>{r[col.key] || '-'}</td>
  }

  const renderRing = (items, donut) => {
    const total = items.reduce((s, it) => s + it.count, 0)
    const segments = items.map((it, i) => ({
      ...it,
      pct: (it.count / total) * 100,
      start: (items.slice(0, i).reduce((s, x) => s + x.count, 0) / total) * 100,
    }))

    return (
      <div className={styles.ringWrap}>
        <svg className={styles.ringSvg} viewBox="0 0 120 120" aria-hidden="true">
          {segments.map((s) => (
            <circle
              key={s.key}
              cx="60"
              cy="60"
              r={donut ? 46 : 28}
              fill="none"
              strokeWidth={donut ? 20 : 56}
              pathLength="100"
              strokeDasharray={`${s.pct} ${100 - s.pct}`}
              strokeDashoffset={-s.start}
              transform="rotate(-90 60 60)"
              style={{ stroke: s.color }}
            >
              <title>{`${s.label}: ${s.count}`}</title>
            </circle>
          ))}
        </svg>
        <div className={styles.legend}>
          {items.map((it) => (
            <span key={it.key} className={styles.legendItem}>
              <span className={styles.swatch} style={{ background: it.color }} />
              {it.label}
            </span>
          ))}
        </div>
      </div>
    )
  }

  const renderHBars = (items) => {
    const { top, ticks } = scaleOf(items)
    return (
      <div className={styles.hChart}>
        <div className={styles.hPlot}>
          {items.map((it) => (
            <div key={it.key} className={styles.hRow}>
              <span className={styles.hLabel}>{it.label}</span>
              <div className={styles.hTrack}>
                <div className={styles.hBar} style={{ width: `${(it.count / top) * 100}%` }} title={`${it.label}: ${it.count}`} />
              </div>
            </div>
          ))}
        </div>
        <div className={styles.hAxis}>
          {ticks.map((t) => <span key={t}>{t}</span>)}
        </div>
      </div>
    )
  }

  const renderVBars = (items) => {
    const { top, ticks } = scaleOf(items)
    return (
      <div className={styles.vChart}>
        <div className={styles.vAxis}>
          {ticks.map((t) => <span key={t}>{t}</span>)}
        </div>
        <div className={styles.vPlot}>
          {items.map((it) => (
            <div key={it.key} className={styles.vCol}>
              <div className={styles.vTrack}>
                <div className={styles.vBar} style={{ height: `${(it.count / top) * 100}%` }} title={`${it.label}: ${it.count}`} />
              </div>
              <span className={styles.vLabel}>{it.label}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const charts = [
    { key: 'status', title: CHARTS.status, icon: 'pie', body: renderRing(statusItems, false) },
    { key: 'doctor', title: CHARTS.doctor, icon: 'bars', body: renderHBars(doctorItems) },
    { key: 'gender', title: CHARTS.gender, icon: 'users', body: renderRing(genderItems, true) },
    { key: 'age', title: CHARTS.age, icon: 'bars', body: renderVBars(ageItems) },
  ]

  return (
    <div className={styles.page}>
            {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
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

      {/* ---------- Appointment Filter ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('filter', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{FILTER.title}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.filterRow}>
            <div className={styles.field}>
              <span className={styles.label}>{FILTER.label}</span>
              {renderCombo('filter', FILTER.options, filter, setFilter, { label: FILTER.label })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Calendar + list ---------- */}
      <div className={styles.layout}>
        <section className={styles.card}>
          <div className={styles.calBar}>
            <div className={styles.calNav}>
              <button type="button" className={styles.navBtn} onClick={() => shiftMonth(-12)} aria-label={CALENDAR.prevYearAria}>{CALENDAR.prevYear}</button>
              <button type="button" className={styles.navBtn} onClick={() => shiftMonth(-1)} aria-label={CALENDAR.prevMonthAria}>{CALENDAR.prevMonth}</button>
            </div>
            <h2 className={styles.calTitle}>{`${CALENDAR.months[view.month]} ${view.year}`}</h2>
            <div className={styles.calNav}>
              <button type="button" className={styles.navBtn} onClick={() => shiftMonth(1)} aria-label={CALENDAR.nextMonthAria}>{CALENDAR.nextMonth}</button>
              <button type="button" className={styles.navBtn} onClick={() => shiftMonth(12)} aria-label={CALENDAR.nextYearAria}>{CALENDAR.nextYear}</button>
            </div>
          </div>

          <div className={styles.calBody}>
            <div className={styles.calGrid}>
              {CALENDAR.weekDays.map((d) => (
                <span key={d} className={styles.weekDay}>{d}</span>
              ))}
              {cells.map((day, i) => {
                if (!day) return <span key={`blank-${i}`} className={styles.dayBlank} />
                const iso = `${view.year}-${pad(view.month + 1)}-${pad(day)}`
                const past = iso < todayIso
                const cls = [
                  styles.day,
                  past ? styles.dayPast : '',
                  iso === todayIso ? styles.dayToday : '',
                  iso === selectedDate && iso !== todayIso ? styles.daySelected : '',
                ].join(' ')
                return (
                  <button key={iso} type="button" className={cls} disabled={past} onClick={() => openForm(iso)} aria-label={formatDate(iso)}>
                    {day}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('list', styles.cardIcon)}
            <h2 className={styles.cardTitle}>{`${filterLabel} ${LIST.titleSuffix}`}</h2>
          </div>

          <div className={styles.tableBody}>
            <div className={`${styles.tableWrap} ${styles.listWrap}`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {LIST.columns.map((c) => (
                      <th key={c.key} className={styles.th}>{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={LIST.columns.length} className={styles.empty}>{LIST.empty}</td>
                    </tr>
                  ) : (
                    rows.map((r, i) => (
                      <tr key={r.id} className={styles.row}>
                        {LIST.columns.map((c) => renderCell(c, r, i))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Charts ---------- */}
      <div className={styles.charts}>
        {charts.map((c) => (
          <section key={c.key} className={styles.card}>
            <div className={styles.chartBar}>
              {icon(c.icon, styles.chartIcon)}
              <h3 className={styles.chartTitle}>{c.title}</h3>
            </div>
            <div className={styles.chartBody}>{c.body}</div>
          </section>
        ))}
      </div>

      {/* ---------- New Appointment popup ---------- */}
      {formOpen && (
        <div className={styles.overlay}>
          <div className={`${styles.modal} ${styles.formModal}`} role="dialog" aria-modal="true" aria-label={FORM.title}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{FORM.title}</h3>
              <button type="button" className={styles.modalClose} onClick={closeForm} aria-label={FORM.close}>
                {icon('close', styles.iconSvg)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.grid12}>{FIELDS.map(renderField)}</div>

              <div className={styles.actions}>
                <button type="button" className={styles.saveBtn} onClick={handleSave}>
                  {icon('save')}
                  {FORM.save}
                </button>
                <button type="button" className={styles.clearBtn} onClick={clearForm}>
                  {icon('refresh')}
                  {FORM.clear}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Search M.R.No popup ---------- */}
      {mrOpen && (
        <div className={`${styles.overlay} ${styles.overlayTop}`}>
          <div className={styles.modal} role="dialog" aria-modal="true" aria-label={MR_POPUP.title}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{MR_POPUP.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setMrOpen(false)} aria-label={FORM.close}>
                {icon('close', styles.iconSvg)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalFilters}>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_POPUP.from}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={mrFilters.from} onChange={handleMrFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_POPUP.to}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={mrFilters.to} onChange={handleMrFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_POPUP.search}</span>
                  <input className={styles.input} type="text" name="search" value={mrFilters.search} onChange={handleMrFilter} />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {MR_POPUP.columns.map((c) => (
                        <th key={c.key} className={styles.th}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {mrRows.length === 0 ? (
                      <tr>
                        <td colSpan={MR_POPUP.columns.length} className={styles.empty}>{MR_POPUP.empty}</td>
                      </tr>
                    ) : (
                      mrRows.map((p) => (
                        <tr key={p.id} className={styles.row}>
                          {MR_POPUP.columns.map((c) => {
                            if (c.key === 'action') {
                              return (
                                <td key={c.key} className={styles.td}>
                                  <button type="button" className={styles.selectBtn} onClick={() => choosePatient(p)} aria-label={MR_POPUP.select}>
                                    {icon('check', styles.iconSvg)}
                                  </button>
                                </td>
                              )
                            }
                            if (c.key === 'patientName') return <td key={c.key} className={`${styles.td} ${styles.name}`}>{`${p.prefix} ${p.patientName}`}</td>
                            if (c.key === 'age') return <td key={c.key} className={`${styles.td} ${styles.mono}`}>{ageText(p)}</td>
                            const mono = ['mrNo', 'oldMrNo', 'cnic', 'phone'].includes(c.key)
                            return <td key={c.key} className={`${styles.td} ${mono ? styles.mono : ''}`}>{p[c.key] || '-'}</td>
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{MR_POPUP.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Required / Are you sure popup ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`}>
          <div className={styles.dialog} role="alertdialog" aria-modal="true">
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}</h3>
            <p className={styles.dialogText}>{dialog.message}</p>

            {dialog.kind !== 'alert' && (
              <div className={styles.dialogName}>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                <span className={styles.dialogNameValue}>{dialog.name}</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              {dialog.kind === 'alert' ? (
                <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                  {DIALOG_TEXT.ok}
                </button>
              ) : (
                <>
                  <button type="button" className={styles.yesBtn} onClick={handleConfirm}>
                    {DIALOG_TEXT.yes}
                  </button>
                  <button type="button" className={styles.noBtn} onClick={() => setDialog(null)}>
                    {DIALOG_TEXT.no}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdAppointment
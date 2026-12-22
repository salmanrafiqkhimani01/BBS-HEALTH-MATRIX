import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './DialysisBedMachine.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, SHIFTS, STATUSES, STATS, LAYOUT, SESSIONS_CARD, ALLOCATE, MAPPING, MACHINE,
  MACHINE_STATUSES, MSG, REPORT, STORE, SUB_WARDS, BEDS, MAPPING_DEFAULT, MACHINES, SESSIONS, ICONS,
} from './DialysisBedMachineData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowText = () => {
  const d = new Date()
  return `${todayIso()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-08-29 -> 29 Aug 2026 */
const fmtDate = (iso) => {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`
}

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback
  } catch {
    return fallback
  }
}

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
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

const statusInfo = (key) => STATUSES.find((s) => s.key === key)
const shiftLabel = (key) => SHIFTS.find((s) => s.key === key).label
const bedByCode = (code) => BEDS.find((b) => b.code === code)
const usable = (m) => m.active && m.status === 'Active'

const blankMachine = () => ({
  code: '', name: '', serial: '', model: '', manufacturer: '', area: '', status: MACHINE_STATUSES[0],
  lastService: '', nextService: '', active: true, isolation: false, isolationType: '', remarks: '',
})

const defaultFilters = () => ({ date: todayIso(), shift: SHIFTS[0].key, zone: '', status: '' })

/* Dialysis Bed & Machine Allocation */
const DialysisBedMachine = () => {
  const [filters, setFilters] = useState(defaultFilters)
  const [loaded, setLoaded] = useState(defaultFilters)
  const [mapping, setMapping] = useState(() => read(STORE.mapping, MAPPING_DEFAULT))
  const [machines, setMachines] = useState(() => read(STORE.machines, MACHINES))
  const [allocations, setAllocations] = useState(() => read(STORE.allocations, {}))
  const [modal, setModal] = useState(null)
  const [alloc, setAlloc] = useState({ sessionId: '', bed: '', machine: '' })
  const [draft, setDraft] = useState({})
  const [mapSearch, setMapSearch] = useState('')
  const [mapZone, setMapZone] = useState('')
  const [machineForm, setMachineForm] = useState(blankMachine)
  const [editCode, setEditCode] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }))

  /* ---------- Sessions with their current allocation ---------- */
  const withAlloc = (s) => {
    const date = s.date || todayIso()
    const saved = allocations[`${date}|${s.id}`]
    return { ...s, date, key: `${date}|${s.id}`, bed: saved ? saved.bed : s.bed, machine: saved ? saved.machine : s.machine }
  }
  const allSessions = SESSIONS.map(withAlloc)
  const shiftSessions = allSessions.filter((s) => s.date === loaded.date && s.shift === loaded.shift).sort((a, b) => a.time.localeCompare(b.time))

  /* Status of a mapped bed in the loaded shift */
  const stationStatus = (bed) => {
    if (bed.status === 'Occupied') return 'OCCUPIED'
    if (bed.status === 'Maintenance') return 'MAINTENANCE'
    if (shiftSessions.some((s) => s.bed === bed.code)) return 'ALLOCATED'
    if (mapping[bed.code]?.isolation) return 'ISOLATION'
    return 'AVAILABLE'
  }

  const zoneBeds = BEDS.filter((b) => mapping[b.code] && (!loaded.zone || b.ward === loaded.zone))
  const stations = zoneBeds.map((b) => ({ ...b, state: stationStatus(b), session: shiftSessions.find((s) => s.bed === b.code) }))
  const shown = stations.filter((s) => !loaded.status || s.state === loaded.status)
  const groups = SUB_WARDS.map((w) => ({ ward: w, list: shown.filter((s) => s.ward === w) })).filter((g) => g.list.length)

  const busyMachines = shiftSessions.map((s) => s.machine).filter(Boolean)
  const stats = {
    mapped: stations.length,
    allocated: stations.filter((s) => s.state === 'ALLOCATED').length,
    available: stations.filter((s) => s.state === 'AVAILABLE' || s.state === 'ISOLATION').length,
    pending: shiftSessions.filter((s) => !s.bed || !s.machine).length,
    machines: machines.filter((m) => usable(m) && !busyMachines.includes(m.code)).length,
  }

  /* Header counters: sessions with bed and machine allocated */
  const today = todayIso()
  const doneDates = allSessions.filter((s) => s.bed && s.machine).map((s) => s.date)
  const counts = {
    today: doneDates.filter((d) => d === today).length,
    month: doneDates.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: doneDates.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  const tileNote = (s) => {
    if (s.state === 'OCCUPIED') return `${s.patient} · ${s.adm}`
    if (s.state === 'ALLOCATED') return `${s.session.patient} · ${s.session.time}`
    return statusInfo(s.state).tile
  }

  /* ---------- Filters ---------- */
  const load = () => setLoaded(filters)
  const reset = () => {
    setFilters(defaultFilters())
    setLoaded(defaultFilters())
  }

  /* ---------- Allocate resources ---------- */
  /* bedCode: station picked from a ticket card (pre-selected in the popup) */
  const openAllocate = (session, bedCode) => {
    const s = session || shiftSessions.find((x) => !x.bed || !x.machine) || shiftSessions[0]
    if (!s) {
      showToast(MSG.noSession, 'info')
      return
    }
    setAlloc({ sessionId: s.id, bed: bedCode || s.bed, machine: s.machine })
    setModal('allocate')
  }

  const allocSession = shiftSessions.find((s) => s.id === alloc.sessionId)
  const others = shiftSessions.filter((s) => s.id !== alloc.sessionId)
  /* Mapped beds that the hospital is not using */
  const bedOptions = BEDS.filter((b) => mapping[b.code] && b.status !== 'Occupied' && b.status !== 'Maintenance')
  const machineOptions = machines.filter(usable)

  const pickSession = (id) => {
    const s = shiftSessions.find((x) => x.id === id)
    setAlloc({ sessionId: id, bed: s?.bed || '', machine: s?.machine || '' })
  }

  const saveAllocation = (release) => {
    const s = allocSession
    if (!s) return
    if (!release) {
      if (!alloc.bed || !alloc.machine) {
        showToast(MSG.pickAll, 'warn')
        return
      }
      if (others.some((o) => o.bed === alloc.bed)) {
        showToast(MSG.bedBusy, 'error')
        return
      }
      if (others.some((o) => o.machine === alloc.machine)) {
        showToast(MSG.machineBusy, 'error')
        return
      }
    }
    const next = { ...allocations, [s.key]: release ? { bed: '', machine: '' } : { bed: alloc.bed, machine: alloc.machine } }
    write(STORE.allocations, next)
    setAllocations(next)
    setModal(null)
    showToast(fill(release ? MSG.released : MSG.allocated, { name: s.patient }), release ? 'info' : 'ok')
  }

  /* ---------- Bed mapping ---------- */
  const openMapping = () => {
    setDraft(mapping)
    setMapSearch('')
    setMapZone('')
    setModal('mapping')
  }

  const toggleUse = (code) =>
    setDraft((d) => {
      const next = { ...d }
      if (next[code]) delete next[code]
      else next[code] = { isolation: false }
      return next
    })

  const toggleIsolation = (code) => setDraft((d) => ({ ...d, [code]: { isolation: !d[code].isolation } }))

  const mapRows = BEDS.filter((b) => {
    const q = mapSearch.trim().toLowerCase()
    const text = [b.code, b.name, b.ward, b.patient || '', b.adm || ''].join(' ').toLowerCase()
    return (!mapZone || b.ward === mapZone) && (!q || text.includes(q))
  }).sort((a, b) => Number(a.code) - Number(b.code))

  const saveMapping = () => {
    write(STORE.mapping, draft)
    setMapping(draft)
    setModal(null)
    showToast(MSG.mappingSaved)
  }

  /* ---------- Machine setup ---------- */
  const setMachine = (key, value) => setMachineForm((f) => ({ ...f, [key]: value }))

  const openMachines = () => {
    setMachineForm(blankMachine())
    setEditCode(null)
    setModal('machines')
  }

  const newMachine = () => {
    setMachineForm(blankMachine())
    setEditCode(null)
  }

  const editMachine = (m) => {
    setMachineForm({ ...m })
    setEditCode(m.code)
  }

  const saveMachine = () => {
    const code = machineForm.code.trim()
    if (!code) {
      showToast(MSG.codeRequired, 'warn')
      return
    }
    if (machines.some((m) => m.code.toLowerCase() === code.toLowerCase() && m.code !== editCode)) {
      showToast(MSG.codeDuplicate, 'error')
      return
    }
    const row = { ...machineForm, code, name: machineForm.name.trim() || code }
    const next = editCode ? machines.map((m) => (m.code === editCode ? row : m)) : [...machines, row]
    write(STORE.machines, next)
    setMachines(next)
    showToast(editCode ? MSG.machineUpdated : MSG.machineSaved)
    newMachine()
  }

  /* ---------- Toolbar ---------- */
  const refresh = () => {
    setMapping(read(STORE.mapping, MAPPING_DEFAULT))
    setMachines(read(STORE.machines, MACHINES))
    setAllocations(read(STORE.allocations, {}))
    setLoaded(filters)
    showToast(MSG.refreshed, 'info')
  }

  const print = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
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
    doc.text(fill(REPORT.filters, {
      date: loaded.date,
      shift: shiftLabel(loaded.shift),
      zone: loaded.zone || FILTERS.allZones,
      status: loaded.status ? statusInfo(loaded.status).label : FILTERS.allStatus,
    }), 36, 92)
    doc.text(STATS.map((s) => `${s.label}: ${stats[s.key]}`).join('   |   '), 36, 106)

    const table = (title, startY, head, body, empty) => {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(22, 32, 46)
      doc.text(title.toUpperCase(), 36, startY)
      autoTable(doc, {
        startY: startY + 6,
        head: [head],
        body: body.length ? body : [[{ content: empty, colSpan: head.length, styles: { halign: 'center', textColor: 120 } }]],
        theme: 'grid',
        headStyles: { fillColor: [22, 32, 46], textColor: 255, fontStyle: 'bold', fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 4, lineColor: [227, 220, 208], lineWidth: 0.5 },
        margin: { left: 36, right: 36, bottom: 60 },
      })
      return doc.lastAutoTable.finalY + 22
    }

    let y = table(REPORT.stations, 128, REPORT.stationCols, shown.map((s) => [s.ward, s.floor, s.name, statusInfo(s.state).label, tileNote(s)]), LAYOUT.empty.replace(' Use', '.'))
    y = table(REPORT.sessions, y, SESSIONS_CARD.columns.slice(0, -1), shiftSessions.map((s) => [s.time, s.mr, s.patient, s.dialysis, s.doctor, bedByCode(s.bed)?.name || '-', s.machine || '-']), SESSIONS_CARD.empty)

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

  const actions = { allocate: () => openAllocate(), mapping: openMapping, machines: openMachines, refresh, print }

  /* Modal frame: navy bar, body, footer */
  const modalFrame = (title, subtitle, iconName, body, foot, wide) => (
    <div className={styles.overlay} onClick={() => setModal(null)}>
      <div className={`${styles.modal} ${wide ? styles.modalWide : ''}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalBar}>
          <div className={styles.modalTitles}>
            <h2 className={styles.modalTitle}>
              <span className={styles.modalIcon}>{icon(iconName)}</span>
              {title}
            </h2>
            <span className={styles.modalSub}>{subtitle}</span>
          </div>
          <button type="button" className={styles.closeBtn} aria-label={MAPPING.close} onClick={() => setModal(null)}>
            {icon('x')}
          </button>
        </div>
        <div className={styles.modalBody}>{body}</div>
        <div className={styles.modalFoot}>{foot}</div>
      </div>
    </div>
  )

  const input = (key, label, type = 'text', placeholder) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input type={type} className={styles.input} placeholder={placeholder} value={machineForm[key]} onChange={(e) => setMachine(key, e.target.value)} />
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

      {/* ---------- Filters ---------- */}
      <section className={styles.filterCard}>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.date}</span>
          <input type="date" className={styles.input} value={filters.date} onChange={(e) => setFilter('date', e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.shift}</span>
          <select className={styles.input} value={filters.shift} onChange={(e) => setFilter('shift', e.target.value)}>
            {SHIFTS.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.zone}</span>
          <select className={styles.input} value={filters.zone} onChange={(e) => setFilter('zone', e.target.value)}>
            <option value="">{FILTERS.allZones}</option>
            {SUB_WARDS.filter((w) => BEDS.some((b) => b.ward === w && mapping[b.code])).map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{FILTERS.status}</span>
          <select className={styles.input} value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">{FILTERS.allStatus}</option>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </label>
        <div className={styles.filterBtns}>
          <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={load}>
            {icon('filter', styles.iconSm)}
            {FILTERS.load}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={reset}>
            {icon('reset', styles.iconSm)}
            {FILTERS.reset}
          </button>
        </div>
      </section>

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
            <span className={styles.statIcon}>{icon(s.icon)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{stats[s.key]}</span>
            </div>
            <span className={styles.statSub}>{fill(s.sub, { n: machines.length })}</span>
          </div>
        ))}
      </div>

      <div className={styles.cols}>
        {/* ---------- Live station layout ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('grid', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>
              {LAYOUT.title}
              <span className={styles.cardShift}> · {loaded.shift} Shift</span>
            </h2>
            <div className={styles.legend}>
              {STATUSES.map((s) => (
                <span key={s.key} className={styles.legendItem}>
                  <span className={`${styles.dot} ${styles[`dot_${s.key}`]}`} />
                  {s.legend || s.label}
                </span>
              ))}
            </div>
          </div>

          {groups.length === 0 ? (
            <p className={styles.empty}>
              {icon('bed', styles.iconSm)}
              <span>
                {LAYOUT.empty}{' '}
                <button type="button" className={styles.linkBtn} onClick={openMapping}>{LAYOUT.emptyLink}</button>{' '}
                {LAYOUT.emptyEnd}
              </span>
            </p>
          ) : (
            <div className={styles.layout}>
              {groups.map((g) => (
                <div key={g.ward} className={styles.group}>
                  <div className={styles.groupHead}>
                    <strong>{g.ward}</strong>
                    <span>{fill(LAYOUT.stations, { floor: g.list[0].floor, n: g.list.length })}</span>
                  </div>
                  <div className={styles.ticketGrid}>
                    {g.list.map((s) => (
                      <div key={s.code} className={`${styles.ticket} ${styles[`ticket_${s.state}`]}`}>
                        {/* Left stub with the bed number */}
                        <span className={styles.stub}>
                          <span className={styles.stubLabel}>{LAYOUT.bedLabel}</span>
                          <span className={styles.stubNo}>{s.name.replace(/^BED-/, '')}</span>
                        </span>

                        <span className={styles.ticketBody}>
                          <span className={styles.ticketTop}>
                            <span className={`${styles.statePill} ${styles[`pill_${s.state}`]}`}>{statusInfo(s.state).tile}</span>
                            <span className={styles.ticketSub}>{s.ward}</span>
                          </span>

                          {s.state === 'ALLOCATED' && (
                            <>
                              <strong className={styles.ticketName}>{s.session.patient}</strong>
                              <span className={styles.ticketId}>{`${LAYOUT.mr} ${s.session.mr}`}</span>
                              <span className={styles.ticketId}>{`${s.session.time} · ${LAYOUT.machine} ${s.session.machine || '-'}`}</span>
                              <span className={styles.ticketFoot}>
                                <span className={styles.ticketDoctor}>{s.session.doctor}</span>
                                <button type="button" className={styles.ticketGhost} onClick={() => openAllocate(s.session)}>
                                  {icon('edit', styles.iconXs)}
                                  {LAYOUT.change}
                                </button>
                              </span>
                            </>
                          )}

                          {s.state === 'OCCUPIED' && (
                            <>
                              <strong className={styles.ticketName}>{s.patient}</strong>
                              <span className={styles.ticketId}>{`${LAYOUT.adm} ${s.adm}`}</span>
                              <span className={styles.ticketNote}>{LAYOUT.notes.OCCUPIED}</span>
                            </>
                          )}

                          {s.state === 'MAINTENANCE' && <span className={styles.ticketNote}>{LAYOUT.notes.MAINTENANCE}</span>}

                          {(s.state === 'AVAILABLE' || s.state === 'ISOLATION') && (
                            <>
                              <span className={styles.ticketNote}>{LAYOUT.notes[s.state]}</span>
                              <button type="button" className={styles.ticketBtn} onClick={() => openAllocate(null, s.code)}>
                                {icon('plus', styles.iconXs)}
                                {LAYOUT.allocate}
                              </button>
                            </>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ---------- Scheduled sessions ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('list', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{SESSIONS_CARD.title}</h2>
            <span className={styles.countTag}>{fill(SESSIONS_CARD.count, { n: shiftSessions.length })}</span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {SESSIONS_CARD.columns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shiftSessions.length === 0 ? (
                  <tr>
                    <td colSpan={SESSIONS_CARD.columns.length} className={styles.emptyCell}>
                      <span className={styles.emptyInline}>
                        {icon('calendarX', styles.iconSm)}
                        {SESSIONS_CARD.empty}
                      </span>
                    </td>
                  </tr>
                ) : (
                  shiftSessions.map((s) => (
                    <tr key={s.id} className={styles.tr}>
                      <td className={styles.td}>{s.time}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{s.mr}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{s.patient}</td>
                      <td className={styles.td}>{s.dialysis}</td>
                      <td className={styles.td}>{s.doctor}</td>
                      <td className={styles.td}>{s.bed ? bedByCode(s.bed)?.name : <span className={styles.pending}>-</span>}</td>
                      <td className={styles.td}>{s.machine || <span className={styles.pending}>-</span>}</td>
                      <td className={styles.td}>
                        <button type="button" className={styles.smallBtn} onClick={() => openAllocate(s)}>
                          {icon('userPlus', styles.iconXs)}
                          {SESSIONS_CARD.allocate}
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

      {/* ---------- Allocate resources popup ---------- */}
      {modal === 'allocate' &&
        modalFrame(
          ALLOCATE.title,
          ALLOCATE.subtitle,
          'userPlus',
          <>
            <div className={styles.grid3}>
              <label className={styles.field}>
                <span className={styles.label}>{ALLOCATE.session}</span>
                <select className={styles.input} value={alloc.sessionId} onChange={(e) => pickSession(e.target.value)}>
                  {shiftSessions.map((s) => (
                    <option key={s.id} value={s.id}>{`${s.time} · ${s.mr} · ${s.patient}`}</option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{ALLOCATE.station}</span>
                <select className={styles.input} value={alloc.bed} onChange={(e) => setAlloc((a) => ({ ...a, bed: e.target.value }))}>
                  <option value="">{ALLOCATE.pick}</option>
                  {bedOptions.map((b) => {
                    const busy = others.some((o) => o.bed === b.code)
                    return (
                      <option key={b.code} value={b.code} disabled={busy}>
                        {`${b.name} · ${b.ward}${mapping[b.code]?.isolation ? ' · Isolation' : ''}${busy ? ' · Allocated' : ''}`}
                      </option>
                    )
                  })}
                </select>
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{ALLOCATE.machine}</span>
                <select className={styles.input} value={alloc.machine} onChange={(e) => setAlloc((a) => ({ ...a, machine: e.target.value }))}>
                  <option value="">{ALLOCATE.pick}</option>
                  {machineOptions.map((m) => {
                    const busy = others.some((o) => o.machine === m.code)
                    return (
                      <option key={m.code} value={m.code} disabled={busy}>
                        {`${m.code} · ${m.name}${m.area ? ` · ${m.area}` : ''}${busy ? ' · Allocated' : ''}`}
                      </option>
                    )
                  })}
                </select>
              </label>
            </div>
            {allocSession && (
              <div className={styles.allocInfo}>
                <span>{`${allocSession.patient} · ${allocSession.dialysis} · ${allocSession.doctor}`}</span>
                <span>{`${loaded.date} · ${shiftLabel(loaded.shift)}`}</span>
              </div>
            )}
          </>,
          <>
            <span className={styles.footInfo}>
              {icon('shield', styles.iconXs)}
              {ALLOCATE.info}
            </span>
            <div className={styles.footBtns}>
              {allocSession && (allocSession.bed || allocSession.machine) && (
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => saveAllocation(true)}>
                  {icon('unlink', styles.iconSm)}
                  {ALLOCATE.release}
                </button>
              )}
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setModal(null)}>{ALLOCATE.close}</button>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => saveAllocation(false)}>
                {icon('save', styles.iconSm)}
                {ALLOCATE.save}
              </button>
            </div>
          </>,
        )}

      {/* ---------- Bed mapping popup ---------- */}
      {modal === 'mapping' &&
        modalFrame(
          MAPPING.title,
          MAPPING.subtitle,
          'bed',
          <>
            <div className={styles.mapBar}>
              <label className={`${styles.field} ${styles.fieldGrow}`}>
                <span className={styles.label}>{MAPPING.search}</span>
                <input className={styles.input} placeholder={MAPPING.placeholder} value={mapSearch} onChange={(e) => setMapSearch(e.target.value)} />
              </label>
              <label className={`${styles.field} ${styles.mapZone}`}>
                <span className={styles.label}>{MAPPING.zone}</span>
                <select className={styles.input} value={mapZone} onChange={(e) => setMapZone(e.target.value)}>
                  <option value="">{MAPPING.allZones}</option>
                  {SUB_WARDS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className={`${styles.tableWrap} ${styles.modalTable}`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {MAPPING.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mapRows.length === 0 ? (
                    <tr>
                      <td colSpan={MAPPING.columns.length} className={styles.emptyCell}>{MAPPING.empty}</td>
                    </tr>
                  ) : (
                    mapRows.map((b) => (
                      <tr key={b.code} className={styles.tr}>
                        <td className={styles.td}>
                          <input type="checkbox" className={styles.check} checked={Boolean(draft[b.code])} onChange={() => toggleUse(b.code)} aria-label={`${MAPPING.columns[0]} ${b.name}`} />
                        </td>
                        <td className={styles.td}>
                          <input type="checkbox" className={styles.check} checked={Boolean(draft[b.code]?.isolation)} disabled={!draft[b.code]} onChange={() => toggleIsolation(b.code)} aria-label={`${MAPPING.columns[1]} ${b.name}`} />
                        </td>
                        <td className={`${styles.td} ${styles.strong}`}>{b.code}</td>
                        <td className={styles.td}>{b.name}</td>
                        <td className={styles.td}>{b.ward}</td>
                        <td className={styles.td}>{b.floor}</td>
                        <td className={styles.td}>
                          <span className={`${styles.pill} ${styles[`hims_${b.status}`]}`}>{b.status}</span>
                        </td>
                        <td className={styles.td}>
                          {b.patient ? (
                            <span className={styles.patientCell}>
                              {b.patient}
                              <small>{b.adm}</small>
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>,
          <>
            <span className={styles.footInfo}>
              {icon('shield', styles.iconXs)}
              {MAPPING.info}
            </span>
            <div className={styles.footBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setModal(null)}>{MAPPING.close}</button>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={saveMapping}>
                {icon('save', styles.iconSm)}
                {MAPPING.save}
              </button>
            </div>
          </>,
          true,
        )}

      {/* ---------- Machine setup popup ---------- */}
      {modal === 'machines' &&
        modalFrame(
          MACHINE.title,
          MACHINE.subtitle,
          'server',
          <>
            <div className={styles.grid3}>
              {input('code', MACHINE.code, 'text', MACHINE.codeHint)}
              {input('name', MACHINE.name, 'text', MACHINE.nameHint)}
              {input('serial', MACHINE.serial)}
              {input('model', MACHINE.model)}
              {input('manufacturer', MACHINE.manufacturer)}
              <label className={styles.field}>
                <span className={styles.label}>{MACHINE.area}</span>
                <select className={styles.input} value={machineForm.area} onChange={(e) => setMachine('area', e.target.value)}>
                  <option value="">{MACHINE.notAssigned}</option>
                  {SUB_WARDS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{MACHINE.status}</span>
                <select className={styles.input} value={machineForm.status} onChange={(e) => setMachine('status', e.target.value)}>
                  {MACHINE_STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {input('lastService', MACHINE.lastService, 'date')}
              {input('nextService', MACHINE.nextService, 'date')}
              <label className={styles.checkLabel}>
                <input type="checkbox" className={styles.check} checked={machineForm.active} onChange={(e) => setMachine('active', e.target.checked)} />
                {MACHINE.active}
              </label>
              <label className={styles.checkLabel}>
                <input type="checkbox" className={styles.check} checked={machineForm.isolation} onChange={(e) => setMachine('isolation', e.target.checked)} />
                {MACHINE.isolation}
              </label>
              {input('isolationType', MACHINE.isolationType, 'text', MACHINE.isolationHint)}
            </div>
            <label className={styles.field}>
              <span className={styles.label}>{MACHINE.remarks}</span>
              <textarea className={`${styles.input} ${styles.textarea}`} placeholder={MACHINE.remarksHint} value={machineForm.remarks} onChange={(e) => setMachine('remarks', e.target.value)} />
            </label>
            <div className={styles.machineBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={newMachine}>
                {icon('plus', styles.iconSm)}
                {MACHINE.newBtn}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={saveMachine}>
                {icon('save', styles.iconSm)}
                {MACHINE.save}
              </button>
            </div>
            <div className={`${styles.tableWrap} ${styles.machineTable}`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {MACHINE.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {machines.map((m) => (
                    <tr key={m.code} className={`${styles.tr} ${m.code === editCode ? styles.editing : ''}`}>
                      <td className={`${styles.td} ${styles.strong}`}>{m.code}</td>
                      <td className={styles.td}>{m.name}</td>
                      <td className={styles.td}>{m.serial || '-'}</td>
                      <td className={styles.td}>{m.model || '-'}</td>
                      <td className={styles.td}>{m.area || '-'}</td>
                      <td className={styles.td}>
                        <span className={`${styles.pill} ${usable(m) ? styles.hims_Available : styles.hims_Maintenance}`}>{(m.active ? m.status : 'Inactive').toUpperCase()}</span>
                      </td>
                      <td className={styles.td}>{m.isolation ? m.isolationType || 'Yes' : '-'}</td>
                      <td className={styles.td}>{fmtDate(m.nextService)}</td>
                      <td className={styles.td}>
                        <button type="button" className={styles.iconBtn} aria-label={`${MACHINE.edit} ${m.code}`} title={MACHINE.edit} onClick={() => editMachine(m)}>
                          {icon('edit', styles.iconSm)}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>,
          <>
            <span />
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setModal(null)}>{MACHINE.close}</button>
          </>,
          true,
        )}
    </div>
  )
}

export default DialysisBedMachine
import { useState } from 'react'
import styles from './WardOtProcedure.module.css'
import {
  OT, PRIORITIES, PROCEDURE_TYPES, ROOMS, DURATIONS, FITNESS, ASA, ANESTHESIA, PROCEDURES, SURGEONS, ANESTHETISTS, NOTES, CHECKLIST, CHARGES, STORE, ICONS,
} from './WardOtProcedureData'

/* "2026-10-26T13:24" (local time) for the date/time box */
const localNow = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

/* Saved OT records from the browser (empty list if missing or blocked) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const blank = () => ({
  otNo: '',
  status: 'draft',
  priority: PRIORITIES[0],
  procType: PROCEDURE_TYPES[0],
  plannedAt: localNow(),
  procedure: '',
  surgeon: '',
  anesthetist: '',
  room: '',
  duration: DURATIONS[0],
  fitness: FITNESS[0],
  asa: '',
  anesthesiaType: '',
  anesthesiaRemarks: '',
  ...Object.fromEntries(NOTES.map((n) => [n.key, ''])),
  checks: {},
  ...Object.fromEntries(CHARGES.map((c) => [c.key, '0'])),
})

/*
  bed      = the bed from Ward Management ({ id, code, ... })
  wardName = name of the ward
  patient  = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  onClose  = close the popup
  onToast  = show a message (msg, type)
*/
const WardOtProcedure = ({ bed, wardName, patient, onClose, onToast }) => {
  /* Open the last saved OT record of this patient, or a new one */
  const [form, setForm] = useState(() => {
    const mine = readList().filter((r) => r.ipdNo === patient.ipdNo)
    return mine.length ? mine[mine.length - 1] : blank()
  })

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  const card = (iconName, title, body) => (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon(iconName)}</span>
        <h4 className={styles.cardTitle}>{title}</h4>
      </div>
      <div className={styles.cardBody}>{body}</div>
    </section>
  )

  const field = (label, control, cls = '') => (
    <div className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </div>
  )

  const select = (key, options, placeholder) => (
    <select className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  /* Typing box with a suggestion list */
  const lookup = (key, list, placeholder) => (
    <>
      <input className={styles.input} list={`ot-${key}`} value={form[key]} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} />
      <datalist id={`ot-${key}`}>
        {list.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </>
  )

  const total = CHARGES.reduce((s, c) => s + (Number(form[c.key]) || 0), 0)

  const save = () => {
    if (!form.procedure.trim()) return onToast(OT.procedureRequired, 'error')
    if (!form.surgeon.trim()) return onToast(OT.surgeonRequired, 'error')
    if (!form.room) return onToast(OT.roomRequired, 'error')

    const all = readList()
    const otNo = form.otNo || `${OT.otNoPrefix}-${new Date().getFullYear()}/${String(all.length + 1).padStart(4, '0')}`
    const record = { ...form, otNo, status: 'scheduled', total, ipdNo: patient.ipdNo, bedId: bed.id }
    try {
      localStorage.setItem(STORE, JSON.stringify([...all.filter((r) => r.otNo !== otNo), record]))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setForm(record)
    onToast(`${OT.saved} (${otNo})`)
  }

  const scheduled = form.status === 'scheduled'
  const chips = [
    [OT.chips.ipd, patient.ipdNo],
    [OT.chips.mr, patient.mrNo],
    [OT.chips.bed, bed.code],
    [OT.chips.ward, wardName],
    [OT.chips.consultant, patient.consultant],
  ]

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('scissors')}</span>
          <h3 className={styles.headTitle}>{OT.title}</h3>
          <button type="button" className={styles.closeBtn} aria-label={OT.close} onClick={onClose}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.scroll}>
          {/* ---------- Patient strip ---------- */}
          <div className={styles.strip}>
            <span className={styles.stripIcon}>{icon('user')}</span>
            <div className={styles.stripText}>
              <strong className={styles.stripName}>{patient.name}</strong>
              <div className={styles.chips}>
                {chips.map(([label, value]) => (
                  <span key={label} className={styles.chip}>
                    {`${label}: `}
                    <b>{value || OT.empty}</b>
                  </span>
                ))}
              </div>
            </div>
            <div className={styles.status}>
              <span className={styles.statusLabel}>{OT.statusLabel}</span>
              <span className={`${styles.badge} ${scheduled ? styles.badgeOk : ''}`}>{scheduled ? OT.scheduled : OT.draft}</span>
            </div>
          </div>

          <div className={styles.body}>
            <div className={styles.split}>
              {/* ---------- Left column ---------- */}
              <div className={styles.stack}>
                {card(
                  'calendar',
                  OT.bookingCard,
                  <div className={`${styles.grid} ${styles.cols4}`}>
                    {field(OT.otNo, <input className={`${styles.input} ${styles.readonly}`} value={form.otNo} readOnly />)}
                    {field(OT.priority, select('priority', PRIORITIES))}
                    {field(OT.procType, select('procType', PROCEDURE_TYPES))}
                    {field(OT.plannedAt, <input type="datetime-local" className={styles.input} value={form.plannedAt} onChange={(e) => set('plannedAt', e.target.value)} />)}
                    {field(OT.procedure, lookup('procedure', PROCEDURES, OT.procedurePh), styles.span2)}
                    {field(OT.surgeon, lookup('surgeon', SURGEONS, OT.surgeonPh), styles.span2)}
                    {field(OT.anesthetist, lookup('anesthetist', ANESTHETISTS, OT.anesthetistPh), styles.span2)}
                    {field(OT.room, select('room', ROOMS, OT.roomPh))}
                    {field(OT.duration, select('duration', DURATIONS))}
                  </div>,
                )}
                {card(
                  'note',
                  OT.notesCard,
                  <div className={styles.grid}>
                    {NOTES.map((n) => (
                      <div key={n.key} className={styles.field}>
                        <span className={styles.label}>{n.label}</span>
                        <textarea className={`${styles.input} ${styles.textarea}`} value={form[n.key]} onChange={(e) => set(n.key, e.target.value)} />
                      </div>
                    ))}
                  </div>,
                )}
              </div>

              {/* ---------- Right column ---------- */}
              <div className={styles.stack}>
                {card(
                  'lungs',
                  OT.fitnessCard,
                  <div className={styles.grid}>
                    {field(OT.fitness, select('fitness', FITNESS))}
                    {field(OT.asa, select('asa', ASA, OT.selectPh))}
                    {field(OT.anesthesiaType, select('anesthesiaType', ANESTHESIA, OT.selectPh), styles.spanAll)}
                    {field(
                      OT.anesthesiaRemarks,
                      <input className={styles.input} value={form.anesthesiaRemarks} onChange={(e) => set('anesthesiaRemarks', e.target.value)} />,
                      styles.spanAll,
                    )}
                  </div>,
                )}
                {card(
                  'clipboard',
                  OT.checklistCard,
                  <div className={styles.checkGrid}>
                    {CHECKLIST.map((c) => {
                      const on = !!form.checks[c.key]
                      return (
                        <button
                          key={c.key}
                          type="button"
                          className={`${styles.checkTile} ${on ? styles.checkOn : ''}`}
                          onClick={() => setForm((f) => ({ ...f, checks: { ...f.checks, [c.key]: !on } }))}
                        >
                          <span className={styles.checkBox}>{on && icon('check', styles.iconSm)}</span>
                          <span className={styles.checkLabel}>{c.label}</span>
                        </button>
                      )
                    })}
                  </div>,
                )}
                {card(
                  'bill',
                  OT.billingCard,
                  <>
                    <div className={styles.grid}>
                      {CHARGES.map((c) => (
                        <div key={c.key} className={styles.field}>
                          <span className={styles.label}>{c.label}</span>
                          <input
                            className={`${styles.input} ${styles.num}`}
                            inputMode="decimal"
                            value={form[c.key]}
                            onChange={(e) => set(c.key, e.target.value.replace(/[^\d.]/g, ''))}
                          />
                        </div>
                      ))}
                    </div>
                    <div className={styles.totalBox}>
                      <span>{OT.total}</span>
                      <strong>{total.toFixed(2)}</strong>
                    </div>
                  </>,
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={onClose}>
            {OT.cancel}
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnGhost}`}
            onClick={() => {
              setForm(blank())
              onToast(OT.cleared, 'info')
            }}
          >
            {icon('reset')}
            {OT.clear}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
            {icon('save')}
            {OT.save}
          </button>
        </div>
        <div className={styles.brand}>{OT.brand}</div>
      </div>
    </div>
  )
}

export default WardOtProcedure
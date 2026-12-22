import { useState } from 'react'
import styles from './RoomAdjustment.module.css'
import { PAGE, COUNTERS, ECG, FORM, BEDS_TABLE, SEARCH, TYPES, DIALOG, STORE, PATIENTS, ICONS } from './RoomAdjustmentData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => isoOf(new Date())

/* Bed date moved back by the adjustment days, shown like "10/23/2026 2:10:00 AM" */
const bedDate = (value, days) => {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number)
  const [h, min] = value.slice(11, 16).split(':').map(Number)
  const date = new Date(y, m - 1, d - days)
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()} ${h % 12 || 12}:${pad(min)}:00 ${h < 12 ? 'AM' : 'PM'}`
}

/* Saved adjustments: { "I-2026/000008": [0, 2], ... } (one number per bed row) */
const readSaved = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const field = (label, control) => (
  <div className={styles.field}>
    <span className={styles.label}>{label}</span>
    {control}
  </div>
)

/* Room Adjustment (Wards > I.P.D Services > Room Adjustment) */
const RoomAdjustment = () => {
  const today = todayIso()
  const [saved, setSaved] = useState(readSaved)
  const [patient, setPatient] = useState(null)
  const [adjust, setAdjust] = useState([])
  const [search, setSearch] = useState(null)
  const [dialog, setDialog] = useState(false)

  /* Header counters: adjustments saved (by patient admission date) */
  const savedList = PATIENTS.filter((p) => saved[p.ipdNo])
  const counts = {
    today: savedList.filter((p) => p.admitted === today).length,
    month: savedList.filter((p) => p.admitted.slice(0, 7) === today.slice(0, 7)).length,
    year: savedList.filter((p) => p.admitted.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Select I.P.D No list ---------- */
  const q = search ? search.query.trim().toLowerCase() : ''
  const found = search
    ? PATIENTS.filter((p) => {
        if (p.type !== search.type) return false
        if (search.from && p.admitted < search.from) return false
        if (search.to && p.admitted > search.to) return false
        return !q || [p.ipdNo, p.mrNo, p.name].some((v) => v.toLowerCase().includes(q))
      })
    : []

  const pick = (p) => {
    setPatient(p)
    setAdjust(saved[p.ipdNo] || p.beds.map(() => 0))
    setSearch(null)
  }

  const step = (i, by) => setAdjust((list) => list.map((v, idx) => (idx === i ? v + by : v)))

  const save = () => {
    const next = { ...saved, [patient.ipdNo]: adjust }
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setSaved(next)
    setDialog(true)
  }

  const clear = () => {
    setPatient(null)
    setAdjust([])
  }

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

      {/* ---------- Patient room details ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('bed')}</span>
          <h2 className={styles.cardTitle}>{FORM.title}</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.patientGrid}>
            {field(FORM.name, <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.name : ''} readOnly />)}
            {field(FORM.relative, <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.relative : ''} readOnly />)}
            {field(FORM.mr, <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.mrNo : ''} readOnly />)}
            {field(
              FORM.ipd,
              <div className={styles.ipdBox}>
                <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.ipdNo : ''} readOnly />
                <button
                  type="button"
                  className={styles.searchBtn}
                  aria-label={SEARCH.title}
                  title={SEARCH.title}
                  onClick={() => setSearch({ type: 'ipd', from: today, to: today, query: '' })}
                >
                  {icon('search')}
                </button>
              </div>,
            )}
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {BEDS_TABLE.columns.map((c, i) => (
                    <th key={c} className={`${styles.th} ${i >= 6 ? styles.center : ''}`}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!patient ? (
                  <tr>
                    <td colSpan={BEDS_TABLE.columns.length} className={styles.emptyCell}>{BEDS_TABLE.empty}</td>
                  </tr>
                ) : (
                  patient.beds.map((b, i) => (
                    <tr key={`${b.bed}-${i}`} className={styles.tr}>
                      <td className={styles.td}>{i + 1}</td>
                      <td className={styles.td}>{b.floor}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{bedDate(b.date, adjust[i] || 0)}</td>
                      <td className={styles.td}>{b.ward}</td>
                      <td className={styles.td}>{b.subWard}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{b.bed}</td>
                      <td className={`${styles.td} ${styles.center}`}>{b.assigned ? BEDS_TABLE.yes : BEDS_TABLE.no}</td>
                      <td className={styles.td}>
                        <div className={styles.stepper}>
                          <button type="button" className={`${styles.stepBtn} ${styles.stepMinus}`} aria-label={BEDS_TABLE.minus} onClick={() => step(i, -1)}>
                            {icon('minus', styles.iconSm)}
                          </button>
                          <span className={styles.stepValue}>{adjust[i] > 0 ? `+${adjust[i]}` : adjust[i] || 0}</span>
                          <button type="button" className={`${styles.stepBtn} ${styles.stepPlus}`} aria-label={BEDS_TABLE.plus} onClick={() => step(i, 1)}>
                            {icon('plus', styles.iconSm)}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.footBtns}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={!patient} onClick={save}>
              {icon('save')}
              {FORM.save}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={clear}>
              {icon('reset')}
              {FORM.clear}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Select I.P.D No popup ---------- */}
      {search && (
        <div className={styles.overlay} onClick={() => setSearch(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('search')}</span>
                {SEARCH.title}
              </h3>
              <button type="button" className={styles.closeBtn} aria-label={SEARCH.close} onClick={() => setSearch(null)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              {field(
                SEARCH.category,
                <div className={styles.segment}>
                  {TYPES.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      className={`${styles.segBtn} ${search.type === t.key ? styles.segOn : ''}`}
                      onClick={() => setSearch((s) => ({ ...s, type: t.key }))}
                    >
                      {icon(t.icon, styles.iconSm)}
                      {t.label}
                    </button>
                  ))}
                </div>,
              )}
              <div className={styles.filterGrid}>
                {field(SEARCH.from, <input type="date" className={styles.input} value={search.from} onChange={(e) => setSearch((s) => ({ ...s, from: e.target.value }))} />)}
                {field(SEARCH.to, <input type="date" className={styles.input} value={search.to} onChange={(e) => setSearch((s) => ({ ...s, to: e.target.value }))} />)}
                {field(
                  SEARCH.search,
                  <input className={styles.input} autoFocus value={search.query} placeholder={SEARCH.searchPh} onChange={(e) => setSearch((s) => ({ ...s, query: e.target.value }))} />,
                )}
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {found.length === 0 ? (
                      <tr>
                        <td colSpan={SEARCH.columns.length} className={styles.emptyCell}>{SEARCH.empty}</td>
                      </tr>
                    ) : (
                      found.map((p) => (
                        <tr key={p.ipdNo} className={styles.tr}>
                          <td className={styles.td}>
                            <button type="button" className={styles.selectBtn} onClick={() => pick(p)}>
                              {SEARCH.select}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.ipdNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                          <td className={styles.td}>{p.relative}</td>
                          <td className={styles.td}>{p.age}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                          <td className={styles.td}>{p.panel}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className={styles.modalFoot}>{SEARCH.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Saved message ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setDialog(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.dialogIcon} ${styles.dialogOk}`}>{icon('check', styles.dialogSvg)}</span>
            <p className={styles.dialogText}>{DIALOG.saved}</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} autoFocus onClick={() => setDialog(false)}>
              {DIALOG.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RoomAdjustment
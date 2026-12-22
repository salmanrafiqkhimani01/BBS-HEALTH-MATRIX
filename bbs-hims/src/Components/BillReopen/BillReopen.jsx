import { useState } from 'react'
import styles from './BillReopen.module.css'
import { PAGE, COUNTERS, ECG, FILTERS, TYPES, TABLE, POPUP, DIALOG, MONTHS, STORE, PATIENTS, ICONS } from './BillReopenData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* "2026-10-01 15:07" -> "01-Oct-2026 03:07 PM" */
const showDateTime = (value) => {
  if (!value) return ''
  const [y, m, d] = value.slice(0, 10).split('-')
  const [h, min] = value.slice(11, 16).split(':').map(Number)
  return `${d}-${MONTHS[Number(m) - 1]}-${y} ${pad(h % 12 || 12)}:${pad(min)} ${h < 12 ? 'AM' : 'PM'}`
}

/* IPD rows already un-discharged from this page (kept in the browser) */
const readDone = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* One read-only field of the popup */
const show = (label, value) => (
  <div key={label} className={styles.field}>
    <span className={styles.label}>{label}</span>
    <div className={styles.readOnly}>{value}</div>
  </div>
)

/* Un-Discharge Patient (Wards > I.P.D Services > Bill Reopen) */
const BillReopen = () => {
  const today = todayIso()
  const [type, setType] = useState('all')
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState(readDone)
  const [open, setOpen] = useState(null)
  const [dialog, setDialog] = useState(null)

  const list = PATIENTS.filter((p) => !done.includes(p.id))

  /* Header counters: discharged patients still in the list (by discharge date) */
  const counts = {
    today: list.filter((p) => p.discharge.slice(0, 10) === today).length,
    month: list.filter((p) => p.discharge.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((p) => p.discharge.slice(0, 4) === today.slice(0, 4)).length,
  }

  const q = query.trim().toLowerCase()
  const rows = list.filter((p) => {
    const day = p.discharge.slice(0, 10)
    if (type !== 'all' && p.type !== type) return false
    if (from && day < from) return false
    if (to && day > to) return false
    return !q || [p.mrNo, p.ipdNo, p.billNo, p.patient].some((v) => v.toLowerCase().includes(q))
  })

  const patient = open ? PATIENTS.find((p) => p.id === open) : null

  /* "Yes, Un-Discharge": remove the row and show the success message */
  const unDischarge = () => {
    const next = [...done, open]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setDone(next)
    setOpen(null)
    setDialog('success')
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

      {/* ---------- Search filters ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('filter')}</span>
          <h2 className={styles.cardTitle}>{FILTERS.title}</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.field}>
            <span className={styles.label}>{FILTERS.type}</span>
            <div className={styles.segment}>
              {TYPES.map((t) => (
                <button key={t.key} type="button" className={`${styles.segBtn} ${type === t.key ? styles.segOn : ''}`} onClick={() => setType(t.key)}>
                  {icon(t.icon, styles.iconSm)}
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.filterGrid}>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.from}</span>
              <input type="date" className={styles.input} value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.to}</span>
              <input type="date" className={styles.input} value={to} onChange={(e) => setTo(e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.search}</span>
              <input className={styles.input} value={query} placeholder={FILTERS.searchPh} onChange={(e) => setQuery(e.target.value)} />
            </label>
          </div>
        </div>
      </section>

      {/* ---------- Un-discharged patients ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('list')}</span>
          <h2 className={styles.cardTitle}>{TABLE.title}</h2>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.emptyCell}>{TABLE.empty}</td>
                </tr>
              ) : (
                rows.map((p) => (
                  <tr key={p.id} className={`${styles.tr} ${picked === p.id ? styles.trOn : ''}`} onClick={() => setPicked(p.id)}>
                    <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{p.ipdNo}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{p.billNo}</td>
                    <td className={styles.td}>{showDateTime(p.admission)}</td>
                    <td className={styles.td}>{showDateTime(p.discharge)}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{p.patient}</td>
                    <td className={styles.td}>{p.ward}</td>
                    <td className={styles.td}>{p.floor}</td>
                    <td className={styles.td}>{p.subWard}</td>
                    <td className={styles.td}>{p.panel}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{p.bed}</td>
                    <td className={styles.td}>
                      <button
                        type="button"
                        className={styles.unDisBtn}
                        onClick={(e) => {
                          e.stopPropagation()
                          setPicked(p.id)
                          setOpen(p.id)
                        }}
                      >
                        {TABLE.unDis}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Un-Discharge Patient popup ---------- */}
      {patient && (
        <div className={styles.overlay} onClick={() => setOpen(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('bed')}</span>
                {POPUP.title}
              </h3>
              <button type="button" className={styles.closeBtn} aria-label={POPUP.close} onClick={() => setOpen(null)}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <section className={styles.box}>
                <div className={styles.boxHead}>
                  <span className={styles.boxIcon}>{icon('idCard', styles.iconSm)}</span>
                  <h4 className={styles.boxTitle}>{POPUP.summary}</h4>
                </div>
                <div className={`${styles.boxBody} ${styles.grid5}`}>
                  {show(POPUP.ipd, patient.ipdNo)}
                  {show(POPUP.mr, patient.mrNo)}
                  {show(POPUP.wardFloor, `${patient.ward} / ${patient.floor}`.toUpperCase())}
                  {show(POPUP.bed, patient.bed)}
                  <div className={styles.field}>
                    <span className={styles.label}>{POPUP.status}</span>
                    <span className={styles.statusPill}>
                      {icon('checkCircle', styles.iconSm)}
                      {POPUP.discharged}
                    </span>
                  </div>
                </div>
              </section>

              <div className={styles.cols}>
                <section className={styles.box}>
                  <div className={styles.boxHead}>
                    <span className={styles.boxIcon}>{icon('user', styles.iconSm)}</span>
                    <h4 className={styles.boxTitle}>{POPUP.patientInfo}</h4>
                  </div>
                  <div className={`${styles.boxBody} ${styles.grid1}`}>
                    {show(POPUP.name, patient.patient)}
                    {show(POPUP.father, `${patient.relation} ${patient.relative}`)}
                    {show(POPUP.panel, patient.panel)}
                    {show(POPUP.admission, showDateTime(patient.admission))}
                  </div>
                </section>

                <section className={styles.box}>
                  <div className={styles.boxHead}>
                    <span className={styles.boxIcon}>{icon('hospital', styles.iconSm)}</span>
                    <h4 className={styles.boxTitle}>{POPUP.wardInfo}</h4>
                  </div>
                  <div className={`${styles.boxBody} ${styles.grid2}`}>
                    {show(POPUP.billNo, patient.billNo)}
                    {show(POPUP.dischargeDate, showDateTime(patient.discharge))}
                    {show(POPUP.ward, patient.ward)}
                    {show(POPUP.floor, patient.floor)}
                    {show(POPUP.subWard, patient.subWard)}
                    {show(POPUP.bed, patient.bed)}
                    {show(POPUP.bedStatus, patient.bedStatus)}
                  </div>
                </section>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setOpen(null)}>
                {icon('close')}
                {POPUP.closeBtn}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setOpen(patient.id)}>
                {icon('refresh')}
                {POPUP.refresh}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setDialog('confirm')}>
                {icon('upload')}
                {POPUP.save}
              </button>
            </div>
            <div className={styles.modalFoot}>{POPUP.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Confirm / success dialog ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.dialogIcon} ${dialog === 'success' ? styles.dialogOk : ''}`}>
              {icon(dialog === 'success' ? 'check' : 'question', styles.dialogSvg)}
            </span>
            {dialog === 'confirm' && patient ? (
              <>
                <h3 className={styles.dialogTitle}>{DIALOG.confirmTitle}</h3>
                <p className={styles.dialogText}>{DIALOG.confirmText.replace('{ipd}', patient.ipdNo).replace('{bed}', patient.bed)}</p>
                <div className={styles.dialogBtns}>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={() => {
                      setDialog(null)
                      unDischarge()
                    }}
                  >
                    {DIALOG.yes}
                  </button>
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setDialog(null)}>
                    {DIALOG.cancel}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className={styles.dialogTitle}>{DIALOG.successTitle}</h3>
                <p className={styles.dialogText}>{DIALOG.successText}</p>
                <div className={styles.dialogBtns}>
                  <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} autoFocus onClick={() => setDialog(null)}>
                    {DIALOG.ok}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default BillReopen
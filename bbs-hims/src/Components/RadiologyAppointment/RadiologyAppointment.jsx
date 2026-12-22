import { useState } from 'react'
import styles from './RadiologyAppointment.module.css'
import { PAGE, COUNTERS, TYPES, FILTERS, TABLE, MONTHS, HISTORY_MODAL, DIALOG_TEXT, RECORDS, ICONS } from './RadiologyAppointmentData'

const RadiologyAppointment = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [type, setType] = useState(TYPES[0].key)
  const [from, setFrom] = useState(todayIso())
  const [to, setTo] = useState(todayIso())
  const [search, setSearch] = useState('')
  const [records, setRecords] = useState(RECORDS)
  const [histories, setHistories] = useState({})
  const [historyRow, setHistoryRow] = useState(null)
  const [historyText, setHistoryText] = useState('')
  const [dialog, setDialog] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  /* 22-Sep-2026 05:01 PM like the old site (blank when no time is saved) */
  const dateTime = (r) => {
    if (!r.time) return ''
    const [y, m, d] = r.date.split('-')
    const [h, min] = r.time.split(':').map(Number)
    const hour = h % 12 || 12
    return `${d}-${MONTHS[m - 1]}-${y} ${pad(hour)}:${pad(min)} ${h < 12 ? 'AM' : 'PM'}`
  }

  const typeInfo = TYPES.find((t) => t.key === type)
  const ofType = records.filter((r) => r.type === type)

  const text = search.trim().toLowerCase()
  const rows = ofType.filter((r) => {
    const inRange = (!from || r.date >= from) && (!to || r.date <= to)
    const matches = !text || [r.name, r.mrNo, r.patientNo, r.service, r.relative].some((v) => v.toLowerCase().includes(text))
    return inRange && matches
  })

  const today = todayIso()
  const counts = {
    today: ofType.filter((r) => r.date === today).length,
    month: ofType.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: ofType.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- History popup ---------- */
  const openHistory = (r) => {
    setHistoryRow(r)
    setHistoryText(histories[r.id] || '')
  }

  const closeHistory = () => {
    setHistoryRow(null)
    setHistoryText('')
  }

  const submitHistory = () => {
    if (!historyText.trim()) {
      setDialog({ kind: 'warn', title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.requiredMsg })
      return
    }
    setHistories((prev) => ({ ...prev, [historyRow.id]: historyText.trim() }))
    closeHistory()
    setDialog({ kind: 'ok', title: DIALOG_TEXT.savedTitle, msg: DIALOG_TEXT.savedMsg })
  }

  /* ---------- Approve ---------- */
  const askApprove = (r) =>
    setDialog({ kind: 'confirm', row: r, title: DIALOG_TEXT.confirmTitle, msg: DIALOG_TEXT.confirmMsg.replace('{no}', r.patientNo) })

  const approve = () => {
    const row = dialog.row
    setRecords((prev) => prev.filter((r) => r.id !== row.id))
    setDialog({ kind: 'ok', title: DIALOG_TEXT.approvedTitle, msg: DIALOG_TEXT.approvedMsg })
  }

  /* ---------- Table cells ---------- */
  const cell = (c, r) => {
    if (c.key === 'action') {
      return (
        <button type="button" className={styles.approveBtn} onClick={() => askApprove(r)}>
          {icon('check')}
          {TABLE.approve}
        </button>
      )
    }
    if (c.key === 'history') {
      return (
        <button type="button" className={`${styles.historyBtn} ${histories[r.id] ? styles.historySaved : ''}`} onClick={() => openHistory(r)}>
          {TABLE.history}
        </button>
      )
    }
    if (c.pill) return <span className={styles.pill}>{r.service}</span>
    if (c.key === 'dateTime') return dateTime(r)
    return r[c.key] || '-'
  }

  const cellClass = (c) => {
    if (c.mono) return `${styles.td} ${styles.mono}`
    if (c.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  const dialogIcon = { ok: icon('check', styles.dialogCheck), warn: '!', confirm: '?' }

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

      {/* ---------- O.P.D / I.P.D + dates + search ---------- */}
      <section className={styles.card}>
        <div className={styles.filters}>
          <div className={styles.types}>
            {TYPES.map((t) => (
              <button key={t.key} type="button" className={`${styles.typeBtn} ${type === t.key ? styles.typeActive : ''}`} onClick={() => setType(t.key)}>
                {icon(t.icon)}
                {t.label}
              </button>
            ))}
          </div>

          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.from}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.to}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>

          <label className={`${styles.field} ${styles.searchField}`}>
            <span className={styles.label}>{FILTERS.search}</span>
            <span className={styles.searchWrap}>
              {icon('search', styles.searchIcon)}
              <input className={`${styles.input} ${styles.searchInput}`} type="text" value={search} placeholder={FILTERS.searchHint} onChange={(e) => setSearch(e.target.value)} />
            </span>
          </label>
        </div>
      </section>

      {/* ---------- Appointment list ---------- */}
      <section className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c.key} className={styles.th}>{c.key === 'patientNo' ? typeInfo.noLabel : c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.empty}>{TABLE.empty}</td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={styles.row}>
                    {TABLE.columns.map((c) => (
                      <td key={c.key} className={cellClass(c)}>{cell(c, r)}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Patient History popup ---------- */}
      {historyRow && (
        <div className={styles.overlay} onClick={closeHistory}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>
                {icon('history', styles.barIcon)}
                {HISTORY_MODAL.title}
              </h3>
              <button type="button" className={styles.closeBtn} aria-label={HISTORY_MODAL.close} onClick={closeHistory}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <label className={styles.field}>
                <span className={styles.label}>{HISTORY_MODAL.patientNo}</span>
                <input className={`${styles.input} ${styles.inputMono} ${styles.readOnly}`} value={historyRow.patientNo} readOnly />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{HISTORY_MODAL.history}</span>
                <textarea className={`${styles.input} ${styles.textarea}`} value={historyText} placeholder={HISTORY_MODAL.placeholder} rows={4} autoFocus onChange={(e) => setHistoryText(e.target.value)} />
              </label>
            </div>

            <div className={styles.modalFoot}>
              <button type="button" className={styles.ghostBtn} onClick={closeHistory}>{HISTORY_MODAL.close}</button>
              <button type="button" className={styles.primaryBtn} onClick={submitHistory}>
                {icon('send')}
                {HISTORY_MODAL.submit}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Message box ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${styles[`dialog_${dialog.kind}`]}`}>{dialogIcon[dialog.kind]}</div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            {dialog.kind === 'confirm' ? (
              <div className={styles.dialogBtns}>
                <button type="button" className={styles.primaryBtn} onClick={approve}>{DIALOG_TEXT.yes}</button>
                <button type="button" className={styles.cancelBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.cancel}</button>
              </div>
            ) : (
              <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default RadiologyAppointment
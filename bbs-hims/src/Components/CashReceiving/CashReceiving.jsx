import { useEffect, useRef, useState } from 'react'
import styles from './CashReceiving.module.css'
import {
  PAGE,
  FORM_TEXT,
  RECEIVING_TYPES,
  BILL_TYPES,
  LOOKUP_TYPES,
  STATUSES,
  REFUND_STATUS,
  CASH_STATUS,
  AMOUNTS,
  BUTTONS,
  SERVICES,
  HISTORY,
  CURRENT_USER,
  POPUP,
  PATIENT_COLUMNS,
  BILL_COLUMNS,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  ICONS,
} from './CashReceivingData'

const CashReceiving = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const todayIso = toIso(new Date())

  const [patients, setPatients] = useState(PATIENTS)
  const [receiving, setReceiving] = useState(RECEIVING_TYPES[0].key)
  const [billType, setBillType] = useState(BILL_TYPES[RECEIVING_TYPES[0].key][0])
  const [lookup, setLookup] = useState(LOOKUP_TYPES[RECEIVING_TYPES[0].key][0].key)
  const [selectedId, setSelectedId] = useState(null)
  const [status, setStatus] = useState(STATUSES[0])
  const [refNo, setRefNo] = useState('')
  const [remarks, setRemarks] = useState('')
  const [discount, setDiscount] = useState('0')
  const [drOn, setDrOn] = useState(true)
  const [privateOn, setPrivateOn] = useState(true)
  const [received, setReceived] = useState('0')
  const [popup, setPopup] = useState('')
  const [popupFilters, setPopupFilters] = useState({ from: todayIso, to: todayIso, search: '' })
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState('')
  const [till, setTill] = useState(0)
  const [crSeq, setCrSeq] = useState(119)
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const formatDate = (iso) => {
    if (!iso) return '-'
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const money = (n) => (Number(n) || 0).toFixed(2)
  const sumOf = (list, key) => list.reduce((s, x) => s + (Number(x[key]) || 0), 0)

  const showToast = (text) => {
    clearTimeout(toastTimer.current)
    setToast(text)
    toastTimer.current = setTimeout(() => setToast(''), 2500)
  }

  const lookupList = LOOKUP_TYPES[receiving]
  const lookupDef = lookupList.find((l) => l.key === lookup) || lookupList[0]
  const patient = patients.find((p) => p.id === selectedId)
  const services = patient ? patient.services : []
  const history = patient ? [...patient.history].sort((a, b) => b.date.localeCompare(a.date)) : []

  /* ---------- Amounts ---------- */
  const total = sumOf(services, 'amount')
  const discountNum = Number(discount) || 0
  const net = Math.max(total - discountNum, 0)
  const drShare = drOn ? sumOf(services, 'drShare') : 0
  const privateShare = privateOn ? sumOf(services, 'privateShare') : 0
  const receivedNum = Number(received) || 0
  const rece = Math.min(receivedNum, net)
  const refund = Math.max(receivedNum - net, 0)

  /* ---------- Reset ---------- */
  const clearAmounts = () => {
    setStatus(STATUSES[0])
    setRefNo('')
    setRemarks('')
    setDiscount('0')
    setDrOn(true)
    setPrivateOn(true)
    setReceived('0')
  }

  const clearAll = () => {
    setSelectedId(null)
    clearAmounts()
  }

  const changeReceiving = (key) => {
    setReceiving(key)
    setBillType(BILL_TYPES[key][0])
    setLookup(LOOKUP_TYPES[key][0].key)
    clearAll()
  }

  const changeLookup = (key) => {
    setLookup(key)
    clearAll()
  }

  /* ---------- Search popups ---------- */
  const popupTitle = popup === 'bill' ? FORM_TEXT.billNo : lookupDef.field
  const popupColumns = popup === 'bill' ? BILL_COLUMNS : PATIENT_COLUMNS.map((c) => (c.key === 'no' ? { ...c, label: lookupDef.field } : c))

  const popupRows = patients.filter((p) => {
    if (popup === 'bill') {
      if (!p.billNo || !LOOKUP_TYPES[receiving].some((l) => l.key === p.lookup)) return false
    } else if (p.lookup !== lookupDef.key) {
      return false
    }
    if (popupFilters.from && p.date < popupFilters.from) return false
    if (popupFilters.to && p.date > popupFilters.to) return false
    const q = popupFilters.search.trim().toLowerCase()
    if (!q) return true
    return [p.no, p.billNo, p.mrNo, p.name, p.relationName, p.cnic, p.phone].some((v) => v.toLowerCase().includes(q))
  })

  const openPopup = (kind) => {
    setPopupFilters({ from: todayIso, to: todayIso, search: '' })
    setPopup(kind)
  }

  const handlePopupFilter = (e) => {
    const { name, value } = e.target
    setPopupFilters((prev) => ({ ...prev, [name]: value }))
  }

  const choosePatient = (p) => {
    if (p.lookup !== lookup) setLookup(p.lookup)
    setSelectedId(p.id)
    clearAmounts()
    setPopup('')
  }

  /* ---------- Save ---------- */
  const askSave = () => {
    if (!patient) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noPatient })
      return
    }
    if (receivedNum <= 0 && discountNum <= 0) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noAmount })
      return
    }
    setDialog({ kind: 'save' })
  }

  const confirmSave = () => {
    const isRefund = status === REFUND_STATUS
    const amount = isRefund ? receivedNum : rece
    const record = {
      mrNo: patient.mrNo,
      stat: status,
      pNo: patient.no,
      crNo: `CR-${String(crSeq).padStart(6, '0')}`,
      date: todayIso,
      type: billType,
      disc: discountNum,
      amount,
      user: CURRENT_USER,
    }
    setPatients((prev) => prev.map((p) => (p.id === patient.id ? { ...p, history: [...p.history, record] } : p)))
    if (status === CASH_STATUS) setTill((t) => t + amount)
    if (isRefund) setTill((t) => t - amount)
    setCrSeq((n) => n + 1)
    clearAmounts()
    setDialog(null)
    showToast(DIALOG_TEXT.savedToast)
  }

  /* ---------- Render helpers ---------- */
  const renderSegment = (list, value, onPick) => (
    <div className={`${styles.segment} ${styles[`seg${list.length}`]}`}>
      {list.map((t) => (
        <button
          key={t.key}
          type="button"
          className={`${styles.segBtn} ${value === t.key ? styles.segOn : ''}`}
          onClick={() => onPick(t.key)}
          aria-pressed={value === t.key}
        >
          {icon(t.icon, styles.segIcon)}
          {t.label}
        </button>
      ))}
    </div>
  )

  const renderLookup = (label, value, onSearch) => (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.lookup}>
        <input className={`${styles.input} ${styles.inputMono} ${styles.lookupInput}`} type="text" value={value} readOnly onClick={onSearch} aria-label={label} />
        <button type="button" className={styles.lookupBtn} onClick={onSearch} aria-label={`${FORM_TEXT.searchBtn} ${label}`} title={`${FORM_TEXT.searchBtn} ${label}`}>
          {icon('search', styles.iconSvg)}
        </button>
      </div>
    </div>
  )

  const renderAuto = (label, value, mono = true) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input className={`${styles.input} ${styles.inputAuto} ${mono ? styles.inputMono : ''}`} type="text" value={value} readOnly tabIndex={-1} />
    </label>
  )

  const renderShare = (label, on, setOn, value) => (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.shareBox}>
        <label className={`${styles.check} ${on ? styles.checkOn : ''}`}>
          <input type="checkbox" checked={on} onChange={() => setOn((v) => !v)} aria-label={label} />
          <span className={styles.checkBox}>{icon('check', styles.checkIcon)}</span>
        </label>
        <span className={styles.shareValue}>{value}</span>
      </div>
    </div>
  )

  const renderTable = (columns, rows, empty, renderCell, emptyCls = '') => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={`${styles.th} ${c.num ? styles.num : ''}`}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={`${styles.empty} ${emptyCls}`}>{empty}</td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={i} className={styles.row}>
                {columns.map((c) => (
                  <td key={c.key} className={`${styles.td} ${c.num ? styles.num : ''}`}>{renderCell(c, r)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )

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

        <div className={styles.till}>
          <span className={styles.tillLabel}>{PAGE.tillLabel}</span>
          <span className={`${styles.tillValue} ${till < 0 ? styles.tillMinus : ''}`}>{`${PAGE.currency} ${money(till)}`}</span>
        </div>
      </div>

      {/* ---------- Cash Received Form ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('cash', styles.cardIcon)}
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.layout}>
            {/* Left: form */}
            <div className={styles.formSide}>
              <div className={styles.grid2}>
                <div className={styles.field}>
                  <span className={styles.label}>{FORM_TEXT.receivingType}</span>
                  {renderSegment(RECEIVING_TYPES, receiving, changeReceiving)}
                </div>
                <label className={styles.field}>
                  <span className={styles.label}>{FORM_TEXT.billType}</span>
                  <select className={`${styles.input} ${styles.select}`} value={billType} onChange={(e) => setBillType(e.target.value)}>
                    {BILL_TYPES[receiving].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </label>

                <div className={`${styles.field} ${styles.full}`}>
                  <span className={styles.label}>{FORM_TEXT.lookupType}</span>
                  {renderSegment(lookupList, lookupDef.key, changeLookup)}
                </div>

                {renderLookup(lookupDef.field, patient ? patient.no : '', () => openPopup('patient'))}
                {receiving === 'ipd' ? renderLookup(FORM_TEXT.billNo, patient ? patient.billNo : '', () => openPopup('bill')) : <span />}

                {renderAuto(FORM_TEXT.mrNo, patient ? patient.mrNo : '')}
                {renderAuto(FORM_TEXT.name, patient ? patient.name : '', false)}

                <label className={styles.field}>
                  <span className={styles.label}>{FORM_TEXT.status}</span>
                  <select className={`${styles.input} ${styles.select}`} value={status} onChange={(e) => setStatus(e.target.value)}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{FORM_TEXT.refNo}</span>
                  <input className={styles.input} type="text" value={refNo} onChange={(e) => setRefNo(e.target.value)} placeholder={FORM_TEXT.refHint} />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>{FORM_TEXT.remarks}</span>
                  <textarea className={styles.textarea} value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} />
                </label>
              </div>

              <hr className={styles.divider} />

              <div className={styles.amountGrid}>
                <div className={styles.spanTotal}>{renderAuto(AMOUNTS.total, money(total))}</div>
                <label className={styles.field}>
                  <span className={styles.label}>{AMOUNTS.discount}</span>
                  <input className={`${styles.input} ${styles.inputMono} ${styles.numInput}`} type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
                </label>
                {renderShare(AMOUNTS.drShare, drOn, setDrOn, drShare)}
                {renderShare(AMOUNTS.privateShare, privateOn, setPrivateOn, privateShare)}
                <label className={styles.field}>
                  <span className={styles.label}>{AMOUNTS.received}</span>
                  <input className={`${styles.input} ${styles.inputMono} ${styles.numInput}`} type="number" min="0" value={received} onChange={(e) => setReceived(e.target.value)} />
                </label>

                <div className={styles.spanTotal}>{renderAuto(AMOUNTS.rece, money(rece))}</div>
                <div className={styles.spanTotal}>{renderAuto(AMOUNTS.refund, money(refund))}</div>
              </div>

              <div className={styles.actions}>
                <button type="button" className={styles.saveBtn} onClick={askSave}>
                  {icon('save')}
                  {BUTTONS.save}
                </button>
                <button type="button" className={styles.clearBtn} onClick={clearAll}>
                  {icon('eraser')}
                  {BUTTONS.clear}
                </button>
              </div>
            </div>

            {/* Right: services */}
            <section className={styles.subCard}>
              <div className={styles.subBar}>
                {icon('percent', styles.cardIcon)}
                <h3 className={styles.subTitle}>{SERVICES.title}</h3>
                <span className={styles.countBadge}>{services.length}</span>
              </div>
              {renderTable(SERVICES.columns, services, SERVICES.empty, (c, r) => (c.key === 'amount' || c.key === 'disc' ? money(r[c.key]) : r[c.key]))}
            </section>
          </div>

          {/* Payment History */}
          <section className={styles.subCard}>
            <div className={styles.subBar}>
              {icon('history', styles.cardIcon)}
              <h3 className={styles.subTitle}>{HISTORY.title}</h3>
            </div>
            {renderTable(
              HISTORY.columns,
              history,
              HISTORY.empty,
              (c, r) => {
                if (c.key === 'print') {
                  return (
                    <button type="button" className={styles.printBtn} onClick={() => window.print()} aria-label={BUTTONS.print} title={BUTTONS.print}>
                      {icon('print', styles.iconSvg)}
                    </button>
                  )
                }
                if (c.key === 'date') return formatDate(r.date)
                if (c.num) return money(r[c.key])
                return r[c.key]
              },
              styles.emptyAlert,
            )}
          </section>
        </div>
      </section>

      {/* ---------- Message (top right) ---------- */}
      {toast && (
        <div className={styles.toast} role="status">
          <span className={styles.toastIcon}>{icon('check', styles.iconSvg)}</span>
          {toast}
        </div>
      )}

      {/* ---------- Search popup (patient number / bill no) ---------- */}
      {popup && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true" aria-label={`${POPUP.searchPrefix} ${popupTitle}`}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{`${POPUP.searchPrefix} ${popupTitle}`}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setPopup('')} aria-label={POPUP.close}>
                {icon('close', styles.iconSvg)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalFilters}>
                <label className={styles.field}>
                  <span className={styles.label}>{POPUP.from}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={popupFilters.from} onChange={handlePopupFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{POPUP.to}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={popupFilters.to} onChange={handlePopupFilter} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{POPUP.search}</span>
                  <input className={styles.input} type="text" name="search" value={popupFilters.search} onChange={handlePopupFilter} />
                </label>
              </div>

              <div className={styles.modalTable}>
                {renderTable(popupColumns, popupRows, `${POPUP.emptyPrefix} ${popupTitle} ${POPUP.emptySuffix}`, (c, p) => {
                  if (c.key === 'action') {
                    return (
                      <button type="button" className={styles.selectBtn} onClick={() => choosePatient(p)} aria-label={POPUP.select}>
                        {icon('check', styles.iconSvg)}
                      </button>
                    )
                  }
                  if (c.key === 'date') return formatDate(p.date)
                  if (c.key === 'billTotal') return money(sumOf(p.services, 'amount'))
                  return p[c.key] || '-'
                })}
              </div>
            </div>

            <p className={styles.modalFoot}>{POPUP.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Required / Are you sure popup ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`}>
          <div className={styles.dialog} role="alertdialog" aria-modal="true">
            <div className={styles.alertBig}>!</div>
            <h3 className={styles.dialogTitle}>{dialog.kind === 'alert' ? DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}</h3>
            <p className={styles.dialogText}>{dialog.kind === 'alert' ? dialog.message : DIALOG_TEXT.saveMsg}</p>

            {dialog.kind !== 'alert' && (
              <div className={styles.dialogName}>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                <span className={styles.dialogNameValue}>{patient.name}</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              {dialog.kind === 'alert' ? (
                <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                  {DIALOG_TEXT.ok}
                </button>
              ) : (
                <>
                  <button type="button" className={styles.yesBtn} onClick={confirmSave}>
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

export default CashReceiving
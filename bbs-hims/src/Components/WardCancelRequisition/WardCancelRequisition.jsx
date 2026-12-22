import { useRef, useState } from 'react'
import styles from './WardCancelRequisition.module.css'
import { CANCEL, CATEGORIES, STATUSES, KIND_LABEL, STATS, ICONS } from './WardCancelRequisitionData'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "2026-10-26" + "14:20" -> "26-Oct-2026 14:20" */
const showDate = (iso, time) => {
  const [y, m, d] = iso.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}${time ? ` ${time}` : ''}`
}
const money = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* Quantity and rate of one requisition item (each type keeps them in a different field) */
const qtyRate = (kind, it) => {
  if (kind === 'medicine') return { qty: Number(it.qty) || 1, rate: Number(it.rate) || 0 }
  if (kind === 'blood') return { qty: Number(it.units) || 1, rate: Number(it.rate) || 0 }
  if (kind === 'lab') return { qty: 1, rate: Number(it.rate) || 0 }
  return { qty: Number(it.times) || 1, rate: Number(it.rate) || 0 }
}

/*
  bed      = the bed from Ward Management ({ id, ... })
  wardName = name of the ward
  patient  = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  reqs     = all saved requisitions (from the Requisition Center)
  onSave   = save the changed requisitions list
  onClose  = close the popup
  onToast  = show a message (msg, type)
*/
const WardCancelRequisition = ({ bed, wardName, patient, reqs, onSave, onClose, onToast }) => {
  const blankFilter = { reqNo: '', search: '', category: CATEGORIES[0], status: STATUSES[0] }
  const [filter, setFilter] = useState(blankFilter)
  const [applied, setApplied] = useState(blankFilter)
  const [picked, setPicked] = useState([])
  const [reason, setReason] = useState('')
  const [listening, setListening] = useState(false)
  const recognition = useRef(null)
  const reasonBox = useRef(null)
  const today = todayIso()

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

  /* One row per requisition item of this patient. key = "request index-item index" */
  const rows = reqs.flatMap((r, ri) =>
    r.ipdNo !== patient.ipdNo
      ? []
      : r.items.map((it, ii) => {
          const { qty, rate } = qtyRate(r.kind, it)
          return {
            key: `${ri}-${ii}`,
            date: showDate(r.savedOn, r.time),
            reqNo: r.reqNo || `${CANCEL.reqPrefix}-${String(ri + 1).padStart(4, '0')}`,
            category: KIND_LABEL[r.kind] || r.kind,
            code: it.code || '',
            name: it.name,
            qty,
            rate,
            amount: qty * rate,
            cancelled: !!it.cancelled,
            reason: it.cancelled ? it.cancelled.reason : '',
            locked: r.savedOn < today,
          }
        }),
  )

  /* Rows that match the loaded filters */
  const shown = rows.filter((r) => {
    const q = applied.reqNo.trim().toLowerCase()
    const s = applied.search.trim().toLowerCase()
    if (q && !`${r.reqNo} ${patient.ipdNo}`.toLowerCase().includes(q)) return false
    if (s && !`${r.name} ${r.code}`.toLowerCase().includes(s)) return false
    if (applied.category !== CATEGORIES[0] && r.category !== applied.category) return false
    if (applied.status === CANCEL.active && r.cancelled) return false
    if (applied.status === CANCEL.cancelled && !r.cancelled) return false
    return true
  })

  const values = {
    active: rows.filter((r) => !r.cancelled).length,
    selected: picked.length,
    locked: rows.filter((r) => r.locked && !r.cancelled).length,
    amount: rows.filter((r) => picked.includes(r.key)).reduce((s, r) => s + r.amount, 0),
  }

  const toggle = (key) => setPicked((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]))

  const save = () => {
    if (picked.length === 0) {
      onToast(CANCEL.selectOne, 'info')
      return
    }
    if (!reason.trim()) {
      onToast(CANCEL.reasonRequired, 'error')
      return
    }
    const next = reqs.map((r, ri) => ({
      ...r,
      items: r.items.map((it, ii) => (picked.includes(`${ri}-${ii}`) ? { ...it, cancelled: { reason: reason.trim(), on: today } } : it)),
    }))
    onSave(next)
    setPicked([])
    setReason('')
    onToast(CANCEL.saved)
  }

  /* ---------- Voice typing for the reason box ---------- */
  const stopMic = () => {
    if (recognition.current) recognition.current.stop()
  }

  const startMic = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      onToast(CANCEL.micNotSupported, 'error')
      return
    }
    const rec = new Speech()
    rec.lang = CANCEL.micLang
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      const said = Array.from(e.results)
        .slice(e.resultIndex)
        .map((x) => x[0].transcript)
        .join(' ')
        .trim()
      if (said) {
        const now = reasonBox.current ? reasonBox.current.value.trimEnd() : ''
        setReason(now ? `${now} ${said}` : said)
      }
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') onToast(CANCEL.micBlocked, 'error')
    }
    rec.onend = () => {
      setListening(false)
      recognition.current = null
    }
    recognition.current = rec
    rec.start()
    setListening(true)
    onToast(CANCEL.micOn)
  }

  const closeAll = () => {
    stopMic()
    onClose()
  }

  const select = (key, options) => (
    <select className={styles.input} value={filter[key]} onChange={(e) => setFilter((f) => ({ ...f, [key]: e.target.value }))}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  const chips = [
    [CANCEL.chips.ipd, patient.ipdNo],
    [CANCEL.chips.mr, patient.mrNo],
    [CANCEL.chips.bed, bed.id],
    [CANCEL.chips.ward, wardName],
    [CANCEL.chips.consultant, patient.consultant],
  ]

  return (
    <div className={styles.overlay} onClick={closeAll}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('ban')}</span>
          <div className={styles.headText}>
            <h3 className={styles.headTitle}>{CANCEL.title}</h3>
            <span className={styles.headSub}>{CANCEL.subtitle}</span>
          </div>
          <button type="button" className={styles.closeBtn} aria-label={CANCEL.close} onClick={closeAll}>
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
                    <b>{value || CANCEL.empty2}</b>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.body}>
            {/* ---------- Stat cards ---------- */}
            <div className={styles.statGrid}>
              {STATS.map((s) => (
                <div key={s.key} className={styles.stat}>
                  <span className={styles.statIcon}>{icon(s.icon)}</span>
                  <div className={styles.statText}>
                    <span className={styles.statLabel}>{s.label}</span>
                    <strong className={styles.statValue}>{s.money ? money(values[s.key]) : values[s.key]}</strong>
                  </div>
                </div>
              ))}
            </div>

            {/* ---------- Filters ---------- */}
            {card(
              'filter',
              CANCEL.filtersCard,
              <div className={styles.filters}>
                <div className={styles.field}>
                  <span className={styles.label}>{CANCEL.reqNo}</span>
                  <input className={styles.input} value={filter.reqNo} onChange={(e) => setFilter((f) => ({ ...f, reqNo: e.target.value }))} />
                </div>
                <div className={styles.field}>
                  <span className={styles.label}>{CANCEL.search}</span>
                  <input className={styles.input} value={filter.search} placeholder={CANCEL.searchPh} onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))} />
                </div>
                <div className={styles.field}>
                  <span className={styles.label}>{CANCEL.category}</span>
                  {select('category', CATEGORIES)}
                </div>
                <div className={styles.field}>
                  <span className={styles.label}>{CANCEL.status}</span>
                  {select('status', STATUSES)}
                </div>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnNavy}`}
                  onClick={() => {
                    setApplied(filter)
                    setPicked([])
                    onToast(CANCEL.loaded, 'info')
                  }}
                >
                  {icon('search')}
                  {CANCEL.load}
                </button>
              </div>,
            )}

            {/* ---------- Requests table ---------- */}
            {card(
              'list',
              CANCEL.listCard,
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {CANCEL.columns.map((c, i) => (
                        <th key={c} className={`${styles.th} ${i >= 6 && i <= 8 ? styles.num : ''}`}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {shown.length === 0 ? (
                      <tr>
                        <td colSpan={CANCEL.columns.length} className={styles.emptyCell}>
                          <span className={styles.emptyText}>
                            {icon('circleCheck', styles.iconSm)}
                            {CANCEL.empty}
                          </span>
                        </td>
                      </tr>
                    ) : (
                      shown.map((r) => (
                        <tr key={r.key} className={r.cancelled ? styles.rowCancelled : ''}>
                          <td className={styles.td}>
                            {r.locked && !r.cancelled ? (
                              <span className={styles.lock} title={CANCEL.protectedTip}>{icon('lock', styles.iconSm)}</span>
                            ) : (
                              <input type="checkbox" className={styles.tick} disabled={r.cancelled} checked={picked.includes(r.key)} onChange={() => toggle(r.key)} />
                            )}
                          </td>
                          <td className={styles.td}>{r.date}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{r.reqNo}</td>
                          <td className={styles.td}>{r.category}</td>
                          <td className={styles.td}>{r.code || CANCEL.empty2}</td>
                          <td className={`${styles.td} ${styles.wrap}`}>{r.name}</td>
                          <td className={`${styles.td} ${styles.num}`}>{r.qty}</td>
                          <td className={`${styles.td} ${styles.num}`}>{money(r.rate)}</td>
                          <td className={`${styles.td} ${styles.num}`}>{money(r.amount)}</td>
                          <td className={styles.td}>
                            <span className={r.cancelled ? styles.statusCancelled : styles.statusActive}>{r.cancelled ? CANCEL.cancelled : CANCEL.active}</span>
                          </td>
                          <td className={`${styles.td} ${styles.wrap} ${styles.reason}`}>{r.reason || CANCEL.empty2}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>,
            )}

            {/* ---------- Reason ---------- */}
            {card(
              'chat',
              CANCEL.detailsCard,
              <div className={styles.field}>
                <span className={styles.label}>{CANCEL.reason}</span>
                <div className={styles.micWrap}>
                  <textarea
                    ref={reasonBox}
                    className={`${styles.input} ${styles.textarea}`}
                    value={reason}
                    placeholder={CANCEL.reasonPh}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  <button
                    type="button"
                    className={`${styles.micBtn} ${listening ? styles.micOn : ''}`}
                    aria-label={listening ? CANCEL.micStop : CANCEL.micStart}
                    title={listening ? CANCEL.micStop : CANCEL.micStart}
                    onClick={listening ? stopMic : startMic}
                  >
                    {listening ? <span className={styles.stopSquare} /> : icon('mic')}
                  </button>
                </div>
              </div>,
            )}
          </div>
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={closeAll}>
            {icon('close')}
            {CANCEL.close}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
            {icon('save')}
            {CANCEL.save}
          </button>
        </div>
        <div className={styles.brand}>{CANCEL.brand}</div>
      </div>
    </div>
  )
}

export default WardCancelRequisition
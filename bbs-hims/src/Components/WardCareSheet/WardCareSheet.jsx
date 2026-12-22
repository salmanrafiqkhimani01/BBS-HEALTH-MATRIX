import { useState } from 'react'
import styles from './WardCareSheet.module.css'
import {
  CARE, SHIFTS, CONDITIONS, CONSCIOUS, PAIN, MOBILITY, DIET, MED_STATUS, ORDER_CHECKS, IO_FIELDS, DISCHARGE_CHECKS, STORE, ICONS,
} from './WardCareSheetData'

/* "2026-10-26T13:38" (local time) for the date/time boxes */
const localNow = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "2026-10-26T13:38" -> "26-Oct-2026 13:38" */
const showDateTime = (v) => {
  if (!v) return CARE.empty
  const [date, time = ''] = v.split('T')
  const [y, m, d] = date.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y} ${time.slice(0, 5)}`
}

/* Saved care sheets from the browser (empty list if missing or blocked) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const blank = () => ({
  careDate: localNow(),
  shift: SHIFTS[0],
  nurse: '',
  condition: CONDITIONS[0],
  conscious: CONSCIOUS[0],
  pain: PAIN[0],
  mobility: MOBILITY[0],
  diet: DIET[0],
  remarks: '',
  checks: {},
  medStatus: MED_STATUS[0],
  medTime: localNow(),
  orderRemarks: '',
  io: { oral: '0', iv: '0', urine: '0', other: '0' },
  discharge: {},
})

/*
  bed      = the bed from Ward Management ({ id, ... })
  wardName = name of the ward
  patient  = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  onClose  = close the popup
  onToast  = show a message (msg, type)
*/
const WardCareSheet = ({ bed, wardName, patient, onClose, onToast }) => {
  const [form, setForm] = useState(blank)
  const [list, setList] = useState(readList)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const toggle = (group, key) => setForm((f) => ({ ...f, [group]: { ...f[group], [key]: !f[group][key] } }))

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

  const select = (key, options) => (
    <select className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  const checkTile = (group, item) => {
    const on = !!form[group][item.key]
    return (
      <button key={item.key} type="button" className={`${styles.checkTile} ${on ? styles.checkOn : ''}`} onClick={() => toggle(group, item.key)}>
        <span className={styles.checkBox}>{on && icon('check', styles.iconSm)}</span>
        <span className={styles.checkLabel}>{item.label}</span>
      </button>
    )
  }

  /* Balance = intake - output */
  const balance = IO_FIELDS.reduce((sum, f) => sum + (f.side === 'in' ? 1 : -1) * (Number(form.io[f.key]) || 0), 0)

  const save = () => {
    if (!form.nurse.trim()) {
      onToast(CARE.nurseRequired, 'error')
      return
    }
    const next = [...readList(), { ...form, balance, ipdNo: patient.ipdNo, bedId: bed.id }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    setForm(blank())
    onToast(CARE.saved)
  }

  /* Newest entry first */
  const history = list.filter((r) => r.ipdNo === patient.ipdNo).reverse()

  const chips = [
    [CARE.chips.ipd, patient.ipdNo],
    [CARE.chips.mr, patient.mrNo],
    [CARE.chips.bed, bed.id],
    [CARE.chips.ward, wardName],
    [CARE.chips.consultant, patient.consultant],
  ]

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('clipboard')}</span>
          <h3 className={styles.headTitle}>{CARE.title}</h3>
          <button type="button" className={styles.closeBtn} aria-label={CARE.close} onClick={onClose}>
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
                    <b>{value || CARE.empty}</b>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.body}>
            {card(
              'clock',
              CARE.shiftCard,
              <div className={`${styles.grid} ${styles.cols3}`}>
                {field(CARE.careDate, <input type="datetime-local" className={styles.input} value={form.careDate} onChange={(e) => set('careDate', e.target.value)} />)}
                {field(CARE.shift, select('shift', SHIFTS))}
                {field(CARE.nurse, <input className={styles.input} value={form.nurse} placeholder={CARE.nursePh} onChange={(e) => set('nurse', e.target.value)} />)}
              </div>,
            )}

            <div className={styles.split}>
              {card(
                'nurse',
                CARE.assessCard,
                <div className={styles.grid}>
                  {field(CARE.condition, select('condition', CONDITIONS))}
                  {field(CARE.conscious, select('conscious', CONSCIOUS))}
                  {field(CARE.pain, select('pain', PAIN))}
                  {field(CARE.mobility, select('mobility', MOBILITY))}
                  {field(CARE.diet, select('diet', DIET), styles.spanAll)}
                  {field(
                    CARE.remarks,
                    <textarea className={`${styles.input} ${styles.textarea}`} value={form.remarks} placeholder={CARE.remarksPh} onChange={(e) => set('remarks', e.target.value)} />,
                    styles.spanAll,
                  )}
                </div>,
              )}

              {card(
                'list',
                CARE.ordersCard,
                <>
                  <div className={styles.checkGrid}>{ORDER_CHECKS.map((c) => checkTile('checks', c))}</div>
                  <div className={styles.grid}>
                    {field(CARE.medStatus, select('medStatus', MED_STATUS))}
                    {field(CARE.medTime, <input type="datetime-local" className={styles.input} value={form.medTime} onChange={(e) => set('medTime', e.target.value)} />)}
                    {field(
                      CARE.orderRemarks,
                      <textarea
                        className={`${styles.input} ${styles.textarea}`}
                        value={form.orderRemarks}
                        placeholder={CARE.orderRemarksPh}
                        onChange={(e) => set('orderRemarks', e.target.value)}
                      />,
                      styles.spanAll,
                    )}
                  </div>
                </>,
              )}
            </div>

            <div className={styles.split}>
              {card(
                'drop',
                CARE.ioCard,
                <>
                  <div className={`${styles.grid} ${styles.cols4}`}>
                    {IO_FIELDS.map((f) => (
                      <div key={f.key} className={styles.field}>
                        <span className={styles.label}>{f.label}</span>
                        <input
                          className={`${styles.input} ${styles.num}`}
                          inputMode="numeric"
                          value={form.io[f.key]}
                          onChange={(e) => setForm((s) => ({ ...s, io: { ...s.io, [f.key]: e.target.value.replace(/[^\d.]/g, '') } }))}
                        />
                      </div>
                    ))}
                  </div>
                  <div className={`${styles.balance} ${balance < 0 ? styles.balanceNeg : ''}`}>
                    <span>{CARE.balance}</span>
                    <strong>{`${balance} ${CARE.ml}`}</strong>
                  </div>
                </>,
              )}

              {card('exit', CARE.dischargeCard, <div className={styles.checkGrid}>{DISCHARGE_CHECKS.map((c) => checkTile('discharge', c))}</div>)}
            </div>

            {card(
              'history',
              CARE.historyCard,
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {CARE.historyCols.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={CARE.historyCols.length} className={styles.emptyCell}>{CARE.historyEmpty}</td>
                      </tr>
                    ) : (
                      history.map((r, i) => (
                        <tr key={i}>
                          <td className={styles.td}>{showDateTime(r.careDate)}</td>
                          <td className={styles.td}>{r.shift}</td>
                          <td className={styles.td}>{r.condition}</td>
                          <td className={styles.td}>{r.medStatus}</td>
                          <td className={`${styles.td} ${styles.num}`}>{`${r.balance} ${CARE.ml}`}</td>
                          <td className={styles.td}>{r.nurse}</td>
                          <td className={`${styles.td} ${styles.remarkCell}`} title={r.remarks}>{r.remarks || CARE.empty}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>,
            )}
          </div>
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnGhost}`}
            onClick={() => {
              setForm(blank())
              onToast(CARE.cleared, 'info')
            }}
          >
            {icon('reset')}
            {CARE.clear}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
            {icon('save')}
            {CARE.save}
          </button>
        </div>
        <div className={styles.brand}>{CARE.brand}</div>
      </div>
    </div>
  )
}

export default WardCareSheet
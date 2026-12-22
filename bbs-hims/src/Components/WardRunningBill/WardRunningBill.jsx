import styles from './WardRunningBill.module.css'
import { BILL, PAYMENTS, SAMPLE, ICONS } from './WardRunningBillData'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "2026-09-03T11:31" -> "03 Sep 2026 11:31" */
const showDateTime = (v) => {
  const [date, time = ''] = v.split('T')
  const [y, m, d] = date.split('-')
  return `${d} ${MONTHS[Number(m) - 1]} ${y} ${time.slice(0, 5)}`
}

/* 19000 -> "19,000.00" */
const money = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/* "Mr. UZAIR KHAN" -> "UZAIR KHAN" (the old site shows the name without the title) */
const plainName = (name) => name.replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, '')

/*
  bed      = the bed from Ward Management ({ id, code, ... })
  wardName = name of the ward
  patient  = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  onClose  = close the popup
*/
const WardRunningBill = ({ bed, wardName, patient, onClose }) => {
  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  const rows = (SAMPLE[patient.ipdNo] || []).map((r) => {
    const amount = r.qty * r.rate
    return { ...r, amount, net: amount - r.discount }
  })
  const sum = (key) => rows.reduce((s, r) => s + r[key], 0)
  const pay = PAYMENTS[patient.ipdNo] || { advance: 0, paid: 0, refund: 0 }

  const total = sum('amount')
  const discount = sum('discount')
  const net = sum('net')
  const balance = net - pay.advance - pay.paid

  const stats = [
    { label: BILL.stats.total, value: money(total), icon: 'bag' },
    { label: BILL.stats.discount, value: money(discount), icon: 'percent' },
    { label: BILL.stats.net, value: money(net), icon: 'receipt' },
    { label: BILL.stats.advance, value: money(pay.advance), icon: 'hand' },
    { label: BILL.stats.paid, value: money(pay.paid), icon: 'checkCircle' },
    { label: BILL.stats.balance, value: money(balance), icon: 'scale' },
    { label: BILL.stats.refund, value: money(pay.refund), icon: 'undo' },
    /* The patient is on one bed at a time */
    { label: BILL.stats.beds, value: 1, icon: 'bed' },
  ]

  const chips = [
    [BILL.chips.ipd, patient.ipdNo],
    [BILL.chips.mr, patient.mrNo],
    [BILL.chips.bed, bed.code],
    [BILL.chips.ward, wardName],
    [BILL.chips.consultant, patient.consultant],
  ]

  const c = BILL.cols

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('bill')}</span>
          <h3 className={styles.headTitle}>{BILL.title}</h3>
          <button type="button" className={styles.closeBtn} aria-label={BILL.close} onClick={onClose}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.scroll}>
          {/* ---------- Patient strip ---------- */}
          <div className={styles.strip}>
            <span className={styles.stripIcon}>{icon('user')}</span>
            <div className={styles.stripText}>
              <strong className={styles.stripName}>{plainName(patient.name)}</strong>
              <div className={styles.chips}>
                {chips.map(([label, value]) => (
                  <span key={label} className={styles.chip}>
                    {label}
                    <b>{value || BILL.dash}</b>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.body}>
            {/* ---------- 8 stat cards ---------- */}
            <div className={styles.stats}>
              {stats.map((s) => (
                <div key={s.label} className={styles.stat}>
                  <span className={styles.statIcon}>{icon(s.icon)}</span>
                  <div className={styles.statText}>
                    <span className={styles.statLabel}>{s.label}</span>
                    <strong className={styles.statValue}>{s.value}</strong>
                  </div>
                </div>
              ))}
            </div>

            {/* ---------- Bill details ---------- */}
            <section className={styles.card}>
              <div className={styles.cardHead}>
                <span className={styles.cardIcon}>{icon('list')}</span>
                <h4 className={styles.cardTitle}>{BILL.detailsCard}</h4>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th className={styles.th}>{c.date}</th>
                        <th className={styles.th}>{c.category}</th>
                        <th className={`${styles.th} ${styles.wide}`}>{c.name}</th>
                        <th className={`${styles.th} ${styles.num}`}>{c.qty}</th>
                        <th className={`${styles.th} ${styles.num}`}>{c.rate}</th>
                        <th className={`${styles.th} ${styles.num}`}>{c.amount}</th>
                        <th className={`${styles.th} ${styles.num}`}>{c.discount}</th>
                        <th className={`${styles.th} ${styles.num}`}>{c.net}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.length === 0 ? (
                        <tr>
                          <td colSpan={8} className={styles.emptyCell}>{BILL.empty}</td>
                        </tr>
                      ) : (
                        rows.map((r, i) => (
                          <tr key={i}>
                            <td className={styles.td}>{showDateTime(r.date)}</td>
                            <td className={styles.td}>{r.category}</td>
                            <td className={styles.td}>
                              <strong className={styles.itemName}>{r.name}</strong>
                              <span className={styles.itemCode}>{`${BILL.code} ${r.code}`}</span>
                            </td>
                            <td className={`${styles.td} ${styles.num}`}>{money(r.qty)}</td>
                            <td className={`${styles.td} ${styles.num}`}>{money(r.rate)}</td>
                            <td className={`${styles.td} ${styles.num}`}>{money(r.amount)}</td>
                            <td className={`${styles.td} ${styles.num} ${styles.disc}`}>{money(r.discount)}</td>
                            <td className={`${styles.td} ${styles.num}`}>{money(r.net)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    {rows.length > 0 && (
                      <tfoot>
                        <tr className={styles.totalRow}>
                          <td colSpan={3} className={`${styles.td} ${styles.num}`}>{BILL.totals}</td>
                          <td className={`${styles.td} ${styles.num}`}>{money(sum('qty'))}</td>
                          <td className={`${styles.td} ${styles.num}`}>{BILL.dash}</td>
                          <td className={`${styles.td} ${styles.num}`}>{money(total)}</td>
                          <td className={`${styles.td} ${styles.num}`}>{money(discount)}</td>
                          <td className={`${styles.td} ${styles.num}`}>{money(net)}</td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

                <div className={styles.rowCount}>
                  <b>{BILL.totalRows}</b>
                  {` ${rows.length}`}
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className={styles.brand}>{BILL.brand}</div>
      </div>
    </div>
  )
}

export default WardRunningBill
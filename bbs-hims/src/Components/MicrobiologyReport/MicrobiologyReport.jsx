import { useState } from 'react'
import styles from './MicrobiologyReport.module.css'
import { PAGE, COUNTERS, ECG, BAR, SUMMARY, SHEET, ALERT, MSG, REPORTS, EMPTY_REPORT, ICONS } from './MicrobiologyReportData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06T14:00 → 06-Nov-2026 14:00 */
const showAt = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}` : '-')

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

/* "42 h" → 42 (NaN when there is no number) */
const hours = (v) => parseFloat(v)

/* Microbiology Report */
const MicrobiologyReport = () => {
  const [report] = useState(EMPTY_REPORT)
  const [alert, setAlert] = useState(null)

  const today = todayIso()
  const counts = {
    today: REPORTS.filter((r) => r.finalized.slice(0, 10) === today).length,
    month: REPORTS.filter((r) => r.finalized.slice(0, 7) === today.slice(0, 7)).length,
    year: REPORTS.filter((r) => r.finalized.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* Values shown in the info boxes ('-' fields like the old site) */
  const value = (key) => {
    if (key === 'ageSex') return `${report.age} / ${report.gender}`
    if (key === 'finalized') return showAt(report.finalized)
    if (key === 'targetTat' || key === 'actualTat') return report[key] || '-'
    return report[key]
  }

  /* Print only when the report has a LAB No and service code */
  const printReport = () => {
    if (!report.lab || !report.serviceCode) return setAlert(MSG.notReady)
    window.print()
  }

  /* TAT bar in the summary: actual time as a part of the target time */
  const target = hours(report.targetTat)
  const actual = hours(report.actualTat)
  const hasTat = target > 0 && actual >= 0
  const tatOver = hasTat && actual > target
  const tatWidth = hasTat ? Math.min(100, (actual / target) * 100) : 0

  const show = (v) => (v && String(v).trim() && String(v).trim() !== '/' ? v : '-')

  const infoGrid = (items) => (
    <div className={styles.infoGrid}>
      {items.map((b) => (
        <div key={b.key} className={styles.infoCell}>
          <span>{b.label}</span>
          <strong>{show(value(b.key))}</strong>
        </div>
      ))}
    </div>
  )

  /* Numbered section title on the sheet */
  const section = (n, title) => (
    <h3 className={styles.section}>
      <span className={styles.sectionNo}>{n}</span>
      {title}
      <span className={styles.sectionLine} />
    </h3>
  )

  /* Small dark tile in the summary */
  const tile = (label, v) => (
    <div className={styles.tile}>
      <span>{label}</span>
      <strong>{show(v)}</strong>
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

      <div className={styles.layout}>
        {/* ---------- Dark summary panel ---------- */}
        <aside className={styles.side}>
          <div className={styles.sideHead}>
            <span className={styles.sideIcon}>{icon('file', styles.icon)}</span>
            <div className={styles.sideText}>
              <h2>{BAR.title}</h2>
              <small>{BAR.sub}</small>
            </div>
          </div>

          <span className={styles.previewTag}>
            {icon('eye', styles.iconXs)}
            {BAR.preview}
          </span>

          <button type="button" className={styles.printBtn} onClick={printReport}>
            {icon('printer', styles.iconSm)}
            {BAR.print}
          </button>

          <div className={styles.summary}>
            <h3 className={styles.summaryTitle}>{SUMMARY.title}</h3>

            <div className={styles.resultTile}>
              <span>{SUMMARY.result}</span>
              <strong>{show(report.result)}</strong>
            </div>

            <div className={styles.tiles}>
              {tile(SUMMARY.patient, report.patient)}
              {tile(SUMMARY.lab, report.lab)}
              {tile(SUMMARY.targetTat, report.targetTat)}
              {tile(SUMMARY.actualTat, report.actualTat)}
            </div>

            {hasTat ? (
              <>
                <div className={styles.tatBar}>
                  <span className={`${styles.tatFill} ${tatOver ? styles.tatOver : ''}`} style={{ width: `${tatWidth}%` }} />
                </div>
                <small className={`${styles.tatText} ${tatOver ? styles.tatTextOver : ''}`}>
                  {fill(tatOver ? SUMMARY.over : SUMMARY.within, { actual: report.actualTat, target: report.targetTat })}
                </small>
              </>
            ) : (
              <small className={styles.tatText}>{SUMMARY.noTat}</small>
            )}

            <div className={styles.tiles}>
              {tile(SUMMARY.technologist, report.technologist)}
              {tile(SUMMARY.pathologist, report.pathologist)}
            </div>
            {tile(SUMMARY.finalized, showAt(report.finalized))}
          </div>
        </aside>

        {/* ---------- Report sheet on a desk (only the sheet is printed) ---------- */}
        <div className={styles.desk}>
          <section className={`${styles.sheet} printArea`}>
            <div className={styles.sheetHead}>
              <div>
                <span className={styles.sheetEyebrow}>{SHEET.eyebrow}</span>
                <h2 className={styles.sheetTitle}>{SHEET.title}</h2>
                <small>{SHEET.sub}</small>
              </div>
              <div className={styles.sheetBadge}>
                <span>{SHEET.badge}</span>
                <small>{SHEET.badgeSub}</small>
              </div>
            </div>

            {section(1, SHEET.patientTitle)}
            {infoGrid(SHEET.patient)}

            {section(2, SHEET.cultureTitle)}
            <div className={styles.resultBox}>
              <span>{SHEET.patientResult}</span>
              <strong>{show(report.result)}</strong>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {SHEET.cultureColumns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.culture.length === 0 ? (
                    <tr>
                      {SHEET.cultureColumns.map((c) => (
                        <td key={c} className={styles.td}>-</td>
                      ))}
                    </tr>
                  ) : (
                    report.culture.map((r, i) => (
                      <tr key={i}>
                        <td className={styles.td}>{r.incubation}</td>
                        <td className={styles.td}>{r.growth}</td>
                        <td className={styles.td}>{r.count}</td>
                        <td className={styles.td}>{r.method}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {section(3, SHEET.reviewTitle)}
            {infoGrid(SHEET.review)}

            <div className={styles.signs}>
              {SHEET.signs.map((s) => (
                <div key={s} className={styles.sign}>
                  <small>{s}</small>
                </div>
              ))}
            </div>

            <p className={styles.footer}>{SHEET.footer}</p>
          </section>
        </div>
      </div>

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={styles.overlay} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={styles.okBtn} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default MicrobiologyReport
import { useState } from 'react'
import styles from './EndoscopyReport.module.css'
import { PAGE, COUNTERS, ECG, FILTERS, SUMMARY, TABLE, MONTHS, PREVIEW, STORE, SEED, ICONS, STATUS_ICON } from './EndoscopyReportData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const monthStart = () => `${todayIso().slice(0, 8)}01`

/* 2026-10-06 → 06-10-2026 */
const showDate = (v) => (v ? `${v.slice(8, 10)}-${v.slice(5, 7)}-${v.slice(0, 4)}` : '-')

/* Reports saved on the Upper GI Endoscopy page, turned into list rows */
const readSaved = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORE)) || []
    return list.map((r) => ({
      id: r.id,
      date: r.form.date,
      mr: r.patient.mr,
      visit: r.patient.visit,
      patientType: r.patient.type,
      name: r.patient.name,
      procedure: r.form.procType,
      indication: r.form.indication,
      diagnosis: r.form.diagnosis,
      impression: r.form.impression,
      plan: r.form.plan,
      status: r.form.reportStatus,
      endoscopist: r.form.endoscopist,
      assistant: r.form.assistant,
      nurse: r.form.nurse,
    }))
  } catch {
    return []
  }
}

const allReports = () => [...readSaved(), ...SEED].sort((a, b) => b.date.localeCompare(a.date))

const EMPTY_FILTERS = () => ({ from: monthStart(), to: todayIso(), type: 'All', status: 'All', q: '' })

const applyFilters = (rows, f) => {
  const q = f.q.trim().toLowerCase()
  return rows.filter(
    (r) =>
      (!f.from || r.date >= f.from) &&
      (!f.to || r.date <= f.to) &&
      (f.type === 'All' || r.patientType === f.type) &&
      (f.status === 'All' || r.status === f.status) &&
      (!q || `${r.mr} ${r.visit} ${r.indication} ${r.diagnosis}`.toLowerCase().includes(q)),
  )
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Upper GI Endoscopy Report */
const EndoscopyReport = () => {
  const [reports] = useState(allReports)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [rows, setRows] = useState(() => applyFilters(reports, EMPTY_FILTERS()))
  const [preview, setPreview] = useState(null)

  const today = todayIso()
  const counts = {
    today: reports.filter((r) => r.date === today).length,
    month: reports.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: reports.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }))
  const load = () => setRows(applyFilters(reports, filters))

  const clear = () => {
    const f = EMPTY_FILTERS()
    setFilters(f)
    setRows(applyFilters(reports, f))
  }

  /* ---------- Summary of the loaded reports ---------- */
  const statuses = FILTERS.statuses.filter((s) => s !== 'All')
  const types = FILTERS.types.filter((t) => t !== 'All')
  const byStatus = statuses.map((s) => ({ key: s, n: rows.filter((r) => r.status === s).length, tone: SUMMARY.statusTone[s] }))
  const byType = types.map((t) => ({ key: t, n: rows.filter((r) => r.patientType === t).length, tone: SUMMARY.typeTone[t] }))

  /* Small button group used for Patient Type / Report Status */
  const pills = (key, label, options) => (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.seg} role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={`${styles.segBtn} ${filters[key] === o ? styles.segOn : ''}`}
            aria-pressed={filters[key] === o}
            onClick={() => setFilter(key, o)}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  )

  const statusBadge = (s) => (
    <span className={`${styles.status} ${styles[`st_${SUMMARY.statusTone[s] || 'muted'}`]}`}>
      {STATUS_ICON[s] && icon(STATUS_ICON[s], styles.iconXs)}
      {s || '-'}
    </span>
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
        {/* ---------- Dark filter panel ---------- */}
        <aside className={styles.panel}>
          <h3 className={styles.panelTitle}>
            {icon('filter', styles.iconSm)}
            {FILTERS.title}
          </h3>

          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.search}</span>
            <span className={styles.searchBox}>
              <input
                className={styles.searchInput}
                placeholder={FILTERS.hint}
                value={filters.q}
                onChange={(e) => setFilter('q', e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load()}
              />
              <button type="button" className={styles.searchBtn} onClick={load} aria-label={FILTERS.searchBtn}>
                {icon('search')}
              </button>
            </span>
          </label>

          <div className={styles.dates}>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.from}</span>
              <input type="date" className={styles.input} value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{FILTERS.to}</span>
              <input type="date" className={styles.input} value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
            </label>
          </div>

          {pills('type', FILTERS.type, FILTERS.types)}
          {pills('status', FILTERS.status, FILTERS.statuses)}

          <div className={styles.panelBtns}>
            <button type="button" className={`${styles.btn} ${styles.btnCoral}`} onClick={load}>
              {icon('search', styles.iconSm)}
              {FILTERS.load}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnSlate}`} onClick={clear}>
              {icon('undo', styles.iconSm)}
              {FILTERS.clear}
            </button>
          </div>

          {/* ---------- Summary ---------- */}
          <div className={styles.summary}>
            <h3 className={styles.panelTitle}>
              {icon('chart', styles.iconSm)}
              {SUMMARY.title}
            </h3>
            <p className={styles.found}>
              <strong>{rows.length}</strong>
              {SUMMARY.found}
            </p>
            <div className={styles.bar} aria-hidden="true">
              {byStatus
                .filter((s) => s.n > 0)
                .map((s) => (
                  <span key={s.key} className={styles[`bar_${s.tone}`]} style={{ flex: s.n }} />
                ))}
            </div>
            <div className={styles.tiles}>
              {[...byStatus, ...byType].map((t) => (
                <div key={t.key} className={`${styles.tile} ${styles[`tile_${t.tone}`]}`}>
                  <span>{t.key}</span>
                  <strong>{t.n}</strong>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className={styles.main}>
          {/* ---------- Breadcrumb ---------- */}
          <p className={styles.crumbs}>
            {PAGE.crumbs.map((c, i) => (
              <span key={c} className={i === PAGE.crumbs.length - 1 ? styles.crumbOn : ''}>
                {i > 0 && <i>/</i>}
                {c}
              </span>
            ))}
          </p>

          {/* ---------- Saved reports ---------- */}
          <section className={styles.listCard}>
            <div className={styles.listHead}>
              <span className={styles.listIcon}>{icon('list', styles.iconSm)}</span>
              <h2>{TABLE.title}</h2>
              <span className={styles.totalPill}>
                {icon('file', styles.iconXs)}
                {TABLE.total} {rows.length}
              </span>
              <small className={styles.listHint}>{TABLE.hint}</small>
            </div>

            <div className={styles.list}>
              {rows.length === 0 ? (
                <p className={styles.empty}>{TABLE.empty}</p>
              ) : (
                rows.map((r) => (
                  <article key={r.id} className={styles.row}>
                    <div className={styles.dateBox} title={`${TABLE.labels.date}: ${showDate(r.date)}`}>
                      <strong>{r.date.slice(8, 10)}</strong>
                      <span>{MONTHS[Number(r.date.slice(5, 7)) - 1]}</span>
                      <small>{r.date.slice(0, 4)}</small>
                    </div>

                    <div className={styles.rowMain}>
                      <strong title={TABLE.labels.procedure}>{r.procedure || '-'}</strong>
                      <span className={styles.meta}>
                        <span title={TABLE.labels.mr}>MR {r.mr}</span>
                        <i>·</i>
                        <span title={TABLE.labels.visit}>{r.visit}</span>
                        <i>·</i>
                        <b title={TABLE.labels.patientType}>{r.patientType}</b>
                      </span>
                    </div>

                    <div className={styles.cell}>
                      <span className={styles.cellLabel}>{TABLE.labels.indication}</span>
                      <strong>{r.indication || '-'}</strong>
                    </div>
                    <div className={styles.cell}>
                      <span className={styles.cellLabel}>{TABLE.labels.diagnosis}</span>
                      <strong className={styles.clip} title={r.diagnosis}>{r.diagnosis || '-'}</strong>
                    </div>

                    <div className={styles.statusCell} title={TABLE.labels.status}>{statusBadge(r.status)}</div>

                    <button type="button" className={styles.previewBtn} onClick={() => setPreview(r)}>
                      {icon('eye', styles.iconSm)}
                      {TABLE.preview}
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* ---------- Report preview popup ---------- */}
      {preview && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true">
            <div className={styles.modalHead}>
              <span className={styles.modalIcon}>{icon('file')}</span>
              <h3>{PREVIEW.title}</h3>
              <button type="button" className={styles.xBtn} onClick={() => setPreview(null)} aria-label={PREVIEW.close}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={`${styles.sheet} printArea`}>
                <div className={styles.sheetHead}>
                  <span>{PREVIEW.eyebrow}</span>
                  <h2>{PREVIEW.title.toUpperCase()}</h2>
                  <small>{preview.status}</small>
                </div>
                <div className={styles.sheetGrid}>
                  {PREVIEW.fields.map((f) => (
                    <div key={f.key} className={`${styles.sheetCell} ${f.wide ? styles.wide : ''}`}>
                      <span>{f.label}</span>
                      <strong>{f.type === 'date' ? showDate(preview[f.key]) : preview[f.key] || '-'}</strong>
                    </div>
                  ))}
                </div>
                <div className={styles.signs}>
                  {[preview.endoscopist, preview.assistant, preview.nurse].map((name, i) => (
                    <div key={PREVIEW.signs[i]} className={styles.sign}>
                      <strong>{name || '-'}</strong>
                      <small>{PREVIEW.signs[i]}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.modalFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnDashed}`} onClick={() => setPreview(null)}>
                {icon('close', styles.iconSm)}
                {PREVIEW.close}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => window.print()}>
                {icon('printer', styles.iconSm)}
                {PREVIEW.print}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EndoscopyReport
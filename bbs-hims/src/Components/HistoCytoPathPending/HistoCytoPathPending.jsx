import { useState } from 'react'
import styles from './HistoCytoPathPending.module.css'
import { PAGE, COUNTERS, ECG, TABS, SEARCH, COLUMNS, ACTION, REPORT, VIEWER, ALERT, MSG, STORE, CASES, ICONS } from './HistoCytoPathPendingData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowLocal = () => {
  const d = new Date()
  return `${todayIso()}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06T09:15 → 06-Nov-2026 09:15 */
const showAt = (v) => `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}`

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

const writeStore = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

/* Demo slide picture: the same case + image number always draws the same cells */
const cellsOf = (seed) => {
  let s = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647
  const rnd = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  return Array.from({ length: 26 }, (_, i) => ({ id: i, x: rnd() * 200, y: rnd() * 140, r: 6 + rnd() * 10, n: 2 + rnd() * 3 }))
}

const slide = (seed, cls) => (
  <svg className={cls} viewBox="0 0 200 140" aria-hidden="true">
    <rect width="200" height="140" fill="#FBE7EF" />
    {cellsOf(seed).map((c) => (
      <g key={c.id}>
        <circle cx={c.x} cy={c.y} r={c.r} fill="#F3B6CB" opacity="0.8" />
        <circle cx={c.x} cy={c.y} r={c.n} fill="#6B3FA0" opacity="0.85" />
      </g>
    ))}
  </svg>
)

const blankForm = { gross: '', micro: '', diagnosis: '', comments: '' }

/* B.M.S.I Pathologist Pending Reports */
const HistoCytoPathPending = () => {
  const [reports, setReports] = useState(readStore)
  const [tab, setTab] = useState('cyto')
  const [query, setQuery] = useState('')
  const [selId, setSelId] = useState(null)
  const [open, setOpen] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [viewer, setViewer] = useState(null)
  const [alert, setAlert] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const popup = (m, values = {}) => setAlert({ title: m.title, text: fill(m.text, values) })
  const save = (next) => {
    writeStore(next)
    setReports(next)
  }

  const tabInfo = TABS.find((t) => t.key === tab)

  /* Pending = not signed yet */
  const pending = CASES.filter((c) => c.type === tab && reports[c.id]?.status !== 'SIGNED')
  const q = query.trim().toLowerCase()
  const rows = q ? pending.filter((c) => [c.mr, c.opd, c.ipd, c.no, c.patient, c.relative, c.service].join(' ').toLowerCase().includes(q)) : pending

  /* Case shown in the preview panel (first row when none is picked) */
  const sel = rows.find((c) => c.id === selId) || rows[0]

  const today = todayIso()
  const counts = {
    today: pending.filter((c) => c.sampleAt.slice(0, 10) === today).length,
    month: pending.filter((c) => c.sampleAt.slice(0, 7) === today.slice(0, 7)).length,
    year: pending.filter((c) => c.sampleAt.slice(0, 4) === today.slice(0, 4)).length,
  }

  const switchTab = (key) => {
    setTab(key)
    setQuery('')
    setSelId(null)
  }

  /* ---------- Report popup ---------- */
  const openReport = (c) => {
    setOpen(c)
    setForm({ ...blankForm, ...reports[c.id]?.form })
  }

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const store = (status) => save({ ...reports, [open.id]: { status, form, at: nowLocal() } })

  const saveDraft = () => {
    store('DRAFT')
    showToast(fill(MSG.draftSaved, { no: open.no }), 'info')
    setOpen(null)
  }

  const askSign = () => {
    if (!form.micro.trim()) return popup(MSG.micro)
    if (!form.diagnosis.trim()) return popup(MSG.diagnosis)
    setConfirm({ ...MSG.signAsk, text: fill(MSG.signAsk.text, { no: open.no }) })
  }

  const sign = () => {
    store('SIGNED')
    showToast(fill(MSG.signed, { no: open.no }))
    setConfirm(null)
    setOpen(null)
  }

  /* ---------- Render helpers ---------- */
  /* Image slot in the preview panel: click to open the viewer */
  const imgSlot = (c, n) =>
    n <= c.imgs ? (
      <button key={n} type="button" className={styles.thumbBig} title={fill(ACTION.viewImg, { n })} aria-label={fill(ACTION.viewImg, { n })} onClick={() => setViewer({ c, n })}>
        {slide(`${c.id}-${n}`, styles.thumbImg)}
      </button>
    ) : (
      <span key={n} className={styles.noImg}>{ACTION.noImg}</span>
    )

  /* Label + value row in the preview panel */
  const infoRow = (label, value) => (
    <div key={label} className={styles.infoRow}>
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  )

  const area = (key, label, rowsN = 3) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <textarea className={`${styles.input} ${styles.textarea}`} rows={rowsN} value={form[key]} onChange={(e) => setF(key, e.target.value)} />
    </label>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
          {toast.msg}
        </div>
      )}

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

      <p className={styles.subtitle}>{PAGE.subtitle}</p>

      {/* ---------- Tabs + search ---------- */}
      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`${styles.tab} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => switchTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <label className={styles.search}>
          {icon('search', styles.iconSm)}
          <input className={styles.searchInput} value={query} placeholder={SEARCH.placeholder} onChange={(e) => setQuery(e.target.value)} />
          <span className={styles.countTag}>{fill(SEARCH.count, { n: rows.length })}</span>
        </label>
      </div>

      {/* ---------- Case list + dark preview ---------- */}
      <div className={styles.layout}>
        <div className={styles.list}>
          {rows.length === 0 ? (
            <p className={styles.empty}>{tabInfo.empty}</p>
          ) : (
            <>
              {rows.map((c) => (
                <button key={c.id} type="button" className={`${styles.caseRow} ${c.id === sel?.id ? styles.caseOn : ''}`} aria-pressed={c.id === sel?.id} onClick={() => setSelId(c.id)}>
                  <code className={styles.code}>{c.no}</code>
                  <span className={styles.caseText}>
                    <span className={styles.caseName}>
                      <strong>{c.patient}</strong>
                      <small>{`· ${c.age}`}</small>
                    </span>
                    <small>{`${c.service} · ${showAt(c.sampleAt)}`}</small>
                  </span>
                  <span className={styles.caseEnd}>
                    {reports[c.id]?.status === 'DRAFT' && <span className={styles.draftTag}>{ACTION.draft}</span>}
                    <span className={styles.imgCount}>{fill(ACTION.imgCount, { n: c.imgs })}</span>
                  </span>
                </button>
              ))}
              <p className={styles.hint}>{ACTION.hint}</p>
            </>
          )}
        </div>

        {sel && (
          <aside className={styles.preview}>
            <div className={styles.previewHead}>
              <code className={styles.previewNo}>{sel.no}</code>
              {reports[sel.id]?.status === 'DRAFT' && <span className={styles.draftTag}>{ACTION.draft}</span>}
              <span className={styles.previewDate}>{showAt(sel.sampleAt)}</span>
            </div>
            <div className={styles.previewBody}>
              <div>
                <h2 className={styles.previewName}>{sel.patient}</h2>
                <small className={styles.previewSub}>{`${sel.relative} · ${sel.age}`}</small>
              </div>
              <div>
                {infoRow(COLUMNS[0], sel.mr)}
                {infoRow(COLUMNS[1], sel.opd)}
                {infoRow(COLUMNS[2], sel.ipd)}
                {infoRow(COLUMNS[7], sel.service)}
                {infoRow(COLUMNS[8], showAt(sel.sampleAt))}
              </div>
              <div className={styles.previewImgs}>
                <span className={styles.labelDark}>{ACTION.images}</span>
                <div className={styles.imgGrid}>{[1, 2, 3].map((n) => imgSlot(sel, n))}</div>
              </div>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.openBtn}`} onClick={() => openReport(sel)}>
                {icon('file', styles.iconSm)}
                {ACTION.open}
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* ---------- Report popup ---------- */}
      {open && (
        <div className={styles.overlay} onClick={() => setOpen(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <span className={styles.cardIcon}>{icon('file', styles.iconSm)}</span>
              <h2 className={styles.modalTitle}>{fill(REPORT.title, { type: tabInfo.label })}</h2>
              <code className={styles.code}>{open.no}</code>
              <button type="button" className={styles.closeBtn} aria-label={REPORT.close} onClick={() => setOpen(null)}>
                {icon('x', styles.iconSm)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.infoGrid}>
                {REPORT.info.map((b) => (
                  <div key={b.key} className={styles.infoBox}>
                    <span>{b.label}</span>
                    <strong>{{ ageSex: `${open.age} / ${open.gender}`, sample: showAt(open.sampleAt) }[b.key] || open[b.key]}</strong>
                  </div>
                ))}
              </div>

              <div className={styles.notes}>
                {[
                  [REPORT.specimen, open.specimen],
                  [REPORT.clinical, open.clinical],
                  [REPORT.techNote, open.techNote],
                ].map(([l, v]) => (
                  <p key={l} className={styles.note}>
                    <strong>{l}:</strong> {v}
                  </p>
                ))}
              </div>

              {open.imgs > 0 && (
                <div className={styles.imgRow}>
                  <span className={styles.label}>{REPORT.images}</span>
                  {Array.from({ length: open.imgs }, (_, i) => (
                    <button key={i} type="button" className={styles.thumbLg} aria-label={fill(ACTION.viewImg, { n: i + 1 })} onClick={() => setViewer({ c: open, n: i + 1 })}>
                      {slide(`${open.id}-${i + 1}`, styles.thumbImg)}
                    </button>
                  ))}
                </div>
              )}

              {open.type === 'histo' && area('gross', REPORT.gross)}
              {area('micro', REPORT.micro, 4)}
              {area('diagnosis', REPORT.diagnosis)}
              {area('comments', REPORT.comments, 2)}
            </div>

            <div className={styles.modalFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setOpen(null)}>
                {REPORT.close}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={saveDraft}>
                {icon('save', styles.iconSm)}
                {REPORT.saveDraft}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={askSign}>
                {icon('sign', styles.iconSm)}
                {REPORT.sign}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Image viewer ---------- */}
      {viewer && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setViewer(null)}>
          <div className={styles.viewer} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <span className={styles.cardIcon}>{icon('image', styles.iconSm)}</span>
              <h2 className={styles.modalTitle}>{fill(VIEWER.title, { no: viewer.c.no, n: viewer.n, total: viewer.c.imgs })}</h2>
              <button type="button" className={styles.closeBtn} aria-label={VIEWER.close} onClick={() => setViewer(null)}>
                {icon('x', styles.iconSm)}
              </button>
            </div>
            {slide(`${viewer.c.id}-${viewer.n}`, styles.bigImg)}
            <div className={styles.viewerFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} disabled={viewer.n === 1} onClick={() => setViewer((v) => ({ ...v, n: v.n - 1 }))}>
                {icon('left', styles.iconSm)}
                {VIEWER.prev}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} disabled={viewer.n === viewer.c.imgs} onClick={() => setViewer((v) => ({ ...v, n: v.n + 1 }))}>
                {VIEWER.next}
                {icon('right', styles.iconSm)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Confirm popup ---------- */}
      {confirm && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setConfirm(null)}>
          <div className={styles.alertBox} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.alertIcon} ${styles.askIcon}`}>{icon('question')}</span>
            <h3 className={styles.alertTitle}>{confirm.title}</h3>
            <p className={styles.alertText}>{confirm.text}</p>
            <div className={styles.confirmBtns}>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={sign}>
                {confirm.ok}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnGray}`} onClick={() => setConfirm(null)}>
                {ALERT.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HistoCytoPathPending
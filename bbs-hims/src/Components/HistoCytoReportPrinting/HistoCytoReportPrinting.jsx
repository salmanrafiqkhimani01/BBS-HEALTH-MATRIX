import { useState } from 'react'
import styles from './HistoCytoReportPrinting.module.css'
import { PAGE, COUNTERS, ECG, TABS, SEARCH, COLUMNS, ACTION, SHEET, VIEWER, MSG, REPORT_STORE, PRINT_STORE, CASES, SIGNED_SEED, ICONS } from './HistoCytoReportPrintingData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06T09:15 → 06-Nov-2026 09:15 */
const showAt = (v) => (v ? `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}` : '—')

const readJson = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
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

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(new RegExp(`\\{${k}\\}`, 'g'), v), text)

/* Demo slide picture (same drawing as Histo/Cyto Path Pending) */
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

/* Signed reports = starting data + cases signed on Histo/Cyto Path Pending */
const loadSigned = () => {
  const store = readJson(REPORT_STORE)
  const fromPending = CASES.filter((c) => store[c.id]?.status === 'SIGNED').map((c) => ({ ...c, form: store[c.id].form, signedAt: store[c.id].at }))
  return [...fromPending, ...SIGNED_SEED].sort((a, b) => b.signedAt.localeCompare(a.signedAt))
}

/* B.M.S.I Print Reports */
const HistoCytoReportPrinting = () => {
  const [signed] = useState(loadSigned)
  const [printed, setPrinted] = useState(() => readJson(PRINT_STORE))
  const [tab, setTab] = useState('cyto')
  const [query, setQuery] = useState('')
  const [selId, setSelId] = useState(null)
  const [open, setOpen] = useState(null)
  const [viewer, setViewer] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  const tabInfo = TABS.find((t) => t.key === tab)
  const list = signed.filter((c) => c.type === tab)
  const q = query.trim().toLowerCase()
  const rows = q ? list.filter((c) => [c.mr, c.opd, c.ipd, c.no, c.patient, c.relative, c.service].join(' ').toLowerCase().includes(q)) : list

  /* Report shown in the preview panel (first row when none is picked) */
  const sel = rows.find((c) => c.id === selId) || rows[0]

  const today = todayIso()
  const counts = {
    today: list.filter((c) => c.signedAt.slice(0, 10) === today).length,
    month: list.filter((c) => c.signedAt.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((c) => c.signedAt.slice(0, 4) === today.slice(0, 4)).length,
  }

  const printNow = () => {
    const next = { ...printed, [open.id]: new Date().toISOString() }
    writeJson(PRINT_STORE, next)
    setPrinted(next)
    showToast(fill(MSG.printed, { no: open.no }))
    window.print()
  }

  /* Value for each info line on the printed sheet */
  const infoValue = (c, key) =>
    ({
      ageSex: `${c.age} / ${c.gender}`,
      visit: [c.opd, c.ipd].filter(Boolean).join(' / ') || '—',
      sample: showAt(c.sampleAt),
      signedAt: showAt(c.signedAt),
    })[key] || c[key]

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

  /* SIGNED tag, or PRINTED once the report was printed */
  const statusTag = (c) =>
    printed[c.id] ? <span className={styles.printedTag}>{ACTION.printed}</span> : <span className={styles.signedTag}>{ACTION.signed}</span>

  const section = (label, text) =>
    text ? (
      <div className={styles.sheetBlock}>
        <h4>{label}</h4>
        <p>{text}</p>
      </div>
    ) : null

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast}>
          {icon('checkCircle', styles.toastIcon)}
          {toast}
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
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`${styles.tab} ${tab === t.key ? styles.tabOn : ''}`}
              onClick={() => {
                setTab(t.key)
                setQuery('')
                setSelId(null)
              }}
            >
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

      {/* ---------- Report list + dark preview ---------- */}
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
                    {statusTag(c)}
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
              {statusTag(sel)}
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
                <span className={styles.labelDark}>{fill(ACTION.images, { img: tabInfo.imgLabel })}</span>
                <div className={styles.imgGrid}>{[1, 2, 3].map((n) => imgSlot(sel, n))}</div>
              </div>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.openBtn}`} onClick={() => setOpen(sel)}>
                {icon('printer', styles.iconSm)}
                {ACTION.open}
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* ---------- Report preview (only this part is printed) ---------- */}
      {open && (
        <div className={styles.overlay} onClick={() => setOpen(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <span className={styles.cardIcon}>{icon('file', styles.iconSm)}</span>
              <h2 className={styles.modalTitle}>{SHEET.preview}</h2>
              <code className={styles.code}>{open.no}</code>
              <button type="button" className={styles.closeBtn} aria-label={SHEET.close} onClick={() => setOpen(null)}>
                {icon('x', styles.iconSm)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={`${styles.sheet} printArea`}>
                <div className={styles.sheetHead}>
                  <div>
                    <strong>{SHEET.hospital}</strong>
                    <small>{SHEET.tagline}</small>
                  </div>
                  <span>{SHEET.dept}</span>
                </div>
                <h3 className={styles.sheetTitle}>{SHEET.title[open.type]}</h3>

                <div className={styles.sheetInfo}>
                  {SHEET.info.map((b) => (
                    <div key={b.key}>
                      <span>{b.label}</span>
                      <strong>{infoValue(open, b.key)}</strong>
                    </div>
                  ))}
                </div>

                {section(SHEET.specimen, open.specimen)}
                {section(SHEET.clinical, open.clinical)}
                {open.type === 'histo' && section(SHEET.gross, open.form.gross)}
                {section(SHEET.micro, open.form.micro)}

                {open.imgs > 0 && (
                  <div className={styles.sheetBlock}>
                    <h4>{SHEET.images}</h4>
                    <div className={styles.sheetImgs}>
                      {Array.from({ length: open.imgs }, (_, i) => (
                        <span key={i} className={styles.sheetImg}>{slide(`${open.id}-${i + 1}`, styles.thumbImg)}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className={`${styles.sheetBlock} ${styles.diagnosis}`}>
                  <h4>{SHEET.diagnosis}</h4>
                  <p>{open.form.diagnosis}</p>
                </div>
                {section(SHEET.comments, open.form.comments)}

                <div className={styles.sheetFoot}>
                  <small>{SHEET.note}</small>
                  <span className={styles.signLine}>{SHEET.signedBy}</span>
                </div>
              </div>
            </div>

            <div className={styles.modalFoot}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setOpen(null)}>
                {SHEET.close}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={printNow}>
                {icon('printer', styles.iconSm)}
                {SHEET.print}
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
    </div>
  )
}

export default HistoCytoReportPrinting
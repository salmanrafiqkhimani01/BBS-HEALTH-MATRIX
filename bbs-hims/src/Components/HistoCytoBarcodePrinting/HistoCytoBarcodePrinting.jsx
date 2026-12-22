import { useState } from 'react'
import styles from './HistoCytoBarcodePrinting.module.css'
import { PAGE, COUNTERS, ECG, TABS, SEARCH, COLUMNS, EMPTY, ACTION, LABEL, MSG, PRINT_STORE, CASES, ICONS } from './HistoCytoBarcodePrintingData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* 2026-11-06T09:15 → 06-Nov-2026 09:15 */
const showAt = (v) => `${v.slice(8, 10)}-${MONTHS[Number(v.slice(5, 7)) - 1]}-${v.slice(0, 4)} ${v.slice(11, 16)}`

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

/* Number generator from the case number, so the same case always draws the same code */
const seeded = (text) => {
  let s = [...text].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

/* Demo Q.R code: 21 x 21 squares with the 3 corner markers */
const QR_SIZE = 21
const inBox = (x, y, bx, by) => x >= bx && x < bx + 7 && y >= by && y < by + 7
const finder = (x, y) => inBox(x, y, 0, 0) || inBox(x, y, QR_SIZE - 7, 0) || inBox(x, y, 0, QR_SIZE - 7)
const qrCode = (text, cls) => {
  const rnd = seeded(text)
  const cells = []
  for (let y = 0; y < QR_SIZE; y += 1) {
    for (let x = 0; x < QR_SIZE; x += 1) {
      if (!finder(x, y) && rnd() > 0.5) cells.push(`M${x} ${y}h1v1h-1z`)
    }
  }
  const corners = [
    [0, 0],
    [QR_SIZE - 7, 0],
    [0, QR_SIZE - 7],
  ]
  return (
    <svg className={cls} viewBox={`-1 -1 ${QR_SIZE + 2} ${QR_SIZE + 2}`} aria-hidden="true">
      <rect x="-1" y="-1" width={QR_SIZE + 2} height={QR_SIZE + 2} className={styles.paper} />
      {corners.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path d={`M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z`} className={styles.ink} fillRule="evenodd" />
          <rect x={x + 2} y={y + 2} width="3" height="3" className={styles.ink} />
        </g>
      ))}
      <path d={cells.join('')} className={styles.ink} />
    </svg>
  )
}

/* Demo bar code: thin and thick bars from the case number */
const barCode = (text, cls) => {
  const rnd = seeded(text)
  const bars = []
  let x = 2
  while (x < 96) {
    const w = rnd() > 0.6 ? 2 : 1
    bars.push({ x, w })
    x += w + (rnd() > 0.5 ? 2 : 1)
  }
  return (
    <svg className={cls} viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="30" className={styles.paper} />
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y="0" width={b.w} height="30" className={styles.ink} />
      ))}
    </svg>
  )
} 

/* B.M.S.I Q.R Code */
const HistoCytoBarcodePrinting = () => {
  const [printed, setPrinted] = useState(() => readJson(PRINT_STORE))
  const [tab, setTab] = useState('cyto')
  const [query, setQuery] = useState('')
  const [selId, setSelId] = useState(null)
  const [open, setOpen] = useState(null)
  const [copies, setCopies] = useState('1')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const tabInfo = TABS.find((t) => t.key === tab)
  const list = CASES.filter((c) => c.type === tab)
  const q = query.trim().toLowerCase()
  const rows = q ? list.filter((c) => [c.mr, c.opd, c.ipd, c.no, c.patient, c.relative, c.service].join(' ').toLowerCase().includes(q)) : list

  /* Sample shown in the preview panel (first row when none is picked) */
  const sel = rows.find((c) => c.id === selId) || rows[0]

  const today = todayIso()
  const counts = {
    today: list.filter((c) => c.sampleAt.slice(0, 10) === today).length,
    month: list.filter((c) => c.sampleAt.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((c) => c.sampleAt.slice(0, 4) === today.slice(0, 4)).length,
  }

  const code = (c, cls) => (tabInfo.code === 'qr' ? qrCode(c.no, cls) : barCode(c.no, cls))

  const openLabel = (c) => {
    setOpen(c)
    setCopies('1')
  }

  const n = Number(copies)
  const printNow = () => {
    if (!Number.isInteger(n) || n < 1 || n > 20) return showToast(MSG.copies, 'warn')
    const next = { ...printed, [open.id]: new Date().toISOString() }
    writeJson(PRINT_STORE, next)
    setPrinted(next)
    showToast(fill(MSG.printed, { n, no: open.no }))
    window.print()
  }

  /* Label + value row in the preview panel */
  const infoRow = (lbl, value) => (
    <div key={lbl} className={styles.infoRow}>
      <span>{lbl}</span>
      <strong>{value || '—'}</strong>
    </div>
  )

  const isQr = tabInfo.code === 'qr'

  const label = (c, i) => (
    <div key={i} className={`${styles.label} ${i > 0 ? styles.extraCopy : ''}`}>
      <span className={styles.labelHospital}>{LABEL.hospital}</span>
      {code(c, tabInfo.code === 'qr' ? styles.qr : styles.bar)}
      <span className={styles.labelNo}>{c.no}</span>
      <div className={styles.labelLine}>
        <b>{c.patient}</b>
        <span>{`${c.age} / ${c.gender}`}</span>
        <span>{c.mr}</span>
      </div>
      <div className={styles.labelLine}>
        <span>{c.service}</span>
        <span>{showAt(c.sampleAt)}</span>
      </div>
    </div>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${toast.type === 'warn' ? styles.toast_warn : ''}`}>
          {icon(toast.type === 'warn' ? 'alert' : 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Sample list + dark preview ---------- */}
      <div className={styles.layout}>
        <div className={styles.list}>
          {rows.length === 0 ? (
            <p className={styles.empty}>{EMPTY}</p>
          ) : (
            <>
              {rows.map((c) => (
                <button key={c.id} type="button" className={`${styles.caseRow} ${c.id === sel?.id ? styles.caseOn : ''}`} aria-pressed={c.id === sel?.id} onClick={() => setSelId(c.id)}>
                  <span className={styles.codeBox}>{code(c, isQr ? styles.miniQr : styles.miniBar)}</span>
                  <code className={styles.code}>{c.no}</code>
                  <span className={styles.caseText}>
                    <span className={styles.caseName}>
                      <strong>{c.patient}</strong>
                      <small>{`· ${c.age}`}</small>
                    </span>
                    <small>{`${c.service} · ${showAt(c.sampleAt)}`}</small>
                  </span>
                  <span className={styles.caseEnd}>{printed[c.id] && <span className={styles.printedTag}>{ACTION.printed}</span>}</span>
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
              {printed[sel.id] && <span className={styles.printedTag}>{ACTION.printed}</span>}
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
              <div className={styles.previewLabel}>
                <span className={styles.labelDark}>{fill(ACTION.preview, { code: tabInfo.codeLabel })}</span>
                <div className={`${styles.labelCard} ${isQr ? '' : styles.labelCardBar}`}>
                  {code(sel, isQr ? styles.previewQr : styles.previewBar)}
                  <span className={styles.labelText}>
                    <strong>{sel.no}</strong>
                    <b>{sel.patient}</b>
                    <small>{`${sel.age} / ${sel.gender} · ${sel.mr}`}</small>
                    <small>{sel.service}</small>
                  </span>
                </div>
              </div>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.openBtn}`} onClick={() => openLabel(sel)}>
                {icon('printer', styles.iconSm)}
                {fill(ACTION.open, { code: tabInfo.codeLabel })}
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* ---------- Label preview (only the labels are printed) ---------- */}
      {open && (
        <div className={styles.overlay} onClick={() => setOpen(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <span className={styles.cardIcon}>{icon(tabInfo.code === 'qr' ? 'qr' : 'barcode', styles.iconSm)}</span>
              <h2 className={styles.modalTitle}>{LABEL.title[tabInfo.code]}</h2>
              <code className={styles.code}>{open.no}</code>
              <button type="button" className={styles.closeBtn} aria-label={LABEL.close} onClick={() => setOpen(null)}>
                {icon('x', styles.iconSm)}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={`${styles.labelWrap} printArea`}>
                {Array.from({ length: Number.isInteger(n) && n > 0 && n <= 20 ? n : 1 }, (_, i) => label(open, i))}
              </div>
            </div>

            <div className={styles.modalFoot}>
              <label className={styles.copies}>
                {LABEL.copies}
                <input type="number" min="1" max="20" className={styles.copiesInput} value={copies} onChange={(e) => setCopies(e.target.value)} />
              </label>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setOpen(null)}>
                {LABEL.close}
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={printNow}>
                {icon('printer', styles.iconSm)}
                {LABEL.print}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HistoCytoBarcodePrinting
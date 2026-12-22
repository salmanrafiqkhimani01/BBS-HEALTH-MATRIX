import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logo from '../../assets/bbs-logo.png'
import styles from './DialysisScheduleReport.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, FILTERS, DIALYSIS_TYPES, NEPHROLOGISTS, SHIFTS, STATUSES, STATS, PREVIEW, REPORT, MSG, STORE,
  FREQUENCIES, PATIENTS, ICONS,
} from './DialysisScheduleReportData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => toIso(new Date())
const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const addDays = (iso, n) => {
  const d = parse(iso)
  d.setDate(d.getDate() + n)
  return toIso(d)
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* "30-Oct-2026" and "31-Oct-26" */
const longDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}
const shortDate = (iso) => longDate(iso).replace(/-(\d{2})(\d{2})$/, '-$2')
const printedAt = () => {
  const d = new Date()
  const h = d.getHours()
  return `${longDate(toIso(d))} ${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`
}

const readSchedules = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : []
  } catch {
    return []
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

const patientByMr = (mr) => PATIENTS.find((p) => p.mr === mr) || {}
const patientRef = (p) => (p.type === 'OPD' ? p.opd : p.ipd !== '-' ? p.ipd : '')

/* All dated sessions of every schedule (cancel date onwards = CANCELLED) */
const allSessions = (schedules) =>
  schedules.flatMap((s) => {
    const days = s.frequency === 'Custom' ? s.customDays : FREQUENCIES[s.frequency] || []
    const list = []
    for (let d = s.startDate; d <= s.endDate; d = addDays(d, 1)) {
      if (days.includes(parse(d).getDay())) {
        list.push({ ...s, key: `${s.id}|${d}`, date: d, status: s.cancelledOn && d >= s.cancelledOn ? 'CANCELLED' : 'SCHEDULED' })
      }
    }
    return list
  })

/* Sessions matching the loaded filters */
const filterRows = (sessions, f) => {
  const q = f.search.trim().toLowerCase()
  return sessions
    .filter((s) => s.date >= f.from && s.date <= f.to)
    .filter((s) => (!f.type || s.type === f.type) && (!f.doctor || s.doctor === f.doctor))
    .filter((s) => (!f.shift || s.shift === f.shift) && (!f.status || s.status === f.status))
    .filter((s) => {
      const p = patientByMr(s.mr)
      return !q || [s.mr, p.name, p.opd, p.ipd].join(' ').toLowerCase().includes(q)
    })
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
}

const summaryOf = (rows) => {
  const count = (fn) => rows.filter(fn).length
  return {
    total: rows.length,
    patients: new Set(rows.map((r) => r.mr)).size,
    Morning: count((r) => r.shift === 'Morning'),
    Evening: count((r) => r.shift === 'Evening'),
    Night: count((r) => r.shift === 'Night'),
    completed: count((r) => r.status === 'COMPLETED'),
    scheduled: count((r) => r.status === 'SCHEDULED'),
    progress: count((r) => r.status === 'IN PROGRESS'),
    cancelled: count((r) => r.status === 'CANCELLED'),
  }
}

/* Words for the filter line: "All Dialysis Types · All Nephrologists ..." */
const filterWords = (f) => ({
  type: f.type || FILTERS.allTypes,
  doctor: f.doctor || FILTERS.allDoctors,
  shift: f.shift || FILTERS.allShifts,
  status: STATUSES.find((s) => s.key === f.status)?.label || FILTERS.allStatuses,
  patient: f.search.trim() || REPORT.allPatients,
})

const fileName = (f) => fill(REPORT.fileName, { from: f.from.replaceAll('-', ''), to: f.to.replaceAll('-', '') })

/* ---------- Build the A4 landscape report ---------- */
const buildDoc = (rows, f) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const sum = summaryOf(rows)
  const words = filterWords(f)
  const teal = [15, 118, 110]
  const navy = [22, 32, 46]

  /* Report header (repeated on every page) */
  const header = () => {
    try {
      doc.addImage(logo, 'PNG', 36, 26, 70, 28)
    } catch {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(...teal)
      doc.text(REPORT.company, 36, 40)
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(...navy)
    doc.text(REPORT.hospital, 230, 44)
    doc.setFontSize(7.5)
    doc.setTextColor(90)
    doc.text(REPORT.city, 230, 56)
    doc.setFontSize(12)
    doc.setTextColor(...teal)
    doc.text(REPORT.title, 210, 78)
    doc.setFontSize(7.5)
    doc.setTextColor(...navy)
    doc.text(fill(REPORT.period, { from: longDate(f.from), to: longDate(f.to), type: words.type, doctor: words.doctor }), 36, 96)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(110)
    doc.text(fill(REPORT.filters, words), 36, 108)
  }
  header()

  /* Summary boxes */
  const gap = 12
  const boxW = (W - 72 - gap * 4) / 5
  REPORT.boxes.forEach((b, i) => {
    const x = 36 + i * (boxW + gap)
    doc.setDrawColor(...b.color)
    doc.setLineWidth(1)
    doc.setFillColor(247, 250, 250)
    doc.rect(x, 118, boxW, 34, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(...navy)
    doc.text(b.label, x + 6, 131)
    doc.text(String(sum[b.key]), x + 6, 145)
  })

  autoTable(doc, {
    startY: 164,
    head: [REPORT.columns],
    body: rows.length
      ? rows.map((r) => {
          const p = patientByMr(r.mr)
          return [
            shortDate(r.date), r.startTime, r.mr, [p.name || '-', patientRef(p)].filter(Boolean).join('\n'), r.type, r.doctor,
            r.nurse || REPORT.notAssigned, r.bed || REPORT.notAllocated, r.machine || '', r.shift.toUpperCase(), r.status,
          ]
        })
      : [[{ content: REPORT.empty, colSpan: REPORT.columns.length, styles: { halign: 'center', textColor: 120 } }]],
    theme: 'grid',
    headStyles: { fillColor: teal, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
    styles: { fontSize: 7, cellPadding: 5, lineColor: [200, 225, 225], lineWidth: 0.5, textColor: navy, valign: 'middle' },
    columnStyles: { 2: { textColor: [29, 78, 216], fontStyle: 'bold' }, 3: { fontStyle: 'bold' } },
    margin: { left: 36, right: 36, top: 120, bottom: 50 },
    /* Cancelled status in red */
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 10 && data.cell.raw === 'CANCELLED') {
        data.cell.styles.textColor = [185, 28, 28]
        data.cell.styles.fillColor = [253, 236, 236]
        data.cell.styles.fontStyle = 'bold'
      }
    },
    didDrawPage: (data) => {
      if (data.pageNumber > 1) header()
    },
  })

  /* Footer on every page */
  const total = doc.getNumberOfPages()
  const at = printedAt()
  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(110)
    doc.text(fill(REPORT.printedBy, { date: at }), 36, H - 24)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...teal)
    doc.text(REPORT.company, W / 2, H - 24, { align: 'center' })
    doc.setTextColor(...navy)
    doc.text(fill(REPORT.page, { p: i, n: total }), W - 36, H - 24, { align: 'right' })
  }
  return doc
}

const previewUrl = (rows, f) => URL.createObjectURL(buildDoc(rows, f).output('blob'))

/* Saves a Blob as a file with the given name */
const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/* Excel: an HTML table saved as .xls opens directly in Excel */
const downloadExcel = (rows, f) => {
  const sum = summaryOf(rows)
  const words = filterWords(f)
  const cell = (v, extra = '') => `<td style="border:1px solid #c8e1e1;${extra}">${String(v ?? '').replace(/</g, '&lt;')}</td>`
  const head = REPORT.columns.map((c) => `<th style="background:#0F766E;color:#fff;border:1px solid #c8e1e1">${c}</th>`).join('')
  const body = rows
    .map((r) => {
      const p = patientByMr(r.mr)
      const red = r.status === 'CANCELLED' ? 'color:#B91C1C;font-weight:bold;background:#FDECEC' : ''
      return `<tr>${[
        cell(shortDate(r.date)), cell(r.startTime), cell(r.mr, 'mso-number-format:"\\@"'), cell(`${p.name || '-'} ${patientRef(p)}`), cell(r.type), cell(r.doctor),
        cell(r.nurse || REPORT.notAssigned), cell(r.bed || REPORT.notAllocated), cell(r.machine || ''), cell(r.shift.toUpperCase()), cell(r.status, red),
      ].join('')}</tr>`
    })
    .join('')
  const html = `<html><head><meta charset="utf-8"></head><body>
    <h3>${REPORT.hospital}</h3><h4>${REPORT.title}</h4>
    <p>${fill(REPORT.period, { from: longDate(f.from), to: longDate(f.to), type: words.type, doctor: words.doctor })}</p>
    <p>${fill(REPORT.filters, words)}</p>
    <p>${REPORT.boxes.map((b) => `${b.label}: ${sum[b.key]}`).join(' | ')}</p>
    <table>${`<tr>${head}</tr>`}${body}</table></body></html>`
  saveFile(new Blob([html], { type: 'application/vnd.ms-excel' }), `${fileName(f)}.xls`)
}

const defaultFilters = () => {
  const from = todayIso()
  return { from, to: addDays(from, FILTERS.days - 1), type: '', doctor: '', shift: '', status: '', search: '' }
}

/* Dialysis Schedule Report */
const DialysisScheduleReport = () => {
  const [sessions, setSessions] = useState(() => allSessions(readSchedules()))
  const [filters, setFilters] = useState(defaultFilters)
  const [loaded, setLoaded] = useState(defaultFilters)
  const [pdfUrl, setPdfUrl] = useState(() => previewUrl(filterRows(sessions, loaded), loaded))
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }))

  const rows = filterRows(sessions, loaded)
  const sum = summaryOf(rows)
  const words = filterWords(loaded)

  /* Header counters (cancelled sessions not counted) */
  const today = todayIso()
  const live = sessions.filter((s) => s.status !== 'CANCELLED')
  const counts = {
    today: live.filter((s) => s.date === today).length,
    month: live.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).length,
    year: live.filter((s) => s.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  const statValue = { total: sum.total, Morning: sum.Morning, Evening: sum.Evening, Night: sum.Night, completed: sum.completed }
  const statHint = (s) => fill(s.hint, { n: sum.patients, s: sum.scheduled, p: sum.progress, c: sum.cancelled })

  /* Rebuild the preview with fresh data and the given filters */
  const refreshPreview = (f) => {
    const fresh = allSessions(readSchedules())
    setSessions(fresh)
    URL.revokeObjectURL(pdfUrl)
    setPdfUrl(previewUrl(filterRows(fresh, f), f))
    return filterRows(fresh, f)
  }

  /* From / To dates are required, as on the old site */
  const valid = (f) => {
    if (!f.from || !f.to) {
      showToast(MSG.datesRequired, 'warn')
      return false
    }
    if (f.to < f.from) {
      showToast(MSG.dateOrder, 'error')
      return false
    }
    return true
  }

  /* Load / Preview use the filters on screen */
  const load = () => {
    if (!valid(filters)) return null
    setLoaded(filters)
    const list = refreshPreview(filters)
    showToast(fill(MSG.loaded, { n: list.length }), 'info')
    return list
  }

  const reset = () => {
    const f = defaultFilters()
    setFilters(f)
    setLoaded(f)
    refreshPreview(f)
    showToast(MSG.reset, 'info')
  }

  const preview = () => {
    if (load()) document.getElementById('reportPreview')?.scrollIntoView({ behavior: 'smooth' })
  }

  const downloadPdf = () => {
    if (!valid(filters)) return
    setLoaded(filters)
    saveFile(buildDoc(refreshPreview(filters), filters).output('blob'), `${fileName(filters)}.pdf`)
    showToast(MSG.pdf)
  }

  const excel = () => {
    if (!valid(filters)) return
    setLoaded(filters)
    downloadExcel(refreshPreview(filters), filters)
    showToast(MSG.excel)
  }

  /* Print opens the report in a new tab (browser PDF viewer has print) */
  const print = () => {
    if (!valid(filters)) return
    setLoaded(filters)
    window.open(buildDoc(refreshPreview(filters), filters).output('bloburl'), '_blank')
  }

  const actions = { preview, pdf: downloadPdf, excel, print }

  const filterSelect = (key, label, all, options) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={styles.input} value={filters[key]} onChange={(e) => setFilter(key, e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.key ?? o} value={o.key ?? o}>{o.label ?? o.key ?? o}</option>
        ))}
      </select>
    </label>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ error: 'xCircle', warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Subtitle + toolbar ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.toolbar}>
          {TOOLBAR.map((t) => (
            <button key={t.key} type="button" className={`${styles.btn} ${t.primary ? styles.btnPrimary : styles.btnGhost}`} onClick={actions[t.key]}>
              {icon(t.icon, styles.iconSm)}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Filters ---------- */}
      <section className={styles.card}>
        <div className={styles.filters}>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.from}</span>
            <input type="date" className={styles.input} value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.to}</span>
            <input type="date" className={styles.input} value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
          </label>
          {filterSelect('type', FILTERS.type, FILTERS.allTypes, DIALYSIS_TYPES)}
          {filterSelect('doctor', FILTERS.doctor, FILTERS.allDoctors, NEPHROLOGISTS)}
          {filterSelect('shift', FILTERS.shift, FILTERS.allShifts, SHIFTS)}
          {filterSelect('status', FILTERS.status, FILTERS.allStatuses, STATUSES)}

          <label className={`${styles.field} ${styles.searchField}`}>
            <span className={styles.label}>{FILTERS.search}</span>
            <input
              className={styles.input}
              placeholder={FILTERS.searchHint}
              value={filters.search}
              onChange={(e) => setFilter('search', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
          </label>
          <div className={styles.filterBtns}>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={load}>
              {icon('filter', styles.iconSm)}
              {FILTERS.load}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={reset}>
              {icon('reset', styles.iconSm)}
              {FILTERS.reset}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Stat cards ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}>
            <span className={styles.statIcon}>{icon(s.icon)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <strong className={styles.statValue}>{statValue[s.key]}</strong>
              <small className={styles.statHint}>{statHint(s)}</small>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- Report preview ---------- */}
      <section id="reportPreview" className={styles.card}>
        <div className={styles.previewHead}>
          <div className={styles.previewTitles}>
            <h2 className={styles.cardTitle}>
              {icon('report', styles.iconSm)}
              {PREVIEW.title}
            </h2>
            <small className={styles.previewSub}>{[words.type, words.doctor, words.shift, words.status].join(' · ')}</small>
          </div>
          <div className={styles.previewTags}>
            {PREVIEW.tags.map((t) => (
              <span key={t.key} className={`${styles.tag} ${styles[`tag_${t.tone}`]}`}>{t.label}</span>
            ))}
          </div>
        </div>
        <iframe key={pdfUrl} className={styles.frame} src={pdfUrl} title={PREVIEW.frameTitle} />
      </section>
    </div>
  )
}

export default DialysisScheduleReport
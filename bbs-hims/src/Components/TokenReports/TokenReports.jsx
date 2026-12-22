import { useState } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import styles from './TokenReports.module.css'
import { PAGE, COUNTERS, FILTERS, PRIORITIES, CONSULTANT_EXTRA, STATS, CHARTS, REPORT_BOX, REPORT, PDF, EXCEL, TOAST, MONTHS, TOKEN_STORE, ICONS } from './TokenReportsData'
import { RECORDS, STATUSES } from '../TokenManagement/TokenManagementData'
import { STORE, DEPARTMENTS, DOCTORS, DEFAULT_ROOMS } from '../TokenConfiguration/TokenConfigurationData'

const TokenReports = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  /* ---------- Shared lists: tokens (Token pages) and rooms (Token Configuration) ---------- */
  const loadList = (key, fallback) => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(saved)) return saved
    } catch {
      /* storage blocked: use the starting list */
    }
    return fallback
  }

  const emptyFilters = { from: todayIso(), to: todayIso(), department: '', consultant: '', counter: '', status: '', priority: '', search: '' }
  const [form, setForm] = useState(emptyFilters)
  const [applied, setApplied] = useState(emptyFilters)
  const [tokens, setTokens] = useState(() => loadList(TOKEN_STORE, RECORDS))
  const [tab, setTab] = useState(REPORT_BOX.tabs[0].key)
  const [toast, setToast] = useState(null)

  const rooms = loadList(STORE.rooms, DEFAULT_ROOMS).filter((r) => r.active)
  const counterKey = (department, room) => `${department}|${room}`

  /* Consultant list: SELF, OPD Consultation, configured doctors, then any other consultant found on tokens */
  const consultants = [...new Set([...CONSULTANT_EXTRA, ...DOCTORS, ...tokens.map((t) => t.consultant).filter(Boolean)])]

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const toMin = (t) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const waitOf = (t) => (t.callTime ? Math.max(0, toMin(t.callTime) - toMin(t.time)) : null)
  const serviceOf = (t) => (t.serveTime && t.completeTime ? Math.max(0, toMin(t.completeTime) - toMin(t.serveTime)) : null)
  const average = (list) => (list.length ? Math.round((list.reduce((s, x) => s + x, 0) / list.length) * 10) / 10 : 0)
  const hourLabel = (h) => `${pad(h % 12 || 12)} ${h < 12 ? 'AM' : 'PM'}`
  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }
  const statusLabel = (key) => (STATUSES.find((s) => s.key === key) || { label: key }).label
  const deptName = (t) => t.department || CHARTS.unassigned
  const roomText = (t) => (t.room ? `${t.room} • ${t.counter}` : '-')
  const minText = (v) => (v === null ? '-' : `${v} ${REPORT_BOX.min}`)

  /* ---------- Report figures (filters apply on View Report / search button) ---------- */
  const f = applied
  const text = f.search.trim().toLowerCase()
  const rows = tokens
    .filter(
      (t) =>
        (!f.from || t.date >= f.from) &&
        (!f.to || t.date <= f.to) &&
        (!f.department || t.department === f.department) &&
        (!f.consultant || t.consultant === f.consultant) &&
        (!f.counter || counterKey(t.department, t.room) === f.counter) &&
        (!f.status || t.status === f.status) &&
        (!f.priority || (t.priority || '').toUpperCase() === f.priority.toUpperCase()) &&
        (!text || [t.mrNo, t.name, t.tokenNo, t.opdNo].some((v) => (v || '').toLowerCase().includes(text))),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))

  const waits = rows.map(waitOf).filter((v) => v !== null)
  const services = rows.map(serviceOf).filter((v) => v !== null)

  /* Hourly trend: issued by issue hour, served by complete hour */
  const hourMap = {}
  const bump = (h, key) => {
    if (!hourMap[h]) hourMap[h] = { hour: h, issued: 0, served: 0 }
    hourMap[h][key] += 1
  }
  rows.forEach((t) => {
    bump(Number(t.time.slice(0, 2)), 'issued')
    if (t.status === 'completed' && t.completeTime) bump(Number(t.completeTime.slice(0, 2)), 'served')
  })
  const hours = Object.values(hourMap).sort((a, b) => a.hour - b.hour)
  const peak = hours.reduce((best, h) => (!best || h.issued > best.issued ? h : best), null)

  const stats = {
    total: rows.length,
    served: rows.filter((t) => t.status === 'completed').length,
    skipped: rows.filter((t) => t.status === 'skipped').length,
    wait: average(waits),
    service: average(services),
    peak: peak ? hourLabel(peak.hour) : '-',
    peakCount: peak ? peak.issued : 0,
  }

  /* Department summary (most tokens first) */
  const departments = [...new Set(rows.map(deptName))]
    .map((name) => {
      const list = rows.filter((t) => deptName(t) === name)
      const completed = list.filter((t) => t.status === 'completed').length
      return {
        name,
        issued: list.length,
        called: list.filter((t) => t.callTime).length,
        serving: list.filter((t) => t.status === 'serving').length,
        completed,
        skipped: list.filter((t) => t.status === 'skipped').length,
        wait: average(list.map(waitOf).filter((v) => v !== null)),
        service: average(list.map(serviceOf).filter((v) => v !== null)),
        efficiency: Math.round((completed / list.length) * 1000) / 10,
      }
    })
    .sort((a, b) => b.issued - a.issued)

  const now = new Date()
  const counts = {
    today: tokens.filter((t) => t.date === todayIso()).length,
    month: tokens.filter((t) => t.date.slice(0, 7) === todayIso().slice(0, 7)).length,
    year: tokens.filter((t) => t.date.slice(0, 4) === todayIso().slice(0, 4)).length,
  }

  const handleForm = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const viewReport = () => {
    setTokens(loadList(TOKEN_STORE, RECORDS))
    setApplied(form)
  }

  /* ---------- Charts (plain SVG) ---------- */
  const W = 600
  const H = 260
  const box = { left: 34, right: 28, top: 34, bottom: 44 }
  const plotW = W - box.left - box.right
  const plotH = H - box.top - box.bottom
  const niceMax = (v) => Math.max(4, Math.ceil(v / 4) * 4)
  const ticks = (max) => [0, 1, 2, 3, 4].map((i) => (max / 4) * i)
  const short = (s) => (s.length > 12 ? `${s.slice(0, 11)}…` : s)

  const grid = (max) =>
    ticks(max).map((v) => {
      const y = box.top + plotH - (v / max) * plotH
      return (
        <g key={v}>
          <line x1={box.left} x2={W - box.right} y1={y} y2={y} className={styles.gridLine} />
          <text x={box.left - 8} y={y + 4} className={styles.axisText} textAnchor="end">{Math.round(v)}</text>
        </g>
      )
    })

  const deptChart = () => {
    const max = niceMax(Math.max(...departments.map((d) => d.issued)))
    const slot = plotW / departments.length
    const barW = Math.min(26, slot / 3)
    return (
      <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={CHARTS.deptTitle}>
        {grid(max)}
        <g className={styles.legendSvg}>
          <rect x={W - 190} y={8} width={12} height={12} className={styles.barIssued} />
          <text x={W - 172} y={18}>{CHARTS.issued}</text>
          <rect x={W - 110} y={8} width={12} height={12} className={styles.barDone} />
          <text x={W - 92} y={18}>{CHARTS.completed}</text>
        </g>
        {departments.map((d, i) => {
          const cx = box.left + slot * i + slot / 2
          const bar = (value, x, cls) => {
            const h = (value / max) * plotH
            const y = box.top + plotH - h
            return (
              <g>
                <rect x={x} y={y} width={barW} height={h} rx={3} className={cls} />
                {value > 0 && <text x={x + barW / 2} y={y - 5} className={styles.valueText} textAnchor="middle">{value}</text>}
              </g>
            )
          }
          return (
            <g key={d.name}>
              {bar(d.issued, cx - barW - 2, styles.barIssued)}
              {bar(d.completed, cx + 2, styles.barDone)}
              <text x={cx} y={H - box.bottom + 18} className={styles.axisText} textAnchor="middle">{short(d.name)}</text>
            </g>
          )
        })}
      </svg>
    )
  }

  const hourChart = () => {
    const max = niceMax(Math.max(...hours.map((h) => Math.max(h.issued, h.served))))
    const step = hours.length > 1 ? plotW / (hours.length - 1) : 0
    const x = (i) => (hours.length > 1 ? box.left + step * i : box.left + plotW / 2)
    const y = (v) => box.top + plotH - (v / max) * plotH
    const line = (key, cls) => (
      <g>
        <polyline points={hours.map((h, i) => `${x(i)},${y(h[key])}`).join(' ')} className={cls} />
        {hours.map((h, i) => (
          <g key={h.hour}>
            <circle cx={x(i)} cy={y(h[key])} r={4.5} className={`${cls} ${styles.dot}`} />
            <text x={x(i)} y={y(h[key]) - 9} className={styles.valueText} textAnchor="middle">{h[key]}</text>
          </g>
        ))}
      </g>
    )
    return (
      <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={CHARTS.hourTitle}>
        {grid(max)}
        {line('issued', styles.lineIssued)}
        {line('served', styles.lineServed)}
        {hours.map((h, i) => (
          <text key={h.hour} x={x(i)} y={H - box.bottom + 18} className={styles.axisText} textAnchor="middle">{hourLabel(h.hour)}</text>
        ))}
      </svg>
    )
  }

  /* ---------- PDF ---------- */
  const filterText = () => {
    const room = rooms.find((r) => counterKey(r.department, r.roomNo) === f.counter)
    return [
      f.department || FILTERS.allDepartments,
      room ? `${room.name} - ${room.roomNo}` : FILTERS.allCounters,
      `${REPORT.priorityLabel} ${f.priority || REPORT.allPriority}`,
      f.consultant || FILTERS.allConsultants,
      `${REPORT.statusLabel} ${f.status ? statusLabel(f.status) : REPORT.all}`,
      `${REPORT.searchLabel} ${f.search.trim() || REPORT.all}`,
    ]
  }

  const makePdf = () => {
    const { colors: c, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    const width = pageW - margin * 2
    doc.setProperties({ title: REPORT.tabTitle })
    doc.viewerPreferences({ DisplayDocTitle: true })

    const printed = `${formatDate(todayIso())} ${hourLabel(now.getHours()).replace(' ', `:${pad(now.getMinutes())} `)}`
    const range = `${formatDate(f.from)}  ${REPORT.to}  ${formatDate(f.to)}`

    /* Header bar */
    doc.setFillColor(...c.navy)
    doc.rect(margin, margin, width, 58, 'F')
    doc.setFillColor(...c.coral)
    doc.rect(margin, margin + 58, width, 3, 'F')
    doc.setDrawColor(...c.coralSoft)
    doc.setLineWidth(1.2)
    doc.roundedRect(margin + 10, margin + 12, 50, 34, 4, 4)
    doc.setTextColor(...c.cream)
    doc.setFont(font, 'bold')
    doc.setFontSize(6)
    doc.text(REPORT.logo, margin + 35, margin + 26, { align: 'center' })
    doc.setFontSize(14)
    doc.text(REPORT.company, margin + 72, margin + 26)
    doc.setFontSize(8)
    doc.setFont(font, 'normal')
    doc.text(REPORT.branch, margin + 72, margin + 42)
    doc.setFont(font, 'bold')
    doc.setFontSize(15)
    doc.text(REPORT.title, pageW / 2 + 40, margin + 26, { align: 'center' })
    doc.setFontSize(9)
    doc.setTextColor(...c.coralSoft)
    doc.text(range, pageW / 2 + 40, margin + 42, { align: 'center' })
    doc.setTextColor(...c.cream)
    doc.setFontSize(8)
    doc.text(REPORT.city, pageW - margin - 10, margin + 24, { align: 'right' })
    doc.setFont(font, 'normal')
    doc.text(`${REPORT.printed} ${printed}`, pageW - margin - 10, margin + 42, { align: 'right' })

    /* Filter strip */
    let y = margin + 64
    doc.setFillColor(...c.stripe)
    doc.setDrawColor(...c.line)
    doc.rect(margin, y, width, 32, 'FD')
    const parts = filterText()
    const colW = (width - 140) / 3
    doc.setFontSize(7.5)
    doc.setTextColor(...c.navy)
    parts.forEach((p, i) => {
      doc.setFont(font, i < 3 ? 'bold' : 'normal')
      doc.text(p, margin + 10 + colW * (i % 3), y + (i < 3 ? 13 : 25))
    })
    doc.setFont(font, 'bold')
    doc.text(REPORT.location, pageW - margin - 10, y + 13, { align: 'right' })
    doc.text(REPORT.printedBy, pageW - margin - 10, y + 25, { align: 'right' })
    y += 40

    /* Six stat boxes */
    const boxW = (width - 5 * 8) / 6
    REPORT.stats.forEach((s, i) => {
      const x = margin + i * (boxW + 8)
      const value = s.key === 'wait' || s.key === 'service' ? `${stats[s.key]} min` : String(stats[s.key])
      doc.setFillColor(...(i % 2 ? c.stripe : c.tint))
      doc.setDrawColor(...c.line)
      doc.rect(x, y, boxW, 44, 'FD')
      doc.setFont(font, 'bold')
      doc.setFontSize(7.5)
      doc.setTextColor(...c.muted)
      doc.text(s.label, x + boxW / 2, y + 14, { align: 'center' })
      doc.setFontSize(15)
      doc.setTextColor(...(s.key === 'served' ? c.green : s.key === 'skipped' || s.key === 'peak' ? c.coral : c.navy))
      doc.text(value, x + boxW / 2, y + 34, { align: 'center' })
    })
    y += 52

    /* Two charts */
    const chartW = (width - 10) / 2
    const chartH = 150
    const pdfChart = (x, title, labels, series) => {
      doc.setDrawColor(...c.line)
      doc.rect(x, y, chartW, chartH)
      doc.setFont(font, 'bold')
      doc.setFontSize(9)
      doc.setTextColor(...c.navy)
      doc.text(title, x + 8, y + 14)
      const px = x + 26
      const py = y + 26
      const pw = chartW - 38
      const ph = chartH - 50
      if (!labels.length) {
        doc.setFont(font, 'normal')
        doc.setTextColor(...c.muted)
        doc.text(REPORT.empty, x + chartW / 2, y + chartH / 2, { align: 'center' })
        return
      }
      const max = niceMax(Math.max(...series.flatMap((s) => s.values)))
      doc.setFont(font, 'normal')
      doc.setFontSize(6.5)
      ticks(max).forEach((v) => {
        const ty = py + ph - (v / max) * ph
        doc.setDrawColor(...c.line)
        doc.setLineWidth(0.4)
        doc.line(px, ty, px + pw, ty)
        doc.setTextColor(...c.muted)
        doc.text(String(Math.round(v)), px - 4, ty + 2, { align: 'right' })
      })
      series.forEach((s, si) => {
        doc.setFillColor(...s.color)
        doc.rect(x + chartW - 130 + si * 62, y + 8, 7, 7, 'F')
        doc.setTextColor(...c.navy)
        doc.text(s.name, x + chartW - 120 + si * 62, y + 14)
      })
      const slot = pw / labels.length
      labels.forEach((l, i) => {
        doc.setTextColor(...c.muted)
        doc.text(short(l), px + slot * i + slot / 2, py + ph + 11, { align: 'center' })
      })
      series.forEach((s, si) => {
        doc.setFillColor(...s.color)
        doc.setDrawColor(...s.color)
        const points = s.values.map((v, i) => [px + slot * i + slot / 2, py + ph - (v / max) * ph])
        if (s.type === 'bar') {
          const bw = Math.min(14, slot / 3)
          points.forEach(([cx, top], i) => {
            const bx = cx + (si === 0 ? -bw - 1 : 1)
            doc.rect(bx, top, bw, py + ph - top, 'F')
            doc.setTextColor(...c.navy)
            doc.text(String(s.values[i]), bx + bw / 2, top - 2, { align: 'center' })
          })
        } else {
          doc.setLineWidth(1.4)
          points.forEach(([cx, cy], i) => {
            if (i) doc.line(points[i - 1][0], points[i - 1][1], cx, cy)
            doc.circle(cx, cy, 2, 'F')
            doc.setTextColor(...s.color)
            doc.text(String(s.values[i]), cx, cy - 4, { align: 'center' })
          })
        }
      })
    }
    pdfChart(margin, REPORT.deptChart, departments.map((d) => d.name), [
      { name: CHARTS.issued, type: 'bar', color: c.navy, values: departments.map((d) => d.issued) },
      { name: CHARTS.completed, type: 'bar', color: c.green, values: departments.map((d) => d.completed) },
    ])
    pdfChart(margin + chartW + 10, REPORT.hourChart, hours.map((h) => hourLabel(h.hour)), [
      { name: CHARTS.issued, type: 'line', color: c.navy, values: hours.map((h) => h.issued) },
      { name: CHARTS.completed, type: 'line', color: c.green, values: hours.map((h) => h.served) },
    ])
    y += chartH + 10

    const tableStyle = {
      theme: 'grid',
      styles: { font, fontSize: 7.5, cellPadding: 3.5, textColor: c.navy, lineColor: c.line, lineWidth: 0.5, halign: 'center' },
      headStyles: { fillColor: c.navy, textColor: c.cream, fontStyle: 'bold', lineColor: c.cream },
      alternateRowStyles: { fillColor: c.stripe },
      margin: { left: margin, right: margin, bottom: margin + 10 },
    }
    const empty = (cols) => [[{ content: REPORT.empty, colSpan: cols, styles: { textColor: c.coral } }]]

    /* Department summary */
    doc.setFillColor(...c.tint)
    doc.rect(margin, y, width, 18, 'F')
    doc.setFont(font, 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...c.coral)
    doc.text(REPORT.summaryTitle, margin + 8, y + 12.5)
    autoTable(doc, {
      ...tableStyle,
      startY: y + 20,
      head: [REPORT.summaryColumns],
      body: departments.length
        ? departments.map((d, i) => [i + 1, d.name, d.issued, d.called, d.serving, d.completed, d.skipped, d.wait.toFixed(1), d.service.toFixed(1), `${d.efficiency.toFixed(1)}%`])
        : empty(REPORT.summaryColumns.length),
      columnStyles: { 1: { halign: 'left', cellWidth: 150 } },
    })

    /* Token detail on a new page */
    doc.addPage()
    doc.setFillColor(...c.navy)
    doc.rect(margin, margin, width, 22, 'F')
    doc.setTextColor(...c.cream)
    doc.setFontSize(10)
    doc.text(REPORT.detailTitle.replace('{from}', formatDate(f.from)).replace('{to}', formatDate(f.to)), margin + 8, margin + 15)
    autoTable(doc, {
      ...tableStyle,
      startY: margin + 24,
      head: [REPORT.detailColumns],
      body: rows.length
        ? rows.map((t, i) => [i + 1, t.date, t.tokenNo, t.mrNo, t.name, deptName(t), t.consultant || '-', t.room || '-', t.priority, statusLabel(t.status).toUpperCase(), minText(waitOf(t)), minText(serviceOf(t))])
        : empty(REPORT.detailColumns.length),
      columnStyles: { 4: { halign: 'left' }, 5: { halign: 'left' }, 6: { halign: 'left' } },
    })

    /* Page numbers */
    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p += 1) {
      doc.setPage(p)
      doc.setFont(font, 'normal')
      doc.setFontSize(7.5)
      doc.setTextColor(...c.muted)
      doc.text(REPORT.page.replace('{p}', p).replace('{n}', pages), pageW - margin, pageH - 14, { align: 'right' })
    }
    return doc
  }

  const fileDate = (iso) => iso.replace(/-/g, '')

  const exportPdf = () => {
    makePdf().save(REPORT.fileName.replace('{from}', fileDate(f.from)).replace('{to}', fileDate(f.to)))
    showToast(TOAST.pdf)
  }

  const printReport = () => {
    const doc = makePdf()
    doc.autoPrint()
    const tab = window.open(doc.output('bloburl'), '_blank')
    showToast(tab ? TOAST.print : REPORT.popupBlocked)
  }

  /* ---------- Excel (CSV) ---------- */
  const exportExcel = () => {
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`
    const line = (list) => list.map(cell).join(',')
    const lines = [
      line([REPORT.title, `${formatDate(f.from)} ${REPORT.to} ${formatDate(f.to)}`]),
      '',
      line([EXCEL.summaryTitle]),
      line(REPORT_BOX.summaryColumns),
      ...departments.map((d, i) => line([i + 1, d.name, d.issued, d.called, d.completed, d.skipped, d.wait, d.service, `${d.efficiency}%`])),
      '',
      line([EXCEL.detailTitle]),
      line(REPORT_BOX.detailColumns),
      ...rows.map((t) => line([t.date, t.tokenNo, t.mrNo, t.name, deptName(t), t.consultant || '-', roomText(t), statusLabel(t.status), t.priority, minText(waitOf(t)), minText(serviceOf(t))])),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = EXCEL.fileName.replace('{from}', fileDate(f.from)).replace('{to}', fileDate(f.to))
    link.click()
    URL.revokeObjectURL(link.href)
    showToast(TOAST.excel)
  }

  /* ---------- Page ---------- */
  const select = (label, name, all, options) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={styles.input} name={name} value={form[name]} onChange={handleForm}>
        <option value="">{all}</option>
        {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.key} value={o.key}>{o.label}</option>))}
      </select>
    </label>
  )

  const statValue = (key) => (key === 'wait' || key === 'service' ? `${stats[key]} min` : stats[key])

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
          <span className={styles.subtitle}>{PAGE.subtitle}</span>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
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

      {/* ---------- Filters ---------- */}
      <section className={`${styles.card} ${styles.filterCard}`}>
        <div className={styles.filters}>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.from}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={form.from} onChange={handleForm} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.to}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={form.to} onChange={handleForm} />
          </label>
          {select(FILTERS.department, 'department', FILTERS.allDepartments, DEPARTMENTS)}
          {select(FILTERS.consultant, 'consultant', FILTERS.allConsultants, consultants)}
          {select(FILTERS.counter, 'counter', FILTERS.allCounters, rooms.map((r) => ({ key: counterKey(r.department, r.roomNo), label: `${r.name} - ${r.roomNo}` })))}
          {select(FILTERS.status, 'status', FILTERS.allStatus, STATUSES)}
        </div>
        <div className={styles.filters2}>
          {select(FILTERS.priority, 'priority', FILTERS.allPriorities, PRIORITIES)}
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.search}</span>
            <span className={styles.searchRow}>
              <input
                className={`${styles.input} ${styles.searchInput}`}
                name="search"
                value={form.search}
                placeholder={FILTERS.searchHint}
                onChange={handleForm}
                onKeyDown={(e) => e.key === 'Enter' && viewReport()}
              />
              <button type="button" className={styles.searchBtn} aria-label={FILTERS.search} onClick={viewReport}>
                {icon('search')}
              </button>
            </span>
          </label>
          <button type="button" className={styles.viewBtn} onClick={viewReport}>
            {icon('search')}
            {FILTERS.view}
          </button>
        </div>
      </section>

      {/* ---------- Count boxes ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.key}`]}`}>
            <span className={styles.statIcon}>{icon(s.icon, styles.statSvg)}</span>
            <div className={styles.statBody}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{statValue(s.key)}</span>
              <span className={styles.statNote}>{s.note.replace('{n}', stats.peakCount)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- Charts ---------- */}
      <div className={styles.chartGrid}>
        <section className={styles.card}>
          <div className={styles.cardBar}>
            <h2 className={styles.cardTitle}>
              {icon('bars', styles.barIcon)}
              {CHARTS.deptTitle}
            </h2>
            <span className={styles.cardNote}>{CHARTS.deptNote}</span>
          </div>
          <div className={styles.chartBody}>{departments.length ? deptChart() : <span className={styles.chartEmpty}>{CHARTS.deptEmpty}</span>}</div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardBar}>
            <h2 className={styles.cardTitle}>
              {icon('trend', styles.barIcon)}
              {CHARTS.hourTitle}
            </h2>
            <span className={styles.legend}>
              <span className={`${styles.legendDot} ${styles.dotIssued}`} />
              {CHARTS.tokensIssued}
              <span className={`${styles.legendDot} ${styles.dotServed}`} />
              {CHARTS.tokensServed}
            </span>
          </div>
          <div className={styles.chartBody}>{hours.length ? hourChart() : <span className={styles.chartEmpty}>{CHARTS.hourEmpty}</span>}</div>
        </section>
      </div>

      {/* ---------- Department wise report ---------- */}
      <section className={styles.card}>
        <div className={styles.reportBar}>
          <h2 className={styles.cardTitle}>
            {icon('report', styles.barIcon)}
            {REPORT_BOX.title}
          </h2>
          <div className={styles.exportBtns}>
            <button type="button" className={styles.printBtn} onClick={printReport}>
              {icon('print')}
              {REPORT_BOX.print}
            </button>
            <button type="button" className={styles.pdfBtn} onClick={exportPdf}>
              {icon('pdf')}
              {REPORT_BOX.pdf}
            </button>
            <button type="button" className={styles.excelBtn} onClick={exportExcel}>
              {icon('excel')}
              {REPORT_BOX.excel}
            </button>
          </div>
        </div>

        <div className={styles.tabs}>
          {REPORT_BOX.tabs.map((t) => (
            <button key={t.key} type="button" className={`${styles.tabBtn} ${tab === t.key ? styles.tabActive : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.tableWrap}>
          {tab === 'summary' ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  {REPORT_BOX.summaryColumns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {departments.length === 0 ? (
                  <tr>
                    <td colSpan={REPORT_BOX.summaryColumns.length} className={styles.empty}>{REPORT_BOX.summaryEmpty}</td>
                  </tr>
                ) : (
                  departments.map((d, i) => (
                    <tr key={d.name} className={styles.row}>
                      <td className={styles.td}>{i + 1}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{d.name}</td>
                      <td className={styles.td}>{d.issued}</td>
                      <td className={styles.td}>{d.called}</td>
                      <td className={styles.td}>{d.completed}</td>
                      <td className={`${styles.td} ${styles.skippedNum}`}>{d.skipped}</td>
                      <td className={styles.td}>{minText(d.wait)}</td>
                      <td className={styles.td}>{minText(d.service)}</td>
                      <td className={styles.td}>
                        <span className={styles.effPill}>{`${d.efficiency}%`}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  {REPORT_BOX.detailColumns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={REPORT_BOX.detailColumns.length} className={styles.empty}>{REPORT_BOX.detailEmpty}</td>
                  </tr>
                ) : (
                  rows.map((t) => (
                    <tr key={t.id} className={styles.row}>
                      <td className={`${styles.td} ${styles.mono}`}>{t.date}</td>
                      <td className={`${styles.td} ${styles.token}`}>{t.tokenNo}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{t.mrNo}</td>
                      <td className={styles.td}>{t.name}</td>
                      <td className={styles.td}>{deptName(t)}</td>
                      <td className={styles.td}>{t.consultant || '-'}</td>
                      <td className={styles.td}>{roomText(t)}</td>
                      <td className={styles.td}>
                        <span className={`${styles.status} ${styles[`status_${t.status}`]}`}>{statusLabel(t.status)}</span>
                      </td>
                      <td className={styles.td}>
                        <span className={styles.priority}>{t.priority}</span>
                      </td>
                      <td className={styles.td}>{minText(waitOf(t))}</td>
                      <td className={styles.td}>{minText(serviceOf(t))}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  )
}

export default TokenReports
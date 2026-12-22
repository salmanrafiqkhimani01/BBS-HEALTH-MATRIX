import { useState } from 'react'
import { jsPDF } from 'jspdf'
import styles from './RadiologyReports.module.css'
import { PAGE, COUNTERS, FILTERS, TABLE, MONTHS, LOADER, REPORT, PDF, RECORDS, ICONS } from './RadiologyReportsData'

const RadiologyReports = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [from, setFrom] = useState(todayIso())
  const [to, setTo] = useState(todayIso())
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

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

  /* 07-Oct-2026 and 02:25 PM like the old site */
  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[m - 1]}-${y}`
  }
  const time12 = (t) => {
    const [h, min] = t.split(':').map(Number)
    return `${pad(h % 12 || 12)}:${pad(min)} ${h < 12 ? 'AM' : 'PM'}`
  }
  const dateTime = (r) => `${formatDate(r.date)} ${time12(r.time)}`

  const fullName = (r) => [r.title, r.name].filter(Boolean).join(' ')
  const relativeText = (r) => [r.relation, r.relative].filter(Boolean).join(' ')

  const text = search.trim().toLowerCase()
  const rows = RECORDS.filter((r) => {
    const inRange = (!from || r.date >= from) && (!to || r.date <= to)
    const matches = !text || [r.name, r.mrNo, r.patientNo, r.service, r.doctor, r.relative].some((v) => v.toLowerCase().includes(text))
    return inRange && matches
  })

  const today = todayIso()
  const counts = {
    today: RECORDS.filter((r) => r.date === today).length,
    month: RECORDS.filter((r) => r.date.slice(0, 7) === today.slice(0, 7)).length,
    year: RECORDS.filter((r) => r.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Image (opens big in a new tab, like the old site) ---------- */
  const openImage = (r) => {
    const tab = window.open('', '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    tab.document.title = `${r.patientNo} - ${r.service}`
    tab.document.body.style.cssText = 'margin:0;min-height:100vh;display:flex;justify-content:center;background:#000'
    const img = tab.document.createElement('img')
    img.src = r.image
    img.alt = r.service
    img.style.cssText = 'max-width:100%;max-height:100vh;object-fit:contain'
    tab.document.body.append(img)
  }

  /* ---------- Radiology report PDF ---------- */
  const makePdf = (r) => {
    const { colors, sizes, margin, font } = PDF
    const doc = new jsPDF({ unit: 'pt', format: PDF.format, orientation: PDF.orientation })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    const width = pageW - margin * 2
    doc.setProperties({ title: `${REPORT.tabTitle}_${r.patientNo}` })
    doc.viewerPreferences({ DisplayDocTitle: true })

    const now = new Date()
    const nowText = `${formatDate(todayIso())} ${time12(`${now.getHours()}:${now.getMinutes()}`)}`
    const values = {
      name: fullName(r),
      relative: relativeText(r),
      ageDob: [r.age && `${r.age} YEARS`, r.dob && formatDate(r.dob)].filter(Boolean).join(' '),
      gender: r.gender,
      phone: r.phone,
      cnic: r.cnic,
      mrNo: r.mrNo,
      patientNo: r.patientNo,
      reportDate: dateTime(r),
      received: nowText,
      service: r.service,
    }
    const noLabel = r.patientNo.startsWith('I') ? REPORT.ipdLabel : REPORT.opdLabel

    /* Header: logo, hospital, department */
    doc.setDrawColor(...colors.coral)
    doc.setLineWidth(1.5)
    doc.roundedRect(margin, margin, 62, 30, 4, 4)
    doc.setTextColor(...colors.navy)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.logo)
    doc.text(REPORT.logo, margin + 31, margin + 13, { align: 'center' })

    doc.setFontSize(sizes.hospital)
    doc.text(REPORT.hospital, pageW / 2, margin + 12, { align: 'center' })
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.small)
    doc.setTextColor(...colors.muted)
    doc.text(REPORT.city, pageW / 2, margin + 24, { align: 'center' })
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.dept)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.department, pageW / 2, margin + 38, { align: 'center' })

    /* Title bar */
    let y = margin + 50
    doc.setFillColor(...colors.navy)
    doc.rect(margin, y, width, 22, 'F')
    doc.setFillColor(...colors.coral)
    doc.rect(margin, y + 22, width, 2, 'F')
    doc.setTextColor(...colors.cream)
    doc.setFontSize(sizes.bar)
    doc.text(REPORT.title, pageW / 2, y + 15, { align: 'center' })
    y += 32

    /* Patient & study details (two columns) */
    const rowH = 14
    const boxH = 20 + REPORT.left.length * rowH + 4
    doc.setFillColor(...colors.stripe)
    doc.setDrawColor(...colors.line)
    doc.setLineWidth(0.6)
    doc.rect(margin, y, width, boxH, 'FD')
    doc.setFillColor(...colors.tint)
    doc.rect(margin, y, width, 16, 'F')
    doc.setFontSize(sizes.sub)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.detailsTitle, margin + 8, y + 11)

    const column = (items, x, valueX) =>
      items.forEach((item, i) => {
        const rowY = y + 30 + i * rowH
        doc.setFont(font, 'normal')
        doc.setFontSize(sizes.label)
        doc.setTextColor(...colors.muted)
        doc.text(item.label || noLabel, x, rowY)
        doc.setFont(font, item.bold ? 'bold' : 'normal')
        doc.setFontSize(sizes.value)
        doc.setTextColor(...colors.navy)
        doc.text(String(values[item.key] || '-'), valueX, rowY, { maxWidth: width / 2 - (valueX - x) - 14 })
      })
    column(REPORT.left, margin + 10, margin + 80)
    column(REPORT.right, margin + width / 2 + 10, margin + width / 2 + 85)
    y += boxH

    /* Examination line */
    doc.setFillColor(...colors.navy)
    doc.rect(margin, y, width, 2, 'F')
    doc.setDrawColor(...colors.line)
    doc.rect(margin, y + 2, width, 20)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.text)
    doc.setTextColor(...colors.navy)
    doc.text(r.service, margin + 8, y + 15)
    y += 30

    /* Clinical history, findings, impression */
    REPORT.sections.forEach((s) => {
      const lines = doc.splitTextToSize(r[s.key] || '-', width - 16)
      const textH = Math.max(lines.length * 13 + 12, 28)
      if (y + 20 + textH > pageH - 140) {
        doc.addPage()
        y = margin
      }
      doc.setFillColor(...colors.navy)
      doc.rect(margin, y, width, 18, 'F')
      doc.setFont(font, 'bold')
      doc.setFontSize(sizes.sub + 1)
      doc.setTextColor(...colors.cream)
      doc.text(s.title, margin + 8, y + 12.5)
      doc.setDrawColor(...colors.line)
      doc.rect(margin, y + 18, width, textH)
      doc.setFont(font, 'normal')
      doc.setFontSize(sizes.text)
      doc.setTextColor(...colors.navy)
      doc.text(lines, margin + 8, y + 32)
      y += 18 + textH + 8
    })

    /* Report validation with the doctor */
    const validH = 78
    if (y + validH > pageH - margin) {
      doc.addPage()
      y = margin
    }
    doc.setFillColor(...colors.stripe)
    doc.setDrawColor(...colors.line)
    doc.rect(margin, y, width, validH, 'FD')
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.sub)
    doc.setTextColor(...colors.coral)
    doc.text(REPORT.validationTitle, margin + 8, y + 14)
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.label)
    doc.setTextColor(...colors.muted)
    doc.text(doc.splitTextToSize(REPORT.validationText, width / 2 - 20), margin + 8, y + 26)

    const signX = margin + width * 0.72
    doc.setDrawColor(...colors.navy)
    doc.setLineWidth(0.8)
    doc.line(signX - 60, y + 34, signX + 60, y + 34)
    doc.setFont(font, 'bold')
    doc.setFontSize(sizes.value + 0.5)
    doc.setTextColor(...colors.navy)
    doc.text(r.doctor || TABLE.notAssigned, signX, y + 46, { align: 'center' })
    doc.setFont(font, 'normal')
    doc.setFontSize(sizes.label)
    doc.setTextColor(...colors.muted)
    doc.text(REPORT.doctorRole, signX, y + 56, { align: 'center' })
    doc.setFontSize(sizes.foot)
    doc.text(REPORT.footer, margin + 8, y + validH - 8)

    return doc
  }

  /* Opens a blank tab straight away (so pop-up blockers allow it), shows the loader, then loads the PDF */
  const preview = (r) => {
    const tab = window.open('', '_blank')
    if (!tab) {
      showToast(REPORT.popupBlocked)
      return
    }
    setLoading(true)
    setTimeout(() => {
      tab.location.href = makePdf(r).output('bloburl')
      setLoading(false)
    }, LOADER.delay)
  }

  /* ---------- Table cells ---------- */
  const cell = (c, r) => {
    if (c.key === 'image') {
      return r.image ? (
        <button type="button" className={styles.thumbBtn} title={TABLE.viewImage} onClick={() => openImage(r)}>
          <img className={styles.thumb} src={r.image} alt={r.service} />
        </button>
      ) : (
        <span className={styles.noImage}>{TABLE.noImage}</span>
      )
    }
    if (c.key === 'preview') {
      return (
        <button type="button" className={styles.pdfBtn} onClick={() => preview(r)}>
          {icon('pdf')}
          {TABLE.pdf}
        </button>
      )
    }
    if (c.key === 'doctor') return r.doctor || <span className={styles.muted}>{TABLE.notAssigned}</span>
    if (c.key === 'name') return fullName(r)
    if (c.key === 'relative') return relativeText(r)
    if (c.key === 'dateTime') return dateTime(r)
    return r[c.key] || '-'
  }

  const cellClass = (c) => {
    if (c.mono) return `${styles.td} ${styles.mono}`
    if (c.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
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

      {/* ---------- Dates + search ---------- */}
      <section className={styles.card}>
        <div className={styles.filters}>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.from}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.to}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.search}</span>
            <span className={styles.searchWrap}>
              {icon('search', styles.searchIcon)}
              <input className={`${styles.input} ${styles.searchInput}`} type="text" value={search} placeholder={FILTERS.searchHint} onChange={(e) => setSearch(e.target.value)} />
            </span>
          </label>
        </div>
      </section>

      {/* ---------- Reports list ---------- */}
      <section className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c.key} className={styles.th}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.empty}>{TABLE.empty}</td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={styles.row}>
                    {TABLE.columns.map((c) => (
                      <td key={c.key} className={cellClass(c)}>{cell(c, r)}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Loader ---------- */}
      {loading && (
        <div className={styles.overlay}>
          <div className={styles.loaderBox}>
            <h3 className={styles.loaderText}>{LOADER.text}</h3>
            <span className={styles.spinner} />
          </div>
        </div>
      )}
    </div>
  )
}

export default RadiologyReports
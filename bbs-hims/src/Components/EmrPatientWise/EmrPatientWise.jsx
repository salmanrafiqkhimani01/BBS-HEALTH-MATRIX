import { useState } from 'react'
import styles from './EmrPatientWise.module.css'
import {
  PAGE,
  COUNTERS,
  NAV,
  OVERVIEW,
  INFO_CARDS,
  TEXT,
  TABS,
  GOOD_STATUS,
  MR_MODAL,
  MONTHS,
  PATIENTS,
  ICONS,
} from './EmrPatientWiseData'

const EmrPatientWise = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [tab, setTab] = useState(TABS[0].key)
  const [collapsed, setCollapsed] = useState(false)
  const [patient, setPatient] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [, setRefreshCount] = useState(0)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const SPAN = { 2: styles.span2, 3: styles.span3, 6: styles.span6 }

  const formatDate = (iso) => {
    if (!iso) return TEXT.dash
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const money = (v) => `${TEXT.currency} ${Number(v || 0).toLocaleString()}`
  const show = (v) => (v === undefined || v === null || v === '' ? TEXT.dash : v)
  const rowsFor = (key) => (patient && patient[key]) || []

  const activeTab = TABS.find((t) => t.key === tab)
  const today = todayIso()
  const counts = {
    patients: PATIENTS.length,
    today: PATIENTS.filter((p) => p.regDate === today).length,
  }

  const modalRows = PATIENTS.filter(
    (p) => (!search.from || p.date >= search.from) && (!search.to || p.date <= search.to)
  ).filter((p) => {
    const text = search.text.trim().toLowerCase()
    if (!text) return true
    return [p.mrNo, p.name, p.relative, p.gender, p.cnic, p.phone, p.age].some((v) => String(v).toLowerCase().includes(text))
  })

  /* ---------- Handlers ---------- */
  const handleSearch = (e) => {
    const { name, value } = e.target
    setSearch((prev) => ({ ...prev, [name]: value }))
  }

  const openModal = () => {
    setSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModalOpen(true)
  }

  const selectPatient = (p) => {
    setPatient(p)
    setModalOpen(false)
  }

  /* ---------- Render helpers ---------- */
  const renderHint = (b) => {
    if (b.hint === 'records') return `${rowsFor(b.key).length} ${TEXT.records}`
    if (b.type === 'vitalCards' && patient && patient[b.key]) return `${TEXT.recorded} ${formatDate(patient.erTime)}`
    return b.hint
  }

  const renderPill = (value) => (
    <span className={`${styles.statusPill} ${GOOD_STATUS.includes(value) ? styles.pillGood : styles.pillWarn}`}>{value}</span>
  )

  const renderCell = (col, row) => {
    if (col.action) {
      return (
        <button type="button" className={styles.viewBtn} onClick={() => window.print()} title={TEXT.print} aria-label={`${TEXT.print} ${row.reportNo}`}>
          {icon('print', styles.iconSvg)}
        </button>
      )
    }
    const value = row[col.key]
    if (col.pill) return value ? renderPill(value) : TEXT.dash
    if (col.date) return formatDate(value)
    if (col.money) return money(value)
    return show(value)
  }

  const cellClass = (col) => {
    if (col.mono || col.date || col.money) return `${styles.td} ${styles.mono}`
    if (col.strong) return `${styles.td} ${styles.name}`
    return styles.td
  }

  const renderInfo = (b) => (
    <div className={styles.infoGrid}>
      {b.fields.map((f) => {
        const value = patient ? patient[f.key] : ''
        return (
          <div key={f.key} className={styles.infoRow}>
            <span className={styles.infoLabel}>{f.label}</span>
            <span className={`${styles.infoValue} ${f.mono ? styles.mono : ''}`}>{f.date ? formatDate(value) : show(value)}</span>
          </div>
        )
      })}
    </div>
  )

  const renderVitals = (b) => {
    const data = (patient && patient[b.key]) || {}
    return (
      <div className={styles.vitalGrid}>
        {b.items.map((v) => (
          <div key={v.key} className={styles.vitalTile}>
            <span className={styles.vitalLabel}>{v.label}</span>
            <span className={styles.vitalValue}>
              {show(data[v.key])}
              <span className={styles.vitalUnit}>{v.unit}</span>
            </span>
          </div>
        ))}
      </div>
    )
  }

  const renderVitalCards = (b) => {
    const data = (patient && patient[b.key]) || {}
    return (
      <div className={styles.vitalCards}>
        {b.items.map((v) => {
          const item = data[v.key] || {}
          return (
            <div key={v.key} className={styles.vitalCard}>
              <span className={styles.vitalLabel}>{v.label}</span>
              <span className={styles.vitalBig}>
                {show(item.value)}
                <span className={styles.vitalUnit}>{v.unit}</span>
              </span>
              {v.sub && <span className={styles.vitalSub}>{v.sub}</span>}
              <span className={styles.vitalTrend}>{item.trend || TEXT.noTrend}</span>
            </div>
          )
        })}
      </div>
    )
  }

  const renderTags = (b) => {
    const items = rowsFor(b.key)
    if (items.length === 0) {
      return b.emptyPill ? <span className={`${styles.tag} ${styles.tagGood}`}>{b.empty}</span> : <p className={styles.emptyText}>{b.empty}</p>
    }
    return (
      <div className={styles.tags}>
        {items.map((t) => (
          <span key={t} className={`${styles.tag} ${b.warn ? styles.tagWarn : ''}`}>{t}</span>
        ))}
      </div>
    )
  }

  const renderList = (b) => {
    const items = rowsFor(b.key)
    if (items.length === 0) return <p className={styles.emptyText}>{b.empty}</p>
    return (
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={`${item.title}-${item.text}`} className={styles.listItem}>
            <div className={styles.listTop}>
              <span className={styles.listTitle}>{item.title}</span>
              <span className={styles.listMeta}>{/^\d{4}-\d{2}-\d{2}$/.test(item.meta) ? formatDate(item.meta) : item.meta}</span>
            </div>
            <p className={styles.listText}>{item.text}</p>
          </li>
        ))}
      </ul>
    )
  }

  const renderTable = (b) => {
    const rows = rowsFor(b.key)
    return (
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {b.columns.map((c) => (
                <th key={c.key} className={styles.th}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={b.columns.length} className={styles.empty}>{b.empty}</td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={`${b.key}-${i}`} className={styles.row}>
                  {b.columns.map((c) => (
                    <td key={c.key} className={cellClass(c)}>{renderCell(c, r)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    )
  }

  const renderMoney = (b) => {
    const rows = rowsFor(b.key)
    return b.items.map((m) => (
      <div key={m.key} className={`${styles.moneyCard} ${SPAN[2]}`}>
        <span className={`${styles.moneyIcon} ${m.warn ? styles.moneyIconWarn : ''}`}>{icon(m.icon, styles.iconSvg)}</span>
        <div className={styles.moneyText}>
          <span className={styles.moneyLabel}>{m.label}</span>
          <span className={styles.moneyValue}>{money(rows.reduce((sum, r) => sum + Number(r[m.key] || 0), 0))}</span>
        </div>
      </div>
    ))
  }

  const renderBody = (b) => {
    if (b.type === 'info') return renderInfo(b)
    if (b.type === 'vitals') return renderVitals(b)
    if (b.type === 'vitalCards') return renderVitalCards(b)
    if (b.type === 'tags') return renderTags(b)
    if (b.type === 'list') return renderList(b)
    return renderTable(b)
  }

  const renderBlock = (b, i) => {
    if (b.type === 'money') return renderMoney(b)
    const hint = renderHint(b)
    return (
      <section key={`${b.title}-${i}`} className={`${styles.card} ${SPAN[b.span]}`}>
        <div className={styles.cardBar}>
          {icon(b.icon, styles.cardIcon)}
          <h3 className={styles.cardTitle}>{b.title}</h3>
          {(hint || b.refresh) && (
            <div className={styles.barRight}>
              {hint && <span className={styles.recordsHint}>{hint}</span>}
              {b.refresh && (
                <button type="button" className={styles.refreshBtn} onClick={() => setRefreshCount((n) => n + 1)}>
                  {icon('refresh')}
                  {TEXT.refresh}
                </button>
              )}
            </div>
          )}
        </div>
        <div className={styles.cardBody}>{renderBody(b)}</div>
      </section>
    )
  }

  const alerts = patient ? patient.alerts : []

  return (
    <div className={styles.page}>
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

      <div className={`${styles.layout} ${collapsed ? styles.layoutCollapsed : ''}`}>
        {/* ---------- Left menu ---------- */}
        <aside className={`${styles.nav} ${collapsed ? styles.navCollapsed : ''}`}>
          <div className={styles.navBrand}>
            <span className={styles.navLogo}>{icon('heart', styles.navLogoIcon)}</span>
            {!collapsed && (
              <div className={styles.navBrandText}>
                <span className={styles.navBrandName}>{NAV.brand}</span>
                <span className={styles.navBrandSub}>{NAV.sub}</span>
              </div>
            )}
          </div>

          <nav className={styles.navList}>
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`${styles.navBtn} ${tab === t.key ? styles.navOn : ''}`}
                onClick={() => setTab(t.key)}
                title={t.label}
                aria-pressed={tab === t.key}
              >
                {icon(t.icon, styles.navIcon)}
                {!collapsed && <span className={styles.navLabel}>{t.label}</span>}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className={styles.collapseBtn}
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? NAV.expand : NAV.collapse}
            aria-label={collapsed ? NAV.expand : NAV.collapse}
          >
            {icon(collapsed ? 'expand' : 'collapse')}
            {!collapsed && <span className={styles.navLabel}>{NAV.collapse}</span>}
          </button>
        </aside>

        <div className={styles.main}>
          {/* ---------- Patient overview ---------- */}
          <section className={styles.overview}>
            <div className={styles.overviewTop}>
              <div className={styles.who}>
                <button type="button" className={styles.avatar} onClick={openModal} aria-label={OVERVIEW.openSearch} title={OVERVIEW.openSearch}>
                  {icon('user', styles.avatarIcon)}
                  <span className={styles.onlineDot} />
                </button>
                <div className={styles.whoText}>
                  <span className={styles.overviewEyebrow}>{OVERVIEW.eyebrow}</span>
                  <h2 className={styles.patientName}>{patient ? patient.name : OVERVIEW.noName}</h2>
                  <span className={styles.patientMeta}>{patient ? `${patient.gender} / ${patient.age}` : OVERVIEW.noMeta}</span>
                </div>
              </div>

              <div className={styles.overviewFields}>
                <div className={styles.field}>
                  <span className={styles.label}>{OVERVIEW.mrLabel}</span>
                  <div className={styles.lookup}>
                    <input
                      className={`${styles.input} ${styles.inputMono} ${styles.inputClick}`}
                      type="text"
                      value={patient ? patient.mrNo : ''}
                      placeholder={OVERVIEW.mrPlaceholder}
                      onClick={openModal}
                      readOnly
                    />
                    <button type="button" className={styles.lookupBtn} onClick={openModal} aria-label={OVERVIEW.openSearch} title={OVERVIEW.openSearch}>
                      {icon('search')}
                    </button>
                  </div>
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>{OVERVIEW.statusLabel}</span>
                  <div className={`${styles.statusBox} ${patient ? styles.statusBoxOn : ''}`}>
                    <span className={styles.statusDot} />
                    {patient ? patient.status : OVERVIEW.noStatus}
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.infoCards}>
              {INFO_CARDS.map((c) => (
                <div key={c.key} className={styles.infoCard}>
                  <span className={styles.infoCardIcon}>{icon(c.icon, styles.iconSvg)}</span>
                  <div className={styles.infoCardText}>
                    <span className={styles.infoCardLabel}>{c.label}</span>
                    <span className={styles.infoCardValue}>{patient ? show(patient[c.key]) : TEXT.dash}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.alertsRow}>
              <span className={styles.alertsLabel}>
                {icon('alert', styles.iconSvg)}
                {OVERVIEW.alertsLabel}
              </span>
              {alerts.length === 0 ? (
                <span className={styles.noAlerts}>{OVERVIEW.noAlerts}</span>
              ) : (
                alerts.map((a) => (
                  <span key={a} className={styles.alertPill}>{a}</span>
                ))
              )}
            </div>
          </section>

          {/* ---------- Tab content ---------- */}
          <div className={styles.blocks}>{activeTab.blocks.map((b, i) => renderBlock(b, i))}</div>
        </div>
      </div>

      {/* ---------- Search M.R.No popup ---------- */}
      {modalOpen && (
        <div className={styles.overlay} onClick={() => setModalOpen(false)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{MR_MODAL.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModalOpen(false)} aria-label={MR_MODAL.close}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.grid3}>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_MODAL.fromDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={search.from} onChange={handleSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_MODAL.toDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={search.to} onChange={handleSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{MR_MODAL.search}</span>
                  <input className={styles.input} type="text" name="text" value={search.text} onChange={handleSearch} autoFocus />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {MR_MODAL.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modalRows.length === 0 ? (
                      <tr>
                        <td colSpan={MR_MODAL.columns.length} className={styles.empty}>{MR_MODAL.empty}</td>
                      </tr>
                    ) : (
                      modalRows.map((p) => (
                        <tr key={p.id} className={patient && patient.id === p.id ? styles.rowOn : styles.row}>
                          <td className={styles.td}>
                            <button
                              type="button"
                              className={styles.selectBtn}
                              onClick={() => selectPatient(p)}
                              title={MR_MODAL.select}
                              aria-label={`${MR_MODAL.select} ${p.name}`}
                            >
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.name}`}>{p.name}</td>
                          <td className={styles.td}>{p.relative}</td>
                          <td className={styles.td}>{p.gender}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.cnic}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.age}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{MR_MODAL.footer}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmrPatientWise
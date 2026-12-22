import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './TokenManagement.module.css'
import { PAGE, BUTTONS, OPD_PATH, CONSOLE_PATH, FILTERS, DEPARTMENTS, STATUSES, STATS, TABLE, ACTIONS, CONFIRM, DETAIL, EXPORT, TOAST, TOKEN_STORE, RECORDS, ICONS } from './TokenManagementData'

const TokenManagement = () => {
  const navigate = useNavigate()
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

    /* Shared token list (also used by Queue Management and the Console) */
  const loadTokens = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(TOKEN_STORE))
      if (Array.isArray(saved)) return saved
    } catch {
      /* storage blocked: use the sample list */
    }
    return RECORDS
  }

  const [records, setRecords] = useState(loadTokens)
  const [filters, setFilters] = useState({ from: todayIso(), to: todayIso(), department: '', status: '' })
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(TABLE.pageSizes[0])
  const [page, setPage] = useState(1)
  const [confirm, setConfirm] = useState(null)
  const [detail, setDetail] = useState(null)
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

  /* 11:33 AM (table) and 09/09/2026, 11:33 am (detail) like the old site */
  const time12 = (t) => {
    if (!t) return '-'
    const [h, m] = t.split(':').map(Number)
    return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
  }
  const fullTime = (date, t) => {
    if (!t) return '-'
    const [y, m, d] = date.split('-')
    return `${m}/${d}/${y}, ${time12(t).toLowerCase()}`
  }
  const statusLabel = (key) => (STATUSES.find((s) => s.key === key) || { label: key }).label
  const roomText = (r) => (r.room ? `${r.room} • ${r.counter}` : '-')

  /* ---------- Filtering ---------- */
  const inPeriod = records.filter(
    (r) => (!filters.from || r.date >= filters.from) && (!filters.to || r.date <= filters.to) && (!filters.department || r.department === filters.department),
  )

  /* Count boxes follow dates + department (not the Status filter), like the old site */
  const stats = Object.fromEntries(STATS.map((s) => [s.key, s.status ? inPeriod.filter((r) => r.status === s.status).length : inPeriod.length]))

  const text = search.trim().toLowerCase()
  const rows = inPeriod.filter(
    (r) => (!filters.status || r.status === filters.status) && (!text || [r.tokenNo, r.name, r.mrNo, r.opdNo].some((v) => v.toLowerCase().includes(text))),
  )

  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  const pageRows = rows.slice(start, start + pageSize)

  /* Up to 5 page buttons around the current page */
  const first = Math.max(1, Math.min(current - 2, pages - 4))
  const pageNumbers = Array.from({ length: Math.min(5, pages) }, (_, i) => first + i)

  const setFilter = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setPage(1)
  }

  const runSearch = () => {
    setSearch(searchInput)
    setPage(1)
  }

  const showingText = TABLE.showing
    .replace('{from}', rows.length ? start + 1 : 0)
    .replace('{to}', start + pageRows.length)
    .replace('{total}', rows.length)

  /* ---------- Header buttons ---------- */
  const exportCsv = () => {
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`
    const lines = [
      EXPORT.columns.map(cell).join(','),
      ...rows.map((r, i) => [i + 1, r.tokenNo, r.mrNo, r.name, r.opdNo, r.department, roomText(r), time12(r.time), statusLabel(r.status), r.priority].map(cell).join(',')),
    ]
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = EXPORT.fileName.replace('{from}', filters.from).replace('{to}', filters.to)
    link.click()
    URL.revokeObjectURL(link.href)
    showToast(TOAST.exported)
  }

    /* Reloads the shared list so changes made on the other token pages show here */
  const refresh = () => {
    setRecords(loadTokens())
    setSearch(searchInput)
    showToast(TOAST.refreshed)
  }

    /* ---------- Hold / Restore / Skip ---------- */
  const saveRecords = (list) => {
    setRecords(list)
    try {
      localStorage.setItem(TOKEN_STORE, JSON.stringify(list))
    } catch {
      /* storage blocked: the change stays on this page only */
    }
  }

  const applyAction = () => {
    const { action, row } = confirm
    saveRecords(records.map((r) => (r.id === row.id ? { ...r, status: ACTIONS.result[action] } : r)))
    setConfirm(null)
    showToast(TOAST.updated.replace('{token}', row.tokenNo))
  }

    const openConsole = (r) => navigate(CONSOLE_PATH, { state: { room: r.room ? `${r.department}|${r.room}` : '', department: r.department } })

  const actionBtn = (r, action, cls, iconName) => (
    <button type="button" className={`${styles.rowBtn} ${cls}`} onClick={() => setConfirm({ action, row: r })}>
      {icon(iconName, styles.smallIcon)}
      {ACTIONS[action]}
    </button>
  )

  const detailValue = (f, r) => {
    if (f.key === 'priority') return <span className={`${styles.priority} ${styles.detailPill}`}>{r.priority}</span>
    if (f.key === 'status') return <span className={`${styles.status} ${styles[`status_${r.status}`]} ${styles.detailPill}`}>{statusLabel(r.status)}</span>
    if (f.key === 'room') return roomText(r)
    if (['time', 'callTime', 'serveTime', 'completeTime'].includes(f.key)) return fullTime(r.date, r[f.key])
    return r[f.key] || '-'
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.headLeft}>
          <span className={styles.headIcon}>{icon('clipboard', styles.headSvg)}</span>
          <div className={styles.titles}>
            <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
            <h1 className={styles.title}>{PAGE.title}</h1>
            <span className={styles.subtitle}>{PAGE.subtitle}</span>
          </div>
        </div>

        <div className={styles.headBtns}>
          <button type="button" className={styles.opdBtn} onClick={() => navigate(OPD_PATH)}>
            {icon('userPlus')}
            {BUTTONS.opd}
          </button>
          <button type="button" className={styles.headBtn} onClick={exportCsv}>
            {icon('download')}
            {BUTTONS.export}
          </button>
          <button type="button" className={styles.headBtn} onClick={refresh}>
            {icon('refresh')}
            {BUTTONS.refresh}
          </button>
        </div>
      </div>

      {/* ---------- Filters ---------- */}
      <section className={`${styles.card} ${styles.filterCard}`}>
        <div className={styles.filters}>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.from}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={filters.from} onChange={setFilter} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.to}</span>
            <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={filters.to} onChange={setFilter} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.department}</span>
            <select className={styles.input} name="department" value={filters.department} onChange={setFilter}>
              <option value="">{FILTERS.allDepartments}</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{FILTERS.status}</span>
            <select className={styles.input} name="status" value={filters.status} onChange={setFilter}>
              <option value="">{FILTERS.allStatus}</option>
              {STATUSES.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </label>
          <label className={`${styles.field} ${styles.searchField}`}>
            <span className={styles.label}>{FILTERS.search}</span>
            <span className={styles.searchRow}>
              <input
                className={`${styles.input} ${styles.searchInput}`}
                type="text"
                value={searchInput}
                placeholder={FILTERS.searchHint}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runSearch()}
              />
              <button type="button" className={styles.searchBtn} aria-label={FILTERS.search} onClick={runSearch}>
                {icon('search')}
              </button>
            </span>
          </label>
        </div>
      </section>

      {/* ---------- Count boxes ---------- */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.key} className={`${styles.stat} ${styles[`tone_${s.key}`]}`}>
            <span className={styles.statIcon}>{icon(s.icon, styles.statSvg)}</span>
            <div className={styles.statBody}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{stats[s.key]}</span>
              <span className={styles.statNote}>{s.note}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- Token list ---------- */}
      <section className={styles.card}>
        <div className={styles.listBar}>
          <h2 className={styles.listTitle}>
            {icon('list', styles.listIcon)}
            {TABLE.title}
          </h2>
          <div className={styles.listRight}>
            <span className={styles.showing}>{showingText}</span>
            <select
              className={styles.sizeSelect}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
            >
              {TABLE.pageSizes.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {TABLE.columns.map((c) => (
                  <th key={c} className={`${styles.th} ${c === 'Action' ? styles.thAction : ''}`}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={TABLE.columns.length} className={styles.empty}>
                    <span className={styles.emptyIcon}>{icon('ticket', styles.statSvg)}</span>
                    <strong className={styles.emptyTitle}>{TABLE.emptyTitle}</strong>
                    <span className={styles.emptyText}>{TABLE.emptyText}</span>
                  </td>
                </tr>
              ) : (
                pageRows.map((r, i) => (
                  <tr key={r.id} className={styles.row}>
                    <td className={styles.td}>{start + i + 1}</td>
                    <td className={`${styles.td} ${styles.token}`}>{r.tokenNo}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{r.mrNo}</td>
                    <td className={styles.td}>
                      <span className={styles.name}>{r.name}</span>
                      <span className={styles.sub}>{r.opdNo}</span>
                    </td>
                    <td className={styles.td}>{r.department}</td>
                    <td className={styles.td}>
                      <span>{r.room || '-'}</span>
                      <span className={styles.sub}>{r.counter || '-'}</span>
                    </td>
                    <td className={`${styles.td} ${styles.mono}`}>{time12(r.time)}</td>
                    <td className={styles.td}>
                      <span className={`${styles.status} ${styles[`status_${r.status}`]}`}>{statusLabel(r.status)}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.priority}>{r.priority}</span>
                    </td>
                    <td className={`${styles.td} ${styles.actions}`}>
                      <button type="button" className={`${styles.rowBtn} ${styles.viewBtn}`} onClick={() => setDetail(r)}>
                        {icon('eye', styles.smallIcon)}
                        {ACTIONS.view}
                      </button>
                      {r.status === 'hold' && actionBtn(r, 'restore', styles.restoreBtn, 'undo')}
                      {ACTIONS.active.includes(r.status) && actionBtn(r, 'hold', styles.holdBtn, 'pause')}
                      {(ACTIONS.active.includes(r.status) || r.status === 'hold') && actionBtn(r, 'skip', styles.skipBtn, 'forward')}
                      <button type="button" className={styles.consoleBtn} title={ACTIONS.console} aria-label={ACTIONS.console} onClick={() => openConsole(r)}>
                        {icon('monitor', styles.smallIcon)}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.listFoot}>
          <span className={styles.showing}>{`${rows.length} ${TABLE.records}`}</span>
          <div className={styles.pager}>
            <button type="button" className={styles.pageBtn} disabled={current === 1} onClick={() => setPage(current - 1)}>
              {icon('chevLeft', styles.smallIcon)}
            </button>
            {pageNumbers.map((n) => (
              <button key={n} type="button" className={`${styles.pageBtn} ${n === current ? styles.pageActive : ''}`} onClick={() => setPage(n)}>
                {n}
              </button>
            ))}
            <button type="button" className={styles.pageBtn} disabled={current === pages} onClick={() => setPage(current + 1)}>
              {icon('chevRight', styles.smallIcon)}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Patient token detail ---------- */}
      {detail && (
        <div className={styles.overlay} onClick={() => setDetail(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <div>
                <span className={styles.modalEyebrow}>{DETAIL.eyebrow}</span>
                <h3 className={styles.modalTitle}>{detail.tokenNo}</h3>
              </div>
              <button type="button" className={styles.closeBtn} aria-label={DETAIL.close} onClick={() => setDetail(null)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.detailGrid}>
              {DETAIL.fields.map((f) => (
                <div key={f.key} className={styles.detailBox}>
                  <span className={styles.detailLabel}>{f.label}</span>
                  <span className={styles.detailValue}>{detailValue(f, detail)}</span>
                </div>
              ))}
            </div>
            <div className={styles.modalFoot}>
              <button type="button" className={styles.ghostBtn} onClick={() => setDetail(null)}>{DETAIL.close}</button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Confirm Hold / Restore / Skip ---------- */}
      {confirm && (
        <div className={styles.overlay} onClick={() => setConfirm(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.dialogIcon}>{icon('question', styles.dialogSvg)}</div>
            <h3 className={styles.dialogTitle}>{CONFIRM.title.replace('{action}', confirm.action.toUpperCase())}</h3>
            <p className={styles.dialogText}>{CONFIRM.text}</p>
            <div className={styles.dialogBtns}>
              <button type="button" className={styles.yesBtn} onClick={applyAction}>{CONFIRM.yes}</button>
              <button type="button" className={styles.ghostBtn} onClick={() => setConfirm(null)}>{CONFIRM.cancel}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TokenManagement
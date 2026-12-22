import { useEffect, useRef, useState } from 'react'
import $ from 'jquery'
import select2 from 'select2'
import 'select2/dist/css/select2.min.css'
import styles from './PanelRights.module.css'
import { PAGE, COUNTERS, FORM_TEXT, TABLE_TEXT, COLUMNS, API, ICONS } from './PanelRightsData'

/* Connect Select2 to jQuery once (Select2 is a jQuery plugin) */
select2(window, $)

/* Calls the backend: returns the JSON reply, or null when the request failed */
const callApi = async (url, options = {}) => {
  try {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options })
    const data = await res.json()
    return res.ok && data.ok ? data : null
  } catch {
    return null
  }
}

/* A list without repeated names, A to Z */
const uniqueSorted = (list) => [...new Set(list)].sort((a, b) => a.localeCompare(b))

/* Draws an icon from one or more SVG paths */
const icon = (paths, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {[].concat(paths).map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* Panel Rights (Master Setups > Security > Panels Rights) */
const PanelRights = () => {
  const [module, setModule] = useState('')
  const [userId, setUserId] = useState('')
  const [search, setSearch] = useState('')
  /* Users of this location (HIMS_USERS, no Admin): { id, username, userType } */
  const [users, setUsers] = useState([])
  /* Active panels (HIMS_PANEL): { code, name } */
  const [panels, setPanels] = useState([])
  /* Panel codes the selected user has (HIMS_PANEL_RIGHTS.CAN_VIEW = 1) */
  const [allowedCodes, setAllowedCodes] = useState(() => new Set())
  /* The real <select> elements: Select2 is built on top of them */
  const moduleRef = useRef(null)
  const userRef = useRef(null)

  /* Module = User Type; User = one user of that type (the value is the user id) */
  const modules = uniqueSorted(users.map((u) => u.userType))
  const moduleUsers = users.filter((u) => u.userType === module).sort((a, b) => a.username.localeCompare(b.username))
  const user = users.find((u) => String(u.id) === userId) || null
  const selectedId = user ? user.id : 0
  const term = search.trim().toLowerCase()
  const rows = user ? panels.filter((p) => !term || p.name.toLowerCase().includes(term)) : []
  const counts = { panels: panels.length, allowed: user ? allowedCodes.size : 0 }

  /* Load the users and the panel list once */
  useEffect(() => {
    let alive = true
    Promise.all([callApi(API.users), callApi(`${API.panels}?userId=0`)]).then(([u, p]) => {
      if (!alive) return
      if (u) setUsers(u.users)
      if (p) setPanels(p.panels)
    })
    return () => {
      alive = false
    }
  }, [])

  /* Load the panels this user has */
  useEffect(() => {
    if (!selectedId) {
      setAllowedCodes(new Set())
      return
    }
    let alive = true
    callApi(`${API.panels}?userId=${selectedId}`).then((data) => {
      if (!alive || !data) return
      setPanels(data.panels)
      setAllowedCodes(new Set(data.panels.filter((p) => p.allowed).map((p) => p.code)))
    })
    return () => {
      alive = false
    }
  }, [selectedId])

  /* Select2 on the Module dropdown (built once) */
  useEffect(() => {
    const $select = $(moduleRef.current)
    $select.select2({
      width: '100%',
      placeholder: FORM_TEXT.modulePlaceholder,
      allowClear: true,
      minimumResultsForSearch: 0,
      dropdownParent: $select.parent(),
      language: { noResults: () => FORM_TEXT.noMatch },
    })
    /* A new module clears the user and the search */
    $select.on('change.panel', () => {
      setModule($select.val() || '')
      setUserId('')
      setSearch('')
    })
    return () => {
      $select.off('change.panel')
      $select.select2('destroy')
    }
  }, [users])

  /* Select2 on the User dropdown: built again when the module changes (new user list) */
  useEffect(() => {
    const $select = $(userRef.current)
    $select.select2({
      width: '100%',
      placeholder: FORM_TEXT.userPlaceholder,
      allowClear: true,
      minimumResultsForSearch: 0,
      dropdownParent: $select.parent(),
      language: { noResults: () => FORM_TEXT.noMatch },
    })
    $select.on('change.panel', () => setUserId($select.val() || ''))
    return () => {
      $select.off('change.panel')
      $select.select2('destroy')
    }
  }, [module, users])

  /* Show the chosen values inside Select2 when the code changes them (for example, cleared) */
  useEffect(() => {
    $(moduleRef.current).val(module).trigger('change.select2')
  }, [module, users])

  useEffect(() => {
    $(userRef.current).val(userId).trigger('change.select2')
  }, [userId, module, users])

  /* Change the switch at once, save it to HIMS_PANEL_RIGHTS, and switch it back if saving fails */
  const setAllowed = (code, on) =>
    setAllowedCodes((prev) => {
      const next = new Set(prev)
      if (on) next.add(code)
      else next.delete(code)
      return next
    })

  const togglePanel = async (code) => {
    if (!selectedId) return
    const on = !allowedCodes.has(code)
    setAllowed(code, on)
    const saved = await callApi(API.panels, {
      method: 'PUT',
      body: JSON.stringify({ userId: selectedId, panelCode: code, allowed: on }),
    })
    if (!saved) setAllowed(code, !on)
  }

  return (
    <div className={styles.page}>
      {/* ---------- Page header ---------- */}
      <header className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>
        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>
        <div className={styles.counters}>
          {COUNTERS.map((c) => (
            <div key={c.key} className={styles.counter}>
              <span className={styles.counterLabel}>{c.label}</span>
              <strong className={styles.counterValue}>{counts[c.key]}</strong>
            </div>
          ))}
        </div>
      </header>

      {/* ---------- Panel rights card ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            {icon(ICONS.users, styles.cardIcon)}
            {FORM_TEXT.title}
          </h2>
          {user && (
            <span className={styles.badge}>
              {FORM_TEXT.editing} {user.username}
            </span>
          )}
        </div>

        <div className={styles.cardBody}>
          <div className={styles.filters}>
            <div className={styles.field}>
              <label htmlFor="panel-module" className={styles.label}>{FORM_TEXT.module}</label>
              <span className={styles.selectBox}>
                <select id="panel-module" ref={moduleRef} className={styles.select} value={module} onChange={(e) => setModule(e.target.value)}>
                  <option value="">{FORM_TEXT.modulePlaceholder}</option>
                  {modules.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                {icon(ICONS.chevron, styles.chevron)}
              </span>
            </div>

            <div className={styles.field}>
              <label htmlFor="panel-user" className={styles.label}>{FORM_TEXT.user}</label>
              <span className={`${styles.selectBox} ${!module ? styles.boxDisabled : ''}`}>
                <select
                  id="panel-user"
                  ref={userRef}
                  className={styles.select}
                  value={userId}
                  disabled={!module}
                  onChange={(e) => setUserId(e.target.value)}
                >
                  <option value="">{FORM_TEXT.userPlaceholder}</option>
                  {moduleUsers.map((u) => (
                    <option key={u.id} value={String(u.id)}>{u.username}</option>
                  ))}
                </select>
                {icon(ICONS.chevron, styles.chevron)}
              </span>
            </div>

            <div className={styles.field}>
              <label htmlFor="panel-search" className={styles.label}>{FORM_TEXT.panel}</label>
              <span className={styles.searchBox}>
                {icon(ICONS.search)}
                <input
                  id="panel-search"
                  className={styles.searchInput}
                  type="text"
                  value={search}
                  placeholder={FORM_TEXT.panelSearch}
                  autoComplete="off"
                  onChange={(e) => setSearch(e.target.value)}
                />
              </span>
            </div>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {COLUMNS.map((c) => (
                    <th key={c.key} className={c.key === 'allow' ? styles.allowCol : ''}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!user && (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                )}
                {user && rows.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.noPanels}</td>
                  </tr>
                )}
                {rows.map((p) => {
                  const on = allowedCodes.has(p.code)
                  return (
                    <tr key={p.code} className={styles.row}>
                      <td className={styles.panelName}>{p.name}</td>
                      <td className={styles.allowCol}>
                        <label className={styles.toggle}>
                          <input
                            type="checkbox"
                            className={styles.toggleInput}
                            checked={on}
                            onChange={() => togglePanel(p.code)}
                            aria-label={p.name}
                          />
                          <span className={styles.toggleTrack}>
                            <span className={styles.toggleThumb} />
                          </span>
                          <span className={`${styles.toggleText} ${on ? styles.toggleTextOn : ''}`}>
                            {on ? TABLE_TEXT.allowed : TABLE_TEXT.noAccess}
                          </span>
                        </label>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PanelRights
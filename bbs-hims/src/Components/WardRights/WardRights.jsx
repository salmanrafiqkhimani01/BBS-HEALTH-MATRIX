import { useEffect, useRef, useState } from 'react'
import $ from 'jquery'
import select2 from 'select2'
import 'select2/dist/css/select2.min.css'
import styles from './WardRights.module.css'
import { PAGE, COUNTERS, FORM_TEXT, TABLE_TEXT, COLUMNS, API, ICONS } from './WardRightsData'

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

/* Ward Rights (Master Setups > Security > Wards Rights) */
const WardRights = () => {
  const [module, setModule] = useState('')
  const [userId, setUserId] = useState('')
  const [search, setSearch] = useState('')
    /* Users of this location (HIMS_USERS, no Admin): { id, username, userType } */
  const [users, setUsers] = useState([])
  /* Active wards (SETUP_HIMS_WARDS + SETUP_HIMS_HSERVICE): { code, ward, department } */
  const [wards, setWards] = useState([])
  /* WCODEs the selected user has (HIMS_WARD_RIGHTS.CAN_VIEW = 1) */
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
  const rows = user
    ? wards.filter((w) => !term || w.ward.toLowerCase().includes(term) || w.department.toLowerCase().includes(term))
    : []
  const counts = { wards: wards.length, allowed: user ? allowedCodes.size : 0 }

  /* Load the users and the ward list once */
  useEffect(() => {
    let alive = true
    Promise.all([callApi(API.users), callApi(`${API.wards}?userId=0`)]).then(([u, w]) => {
      if (!alive) return
      if (u) setUsers(u.users)
      if (w) setWards(w.wards)
    })
    return () => {
      alive = false
    }
  }, [])

  /* Load the wards this user has */
  useEffect(() => {
    if (!selectedId) {
      setAllowedCodes(new Set())
      return
    }
    let alive = true
    callApi(`${API.wards}?userId=${selectedId}`).then((data) => {
      if (!alive || !data) return
      setWards(data.wards)
      setAllowedCodes(new Set(data.wards.filter((w) => w.allowed).map((w) => w.code)))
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
    $select.on('change.ward', () => {
      setModule($select.val() || '')
      setUserId('')
      setSearch('')
    })
    return () => {
      $select.off('change.ward')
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
    $select.on('change.ward', () => setUserId($select.val() || ''))
    return () => {
      $select.off('change.ward')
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

    /* Change the switch at once, save it to HIMS_WARD_RIGHTS, and switch it back if saving fails */
  const setAllowed = (code, on) =>
    setAllowedCodes((prev) => {
      const next = new Set(prev)
      if (on) next.add(code)
      else next.delete(code)
      return next
    })

  const toggleWard = async (code) => {
    if (!selectedId) return
    const on = !allowedCodes.has(code)
    setAllowed(code, on)
    const saved = await callApi(API.wards, {
      method: 'PUT',
      body: JSON.stringify({ userId: selectedId, wardCode: code, allowed: on }),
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

      {/* ---------- Ward rights card ---------- */}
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
              <label htmlFor="ward-module" className={styles.label}>{FORM_TEXT.module}</label>
              <span className={styles.selectBox}>
                <select id="ward-module" ref={moduleRef} className={styles.select} value={module} onChange={(e) => setModule(e.target.value)}>
                  <option value="">{FORM_TEXT.modulePlaceholder}</option>
                                    {modules.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                {icon(ICONS.chevron, styles.chevron)}
              </span>
            </div>

            <div className={styles.field}>
              <label htmlFor="ward-user" className={styles.label}>{FORM_TEXT.user}</label>
              <span className={`${styles.selectBox} ${!module ? styles.boxDisabled : ''}`}>
                <select
                  id="ward-user"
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
              <label htmlFor="ward-search" className={styles.label}>{FORM_TEXT.ward}</label>
              <span className={styles.searchBox}>
                {icon(ICONS.search)}
                <input
                  id="ward-search"
                  className={styles.searchInput}
                  type="text"
                  value={search}
                  placeholder={FORM_TEXT.wardSearch}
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
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.noWards}</td>
                  </tr>
                )}
                {rows.map((w, i) => {
                                    const on = allowedCodes.has(w.code)
                  /* The department name is a chip on its first row, plain text below it */
                  const firstOfGroup = i === 0 || rows[i - 1].department !== w.department
                  return (
                    <tr key={w.code} className={styles.row}>
                      <td>
                        {firstOfGroup ? (
                          <span className={styles.groupChip}>{w.department}</span>
                        ) : (
                          <span className={styles.groupText}>{w.department}</span>
                        )}
                      </td>
                      <td className={styles.wardName}>{w.ward}</td>
                      <td className={styles.allowCol}>
                        <label className={styles.toggle}>
                          <input
                            type="checkbox"
                            className={styles.toggleInput}
                            checked={on}
                            onChange={() => toggleWard(w.code)}
                            aria-label={`${w.ward} (${w.department})`}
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

export default WardRights
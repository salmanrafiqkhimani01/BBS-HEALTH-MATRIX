import { useEffect, useRef, useState } from 'react'
import styles from './MenusRight.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  SELECTS,
  API,
  TABLE_TEXT,
  COLUMNS,
  ICONS,
} from './MenusRightData'

const EMPTY_VALUES = { module: '', user: '' }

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

const MenusRight = () => {
  const [values, setValues] = useState(EMPTY_VALUES)
  /* Users of this location: { id, username, userType } */
  const [users, setUsers] = useState([])
  /* Every screen: { id, group, name } */
  const [menus, setMenus] = useState([])
  /* MenuIDs the selected user is allowed to open */
  const [allowedIds, setAllowedIds] = useState(() => new Set())
  const [menuQuery, setMenuQuery] = useState('')
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const filtersRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (filtersRef.current && !filtersRef.current.contains(e.target)) setOpenKey(null)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  /* Load the users and the list of screens once */
  useEffect(() => {
    let alive = true
    Promise.all([callApi(API.users), callApi(`${API.menus}?userId=0`)]).then(([u, m]) => {
      if (!alive) return
      if (u) setUsers(u.users)
      if (m) setMenus(m.menus)
    })
    return () => {
      alive = false
    }
  }, [])

  /* The selected user (Module = User Type, User = Username) */
  const selectedUser = users.find((u) => u.userType === values.module && u.username === values.user) || null
  const selectedId = selectedUser ? selectedUser.id : 0

  /* Load the screens this user is allowed to open */
  useEffect(() => {
    if (!selectedId) {
      setAllowedIds(new Set())
      return
    }
    let alive = true
    callApi(`${API.menus}?userId=${selectedId}`).then((data) => {
      if (!alive || !data) return
      setMenus(data.menus)
      setAllowedIds(new Set(data.menus.filter((m) => m.allowed).map((m) => m.id)))
    })
    return () => {
      alive = false
    }
  }, [selectedId])

  const options = {
    module: uniqueSorted(users.map((u) => u.userType)),
    user: values.module ? uniqueSorted(users.filter((u) => u.userType === values.module).map((u) => u.username)) : [],
  }
  const mq = menuQuery.trim().toLowerCase()
  const rows = menus.filter((m) => !mq || m.name.toLowerCase().includes(mq) || m.group.toLowerCase().includes(mq))
  const allowed = values.user ? menus.filter((m) => allowedIds.has(m.id)).length : 0
  const counts = { menus: menus.length, allowed }

  const toggleMenu = (key, e) => {
    if (key === 'user' && !values.module) return
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const choose = (key, value) => {
    setValues((prev) => (key === 'module' ? { module: value, user: '' } : { ...prev, user: value }))
    setOpenKey(null)
    setQuery('')
  }

  /* Change the switch at once, save it to HIMS_UserRights, and switch it back if saving fails */
  const setAllowed = (menuId, on) =>
    setAllowedIds((prev) => {
      const next = new Set(prev)
      if (on) next.add(menuId)
      else next.delete(menuId)
      return next
    })

  const toggleAccess = async (menuId) => {
    if (!selectedId) return
    const on = !allowedIds.has(menuId)
    setAllowed(menuId, on)
    const saved = await callApi(API.menus, {
      method: 'PUT',
      body: JSON.stringify({ userId: selectedId, menuId, allowed: on }),
    })
    if (!saved) setAllowed(menuId, !on)
  }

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

      <section className={styles.card}>
        <div className={styles.cardBar}>
          <h2 className={styles.cardTitle}>
            <svg className={styles.titleIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {ICONS.userShield.map((d) => <path key={d} d={d} />)}
            </svg>
            {FORM_TEXT.title}
          </h2>
          {values.user && (
            <span className={styles.editTag}>
              {FORM_TEXT.editing} {values.user}
            </span>
          )}
        </div>

        <div ref={filtersRef} className={styles.filters}>
          {SELECTS.map((s) => {
            const isOpen = openKey === s.key
            const current = values[s.key]
            const disabled = s.key === 'user' && !values.module
            const matches = options[s.key].filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

            return (
              <div key={s.key} className={styles.field}>
                <span id={`mr-${s.key}-label`} className={styles.label}>{s.label}</span>
                <div className={styles.combo}>
                  <button
                    type="button"
                    className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
                    onClick={(e) => toggleMenu(s.key, e)}
                    disabled={disabled}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-labelledby={`mr-${s.key}-label`}
                  >
                    <span className={current ? styles.comboValue : styles.comboPlaceholder}>
                      {current || s.placeholder}
                    </span>
                    <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d={isOpen ? ICONS.chevUp : ICONS.chevDown} />
                    </svg>
                  </button>

                  {current && (
                    <button
                      type="button"
                      className={styles.comboClear}
                      onClick={() => choose(s.key, '')}
                      aria-label={`${FORM_TEXT.clearValue}: ${s.label}`}
                    >
                      <svg className={styles.clearIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d={ICONS.close} />
                      </svg>
                    </button>
                  )}

                  {isOpen && (
                    <div className={`${styles.menu} ${openUp ? styles.menuUp : ''}`}>
                      <input
                        className={styles.menuSearch}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Escape' && setOpenKey(null)}
                        placeholder={FORM_TEXT.search}
                        aria-label={`${FORM_TEXT.search} ${s.label}`}
                        autoFocus
                      />
                      <ul className={styles.menuList} role="listbox" aria-labelledby={`mr-${s.key}-label`}>
                        {matches.length === 0 ? (
                          <li className={styles.noMatch}>{FORM_TEXT.noMatch}</li>
                        ) : (
                          matches.map((o) => (
                            <li key={o}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={o === current}
                                className={`${styles.option} ${o === current ? styles.optionActive : ''}`}
                                onClick={() => choose(s.key, o)}
                              >
                                {o}
                              </button>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          <label className={styles.field}>
            <span className={styles.label}>{FORM_TEXT.menuLabel}</span>
            <span className={styles.searchBox}>
              <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {ICONS.search.map((d) => <path key={d} d={d} />)}
              </svg>
              <input
                className={styles.searchInput}
                type="text"
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
                placeholder={FORM_TEXT.menuSearch}
              />
            </span>
          </label>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c.key} className={`${styles.th} ${c.key === 'insert' ? styles.thInsert : ''}`}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!values.user ? (
                <tr>
                  <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.selectUser}</td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.noMatch}</td>
                </tr>
              ) : (
                rows.map((m, i) => {
                  const checked = allowedIds.has(m.id)
                  const firstOfGroup = i === 0 || rows[i - 1].group !== m.group
                  return (
                    <tr key={m.id} className={checked ? styles.rowOn : ''}>
                      <td className={styles.td}>
                        {firstOfGroup ? (
                          <span className={styles.groupChip}>{m.group}</span>
                        ) : (
                          <span className={styles.groupSame}>{m.group}</span>
                        )}
                      </td>
                      <td className={`${styles.td} ${styles.name}`}>{m.name}</td>
                      <td className={styles.td}>
                        <label className={styles.toggle}>
                          <input
                            type="checkbox"
                            className={styles.toggleInput}
                            checked={checked}
                            onChange={() => toggleAccess(m.id)}
                            aria-label={`${TABLE_TEXT.insert} ${m.group} – ${m.name}`}
                          />
                          <span className={styles.toggleTrack}>
                            <span className={styles.toggleThumb} />
                          </span>
                          <span className={styles.toggleText}>{checked ? TABLE_TEXT.on : TABLE_TEXT.off}</span>
                        </label>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default MenusRight
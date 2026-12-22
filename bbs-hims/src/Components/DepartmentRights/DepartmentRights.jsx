import { useEffect, useRef, useState } from 'react'
import styles from './DepartmentRights.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  SELECTS,
  API,
  TABLE_TEXT,
  COLUMNS,
  ICONS,
} from './DepartmentRightsData'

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

const DepartmentRights = () => {
  const [values, setValues] = useState(EMPTY_VALUES)
  /* Users of this location: { id, username, userType } */
  const [users, setUsers] = useState([])
  /* OPD departments (HIMS_OPD_DEPART): { code, name } */
  const [departments, setDepartments] = useState([])
  /* OPD_CODEs assigned to the selected user */
  const [assignedCodes, setAssignedCodes] = useState(() => new Set())
  const [deptQuery, setDeptQuery] = useState('')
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

  /* Load the users and the departments once */
  useEffect(() => {
    let alive = true
    Promise.all([callApi(API.users), callApi(`${API.departments}?userId=0`)]).then(([u, d]) => {
      if (!alive) return
      if (u) setUsers(u.users)
      if (d) setDepartments(d.departments)
    })
    return () => {
      alive = false
    }
  }, [])

  /* The selected user (Module = User Type, User = Username) */
  const selectedUser = users.find((u) => u.userType === values.module && u.username === values.user) || null
  const selectedId = selectedUser ? selectedUser.id : 0

  /* Load the departments assigned to this user */
  useEffect(() => {
    if (!selectedId) {
      setAssignedCodes(new Set())
      return
    }
    let alive = true
    callApi(`${API.departments}?userId=${selectedId}`).then((data) => {
      if (!alive || !data) return
      setDepartments(data.departments)
      setAssignedCodes(new Set(data.departments.filter((d) => d.assigned).map((d) => d.code)))
    })
    return () => {
      alive = false
    }
  }, [selectedId])

  const options = {
    module: uniqueSorted(users.map((u) => u.userType)),
    user: values.module ? uniqueSorted(users.filter((u) => u.userType === values.module).map((u) => u.username)) : [],
  }
  const rows = departments.filter((d) => d.name.toLowerCase().includes(deptQuery.trim().toLowerCase()))
  const assigned = values.user ? departments.filter((d) => assignedCodes.has(d.code)).length : 0
  const counts = { departments: departments.length, assigned }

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

  /* Assign / Remove at once, save it to USER_OPD_MAPPING, and undo it if saving fails */
  const setAssigned = (code, on) =>
    setAssignedCodes((prev) => {
      const next = new Set(prev)
      if (on) next.add(code)
      else next.delete(code)
      return next
    })

  const toggleAccess = async (code) => {
    if (!selectedId) return
    const on = !assignedCodes.has(code)
    setAssigned(code, on)
    const saved = await callApi(API.departments, {
      method: 'PUT',
      body: JSON.stringify({ userId: selectedId, opdCode: code, assigned: on }),
    })
    if (!saved) setAssigned(code, !on)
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
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {values.user && (
            <span className={styles.cardHint}>
              {values.user} · {assigned} / {departments.length} {TABLE_TEXT.assignedHint}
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
                <span id={`opd-${s.key}-label`} className={styles.label}>{s.label}</span>
                <div className={styles.combo}>
                  <button
                    type="button"
                    className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
                    onClick={(e) => toggleMenu(s.key, e)}
                    disabled={disabled}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-labelledby={`opd-${s.key}-label`}
                  >
                    <span className={current ? styles.comboValue : styles.comboPlaceholder}>
                      {current || s.placeholder}
                    </span>
                    <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d={isOpen ? ICONS.chevUp : ICONS.chevDown} />
                    </svg>
                  </button>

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
                      <ul className={styles.menuList} role="listbox" aria-labelledby={`opd-${s.key}-label`}>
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
            <span className={styles.label}>{FORM_TEXT.departmentLabel}</span>
            <span className={styles.searchBox}>
              <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {ICONS.search.map((d) => <path key={d} d={d} />)}
              </svg>
              <input
                className={styles.searchInput}
                type="text"
                value={deptQuery}
                onChange={(e) => setDeptQuery(e.target.value)}
                placeholder={FORM_TEXT.departmentSearch}
              />
            </span>
          </label>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c.key} className={`${styles.th} ${c.key === 'action' ? styles.thAction : ''}`}>{c.label}</th>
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
                rows.map((dept) => {
                  const on = assignedCodes.has(dept.code)
                  return (
                    <tr key={dept.code} className={on ? styles.rowOn : ''}>
                      <td className={`${styles.td} ${styles.name}`}>
                        {dept.name}
                        {on && <span className={styles.badge}>{TABLE_TEXT.assignedBadge}</span>}
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={on ? styles.removeBtn : styles.assignBtn}
                          onClick={() => toggleAccess(dept.code)}
                          aria-pressed={on}
                        >
                          <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d={on ? ICONS.minus : ICONS.plus} />
                          </svg>
                          {on ? TABLE_TEXT.remove : TABLE_TEXT.assign}
                        </button>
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

export default DepartmentRights
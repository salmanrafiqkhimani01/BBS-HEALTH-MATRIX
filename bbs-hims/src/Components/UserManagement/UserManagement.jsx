import { useEffect, useState } from 'react'
import styles from './UserManagement.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  LABELS,
  LINK_TYPES,
  AREAS,
  USER_TYPES,
  EMPTY_FORM,
  MODAL_TEXT,
  PAGE_SIZE,
  MODALS,
  CONSULTANTS,
  DOCTORS,
    DONE_TEXT,
  API,
  MSG,
  ICONS,
} from './UserManagementData'

/* Calls the backend and returns its JSON; a failed call throws the server's message */
const api = async (url, options = {}) => {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }).catch(() => {
    throw new Error(MSG.failed)
  })
  /* Without the /api proxy in vite.config.js the site sends back its own page instead of JSON */
  const data = await res.json().catch(() => null)
  if (!data) throw new Error(MSG.notApi)
  if (!res.ok) throw new Error(data.message || MSG.failed)
  return data
}

/* Name of the linked consultant / doctor, found by its code */
const linkNameOf = (u) => {
  if (u.linkCode === null || u.linkCode === undefined) return ''
  const list = u.linkType === 'doctor' ? DOCTORS : CONSULTANTS
  return list.find((x) => x.code === u.linkCode)?.name ?? ''
}

const UserManagement = () => {
  const [users, setUsers] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [linkType, setLinkType] = useState(LINK_TYPES[0].key)
  const [area, setArea] = useState(AREAS[0].key)
  const [editingId, setEditingId] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [modal, setModal] = useState(null)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [confirm, setConfirm] = useState(null)
    const [done, setDone] = useState(null)

  /* Load the users from SQL Server (again after every save) */
  useEffect(() => {
    let alive = true
    api(API.users)
      .then((data) => alive && setUsers(data.users ?? []))
      .catch((err) => alive && setNotice({ type: 'error', text: err.message }))
    return () => {
      alive = false
    }
  }, [reloadKey])

  
  /* The "saved / updated" pop-up closes by itself after 3 seconds */
  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(null), 3000)
    return () => clearTimeout(timer)
  }, [done])

  const counts = {
    users: users.length,
    active: users.filter((u) => u.status === 'Active').length,
  }
  const linkLabel = linkType === 'doctor' ? LABELS.doctor : LABELS.consultant

  const sources = {
    users: users.map((u) => ({ ...u, fullName: `${u.firstName} ${u.lastName}`.trim() })),
    consultant: CONSULTANTS,
    doctor: DOCTORS,
  }
  const config = modal ? MODALS[modal] : null
  const q = query.trim().toLowerCase()
  const matches = modal
    ? sources[modal].filter((row) => !q || config.columns.some((c) => String(row[c.key] ?? '').toLowerCase().includes(q)))
    : []
  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
  const pageRows = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const openModal = (key) => {
    setModal(key)
    setQuery('')
    setPage(1)
  }

  const closeModal = () => setModal(null)

  const handleQuery = (e) => {
    setQuery(e.target.value)
    setPage(1)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const changeLinkType = (key) => {
    setLinkType(key)
    setForm((prev) => ({ ...prev, linkName: '', linkCode: '' }))
  }

  const handlePick = (row) => {
    if (modal === 'users') {
      setForm({
        userId: String(row.userId),
        linkName: linkNameOf(row),
        linkCode: row.linkCode ?? '',
        firstName: row.firstName,
        lastName: row.lastName,
        userType: row.userType,
        email: row.email,
        username: row.username,
        password: '',
      })
      setLinkType(row.linkType)
      setArea(AREAS.some((a) => a.key === row.area) ? row.area : AREAS[0].key)
      setEditingId(row.id)
      setShowPassword(false)
    } else {
      setForm((prev) => ({ ...prev, linkName: row.name, linkCode: row.code }))
    }
    closeModal()
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setLinkType(LINK_TYPES[0].key)
    setArea(AREAS[0].key)
    setEditingId(null)
    setShowPassword(false)
  }

  /* Send the form to the backend: new user = POST, existing user = PUT */
  const saveRecord = async () => {
    const data = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      userType: form.userType,
      email: form.email.trim(),
      username: form.username.trim(),
      password: form.password,
      linkType,
      linkCode: form.linkCode,
      area,
    }
    /* editingId is the user's key (SYS_ID|LOCA_CODE|U_ID); encoded because it has | in it */
    const url = editingId ? `${API.users}/${encodeURIComponent(editingId)}` : API.users
    await api(url, { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(data) })
  }

    /* Save at once (no confirm pop-up); a pop-up with a green check shows when it is done */
  const handleSave = async (e) => {
    e.preventDefault()
    setNotice(null)
    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim()
    const wasEditing = Boolean(editingId)
    setSaving(true)
    try {
      await saveRecord()
      setDone({ updated: wasEditing, name: fullName || form.username.trim() })
      handleClear()
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  const renderCell = (row, col) => {
    const value = row[col.key]
    if (col.type === 'badge') return <span className={styles.typeBadge}>{value}</span>
    if (col.type === 'status') {
      return (
        <span className={styles.status}>
          <span className={styles.statusDot} />
          {value}
        </span>
      )
    }
    return value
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

      <form className={styles.card} onSubmit={handleSave} autoComplete="off">
        <div className={styles.cardBar}>
          <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          {editingId && <span className={styles.editTag}>{FORM_TEXT.editing}</span>}
        </div>

        <div className={styles.grid}>
          <div className={styles.field}>
            <label htmlFor="um-user-id" className={styles.label}>{LABELS.userId}</label>
            <div className={styles.inputWrap}>
              <input
                id="um-user-id"
                className={`${styles.input} ${styles.inputAuto} ${styles.withIcon}`}
                type="text"
                value={form.userId}
                placeholder={FORM_TEXT.userIdHint}
                onClick={() => openModal('users')}
                readOnly
              />
              <button type="button" className={styles.iconBtn} onClick={() => openModal('users')} aria-label={MODALS.users.title}>
                <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  {ICONS.search.map((d) => <path key={d} d={d} />)}
                </svg>
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="um-link" className={styles.label}>{linkLabel}</label>
            <div className={styles.inputWrap}>
              <input
                id="um-link"
                className={`${styles.input} ${styles.withIcon}`}
                type="text"
                value={form.linkName}
                placeholder={FORM_TEXT.linkHint}
                onClick={() => openModal(linkType)}
                readOnly
              />
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => openModal(linkType)}
                aria-label={MODALS[linkType].title}
              >
                <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  {ICONS.search.map((d) => <path key={d} d={d} />)}
                </svg>
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <span id="um-link-type" className={styles.label}>{LABELS.linkType}</span>
            <div className={styles.segment} role="radiogroup" aria-labelledby="um-link-type">
              {LINK_TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="radio"
                  aria-checked={linkType === t.key}
                  className={`${styles.segBtn} ${linkType === t.key ? styles.segOn : ''}`}
                  onClick={() => changeLinkType(t.key)}
                >
                  <svg className={styles.segIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={t.icon} />
                  </svg>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>
              {LABELS.firstName} <span className={styles.req}>*</span>
            </span>
            <input className={styles.input} type="text" name="firstName" value={form.firstName} onChange={handleChange} required />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              {LABELS.lastName} <span className={styles.req}>*</span>
            </span>
            <input className={styles.input} type="text" name="lastName" value={form.lastName} onChange={handleChange} required />
          </label>

          <div className={styles.field}>
            <span id="um-area" className={styles.label}>{LABELS.area}</span>
            <div className={styles.pills} role="radiogroup" aria-labelledby="um-area">
              {AREAS.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  role="radio"
                  aria-checked={area === a.key}
                  className={`${styles.pill} ${area === a.key ? styles.pillOn : ''}`}
                  onClick={() => setArea(a.key)}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>{LABELS.userType}</span>
            <select
              className={`${styles.input} ${styles.select}`}
              name="userType"
              value={form.userType}
              onChange={handleChange}
            >
              {USER_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              {LABELS.email} <span className={styles.req}>*</span>
            </span>
            <input className={styles.input} type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              {LABELS.username} <span className={styles.req}>*</span>
            </span>
            <input
              className={styles.input}
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              autoComplete="off"
              required
            />
          </label>

          <div className={styles.field}>
            <label htmlFor="um-password" className={styles.label}>
              {LABELS.password} <span className={styles.req}>*</span>
            </label>
            <div className={styles.inputWrap}>
              <input
                id="um-password"
                className={`${styles.input} ${styles.withIcon}`}
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required={!editingId}
              />
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? FORM_TEXT.hidePassword : FORM_TEXT.showPassword}
              >
                <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  {(showPassword ? ICONS.eyeOff : ICONS.eye).map((d) => <path key={d} d={d} />)}
                </svg>
              </button>
            </div>
            {editingId && <span className={styles.hint}>{FORM_TEXT.passwordHint}</span>}
          </div>
        </div>

        <div className={styles.actions}>
          <button type="submit" className={styles.saveBtn} disabled={saving}>
            {saving ? FORM_TEXT.saving : FORM_TEXT.save}
          </button>
          <button type="button" className={styles.clearBtn} onClick={handleClear}>{FORM_TEXT.clear}</button>
          <span className={styles.requiredNote}>
            <span className={styles.req}>*</span> {FORM_TEXT.requiredNote}
          </span>
        </div>

        {/* Message from the server (saved / error) */}
        {notice && (
          <p className={`${styles.notice} ${styles[`notice_${notice.type}`]}`} role={notice.type === 'error' ? 'alert' : 'status'}>
            {notice.text}
          </p>
        )}
      </form>

      {modal && (
        <div className={styles.overlay} onClick={closeModal}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="um-modal-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === 'Escape' && closeModal()}
          >
            <div className={styles.modalHead}>
              <h3 id="um-modal-title" className={styles.modalTitle}>{config.title}</h3>
              <button type="button" className={styles.closeBtn} onClick={closeModal} aria-label={MODAL_TEXT.close}>
                <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.close} />
                </svg>
              </button>
            </div>

            <div className={styles.modalSearch}>
              <label className={styles.field}>
                <span className={styles.label}>{config.search}</span>
                <span className={styles.searchBox}>
                  <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    {ICONS.search.map((d) => <path key={d} d={d} />)}
                  </svg>
                  <input className={styles.searchInput} type="text" value={query} onChange={handleQuery} autoFocus />
                </span>
              </label>
              <span className={styles.resultCount}>
                {matches.length} {MODAL_TEXT.results}
              </span>
            </div>

            <div className={styles.modalTable}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>{MODAL_TEXT.action}</th>
                    {config.columns.map((c) => (
                      <th key={c.key} className={styles.th}>{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr>
                      <td colSpan={config.columns.length + 1} className={styles.empty}>{MODAL_TEXT.empty}</td>
                    </tr>
                  ) : (
                    pageRows.map((row, i) => (
                      <tr key={`${row.id ?? row.code}-${i}`} className={styles.row}>
                        <td className={styles.td}>
                          <button type="button" className={styles.pickBtn} onClick={() => handlePick(row)}>
                            {MODAL_TEXT.select}
                          </button>
                        </td>
                        {config.columns.map((c) => (
                          <td
                            key={c.key}
                            className={`${styles.td} ${c.type === 'name' ? styles.name : ''} ${c.type === 'mono' ? styles.mono : ''}`}
                          >
                            {renderCell(row, c)}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.pager}>
              <button
                type="button"
                className={styles.pageBtn}
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
              >
                <svg className={styles.pageIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.chevLeft} />
                </svg>
                {MODAL_TEXT.prev}
              </button>
              <span className={styles.pageInfo}>
                {MODAL_TEXT.page} {page} {MODAL_TEXT.of} {totalPages}
              </span>
              <button
                type="button"
                className={styles.pageBtn}
                onClick={() => setPage((p) => p + 1)}
                disabled={page === totalPages}
              >
                {MODAL_TEXT.next}
                <svg className={styles.pageIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d={ICONS.chevRight} />
                </svg>
              </button>
            </div>

            <div className={styles.modalFoot}>{MODAL_TEXT.footer}</div>
          </div>
        </div>
      )}

            {done && (
        <div className={styles.overlay} onClick={() => setDone(null)}>
          <div
            className={`${styles.dialog} ${styles.dialogOk}`}
            role="alertdialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.successIcon}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={ICONS.check} />
              </svg>
            </div>
            <h3 className={styles.dialogTitle}>{done.updated ? DONE_TEXT.updated : DONE_TEXT.saved}</h3>
            <p className={styles.dialogText}>{done.updated ? MSG.updated : MSG.saved}</p>
            <div className={styles.dialogName}>
              <span className={styles.dialogNameLabel}>{DONE_TEXT.nameLabel}</span>
              <span className={styles.dialogNameValue}>{done.name}</span>
            </div>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={() => setDone(null)} autoFocus>
                {DONE_TEXT.ok}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserManagement
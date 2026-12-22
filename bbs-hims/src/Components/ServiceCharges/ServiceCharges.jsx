import { useEffect, useRef, useState } from 'react'
import styles from './ServiceCharges.module.css'
import {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  SELECTS,
  TABLE_TEXT,
  COLUMNS,
  RATE_FIELDS,
  RATE_RULE,
  API,
  MSG,
  ICONS,
} from './ServiceChargesData'

/* Calls the backend and returns its JSON; a failed call throws the server's message */
const api = async (url, options = {}) => {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }).catch(() => {
    throw new Error(MSG.failed)
  })
  const data = await res.json().catch(() => null)
  if (!data) throw new Error(MSG.notApi)
  if (!res.ok) throw new Error(data.message || MSG.failed)
  return data
}

/* values.head = HEAD_CODE, values.panel = COMP1_CODE (both as text); the page shows the names */
const EMPTY_VALUES = { head: '', panel: '' }

/* Services Charges Record (Master Setups > Services > Service Charges) */
const ServiceCharges = () => {
  /* Dropdowns from SQL Server: heads (SETUP_HIMS_HSERVICE), active panels (HIMS_PANEL) */
  const [heads, setHeads] = useState([])
  const [panels, setPanels] = useState([])
  const [values, setValues] = useState(EMPTY_VALUES)
  /* Services of the chosen head with the chosen panel's rates (SETUP_HIMS_SERVICE + SETUP_HIMS_SRATE) */
  const [rows, setRows] = useState([])
  /* Rates typed on the page, by service code: { charges, dr, proc } as text */
  const [draft, setDraft] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [openKey, setOpenKey] = useState(null)
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(false)
  const [openUp, setOpenUp] = useState(false)
  /* Error from the server or the page */
  const [error, setError] = useState('')
  const formRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (formRef.current && !formRef.current.contains(e.target)) setOpenKey(null)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  /* Load the Service Head and Panel dropdowns once */
  useEffect(() => {
    let alive = true
    api(API.setup)
      .then((data) => {
        if (!alive) return
        setHeads(data.heads.map((h) => ({ code: String(h.code), name: h.name })))
        setPanels(data.panels.map((p) => ({ code: p.code, name: p.name })))
      })
      .catch((err) => alive && setError(err.message))
    return () => {
      alive = false
    }
  }, [])

  /* Load the services and their rates when both the head and the panel are chosen (again after saving) */
  useEffect(() => {
    if (!values.head || !values.panel) {
      setRows([])
      setDraft({})
      return undefined
    }
    let alive = true
    setLoading(true)
    const url = `${API.rates}?head=${encodeURIComponent(values.head)}&panel=${encodeURIComponent(values.panel)}`
    api(url)
      .then((data) => {
        if (!alive) return
        setRows(data.services)
        setDraft(
          data.services.reduce((all, s) => {
            all[s.code] = { charges: String(s.charges), dr: String(s.drCharges), proc: String(s.procCharges) }
            return all
          }, {})
        )
      })
      .catch((err) => {
        if (!alive) return
        setRows([])
        setDraft({})
        setError(err.message)
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [values.head, values.panel, reloadKey])

  const options = { head: heads, panel: panels }
  const counts = { heads: heads.length, panels: panels.length }
  const ready = Boolean(values.head && values.panel)
  const nameOf = (key, code) => options[key].find((o) => o.code === code)?.name || ''

  const toggle = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const choose = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setOpenKey(null)
    setQuery('')
    setSaved(false)
    setError('')
  }

  const handleRate = (code, field, value) => {
    setDraft((prev) => ({ ...prev, [code]: { ...prev[code], [field]: value } }))
    setSaved(false)
  }

  /* Save All Rates: every row of the list is saved (0 too); an existing rate is updated, a missing one is added */
  const handleSave = async (e) => {
    e.preventDefault()
    if (!ready || rows.length === 0 || saving) return
    setError('')
    setSaved(false)

    const bad = rows.find((s) => RATE_FIELDS.some((f) => !RATE_RULE.test(String(draft[s.code]?.[f] ?? '').trim())))
    if (bad) {
      setError(`${MSG.badRate} (${bad.name})`)
      return
    }

    const rates = rows.map((s) => ({
      code: s.code,
      name: s.name,
      charges: String(draft[s.code]?.charges ?? '').trim(),
      drCharges: String(draft[s.code]?.dr ?? '').trim(),
      procCharges: String(draft[s.code]?.proc ?? '').trim(),
    }))

    setSaving(true)
    try {
      await api(API.setup, {
        method: 'PUT',
        body: JSON.stringify({ headCode: Number(values.head), panelCode: values.panel, rates }),
      })
      setSaved(true)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleClear = () => {
    setValues(EMPTY_VALUES)
    setOpenKey(null)
    setQuery('')
    setSaved(false)
    setError('')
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

      <div className={styles.content}>
        <form ref={formRef} className={styles.form} onSubmit={handleSave}>
          <div className={styles.cardBar}>
            <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          </div>

          <div className={styles.formBody}>
            {SELECTS.map((s) => {
              const isOpen = openKey === s.key
              const current = values[s.key]
              const currentName = nameOf(s.key, current)
              const matches = options[s.key].filter((o) => o.name.toLowerCase().includes(query.trim().toLowerCase()))

              return (
                <div key={s.key} className={styles.field}>
                  <span id={`${s.key}-label`} className={styles.label}>{s.label}</span>
                  <div className={styles.combo}>
                    <button
                      type="button"
                      className={`${styles.comboBtn} ${isOpen ? styles.comboOpen : ''}`}
                      onClick={(e) => toggle(s.key, e)}
                      aria-haspopup="listbox"
                      aria-expanded={isOpen}
                      aria-labelledby={`${s.key}-label`}
                    >
                      <span className={current ? styles.comboValue : styles.comboPlaceholder}>
                        {current ? currentName : s.placeholder}
                      </span>
                      <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d={ICONS.chevDown} />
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
                        <ul className={styles.menuList} role="listbox" aria-labelledby={`${s.key}-label`}>
                          <li>
                            <button
                              type="button"
                              className={`${styles.option} ${styles.optionPlaceholder} ${!current ? styles.optionActive : ''}`}
                              onClick={() => choose(s.key, '')}
                            >
                              {s.placeholder}
                            </button>
                          </li>
                          {matches.length === 0 ? (
                            <li className={styles.noMatch}>{FORM_TEXT.noMatch}</li>
                          ) : (
                            matches.map((o) => (
                              <li key={o.code}>
                                <button
                                  type="button"
                                  role="option"
                                  aria-selected={o.code === current}
                                  className={`${styles.option} ${o.code === current ? styles.optionActive : ''}`}
                                  onClick={() => choose(s.key, o.code)}
                                >
                                  {o.name}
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

            <div className={styles.actions}>
              <button type="submit" className={styles.saveBtn} disabled={!ready || rows.length === 0 || loading || saving}>
                {saving ? FORM_TEXT.saving : FORM_TEXT.save}
              </button>
              <button type="button" className={styles.clearBtn} onClick={handleClear}>{FORM_TEXT.clear}</button>
              {saved && <span className={styles.savedNote}>{FORM_TEXT.saved}</span>}
            </div>

            {/* Error from the server or the page */}
            {error && (
              <p className={styles.errorNote} role="alert">
                {error}
              </p>
            )}
          </div>
        </form>

        <section className={styles.records}>
          <div className={styles.cardBar}>
            <h2 className={styles.cardTitle}>{TABLE_TEXT.title}</h2>
            <span className={styles.rowsBadge}>
              {TABLE_TEXT.rows} {ready ? rows.length : 0}
            </span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {COLUMNS.map((c) => (
                    <th key={c.key} className={`${styles.th} ${c.key !== 'name' ? styles.thRate : ''}`}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!values.head ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.selectHead}</td>
                  </tr>
                ) : !values.panel ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.selectPanel}</td>
                  </tr>
                ) : loading ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.loading}</td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length} className={styles.empty}>{TABLE_TEXT.empty}</td>
                  </tr>
                ) : (
                  rows.map((service) => (
                    <tr key={service.code} className={styles.row}>
                      <td className={`${styles.td} ${styles.name}`}>{service.name}</td>
                      {RATE_FIELDS.map((field) => (
                        <td key={field} className={styles.td}>
                          <input
                            className={styles.rateInput}
                            type="number"
                            min="0"
                            step="0.1"
                            value={draft[service.code] ? draft[service.code][field] : '0'}
                            onChange={(e) => handleRate(service.code, field, e.target.value)}
                            aria-label={`${service.name} ${COLUMNS.find((c) => c.key === field).label}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

export default ServiceCharges
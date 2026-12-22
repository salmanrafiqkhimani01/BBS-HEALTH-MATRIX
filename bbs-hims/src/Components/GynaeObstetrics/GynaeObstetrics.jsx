import { useState } from 'react'
import styles from './GynaeObstetrics.module.css'
import { PAGE, COUNTERS, ECG, STRIP, ADM_SEARCH, ADMISSIONS, TABS, SECTIONS, BABY_BANNER, PREGNANCY, NAV, ACTIONS, STORE, ICONS } from './GynaeObstetricsData'

const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "2026-10-27" -> "27-Oct-2026" */
const showDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}

/* Every field of every tab */
const ALL_FIELDS = Object.values(SECTIONS).flatMap((list) => list.flatMap((s) => s.fields || []))

/* Empty form (date / time of the history sheet start at now) */
const blankForm = () => {
  const form = {}
  ALL_FIELDS.forEach((f) => {
    if (f.type === 'readonly') return
    form[f.key] = f.type === 'check' ? false : ''
  })
  form.historyDate = todayIso()
  form.historyTime = nowTime()
  return form
}
const blankRow = () => Object.fromEntries(PREGNANCY.columns.map((c) => [c.key, '']))

/* Saved records from the browser (empty object if missing or blocked) */
const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

const GynaeObstetrics = () => {
  const [patient, setPatient] = useState(null)
  const [tab, setTab] = useState(TABS[0].key)
  const [form, setForm] = useState(blankForm)
  const [rows, setRows] = useState(() => [blankRow()])
  const [search, setSearch] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2600)
  }

  /* ---------- Pick an admission (loads its saved record, if any) ---------- */
  const pickAdmission = (a) => {
    const saved = readStore()[a.ipdNo]
    setPatient(a)
    setForm(saved ? { ...blankForm(), ...saved.form } : blankForm())
    setRows(saved && saved.rows.length ? saved.rows : [blankRow()])
    setSearch(null)
    setTab(TABS[0].key)
    showToast(ACTIONS.loaded)
  }

  /* ---------- Save ---------- */
  const save = (msg) => {
    if (!patient) {
      setDialog('ipd')
      return
    }
    const all = readStore()
    all[patient.ipdNo] = { form, rows, savedAt: todayIso() }
    try {
      localStorage.setItem(STORE, JSON.stringify(all))
    } catch {
      /* storage blocked: kept on this page only */
    }
    showToast(msg)
  }

  const clearForm = () => {
    setForm(blankForm())
    setRows([blankRow()])
    setDialog(null)
    showToast(ACTIONS.cleared)
  }

  /* ---------- One field ---------- */
  const fieldOf = (f) => {
    const span = f.span || 1
    const style = { gridColumn: `${f.newRow ? '1 / ' : ''}span ${span}` }

    if (f.type === 'check') {
      return (
        <label key={f.key} className={`${styles.checkTile} ${form[f.key] ? styles.checkOn : ''}`} style={style}>
          <input type="checkbox" className={styles.checkInput} checked={form[f.key]} onChange={(e) => set(f.key, e.target.checked)} />
          <span className={styles.checkBox}>{form[f.key] && icon('check', styles.iconXs)}</span>
          {f.label}
        </label>
      )
    }

    let control
    if (f.type === 'textarea') {
      control = <textarea className={`${styles.input} ${styles.textarea}`} value={form[f.key]} placeholder={f.ph} onChange={(e) => set(f.key, e.target.value)} />
    } else if (f.type === 'select') {
      control = (
        <select className={styles.input} value={form[f.key]} onChange={(e) => set(f.key, e.target.value)}>
          <option value="">{f.ph}</option>
          {f.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )
    } else if (f.type === 'radio') {
      control = (
        <div className={styles.radios}>
          {f.options.map((o) => (
            <label key={o} className={styles.radio}>
              <input type="radio" name={f.key} checked={form[f.key] === o} onChange={() => set(f.key, o)} />
              {o}
            </label>
          ))}
        </div>
      )
    } else if (f.type === 'readonly') {
      control = <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient[f.from] : ''} readOnly />
    } else {
      control = <input type={f.type || 'text'} className={styles.input} value={form[f.key]} placeholder={f.ph} onChange={(e) => set(f.key, e.target.value)} />
    }

    return (
      <div key={f.key} className={styles.field} style={style}>
        {f.label && <span className={styles.label}>{f.label}</span>}
        {control}
      </div>
    )
  }

  /* ---------- Past Obstetrical History table ---------- */
  const pregnancyTable = () => (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {PREGNANCY.columns.map((c) => (
              <th key={c.key} className={styles.th}>{c.label}</th>
            ))}
            <th className={styles.th} aria-label={PREGNANCY.remove} />
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {PREGNANCY.columns.map((c) => (
                <td key={c.key} className={styles.td}>
                  <input
                    className={`${styles.input} ${styles.cellInput}`}
                    value={r[c.key]}
                    onChange={(e) => setRows((list) => list.map((x, idx) => (idx === i ? { ...x, [c.key]: e.target.value } : x)))}
                  />
                </td>
              ))}
              <td className={styles.td}>
                <button type="button" className={styles.delBtn} aria-label={PREGNANCY.remove} onClick={() => setRows((list) => list.filter((_, idx) => idx !== i))}>
                  {icon('trash')}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  /* ---------- One card ---------- */
  const cardOf = (s) => (
    <section key={s.key} className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon(s.icon)}</span>
        <h3 className={styles.cardTitle}>{s.title}</h3>
        {s.table && (
          <button type="button" className={`${styles.btn} ${styles.btnNavy} ${styles.headBtn}`} onClick={() => setRows((list) => [...list, blankRow()])}>
            {icon('plus')}
            {PREGNANCY.add}
          </button>
        )}
      </div>
      <div className={styles.cardBody}>
        {s.table ? (
          pregnancyTable()
        ) : (
          <div className={styles.grid} style={{ '--cols': s.cols || 1 }}>
            {s.fields.map(fieldOf)}
          </div>
        )}
      </div>
    </section>
  )

  /* Half cards are shown two side by side */
  const cards = (list) => {
    const out = []
    for (let i = 0; i < list.length; i += 1) {
      const s = list[i]
      if (s.half && list[i + 1] && list[i + 1].half) {
        out.push(
          <div key={s.key} className={`${styles.split} ${s.wider ? styles.splitWide : ''}`}>
            {cardOf(s)}
            {cardOf(list[i + 1])}
          </div>,
        )
        i += 1
      } else {
        out.push(cardOf(s))
      }
    }
    return out
  }

  /* ---------- Back / next buttons ---------- */
  const tabIndex = TABS.findIndex((t) => t.key === tab)
  const prev = TABS[tabIndex - 1]
  const next = TABS[tabIndex + 1]
  const goTab = (key) => {
    setTab(key)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /* ---------- Search A.D.M.No list ---------- */
  const searchList = search
    ? ADMISSIONS.filter((a) => {
        if (search.from && a.date < search.from) return false
        if (search.to && a.date > search.to) return false
        const q = search.query.trim().toLowerCase()
        return !q || [a.mrNo, a.ipdNo, a.name, a.guardian].some((v) => v.toLowerCase().includes(q))
      })
    : []

  const DIALOGS = {
    clear: { icon: 'question', tone: styles.toneNavy, title: ACTIONS.clearTitle, text: ACTIONS.clearText },
    print: { icon: 'info', tone: styles.toneBlue, title: ACTIONS.printTitle, text: ACTIONS.printText },
    ipd: { icon: 'xCircle', tone: styles.toneRed, title: ACTIONS.ipdTitle, text: ACTIONS.ipdText },
  }
  const d = dialog && DIALOGS[dialog]

  
  /* Header counters: gynae admissions today / this month / this year */
  const today = todayIso()
  const counts = {
    today: ADMISSIONS.filter((a) => a.date === today).length,
    month: ADMISSIONS.filter((a) => a.date.slice(0, 7) === today.slice(0, 7)).length,
    year: ADMISSIONS.filter((a) => a.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={styles.toast}>
          {icon('checkCircle', styles.toastIcon)}
          {toast}
        </div>
      )}

      {/* ---------- Header ---------- */}
            <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ECG} />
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

      {/* ---------- Patient strip ---------- */}
      <div className={styles.strip}>
        <div className={styles.chips}>
          <span className={styles.chip}>{`${STRIP.name} `}<b>{patient ? patient.name : STRIP.empty}</b></span>
          <span className={styles.chip}>{`${STRIP.mrNo} `}<b>{patient ? patient.mrNo : STRIP.empty}</b></span>
          <span className={styles.chip}>{`${STRIP.ipdNo} `}<b>{patient ? patient.ipdNo : STRIP.empty}</b></span>
          <span className={styles.chip}>
            {icon('calendar', styles.iconSm)}
            {`${STRIP.admitted} `}
            <b>{patient ? `${showDate(patient.date)} ${patient.time}` : STRIP.empty}</b>
          </span>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setSearch({ from: todayIso(), to: todayIso(), query: '' })}>
          {icon('search')}
          {STRIP.select}
        </button>
      </div>

      {/* ---------- Tabs + form ---------- */}
      <div className={styles.workspace}>
        <div className={styles.tabRow}>
          {TABS.map((t) => (
            <button key={t.key} type="button" className={`${styles.tabBtn} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => setTab(t.key)}>
              {icon(t.icon)}
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.tabBody}>
          {tab === 'baby' && (
            <div className={styles.banner}>
              <span className={styles.bannerIcon}>{icon('baby', styles.iconLg)}</span>
              <div className={styles.bannerText}>
                <strong>{BABY_BANNER.title}</strong>
                <span>{BABY_BANNER.sub}</span>
              </div>
              <span className={styles.badge}>{BABY_BANNER.badge}</span>
            </div>
          )}

          {cards(SECTIONS[tab])}

          <div className={styles.navRow}>
            {prev ? (
              <button type="button" className={styles.linkBtn} onClick={() => goTab(prev.key)}>
                {icon('left')}
                {prev.short}
              </button>
            ) : (
              <span />
            )}
            {next ? (
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => goTab(next.key)}>
                {`${NAV.continueTo} ${next.short}`}
                {icon('right')}
              </button>
            ) : (
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => save(ACTIONS.recordSaved)}>
                {icon('checkCircle')}
                {NAV.complete}
              </button>
            )}
          </div>
        </div>

        {/* ---------- Bottom bar ---------- */}
        <div className={styles.footer}>
          <div className={styles.footGroup}>
            <button type="button" className={styles.linkBtn} onClick={() => setDialog('clear')}>
              {icon('reset')}
              {ACTIONS.clear}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setDialog('print')}>
              {icon('printer')}
              {ACTIONS.print}
            </button>
          </div>
          <div className={styles.footGroup}>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => save(`${TABS[tabIndex].label} ${ACTIONS.tabSaved}`)}>
              {icon('save')}
              {ACTIONS.saveTab}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => save(ACTIONS.recordSaved)}>
              {icon('upload')}
              {ACTIONS.saveRecord}
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Search A.D.M.No popup ---------- */}
      {search && (
        <div className={styles.overlay} onClick={() => setSearch(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>{ADM_SEARCH.title}</h3>
              <button type="button" className={styles.closeBtn} aria-label="Close" onClick={() => setSearch(null)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.searchTools}>
                <label className={styles.field}>
                  <span className={styles.label}>{ADM_SEARCH.from}</span>
                  <input type="date" className={styles.input} value={search.from} onChange={(e) => setSearch((s) => ({ ...s, from: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ADM_SEARCH.to}</span>
                  <input type="date" className={styles.input} value={search.to} onChange={(e) => setSearch((s) => ({ ...s, to: e.target.value }))} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{ADM_SEARCH.search}</span>
                  <input className={styles.input} autoFocus value={search.query} onChange={(e) => setSearch((s) => ({ ...s, query: e.target.value }))} />
                </label>
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {ADM_SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {searchList.length === 0 ? (
                      <tr>
                        <td colSpan={ADM_SEARCH.columns.length} className={styles.emptyCell}>{ADM_SEARCH.empty}</td>
                      </tr>
                    ) : (
                      searchList.map((a) => (
                        <tr key={a.ipdNo} className={styles.tr}>
                          <td className={styles.td}>
                            <button type="button" className={styles.pickBtn} onClick={() => pickAdmission(a)}>
                              {icon('check', styles.iconSm)}
                              {ADM_SEARCH.pick}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{a.mrNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{a.ipdNo}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{a.name}</td>
                          <td className={styles.td}>{a.guardian}</td>
                          <td className={styles.td}>{a.address}</td>
                          <td className={styles.td}>{a.ward}</td>
                          <td className={styles.td}>{a.age}</td>
                          <td className={styles.td}>{a.gender}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{`${showDate(a.date)} ${a.time}`}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className={styles.modalFoot}>{ADM_SEARCH.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Message dialogs ---------- */}
      {d && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.alertBox} onClick={(e) => e.stopPropagation()}>
            {icon(d.icon, `${styles.alertIcon} ${d.tone}`)}
            <h4 className={styles.alertTitle}>{d.title}</h4>
            <p className={styles.alertText}>{d.text}</p>
            <div className={styles.alertBtns}>
              {dialog === 'clear' ? (
                <>
                  <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={clearForm}>
                    {ACTIONS.clearYes}
                  </button>
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setDialog(null)}>
                    {ACTIONS.cancel}
                  </button>
                </>
              ) : (
                <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setDialog(null)}>
                  {ACTIONS.ok}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GynaeObstetrics
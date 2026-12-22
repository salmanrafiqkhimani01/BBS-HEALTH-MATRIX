import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import styles from './RiderHandover.module.css'
import { PAGE, COUNTERS, ECG, GRID, DISPATCH, TEMP_RANGE, DEFAULTS, PICKER, ALERT, MSG, STORE, RIDER_STORE, SENDING_STORE, HANDOVER_PREFIX, RIDERS, ACCESSIONS, ICONS } from './RiderHandoverData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/* 2026-08-10 → 10/08/2026 */
const showDate = (v) => `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)}`

/* One row per test: Sample ID = Lab No without dashes + tube number */
const SAMPLES = ACCESSIONS.flatMap((a) => a.tests.map((test, i) => ({ ...a, test, sid: `${a.lab.replace(/-/g, '')}${pad(i + 1)}` })))

const readJson = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v && typeof v === 'object' ? v : fallback
  } catch {
    return fallback
  }
}

/* Handed-over samples: { [sid]: { no, rider, contact, temp, seal, eta, date } } */
const readStore = () => {
  const v = readJson(STORE, {})
  return Array.isArray(v) ? {} : v
}

const writeStore = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

/* Riders from Rider Setup, or the default list when none is saved */
const readRiders = () => {
  const saved = readJson(RIDER_STORE, [])
  const list = Array.isArray(saved) ? saved.filter((r) => r?.name).map((r) => ({ name: r.name, phone: r.phone || '' })) : []
  return list.length ? list : RIDERS
}

/* Sample IDs sent on the Sample Sending page with this batch and the rider route */
const batchSids = (batch) => {
  if (!batch) return []
  const sent = readJson(SENDING_STORE, {})
  return Object.entries(sent)
    .filter(([, s]) => s?.batch === batch && s.route === 'rider')
    .map(([sid]) => sid)
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

/* Next Handover No for today: RH-051126-001 */
const nextNo = (store) => {
  const t = todayIso()
  const head = `${HANDOVER_PREFIX}-${t.slice(8, 10)}${t.slice(5, 7)}${t.slice(2, 4)}-`
  const max = Object.values(store).reduce((m, s) => (s.no.startsWith(head) ? Math.max(m, Number(s.no.slice(head.length)) || 0) : m), 0)
  return `${head}${String(max + 1).padStart(3, '0')}`
}

/* Rider Handover (Outsource) */
const RiderHandover = () => {
  const [params] = useSearchParams()
  const batch = params.get('batch')
  const [store, setStore] = useState(readStore)
  const [riders] = useState(readRiders)

  /* Opened from Sample Sending with ?batch=: that batch is loaded at the start */
  const [grid, setGrid] = useState(() => {
    const done = readStore()
    return batchSids(batch).filter((sid) => SAMPLES.some((s) => s.sid === sid) && !done[sid])
  })
  const [picked, setPicked] = useState(() => Object.fromEntries(grid.map((sid) => [sid, true])))
  const [form, setForm] = useState(DEFAULTS)
  const [picker, setPicker] = useState(null)
  const [alert, setAlert] = useState(null)
  const [toast, setToast] = useState(() => (grid.length ? { msg: fill(MSG.batchLoaded, { batch, n: grid.length }), type: 'info' } : null))

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  /* Hide the "batch loaded" message after a moment */
  useEffect(() => {
    const t = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(t)
  }, [])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const popup = (m) => setAlert(m)

  const rows = grid.map((sid) => SAMPLES.find((s) => s.sid === sid))
  const chosen = rows.filter((s) => picked[s.sid])
  const tempNum = Number(form.temp)
  const tempOut = form.temp !== '' && (tempNum < TEMP_RANGE.min || tempNum > TEMP_RANGE.max)

  /* Header counters */
  const today = todayIso()
  const done = Object.values(store)
  const counts = {
    today: done.filter((s) => s.date === today).length,
    month: done.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).length,
    year: done.filter((s) => s.date.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Actions ---------- */
  const pickRider = (name) => {
    const r = riders.find((x) => x.name === name)
    setForm((f) => ({ ...f, rider: name, contact: r?.phone || '' }))
  }

  /* Select in the popup: add all pending tests of that Lab No */
  const addLab = (lab) => {
    const fresh = SAMPLES.filter((s) => s.lab === lab && !store[s.sid] && !grid.includes(s.sid))
    setGrid((g) => [...g, ...fresh.map((s) => s.sid)])
    setPicked((p) => ({ ...p, ...Object.fromEntries(fresh.map((s) => [s.sid, true])) }))
    showToast(fill(MSG.added, { n: fresh.length }))
  }

  const removeRow = (sid) => {
    setGrid((g) => g.filter((x) => x !== sid))
    showToast(MSG.removed, 'info')
  }

  const handover = () => {
    if (chosen.length === 0) return popup(MSG.noSamples)
    if (!form.rider) return popup(MSG.noRider)
    if (!form.contact.trim()) return popup(MSG.noContact)
    if (form.temp === '') return popup(MSG.noTemp)
    const no = nextNo(store)
    const info = { no, rider: form.rider, contact: form.contact.trim(), temp: form.temp, seal: form.seal.trim(), eta: form.eta, date: today }
    const next = { ...store, ...Object.fromEntries(chosen.map((s) => [s.sid, info])) }
    writeStore(next)
    setStore(next)
    setGrid((g) => g.filter((sid) => !chosen.some((s) => s.sid === sid)))
    setForm(DEFAULTS)
    showToast(fill(MSG.done, { n: chosen.length, rider: form.rider, no }))
  }

  const openPicker = () => setPicker({ from: today, to: today, q: '' })

  /* Popup rows: Lab Nos in the date range with tests still waiting for a rider */
  const pq = picker?.q.trim().toLowerCase() || ''
  const labs = picker
    ? ACCESSIONS.filter((a) => a.date >= picker.from && a.date <= picker.to)
        .filter((a) => SAMPLES.some((s) => s.lab === a.lab && !store[s.sid]))
        .filter((a) => !pq || [a.lab, a.opd, a.mr, a.name].join(' ').toLowerCase().includes(pq))
    : []

  const allOn = rows.length > 0 && chosen.length === rows.length

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'info' ? 'info' : 'checkCircle', styles.toastIcon)}
          {toast.msg}
        </div>
      )}

      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
        </div>

        <svg className={styles.ecg} viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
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

      {/* ---------- Subtitle + Load Samples ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openPicker}>
          {icon('plus', styles.iconSm)}
          {PAGE.load}
        </button>
      </div>

      <div className={styles.layout}>
        {/* ---------- Cold box: samples packed inside + lid (temp, seal) ---------- */}
        <section className={styles.coldBox}>
          <div className={styles.boxHead}>
            <h2 className={styles.cardTitle}>{GRID.title}</h2>
            <span className={styles.countTag}>{fill(GRID.selected, { n: chosen.length })}</span>
          </div>

          <div className={`${styles.sample} ${styles.sampleHead}`}>
            <input
              type="checkbox"
              className={styles.box}
              checked={allOn}
              disabled={rows.length === 0}
              onChange={(e) => setPicked(Object.fromEntries(rows.map((s) => [s.sid, e.target.checked])))}
              aria-label="Select all samples"
            />
            {GRID.heads.map((h) => (
              <span key={h}>{h}</span>
            ))}
            <span />
          </div>

          <div className={styles.sampleList}>
            {rows.length === 0 ? (
              <p className={styles.emptyCell}>{GRID.empty}</p>
            ) : (
              rows.map((s) => (
                <label key={s.sid} className={`${styles.sample} ${picked[s.sid] ? styles.on : ''}`}>
                  <input type="checkbox" className={styles.box} checked={!!picked[s.sid]} onChange={(e) => setPicked((p) => ({ ...p, [s.sid]: e.target.checked }))} aria-label={s.sid} />
                  <span className={styles.stack}>
                    <strong className={styles.labNo}>{s.lab}</strong>
                    <small>{`${s.opd} · ${s.mr}`}</small>
                    <small>{s.sid}</small>
                  </span>
                  <span className={styles.stack}>
                    <strong>{s.name}</strong>
                    <small>{`${s.gender} / ${s.age ? `${s.age} ` : ''}Yrs`}</small>
                  </span>
                  <span className={styles.testName}>{s.test}</span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    title={GRID.remove}
                    aria-label={GRID.remove}
                    onClick={(e) => {
                      e.preventDefault()
                      removeRow(s.sid)
                    }}
                  >
                    {icon('x', styles.iconSm)}
                  </button>
                </label>
              ))
            )}
          </div>

          {/* Lid of the cold box */}
          <div className={styles.lid}>
            <div className={styles.tempPart}>
              <span className={`${styles.gauge} ${tempOut ? styles.gaugeWarn : ''}`}>{form.temp === '' ? '--' : form.temp}</span>
              <label className={styles.field}>
                <span className={styles.label}>{DISPATCH.temp}</span>
                <input type="number" step="0.1" className={`${styles.input} ${styles.tempInput} ${tempOut ? styles.inputWarn : ''}`} value={form.temp} onChange={(e) => set('temp', e.target.value)} />
                <small className={`${styles.hint} ${tempOut ? styles.hintWarn : ''}`}>{tempOut ? DISPATCH.tempWarn : DISPATCH.tempHint}</small>
              </label>
            </div>
            <label className={styles.field}>
              <span className={styles.label}>{DISPATCH.seal}</span>
              <input className={styles.input} value={form.seal} placeholder={DISPATCH.sealHint} onChange={(e) => set('seal', e.target.value.toUpperCase())} />
            </label>
          </div>
        </section>

        {/* ---------- Rider ID card + Handover ---------- */}
        <aside className={styles.side}>
          <section className={styles.riderCard}>
            <h2 className={styles.riderHead}>
              {icon('truck', styles.icon)}
              {DISPATCH.title}
            </h2>
            <div className={styles.riderBody}>
              <div className={styles.riderId}>
                <span className={styles.avatar}>{form.rider ? form.rider.slice(0, 1).toUpperCase() : icon('bike', styles.icon)}</span>
                <span className={styles.stack}>
                  <strong>{form.rider || DISPATCH.noRider}</strong>
                  <small>{form.rider ? form.contact || DISPATCH.noContact : DISPATCH.noRiderText}</small>
                </span>
              </div>

              <label className={styles.field}>
                <span className={styles.labelDark}>{DISPATCH.rider}</span>
                <select className={`${styles.input} ${styles.inputDark}`} value={form.rider} onChange={(e) => pickRider(e.target.value)}>
                  <option value="">{DISPATCH.riderPick}</option>
                  {riders.map((r) => (
                    <option key={r.name}>{r.name}</option>
                  ))}
                </select>
              </label>

              <label className={styles.field}>
                <span className={styles.labelDark}>{DISPATCH.contact}</span>
                <input className={`${styles.input} ${styles.inputDark}`} value={form.contact} placeholder={DISPATCH.contactHint} onChange={(e) => set('contact', e.target.value)} />
              </label>

              <label className={styles.field}>
                <span className={styles.labelDark}>{DISPATCH.eta}</span>
                <input type="time" className={`${styles.input} ${styles.inputDark}`} value={form.eta} onChange={(e) => set('eta', e.target.value)} />
              </label>
            </div>
          </section>

          <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.sendBtn}`} onClick={handover}>
            {icon('send', styles.iconSm)}
            {DISPATCH.send}
          </button>
        </aside>
      </div>

      {/* ---------- Select samples popup ---------- */}
      {picker && (
        <div className={styles.overlay} onClick={() => setPicker(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h2 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('search')}</span>
                {PICKER.title}
              </h2>
              <button type="button" className={styles.closeBtn} aria-label={PICKER.close} onClick={() => setPicker(null)}>
                {icon('x')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.searchBar}>
                <input type="date" className={styles.input} value={picker.from} onChange={(e) => setPicker((p) => ({ ...p, from: e.target.value }))} aria-label={PICKER.from} title={PICKER.from} />
                <input type="date" className={styles.input} value={picker.to} onChange={(e) => setPicker((p) => ({ ...p, to: e.target.value }))} aria-label={PICKER.to} title={PICKER.to} />
                <input className={styles.input} value={picker.q} placeholder={PICKER.query} onChange={(e) => setPicker((p) => ({ ...p, q: e.target.value }))} aria-label={PICKER.query} />
              </div>
              <div className={`${styles.tableWrap} ${styles.searchTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {PICKER.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {labs.length === 0 ? (
                      <tr>
                        <td colSpan={PICKER.columns.length} className={styles.emptyCell}>{PICKER.empty}</td>
                      </tr>
                    ) : (
                      labs.map((a) => {
                        const inGrid = SAMPLES.filter((s) => s.lab === a.lab && !store[s.sid]).every((s) => grid.includes(s.sid))
                        return (
                          <tr key={a.lab} className={styles.tr}>
                            <td className={styles.td}>
                              <button type="button" className={styles.selectBtn} disabled={inGrid} onClick={() => addLab(a.lab)}>
                                {inGrid ? PICKER.added : PICKER.select}
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.strong}`}>{a.lab}</td>
                            <td className={styles.td}>{a.opd}</td>
                            <td className={styles.td}>{a.mr}</td>
                            <td className={styles.td}>{a.name}</td>
                            <td className={styles.td}>{a.age || '-'}</td>
                            <td className={styles.td}>{a.gender}</td>
                            <td className={styles.td}>{showDate(a.date)}</td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className={styles.modalFoot}>{PICKER.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Alert popup ---------- */}
      {alert && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setAlert(null)}>
          <div className={styles.alertBox} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <span className={styles.alertIcon}>{icon('alert')}</span>
            <h3 className={styles.alertTitle}>{alert.title}</h3>
            <p className={styles.alertText}>{alert.text}</p>
            <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setAlert(null)}>
              {ALERT.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RiderHandover
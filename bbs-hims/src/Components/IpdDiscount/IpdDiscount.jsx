import { useState } from 'react'
import styles from './IpdDiscount.module.css'
import { PAGE, COUNTERS, ECG, FORM, TABLE, SEARCH, TYPES, DOCTORS, DIALOG, STORE, PATIENTS, ICONS } from './IpdDiscountData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = () => isoOf(new Date())
const money = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/* Keep only digits and one dot */
const cleanNumber = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')

/* Saved changes: { "I-2026/000004": [ {doctor, share, discount}, ... ], ... } */
const readSaved = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const field = (label, control) => (
  <div className={styles.field}>
    <span className={styles.label}>{label}</span>
    {control}
  </div>
)

/* Edit I.P.D Discount & Dr Share (Wards > I.P.D Discount, Dr Share) */
const IpdDiscount = () => {
  const today = todayIso()
  const [saved, setSaved] = useState(readSaved)
  const [patient, setPatient] = useState(null)
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState(null)
  const [combo, setCombo] = useState({ row: null, query: '', at: null })
  const [dialog, setDialog] = useState('')

  /* Header counters: patients whose services were updated (by admission date) */
  const savedList = PATIENTS.filter((p) => saved[p.ipdNo])
  const counts = {
    today: savedList.filter((p) => p.admitted === today).length,
    month: savedList.filter((p) => p.admitted.slice(0, 7) === today.slice(0, 7)).length,
    year: savedList.filter((p) => p.admitted.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Select I.P.D No list ---------- */
  const q = search ? search.query.trim().toLowerCase() : ''
  const found = search
    ? PATIENTS.filter((p) => {
        if (p.type !== search.type) return false
        if (search.from && p.admitted < search.from) return false
        if (search.to && p.admitted > search.to) return false
        return !q || [p.ipdNo, p.mrNo, p.name].some((v) => v.toLowerCase().includes(q))
      })
    : []
  const typeLabel = search ? TYPES.find((t) => t.key === search.type).title : ''

  /* Load the patient's services (with any saved doctor / share / discount) */
  const pick = (p) => {
    const old = saved[p.ipdNo] || []
    setPatient(p)
    setRows(
      p.services.map((s, i) => ({
        ...s,
        doctor: (old[i] && old[i].doctor) || s.doctor,
        share: money((old[i] && old[i].share) || s.share).replace(/,/g, ''),
        discount: money((old[i] && old[i].discount) || s.discount).replace(/,/g, ''),
      })),
    )
    setSearch(null)
  }

  const setRow = (i, key, value) => setRows((list) => list.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)))

  const total = (r) => Math.max(0, r.rate - (Number(r.discount) || 0))
  const grand = rows.reduce((s, r) => s + total(r), 0)

  const update = () => {
    const next = { ...saved, [patient.ipdNo]: rows.map((r) => ({ doctor: r.doctor, share: Number(r.share) || 0, discount: Number(r.discount) || 0 })) }
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setSaved(next)
    setDialog(DIALOG.updated.replace('{n}', rows.length))
  }

  const clear = () => {
    setPatient(null)
    setRows([])
  }

  /* Searchable doctor dropdown for one row */
  const doctorBox = (r, i) => {
    const open = combo.row === i
    const text = combo.query.trim().toLowerCase()
    const list = DOCTORS.filter((d) => d.toLowerCase().includes(text))
    return (
      <div className={styles.combo}>
        <button
          type="button"
          className={`${styles.input} ${styles.comboBtn} ${open ? styles.comboOpen : ''}`}
          onClick={(e) => {
            /* The list is placed on the screen (fixed) so the table edge does not cut it */
            const box = e.currentTarget.getBoundingClientRect()
            setCombo(open ? { row: null, query: '', at: null } : { row: i, query: '', at: { top: box.bottom + 4, left: box.left, width: box.width } })
          }}
        >
          {r.doctor}
          {icon(open ? 'up' : 'down', styles.iconSm)}
        </button>
        {open && (
          <>
            <div className={styles.comboShade} onClick={() => setCombo({ row: null, query: '', at: null })} />
            <div className={styles.comboMenu} style={combo.at}>
              <input className={styles.input} autoFocus value={combo.query} onChange={(e) => setCombo((c) => ({ ...c, query: e.target.value }))} />
              {list.length === 0 && <span className={styles.comboHint}>{TABLE.noMatch}</span>}
              {list.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`${styles.comboItem} ${r.doctor === d ? styles.comboItemOn : ''}`}
                  onClick={() => {
                    setRow(i, 'doctor', d)
                    setCombo({ row: null, query: '', at: null })
                  }}
                >
                  {d}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className={styles.page}>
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

      {/* ---------- Edit services ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('edit')}</span>
          <h2 className={styles.cardTitle}>{patient ? `${FORM.title} - ${patient.name}` : FORM.title}</h2>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.patientGrid}>
            {field(FORM.name, <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.name : ''} readOnly />)}
            {field(FORM.mr, <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.mrNo : ''} readOnly />)}
            {field(
              FORM.ipd,
              <div className={styles.ipdBox}>
                <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.ipdNo : ''} readOnly />
                <button
                  type="button"
                  className={styles.searchBtn}
                  aria-label={SEARCH.close}
                  title={TYPES[0].title}
                  onClick={() => setSearch({ type: 'ipd', from: today, to: today, query: '' })}
                >
                  {icon('search')}
                </button>
              </div>,
            )}
            {field(FORM.bed, <input className={`${styles.input} ${styles.readOnly}`} value={patient ? patient.bed : ''} readOnly />)}
          </div>

          <div>
            <div className={styles.servicesHead}>
              {icon('list')}
              {TABLE.title}
              <span className={styles.countBadge}>{rows.length}</span>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {TABLE.columns.map((c, i) => (
                      <th key={c} className={`${styles.th} ${i >= 3 ? styles.right : ''}`}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={TABLE.columns.length} className={styles.emptyCell}>{TABLE.empty}</td>
                    </tr>
                  ) : (
                    rows.map((r, i) => (
                      <tr key={`${r.service}-${i}`} className={styles.tr}>
                        <td className={styles.td}>{i + 1}</td>
                        <td className={styles.td}>{doctorBox(r, i)}</td>
                        <td className={styles.td}>{r.service}</td>
                        <td className={`${styles.td} ${styles.right} ${styles.mono}`}>{money(r.rate)}</td>
                        <td className={styles.td}>
                          <input className={`${styles.input} ${styles.cellInput}`} inputMode="decimal" value={r.share} onChange={(e) => setRow(i, 'share', cleanNumber(e.target.value))} />
                        </td>
                        <td className={styles.td}>
                          <input className={`${styles.input} ${styles.cellInput}`} inputMode="decimal" value={r.discount} onChange={(e) => setRow(i, 'discount', cleanNumber(e.target.value))} />
                        </td>
                        <td className={`${styles.td} ${styles.right} ${styles.amount}`}>{money(total(r))}</td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className={styles.grandRow}>
                    <td colSpan={TABLE.columns.length - 1} className={styles.right}>{TABLE.grand}</td>
                    <td className={`${styles.right} ${styles.amount}`}>{money(grand)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className={styles.footBtns}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={!patient} onClick={update}>
              {icon('save')}
              {FORM.update}
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={clear}>
              {icon('reset')}
              {FORM.clear}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Select I.P.D No popup ---------- */}
      {search && (
        <div className={styles.overlay} onClick={() => setSearch(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('search')}</span>
                {typeLabel}
              </h3>
              <button type="button" className={styles.closeBtn} aria-label={SEARCH.close} onClick={() => setSearch(null)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              {field(
                SEARCH.category,
                <div className={styles.segment}>
                  {TYPES.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      className={`${styles.segBtn} ${search.type === t.key ? styles.segOn : ''}`}
                      onClick={() => setSearch((s) => ({ ...s, type: t.key }))}
                    >
                      {icon(t.icon, styles.iconSm)}
                      {t.label}
                    </button>
                  ))}
                </div>,
              )}
              <div className={styles.filterGrid}>
                {field(SEARCH.from, <input type="date" className={styles.input} value={search.from} onChange={(e) => setSearch((s) => ({ ...s, from: e.target.value }))} />)}
                {field(SEARCH.to, <input type="date" className={styles.input} value={search.to} onChange={(e) => setSearch((s) => ({ ...s, to: e.target.value }))} />)}
                {field(
                  SEARCH.search,
                  <input className={styles.input} autoFocus value={search.query} placeholder={SEARCH.searchPh} onChange={(e) => setSearch((s) => ({ ...s, query: e.target.value }))} />,
                )}
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {found.length === 0 ? (
                      <tr>
                        <td colSpan={SEARCH.columns.length} className={styles.emptyCell}>{SEARCH.empty.replace('{type}', typeLabel.replace(SEARCH.selectWord, ''))}</td>
                      </tr>
                    ) : (
                      found.map((p) => (
                        <tr key={p.ipdNo} className={styles.tr}>
                          <td className={styles.td}>
                            <button type="button" className={styles.selectBtn} onClick={() => pick(p)}>
                              {SEARCH.select}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.ipdNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                          <td className={styles.td}>{p.relative}</td>
                          <td className={styles.td}>{p.age}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                          <td className={styles.td}>{p.panel}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className={styles.modalFoot}>{SEARCH.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Updated message ---------- */}
      {dialog && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setDialog('')}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <span className={`${styles.dialogIcon} ${styles.dialogOk}`}>{icon('check', styles.dialogSvg)}</span>
            <p className={styles.dialogText}>{dialog}</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} autoFocus onClick={() => setDialog('')}>
              {DIALOG.ok}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default IpdDiscount
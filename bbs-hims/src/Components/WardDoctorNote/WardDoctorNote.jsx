import { useState } from 'react'
import styles from './WardDoctorNote.module.css'
import { NOTE, TABS, SOAP, TEMPLATES, STORE, SAMPLE, ICONS } from './WardDoctorNoteData'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* "2026-10-24T20:03" -> "24-Oct-2026 08:03 PM" */
const showDateTime = (v) => {
  const [date, time = '00:00'] = v.split('T')
  const [y, m, d] = date.split('-')
  const [h, min] = time.split(':').map(Number)
  const hour = h % 12 || 12
  return `${d}-${MONTHS[Number(m) - 1]}-${y} ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

/* Current local date and time "2026-10-26T13:38" */
const localNow = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

/* Saved notes from the browser (sample note if nothing is saved yet) */
const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : SAMPLE
  } catch {
    return SAMPLE
  }
}

const BLANK = { diagnosis: '', s: '', o: '', a: '', p: '', evolution: '', treatment: '', orders: '' }

/*
  bed     = the bed from Ward Management ({ id, ... })
  patient = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  onClose = close the popup
  onToast = show a message (msg, type)
*/
const WardDoctorNote = ({ bed, patient, onClose, onToast }) => {
  const [tab, setTab] = useState('soap')
  const [form, setForm] = useState(BLANK)
  const [list, setList] = useState(readList)
  const [roundAt] = useState(() => new Date().toLocaleString('en-US'))

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  const card = (iconName, title, body) => (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon(iconName)}</span>
        <h4 className={styles.cardTitle}>{title}</h4>
      </div>
      <div className={styles.cardBody}>{body}</div>
    </section>
  )

  const area = (key, label) => (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <textarea className={`${styles.input} ${styles.textarea}`} value={form[key]} onChange={(e) => set(key, e.target.value)} />
    </div>
  )

  const loadTemplate = (t) => {
    setForm((f) => ({ ...f, s: t.s, o: t.o, a: t.a, p: t.p }))
    setTab('soap')
    onToast(NOTE.templateLoaded)
  }

  const save = () => {
    if (['s', 'o', 'a', 'p', 'evolution'].every((k) => !form[k].trim())) {
      onToast(NOTE.notesRequired, 'error')
      return
    }
    if (!form.diagnosis.trim()) {
      setTab('soap')
      onToast(NOTE.diagnosisRequired, 'error')
      return
    }
    const next = [...list, { ...form, ipdNo: patient.ipdNo, bedId: bed.id, doctor: patient.consultant, at: localNow() }]
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: kept on this page only */
    }
    setList(next)
    setForm(BLANK)
    setTab('history')
    onToast(NOTE.saved)
  }

  /* Newest note first */
  const history = list.filter((n) => n.ipdNo === patient.ipdNo).reverse()

  const chips = [
    [NOTE.chips.ipd, patient.ipdNo],
    [NOTE.chips.mr, patient.mrNo],
    [NOTE.chips.name, patient.name],
    [NOTE.chips.bed, bed.id],
    [NOTE.chips.consultant, patient.consultant],
  ]

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header with quick templates ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('note')}</span>
          <h3 className={styles.headTitle}>{NOTE.title}</h3>
          <div className={styles.templates}>
            <span className={styles.templatesLabel}>{NOTE.templatesLabel}</span>
            {TEMPLATES.map((t) => (
              <button key={t.key} type="button" className={styles.templateBtn} onClick={() => loadTemplate(t)}>
                {t.label}
              </button>
            ))}
          </div>
          <button type="button" className={styles.closeBtn} aria-label={NOTE.close} onClick={onClose}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.scroll}>
          {/* ---------- Patient strip ---------- */}
          <div className={styles.strip}>
            <span className={styles.stripIcon}>{icon('user')}</span>
            <div className={styles.chips}>
              {chips.map(([label, value]) => (
                <span key={label} className={styles.chip}>
                  {`${label}: `}
                  <b>{value || NOTE.empty}</b>
                </span>
              ))}
            </div>
          </div>

          {/* ---------- Tabs ---------- */}
          <div className={styles.tabs}>
            {TABS.map((t) => (
              <button key={t.key} type="button" className={`${styles.tab} ${tab === t.key ? styles.tabOn : ''}`} onClick={() => setTab(t.key)}>
                {icon(t.icon)}
                {t.label}
              </button>
            ))}
          </div>

          <div className={styles.body}>
            {tab === 'soap' && (
              <>
                {card(
                  'calendar',
                  NOTE.roundCard,
                  <div className={styles.grid}>
                    <div className={styles.field}>
                      <span className={styles.label}>{NOTE.timestamp}</span>
                      <input className={`${styles.input} ${styles.readonly}`} value={roundAt} readOnly />
                    </div>
                    <div className={styles.field}>
                      <span className={styles.label}>
                        {NOTE.diagnosis}
                        <span className={styles.req}> *</span>
                      </span>
                      <input className={styles.input} value={form.diagnosis} onChange={(e) => set('diagnosis', e.target.value)} />
                    </div>
                  </div>,
                )}
                {card('note', NOTE.soapCard, <div className={styles.grid}>{SOAP.map((x) => <div key={x.key}>{area(x.key, x.label)}</div>)}</div>)}
              </>
            )}

            {tab === 'evolution' && card('chart', NOTE.evolutionCard, area('evolution', NOTE.evolution))}

            {tab === 'treatment' && (
              <>
                {card('clipboard', NOTE.treatmentCard, area('treatment', NOTE.treatment))}
                {card('rx', NOTE.ordersCard, area('orders', NOTE.orders))}
              </>
            )}

            {tab === 'history' &&
              card(
                'history',
                NOTE.historyCard,
                history.length === 0 ? (
                  <span className={styles.muted}>{NOTE.historyEmpty}</span>
                ) : (
                  <div className={styles.notes}>
                    {history.map((n) => (
                      <article key={n.at} className={styles.noteCard}>
                        <div className={styles.noteHead}>
                          <span className={styles.noteDoc}>{icon('user')}</span>
                          <div className={styles.noteWho}>
                            <strong>{n.doctor || NOTE.empty}</strong>
                            <span>{NOTE.noteType}</span>
                          </div>
                          <span className={styles.noteDate}>{showDateTime(n.at)}</span>
                        </div>
                        <div className={styles.noteBody}>
                          {n.diagnosis && (
                            <div className={styles.diagnosisBar}>
                              {icon('stethoscope', styles.iconSm)}
                              <b>{NOTE.diagnosisLabel}</b>
                              {n.diagnosis}
                            </div>
                          )}
                          {SOAP.some((x) => n[x.key]) && (
                            <div className={styles.soapBox}>
                              {SOAP.filter((x) => n[x.key]).map((x) => (
                                <div key={x.key} className={styles.soapLine}>
                                  <b>{`${x.short} `}</b>
                                  {n[x.key]}
                                </div>
                              ))}
                            </div>
                          )}
                          {n.evolution && (
                            <>
                              <span className={styles.sectionLabel}>{NOTE.summaryLabel}</span>
                              <div className={styles.summaryBox}>{n.evolution}</div>
                            </>
                          )}
                          {(n.treatment || n.orders) && (
                            <div className={styles.planGrid}>
                              <div className={styles.planBox}>
                                <b className={styles.planTitle}>
                                  {icon('clipboard', styles.iconSm)}
                                  {NOTE.treatmentLabel}
                                </b>
                                <span className={styles.planText}>{n.treatment || NOTE.empty}</span>
                              </div>
                              <div className={styles.planBox}>
                                <b className={styles.planTitle}>
                                  {icon('list', styles.iconSm)}
                                  {NOTE.ordersLabel}
                                </b>
                                <span className={styles.planText}>{n.orders || NOTE.empty}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                ),
              )}
          </div>
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnGhost}`}
            onClick={() => {
              setForm(BLANK)
              onToast(NOTE.cleared, 'info')
            }}
          >
            {icon('reset')}
            {NOTE.clear}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={save}>
            {icon('save')}
            {NOTE.save}
          </button>
        </div>
        <div className={styles.brand}>{NOTE.brand}</div>
      </div>
    </div>
  )
}

export default WardDoctorNote
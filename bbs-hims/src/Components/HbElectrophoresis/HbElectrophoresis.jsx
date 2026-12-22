import { useState } from 'react'
import styles from './HbElectrophoresis.module.css'
import { PAGE, ECG, WAVE, FORM, FRACTIONS } from './HbElectrophoresisData'

/* Replace {key} in a text with a value */
const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

/* Final result as a number (empty or text = 0) */
const num = (v) => {
  const n = parseFloat(v)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/* Hb Electrophoresis / Hemoglobinopathy result */
const HbElectrophoresis = () => {
  const [form, setForm] = useState({ lab: '', machine: '', method: '', interpretation: '' })
  const [finals, setFinals] = useState({})

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  /* Fraction total bar */
  const total = FRACTIONS.reduce((sum, f) => sum + num(finals[f.code]), 0)
  const totalText = total.toFixed(1)
  const totalOff = total > 0 && Math.abs(total - 100) > 0.5

  /* Dark field for the sample panel */
  const field = (label, k, hint) => (
    <label className={styles.field}>
      <span className={styles.labelDark}>{label}</span>
      <input className={`${styles.input} ${styles.inputDark}`} value={form[k]} placeholder={hint} onChange={(e) => setF(k, e.target.value)} />
    </label>
  )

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
      </div>

      <div className={styles.layout}>
        {/* ---------- Dark sample & run panel ---------- */}
        <aside className={styles.side}>
          <div className={styles.sideHead}>
            <span className={styles.sideBadge}>{FORM.badge}</span>
            <div className={styles.sideText}>
              <h2>{FORM.sample}</h2>
              <small>{FORM.sampleSub}</small>
            </div>
          </div>

          {field(FORM.labNo, 'lab', FORM.labNoHint)}
          {field(FORM.machine, 'machine', FORM.machineHint)}
          {field(FORM.method, 'method', FORM.methodHint)}

          {/* Fraction total: each part of the bar is one fraction */}
          <div className={styles.totalBox}>
            <h3 className={styles.totalTitle}>{FORM.totalTitle}</h3>
            <div className={styles.bar}>
              {total > 0 &&
                FRACTIONS.map((f) =>
                  num(finals[f.code]) > 0 ? (
                    <span key={f.code} className={`${styles.barPart} ${styles[`tone_${f.tone}`]}`} style={{ flexGrow: num(finals[f.code]) }} title={`${f.name} ${finals[f.code]} %`} />
                  ) : null,
                )}
            </div>
            <div className={styles.legend}>
              {FRACTIONS.map((f) => (
                <span key={f.code} className={styles.legendItem}>
                  <span className={`${styles.legendDot} ${styles[`tone_${f.tone}`]}`} />
                  {f.name}
                </span>
              ))}
            </div>
            {total > 0 ? (
              <strong className={`${styles.totalValue} ${totalOff ? styles.totalOff : ''}`}>{fill(FORM.total, { n: totalText })}</strong>
            ) : (
              <small className={styles.totalHint}>{FORM.totalEmpty}</small>
            )}
            {totalOff && <small className={styles.totalWarn}>{FORM.totalWarn}</small>}
          </div>
        </aside>

        {/* ---------- Fraction cards ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <svg className={styles.wave} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={WAVE} />
            </svg>
            <h2 className={styles.cardTitle}>{FORM.title}</h2>
            <span className={styles.count}>{fill(FORM.count, { n: FRACTIONS.length })}</span>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.fractionGrid}>
              {FRACTIONS.map((f) => (
                <div key={f.code} className={styles.fraction}>
                  <div className={styles.fractionTop}>
                    <span className={`${styles.badge} ${styles[`tone_${f.tone}`]}`}>{f.short}</span>
                    <strong className={styles.fractionName}>{f.name}</strong>
                    <span className={styles.unit}>{f.unit}</span>
                  </div>
                  <label className={styles.field}>
                    <span className={styles.label}>{FORM.columns[2]}</span>
                    <input className={`${styles.input} ${styles.finalInput}`} value={finals[f.code] ?? ''} aria-label={f.name} onChange={(e) => setFinals((v) => ({ ...v, [f.code]: e.target.value }))} />
                  </label>
                  <div className={styles.fractionFoot}>
                    <span>
                      {FORM.machineShort} <b>{f.machine || '—'}</b>
                    </span>
                    <span>
                      {FORM.refShort} <b>{f.ref || '—'}</b>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <label className={styles.field}>
              <span className={styles.label}>{FORM.interpretation}</span>
              <textarea className={`${styles.input} ${styles.textarea}`} value={form.interpretation} placeholder={FORM.interpretation} onChange={(e) => setF('interpretation', e.target.value)} />
            </label>
          </div>
        </section>
      </div>
    </div>
  )
}

export default HbElectrophoresis
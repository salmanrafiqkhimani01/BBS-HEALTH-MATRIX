import { useState } from 'react'
import styles from './ReportTemplate.module.css'
import { PAGE, COUNTERS, FORM_TITLE, HEAD, SERVICE, TEMPLATE_NAME, BUTTONS, DIALOG_TEXT, TOAST, TEMPLATES, ICONS } from './ReportTemplateData'

const ReportTemplate = () => {
  const emptyForm = { head: '', service: '', name: '' }

  const [form, setForm] = useState(emptyForm)
  const [templates, setTemplates] = useState(TEMPLATES)
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const counts = {
    templates: templates.length,
    heads: new Set(templates.map((t) => t.head).filter(Boolean)).size,
    services: new Set(templates.map((t) => t.service)).size,
  }

  /* ---------- Handlers ---------- */
  const handleChange = (e) => {
    const { name, value } = e.target
    /* Picking a service also fills the Template Name (like the old site) */
    if (name === 'service') setForm((prev) => ({ ...prev, service: value, name: value }))
    else setForm((prev) => ({ ...prev, [name]: value }))
  }

  const save = () => {
    if (!form.service || !form.name.trim()) {
      setDialog({ success: false, title: DIALOG_TEXT.requiredTitle, msg: DIALOG_TEXT.requiredMsg })
      return
    }
    setTemplates((prev) => [...prev, { id: Date.now(), head: form.head, service: form.service, name: form.name.trim() }])
    setForm(emptyForm)
    setDialog({ success: true, title: DIALOG_TEXT.successTitle, msg: DIALOG_TEXT.successMsg })
  }

  const reset = () => {
    setForm(emptyForm)
    showToast(TOAST.reset)
  }

  const select = (cfg, name) => (
    <label className={styles.field}>
      <span className={styles.label}>{cfg.label}</span>
      <span className={styles.selectWrap}>
        <select className={styles.select} name={name} value={form[name]} onChange={handleChange}>
          <option value="">{cfg.placeholder}</option>
          {cfg.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        {icon('chevDown', styles.chev)}
      </span>
    </label>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* ---------- Header ---------- */}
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

      {/* ---------- Report Template Registration ---------- */}
      <section className={styles.card}>
        <div className={styles.cardBar}>
          {icon('template', styles.barIcon)}
          <h2 className={styles.cardTitle}>{FORM_TITLE}</h2>
        </div>

        <div className={styles.cardBody}>
          {select(HEAD, 'head')}
          {select(SERVICE, 'service')}

          <label className={styles.field}>
            <span className={styles.label}>{TEMPLATE_NAME.label}</span>
            <input className={styles.input} type="text" name="name" value={form.name} placeholder={TEMPLATE_NAME.placeholder} onChange={handleChange} />
          </label>

          <div className={styles.btnRow}>
            <button type="button" className={styles.saveBtn} onClick={save}>
              {icon('save')}
              {BUTTONS.save}
            </button>
            <button type="button" className={styles.resetBtn} onClick={reset}>
              {icon('reset')}
              {BUTTONS.reset}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${dialog.success ? styles.dialogOk : styles.dialogWarn}`}>
              {dialog.success ? icon('check', styles.dialogCheck) : '!'}
            </div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReportTemplate
import { useState } from 'react'
import styles from './WardBedStatus.module.css'
import { BED_STATUS, OPTIONS, STORE, ICONS } from './WardBedStatusData'

/* Time of the change, e.g. "2026-10-27T07:05:00.000Z" */
const nowIso = () => new Date().toISOString()

/*
  bed      = the bed from Ward Management ({ id, status, ... })
  onUpdate = save the new status: onUpdate(status)
  onClose  = close the dialog
*/
const WardBedStatus = ({ bed, onUpdate, onClose }) => {
  const [status, setStatus] = useState(OPTIONS.some((o) => o.key === bed.status) ? bed.status : OPTIONS[0].key)
  const [remarks, setRemarks] = useState('')

  const update = () => {
    try {
      const old = JSON.parse(localStorage.getItem(STORE))
      const list = Array.isArray(old) ? old : []
      localStorage.setItem(STORE, JSON.stringify([...list, { bedId: bed.id, from: bed.status, to: status, remarks, at: nowIso() }]))
    } catch {
      /* storage blocked: the status still changes */
    }
    onUpdate(status)
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.box} onClick={(e) => e.stopPropagation()}>
        <svg className={styles.bigIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          {ICONS.question.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <h3 className={styles.title}>{BED_STATUS.title}</h3>

        <label className={styles.field}>
          <span className={styles.label}>{BED_STATUS.select}</span>
          <select className={styles.input} value={status} onChange={(e) => setStatus(e.target.value)}>
            {OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </label>
        <textarea className={`${styles.input} ${styles.textarea}`} value={remarks} placeholder={BED_STATUS.remarksPh} onChange={(e) => setRemarks(e.target.value)} />

        <div className={styles.buttons}>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={update}>
            {BED_STATUS.update}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnCancel}`} onClick={onClose}>
            {BED_STATUS.cancel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default WardBedStatus
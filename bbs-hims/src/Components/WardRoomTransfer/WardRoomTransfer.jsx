import { useState } from 'react'
import styles from './WardRoomTransfer.module.css'
import { TRANSFER, TRANSFER_TYPES, PRIORITIES, STORE, ICONS } from './WardRoomTransferData'

/*
  bed        = the bed the patient is on now ({ id, ward, subWard, ... })
  wards      = all wards ([{ id, name, subWards }])
  beds       = all beds (to find the available ones)
  patient    = the patient on the bed ({ name, ipdNo, mrNo, consultant })
  onTransfer = move the patient: onTransfer(newBedId)
  onClose    = close the popup
  onToast    = show a message (msg, type)
*/
const WardRoomTransfer = ({ bed, wards, beds, patient, onTransfer, onClose, onToast }) => {
  const [form, setForm] = useState({
    type: TRANSFER_TYPES[0],
    priority: PRIORITIES[0],
    ward: bed.ward,
    room: '',
    target: '',
    reason: '',
  })
  const [missing, setMissing] = useState(false)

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

  const field = (label, control) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  const wardOf = (id) => wards.find((w) => w.id === id)
  const currentWard = wardOf(bed.ward)
  const pickedWard = wardOf(form.ward)
  const rooms = pickedWard ? pickedWard.subWards : []
  /* Only empty beds of the chosen ward + room */
  const freeBeds = beds.filter((b) => b.ward === form.ward && b.subWard === form.room && b.status === 'available')

  const confirm = () => {
    if (!form.ward || !form.room || !form.target) {
      setMissing(true)
      return
    }
    const log = {
      date: new Date().toISOString(),
      ipdNo: patient.ipdNo,
      fromBed: bed.id,
      toBed: form.target,
      type: form.type,
      priority: form.priority,
      reason: form.reason,
    }
    try {
      const old = JSON.parse(localStorage.getItem(STORE))
      localStorage.setItem(STORE, JSON.stringify([...(Array.isArray(old) ? old : []), log]))
    } catch {
      /* storage blocked: the transfer still happens */
    }
    onTransfer(form.target)
    onToast(`${TRANSFER.done} ${form.target}`)
  }

  const rows = [
    [TRANSFER.currentRows.ward, currentWard ? currentWard.name : ''],
    [TRANSFER.currentRows.subWard, bed.subWard],
    [TRANSFER.currentRows.bed, bed.id],
    [TRANSFER.currentRows.consultant, patient.consultant],
  ]

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('swap')}</span>
          <div className={styles.headText}>
            <h3 className={styles.headTitle}>{TRANSFER.title}</h3>
            <span className={styles.headSub}>{TRANSFER.subtitle}</span>
          </div>
          <button type="button" className={styles.closeBtn} aria-label={TRANSFER.close} onClick={onClose}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.layout}>
          {/* ---------- Left: patient + current allocation ---------- */}
          <aside className={styles.side}>
            <div className={styles.patientCard}>
              <span className={styles.avatar}>{icon('user', styles.iconLg)}</span>
              <strong className={styles.patientName}>{patient.name}</strong>
              <span className={styles.patientNos}>{`${TRANSFER.ipd} ${patient.ipdNo} | ${TRANSFER.mr} ${patient.mrNo}`}</span>
              <span className={styles.pill}>{TRANSFER.activePill}</span>
            </div>

            {card(
              'pin',
              TRANSFER.currentCard,
              <div className={styles.rows}>
                {rows.map(([label, value]) => (
                  <div key={label} className={styles.row}>
                    <span>{label}</span>
                    <b>{value || TRANSFER.empty}</b>
                  </div>
                ))}
              </div>,
            )}
          </aside>

          {/* ---------- Right: transfer form ---------- */}
          <div className={styles.main}>
            {card(
              'sliders',
              TRANSFER.settingsCard,
              <div className={styles.grid}>
                {field(
                  TRANSFER.type,
                  <select className={styles.input} value={form.type} onChange={(e) => set('type', e.target.value)}>
                    {TRANSFER_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>,
                )}
                {field(
                  TRANSFER.priority,
                  <select className={styles.input} value={form.priority} onChange={(e) => set('priority', e.target.value)}>
                    {PRIORITIES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>,
                )}
              </div>,
            )}

            {card(
              'bed',
              TRANSFER.targetCard,
              <div className={`${styles.grid} ${styles.cols3}`}>
                {field(
                  TRANSFER.ward,
                  <select className={styles.input} value={form.ward} onChange={(e) => setForm((f) => ({ ...f, ward: e.target.value, room: '', target: '' }))}>
                    <option value="">{TRANSFER.selectWard}</option>
                    {wards.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>,
                )}
                {field(
                  TRANSFER.room,
                  <select className={styles.input} value={form.room} onChange={(e) => setForm((f) => ({ ...f, room: e.target.value, target: '' }))}>
                    <option value="">{TRANSFER.selectRoom}</option>
                    {rooms.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>,
                )}
                {field(
                  TRANSFER.bed,
                  <select className={styles.input} value={form.target} onChange={(e) => set('target', e.target.value)}>
                    <option value="">{TRANSFER.selectBed}</option>
                    {freeBeds.map((b) => (
                      <option key={b.id}>{b.id}</option>
                    ))}
                  </select>,
                )}
              </div>,
            )}

            {card(
              'note',
              TRANSFER.reasonCard,
              <textarea className={`${styles.input} ${styles.textarea}`} value={form.reason} placeholder={TRANSFER.reasonPh} onChange={(e) => set('reason', e.target.value)} />,
            )}
          </div>
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <button type="button" className={styles.confirmBtn} onClick={confirm}>
            {icon('check')}
            {TRANSFER.confirm}
          </button>
        </div>
        <div className={styles.brand}>{TRANSFER.brand}</div>

        {/* ---------- Missing Fields dialog ---------- */}
        {missing && (
          <div className={styles.alertBack} onClick={() => setMissing(false)}>
            <div className={styles.alertBox} onClick={(e) => e.stopPropagation()}>
              <span className={styles.alertIcon}>{icon('alert', styles.iconXl)}</span>
              <h4 className={styles.alertTitle}>{TRANSFER.missingTitle}</h4>
              <p className={styles.alertText}>{TRANSFER.missingText}</p>
              <button type="button" className={styles.okBtn} onClick={() => setMissing(false)}>
                {TRANSFER.ok}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default WardRoomTransfer
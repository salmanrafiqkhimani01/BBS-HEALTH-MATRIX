import { useRef, useState } from 'react'
import styles from './WardAdmitPatient.module.css'
import { ADMIT, DEMOGRAPHICS, KIN, DOCTORS, PANELS, DEFAULT_PANEL, CHECKLIST, STORE, ICONS } from './WardAdmitPatientData'

/* Time of saving, e.g. "2026-10-27T07:05:00.000Z" */
const nowIso = () => new Date().toISOString()

/*
  bed      = the free bed ({ id, code, subWard, ... })
  wardName = name of the ward
  picked   = patient picked in Search I.P.D.No (or null)
  onSearch = open the Search I.P.D.No popup
  onCommit = admit the patient: onCommit({ name, mrNo, ipdNo, consultant })
  onClose  = close the popup
  onToast  = show a message (msg, type)
*/
const WardAdmitPatient = ({ bed, wardName, picked, onSearch, onCommit, onClose, onToast }) => {
  const [form, setForm] = useState(() => ({
    doctor: '',
    panel: DEFAULT_PANEL,
    notes: '',
    ...Object.fromEntries(KIN.map((k) => [k.key, ''])),
  }))
  const [checks, setChecks] = useState(() => Object.fromEntries(CHECKLIST.map((c) => [c.key, c.on])))
  const [drop, setDrop] = useState({ key: null, query: '' })
  const [listening, setListening] = useState(false)
  const recognition = useRef(null)

  /* Photo: ask = choice dialog, camera = 'opening' | 'live', error = message */
  const [photo, setPhoto] = useState('')
  const [photoStep, setPhotoStep] = useState({ ask: false, camera: '', error: '' })
  const stream = useRef(null)
  const fileBox = useRef(null)
  const video = useRef(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const icon = (name, cls = styles.icon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )

  /* ---------- Voice typing for the clinical notes ---------- */
  const stopMic = () => {
    if (recognition.current) recognition.current.stop()
  }

  const startMic = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      onToast(ADMIT.micNotSupported, 'error')
      return
    }
    const rec = new Speech()
    rec.lang = ADMIT.micLang
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      const said = Array.from(e.results)
        .slice(e.resultIndex)
        .map((x) => x[0].transcript)
        .join(' ')
        .trim()
      if (said) {
        setForm((s) => {
          const now = s.notes.trimEnd()
          return { ...s, notes: now ? `${now} ${said}` : said }
        })
      }
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') onToast(ADMIT.micBlocked, 'error')
    }
    rec.onend = () => {
      setListening(false)
      recognition.current = null
    }
    recognition.current = rec
    rec.start()
    setListening(true)
    onToast(ADMIT.micOn)
  }

  /* ---------- Face photo: camera or file ---------- */
  const stopCamera = () => {
    if (stream.current) stream.current.getTracks().forEach((t) => t.stop())
    stream.current = null
  }

  const openCamera = async () => {
    setPhotoStep({ ask: false, camera: 'opening', error: '' })
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: true })
      setPhotoStep({ ask: false, camera: 'live', error: '' })
    } catch (err) {
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')
      setPhotoStep({ ask: false, camera: '', error: denied ? ADMIT.cameraDenied : ADMIT.cameraMissing })
    }
  }

  /* Show the camera picture in the video box once it is on screen */
  const attachVideo = (el) => {
    video.current = el
    if (el && stream.current && el.srcObject !== stream.current) el.srcObject = stream.current
  }

  const capture = () => {
    const el = video.current
    if (el && el.videoWidth) {
      const canvas = document.createElement('canvas')
      canvas.width = el.videoWidth
      canvas.height = el.videoHeight
      canvas.getContext('2d').drawImage(el, 0, 0)
      setPhoto(canvas.toDataURL('image/jpeg', 0.85))
    }
    stopCamera()
    setPhotoStep({ ask: false, camera: '', error: '' })
  }

  const pickFile = (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPhoto(reader.result)
    reader.readAsDataURL(file)
  }

  const close = () => {
    stopMic()
    stopCamera()
    onClose()
  }

  /* ---------- Commit ---------- */
  const commit = () => {
    if (!picked || !bed || !form.doctor || !form.panel) {
      onToast(ADMIT.required, 'error')
      return
    }
    try {
      const old = JSON.parse(localStorage.getItem(STORE))
      const list = Array.isArray(old) ? old : []
      localStorage.setItem(STORE, JSON.stringify([...list, { ...form, checks, photo, ipdNo: picked.ipdNo, mrNo: picked.mrNo, bedId: bed.id, at: nowIso() }]))
    } catch {
      /* storage blocked (or photo too big): the admission still happens */
    }
    stopMic()
    stopCamera()
    onCommit({ name: picked.name, mrNo: picked.mrNo, ipdNo: picked.ipdNo, consultant: form.doctor })
  }

  /* ---------- Searchable dropdown (doctor / panel) ---------- */
  const dropdown = (key, options, placeholder, clearable) => {
    const open = drop.key === key
    const q = open ? drop.query.trim().toLowerCase() : ''
    const list = options.filter((o) => o.toLowerCase().includes(q))
    return (
      <div className={styles.drop}>
        <button type="button" className={`${styles.input} ${styles.dropBtn} ${open ? styles.dropOpen : ''}`} onClick={() => setDrop(open ? { key: null, query: '' } : { key, query: '' })}>
          {clearable && form[key] && (
            <span
              role="button"
              tabIndex={0}
              className={styles.dropClear}
              aria-label={ADMIT.clearPanel}
              onClick={(e) => {
                e.stopPropagation()
                set(key, '')
              }}
              onKeyDown={(e) => e.key === 'Enter' && set(key, '')}
            >
              {icon('close', styles.iconXs)}
            </span>
          )}
          <span className={form[key] ? styles.dropValue : styles.dropPh}>{form[key] || placeholder}</span>
          {icon('chevron', styles.iconSm)}
        </button>
        {open && (
          <>
            <div className={styles.dropShade} onClick={() => setDrop({ key: null, query: '' })} />
            <div className={styles.dropMenu}>
              <input className={styles.input} autoFocus value={drop.query} onChange={(e) => setDrop({ key, query: e.target.value })} />
              <div className={styles.dropList}>
                {list.length === 0 && <span className={styles.dropHint}>{ADMIT.noMatch}</span>}
                {list.map((o) => (
                  <button
                    key={o}
                    type="button"
                    className={`${styles.dropItem} ${form[key] === o ? styles.dropItemOn : ''}`}
                    onClick={() => {
                      set(key, o)
                      setDrop({ key: null, query: '' })
                    }}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  /* ---------- Small pieces ---------- */
  const card = (iconName, title, body, cls = '') => (
    <section className={`${styles.card} ${cls}`}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>{icon(iconName)}</span>
        <h4 className={styles.cardTitle}>{title}</h4>
      </div>
      <div className={styles.cardBody}>{body}</div>
    </section>
  )

  const field = (label, control, cls = '') => (
    <div className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </div>
  )

  const readBox = (value) => <input className={`${styles.input} ${styles.readOnly}`} value={value || ''} readOnly />

  return (
    <div className={styles.overlay} onClick={close}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* ---------- Header ---------- */}
        <div className={styles.head}>
          <span className={styles.headIcon}>{icon('idCard')}</span>
          <h3 className={styles.headTitle}>{ADMIT.title}</h3>
          <button type="button" className={styles.closeBtn} aria-label={ADMIT.close} onClick={close}>
            {icon('close')}
          </button>
        </div>

        <div className={styles.scroll}>
          {/* ---------- I.P.D No / bed strip ---------- */}
          <div className={styles.strip}>
            <span className={styles.stripIcon}>{icon('userPlus', styles.iconLg)}</span>
            <div className={styles.stripGrid}>
              {field(
                ADMIT.ipdNo,
                <button type="button" className={`${styles.input} ${styles.ipdBtn}`} title={ADMIT.searchIpd} onClick={onSearch}>
                  <span>{picked ? picked.ipdNo : ''}</span>
                  {icon('search')}
                </button>,
              )}
              {field(ADMIT.mrNo, readBox(picked && picked.mrNo))}
              {field(ADMIT.wardFloor, readBox(`${wardName} / ${bed.subWard}`))}
              {field(ADMIT.bedId, readBox(bed.code))}
              <span className={styles.badge}>{ADMIT.badge}</span>
            </div>
          </div>

          <div className={styles.body}>
            <div className={styles.split}>
              {/* ---------- Patient demographics ---------- */}
              {card(
                'userCog',
                ADMIT.demoCard,
                <div className={styles.grid6}>
                  {DEMOGRAPHICS.map((d) => field(d.label, readBox(picked && picked[d.from]), styles[`span${d.span}`]))}
                  {field(
                    ADMIT.photo,
                    <button type="button" className={`${styles.input} ${styles.photoBtn}`} onClick={() => setPhotoStep({ ask: true, camera: '', error: '' })}>
                      {photo ? (
                        <>
                          <img className={styles.photoThumb} src={photo} alt="" />
                          <span>{ADMIT.photoAdded}</span>
                        </>
                      ) : (
                        <span className={styles.photoPh}>{ADMIT.photoPh}</span>
                      )}
                    </button>,
                    styles.span2,
                  )}
                  {KIN.map((k) =>
                    field(k.label, <input className={`${styles.input} ${styles.kin}`} value={form[k.key]} onChange={(e) => set(k.key, e.target.value)} />, styles.span2),
                  )}
                </div>,
              )}

              {/* ---------- Admission settings ---------- */}
              {card(
                'stethoscope',
                ADMIT.settingsCard,
                <div className={styles.stack}>
                  {field(ADMIT.doctor, dropdown('doctor', DOCTORS, ADMIT.doctorPh, false))}
                  {field(ADMIT.panel, dropdown('panel', PANELS, ADMIT.panelPh, true))}
                  {field(
                    ADMIT.notes,
                    <div className={styles.micWrap}>
                      <textarea className={`${styles.input} ${styles.textarea}`} value={form.notes} placeholder={ADMIT.notesPh} onChange={(e) => set('notes', e.target.value)} />
                      <button
                        type="button"
                        className={`${styles.micBtn} ${listening ? styles.micOn : ''}`}
                        aria-label={listening ? ADMIT.micStop : ADMIT.micStart}
                        title={listening ? ADMIT.micStop : ADMIT.micStart}
                        onClick={listening ? stopMic : startMic}
                      >
                        {listening ? <span className={styles.stopSquare} /> : icon('mic')}
                      </button>
                    </div>,
                  )}
                </div>,
              )}
            </div>

            {/* ---------- Admission checklist ---------- */}
            {card(
              'list',
              ADMIT.checklistCard,
              <div className={styles.checkGrid}>
                {CHECKLIST.map((c) => {
                  const on = !!checks[c.key]
                  return (
                    <button key={c.key} type="button" className={`${styles.checkTile} ${on ? styles.checkOn : ''}`} onClick={() => setChecks((s) => ({ ...s, [c.key]: !s[c.key] }))}>
                      <span className={styles.checkBox}>{on && icon('check', styles.iconXs)}</span>
                      <span className={styles.checkText}>
                        <strong>
                          {icon(c.icon, styles.iconSm)}
                          {c.title}
                        </strong>
                        <span>{c.sub}</span>
                      </span>
                    </button>
                  )
                })}
              </div>,
            )}
          </div>
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={close}>
            {icon('close')}
            {ADMIT.cancel}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={commit}>
            {icon('upload')}
            {ADMIT.commit}
          </button>
        </div>
        <div className={styles.brand}>{ADMIT.brand}</div>

        <input ref={fileBox} type="file" accept="image/*" hidden onChange={pickFile} />

        {/* ---------- Photo: choose camera or file ---------- */}
        {photoStep.ask && (
          <div className={styles.alertBack} onClick={() => setPhotoStep({ ask: false, camera: '', error: '' })}>
            <div className={styles.alertBox} onClick={(e) => e.stopPropagation()}>
              {icon('question', `${styles.alertIcon} ${styles.alertNavy}`)}
              <h4 className={styles.alertTitle}>{ADMIT.photo}</h4>
              <p className={styles.alertText}>{ADMIT.photoAsk}</p>
              <div className={styles.alertBtns}>
                <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={openCamera}>
                  {icon('camera')}
                  {ADMIT.openCamera}
                </button>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={() => {
                    setPhotoStep({ ask: false, camera: '', error: '' })
                    if (fileBox.current) fileBox.current.click()
                  }}
                >
                  {icon('upload')}
                  {ADMIT.fromDevice}
                </button>
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => setPhotoStep({ ask: false, camera: '', error: '' })}>
                  {ADMIT.cancel}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------- Photo: camera opening / live ---------- */}
        {photoStep.camera && (
          <div className={styles.alertBack}>
            <div className={styles.alertBox}>
              {photoStep.camera === 'opening' ? (
                <>
                  <h4 className={styles.alertTitle}>{ADMIT.opening}</h4>
                  <p className={styles.alertText}>{ADMIT.allowCamera}</p>
                  <span className={styles.spinner} />
                </>
              ) : (
                <>
                  <video ref={attachVideo} className={styles.video} autoPlay playsInline muted />
                  <div className={styles.alertBtns}>
                    <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={capture}>
                      {icon('camera')}
                      {ADMIT.capture}
                    </button>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnGhost}`}
                      onClick={() => {
                        stopCamera()
                        setPhotoStep({ ask: false, camera: '', error: '' })
                      }}
                    >
                      {ADMIT.cancel}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ---------- Photo: camera error ---------- */}
        {photoStep.error && (
          <div className={styles.alertBack}>
            <div className={styles.alertBox}>
              {icon('xCircle', `${styles.alertIcon} ${styles.alertRed}`)}
              <h4 className={styles.alertTitle}>{ADMIT.cameraError}</h4>
              <p className={styles.alertText}>{photoStep.error}</p>
              <button type="button" className={`${styles.btn} ${styles.btnNavy}`} onClick={() => setPhotoStep({ ask: false, camera: '', error: '' })}>
                {ADMIT.ok}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default WardAdmitPatient
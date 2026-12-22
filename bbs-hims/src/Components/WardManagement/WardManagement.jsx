import { useState } from 'react'
import styles from './WardManagement.module.css'
import WardOtProcedure from '../WardOtProcedure/WardOtProcedure'
import WardCancelRequisition from '../WardCancelRequisition/WardCancelRequisition'
import WardDoctorNote from '../WardDoctorNote/WardDoctorNote'
import WardCareSheet from '../WardCareSheet/WardCareSheet'
import WardVitals from '../WardVitals/WardVitals'
import WardRoomTransfer from '../WardRoomTransfer/WardRoomTransfer'
import WardRunningBill from '../WardRunningBill/WardRunningBill'
import WardFinalBilling from '../WardFinalBilling/WardFinalBilling'
import WardDischargeSummary from '../WardDischargeSummary/WardDischargeSummary'
import WardDischargePatient from '../WardDischargePatient/WardDischargePatient'
import WardAdmitPatient from '../WardAdmitPatient/WardAdmitPatient'
import WardBedStatus from '../WardBedStatus/WardBedStatus'
import {
  PAGE, COUNTERS, STATUS, STATS, BOARD, DRAWER, ACTIONS, ACTION_GROUPS, IPD_SEARCH, REQ, MEDICINE, LAB, RADIOLOGY, BLOOD, SERVICES, CONSULTANTS, DEFAULT_CONSULTANT,
  JOURNEY, TOAST, BED_STORE, REQ_STORE, WARDS, BEDS, IPD_PATIENTS, MEDICINES, LAB_TESTS, RADIOLOGY_TESTS, BLOOD_COMPONENTS, SERVICE_CATEGORIES, SERVICE_LIST, ICONS,
} from './WardManagementData'

const WardManagement = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const today = isoOf(new Date())
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const showDate = (iso) => {
    if (!iso) return DRAWER.empty
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }
  const daysSince = (iso) => (iso ? Math.max(0, Math.round((new Date(today) - new Date(iso)) / 86400000)) : 0)
  const money = (n) => Number(n || 0).toFixed(2)

  /* Read a saved list from the browser (fallback if missing or blocked) */
  const readList = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(value)) return value
    } catch {
      /* storage blocked: use the fallback */
    }
    return fallback
  }
  const writeList = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage blocked: kept on this page only */
    }
  }

  /* ---------- State ---------- */
  const [beds, setBeds] = useState(() => readList(BED_STORE, BEDS))
  const [reqs, setReqs] = useState(() => readList(REQ_STORE, []))
  const [wardId, setWardId] = useState(WARDS[0].id)
  const [subWard, setSubWard] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  
  const [drawerId, setDrawerId] = useState(null)
  const [ipd, setIpd] = useState(null)
  const [reqOpen, setReqOpen] = useState(false)
  const [reqTab, setReqTab] = useState('medicine')
  const [journey, setJourney] = useState(null)
  const [combo, setCombo] = useState({ key: null, query: '' })
  const [toast, setToast] = useState(null)
    const [otOpen, setOtOpen] = useState(false)
      const [cancelOpen, setCancelOpen] = useState(false)
        const [vitalsOpen, setVitalsOpen] = useState(false)
          const [noteOpen, setNoteOpen] = useState(false)
            const [careOpen, setCareOpen] = useState(false)
              const [transferOpen, setTransferOpen] = useState(false)
                const [billOpen, setBillOpen] = useState(false)
                  const [finalOpen, setFinalOpen] = useState(false)
                    const [summaryOpen, setSummaryOpen] = useState(false)
                      const [dischargeOpen, setDischargeOpen] = useState(false)
                        const [admitBedId, setAdmitBedId] = useState(null)
  const [picked, setPicked] = useState(null)
  const [statusOpen, setStatusOpen] = useState(false)

  const blankMed = { code: '', dose: '', frequency: '', qty: '1', notes: '' }
  const [med, setMed] = useState(blankMed)
  const [medItems, setMedItems] = useState([])
  const [lab, setLab] = useState({ priority: LAB.priorities[0], remarks: '' })
  const [labItems, setLabItems] = useState([])
  const [rad, setRad] = useState({ type: RADIOLOGY.types[0], priority: RADIOLOGY.priorities[0], notes: '' })
  const [radItems, setRadItems] = useState([])
  const [blood, setBlood] = useState({ group: BLOOD.groups[0], units: '1', priority: BLOOD.priorities[0], notes: '' })
  const [bloodItems, setBloodItems] = useState([])
  const [svc, setSvc] = useState({ category: '', consultant: DEFAULT_CONSULTANT, remarks: '' })
  const [svcItems, setSvcItems] = useState([])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const saveBeds = (next) => {
    setBeds(next)
    writeList(BED_STORE, next)
  }

  const wardOf = (id) => WARDS.find((w) => w.id === id)
  const ward = wardOf(wardId)
  const drawerBed = beds.find((b) => b.id === drawerId) || null

  /* ---------- Counts ---------- */
  const admittedDates = beds.filter((b) => b.status === 'occupied' && b.patient && b.patient.admitted).map((b) => b.patient.admitted)
  const counts = {
    today: admittedDates.filter((d) => d === today).length,
    month: admittedDates.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length,
    year: admittedDates.filter((d) => d.slice(0, 4) === today.slice(0, 4)).length,
  }

  const wardBeds = beds.filter((b) => b.ward === wardId)
  const countOf = (s) => wardBeds.filter((b) => b.status === s).length
  const total = wardBeds.length
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0)
  const stats = [
    { key: 'total', label: STATS.total, value: total, sub: ward.name, icon: 'bed', tone: styles.statNavy },
    { key: 'available', label: STATS.available, value: countOf('available'), sub: `${pct(countOf('available'))}% ${STATS.ofTotal}`, icon: 'checkCircle', tone: styles.statGreen },
    { key: 'occupied', label: STATS.occupied, value: countOf('occupied'), sub: `${pct(countOf('occupied'))}% ${STATS.occupancy}`, icon: 'bedPatient', tone: styles.statCoral },
        { key: 'reserved', label: STATS.reserved, value: countOf('reserved') + countOf('maintenance') + countOf('outOfOrder'), sub: STATS.pending, icon: 'clock', tone: styles.statAmber },
  ]

  /* ---------- Bed board filters ---------- */
  const text = query.trim().toLowerCase()
  const shown = wardBeds.filter((b) => {
    if (subWard && b.subWard !== subWard) return false
    if (filter !== 'all' && b.status !== filter) return false
    if (!text) return true
    const p = b.patient || {}
    return [b.id, p.name, p.mrNo, p.ipdNo].some((v) => v && v.toLowerCase().includes(text))
  })
  const pages = Math.max(1, Math.ceil(shown.length / BOARD.pageSize))
  const safePage = Math.min(page, pages)
  const pageRows = shown.slice((safePage - 1) * BOARD.pageSize, safePage * BOARD.pageSize)

  /* Ticket cards are grouped by sub ward */
  const zones = ward.subWards.map((s) => ({ name: s, beds: shown.filter((b) => b.subWard === s) })).filter((z) => z.beds.length > 0)
  const stubNo = (id) => (id.startsWith('BED-') ? id.slice(4) : id)

  const pickWard = (id) => {
    setWardId(id)
    setSubWard('')
    setPage(1)
  }

  

  /* ---------- Bed status / admit ---------- */
  const setStatus = (bedId, status) => {
    saveBeds(beds.map((b) => (b.id === bedId ? { ...b, status, patient: null } : b)))
    showToast(`${TOAST.status} ${STATUS[status]}`)
  }

  const onBeds = beds.filter((b) => b.patient).map((b) => b.patient.ipdNo)
    /* Bell badge: admitted patients (all lookup types) still waiting for a bed */
  const waiting = IPD_PATIENTS.filter((p) => !onBeds.includes(p.ipdNo)).length
  const ipdText = ipd ? ipd.query.trim().toLowerCase() : ''
  const ipdList = ipd
    ? IPD_PATIENTS.filter(
        (p) =>
          p.type === ipd.type &&
          !onBeds.includes(p.ipdNo) &&
          (!ipdText || [p.ipdNo, p.mrNo, p.name, p.cnic, p.phone].some((v) => v.toLowerCase().includes(ipdText))),
      )
    : []
  const ipdPages = Math.max(1, Math.ceil(ipdList.length / IPD_SEARCH.pageSize))
  const ipdPage = ipd ? Math.min(ipd.page, ipdPages) : 1
  const ipdRows = ipdList.slice((ipdPage - 1) * IPD_SEARCH.pageSize, ipdPage * IPD_SEARCH.pageSize)

    /* "Admit Patient" opens the Admit Patient popup for that bed */
  const openAdmit = (bedId) => {
    setPicked(null)
    setAdmitBedId(bedId)
  }

  /* The patient picked in Search I.P.D.No fills the Admit Patient popup */
    const admit = (p) => {
    setPicked(p)
    setIpd(null)
    if (admitBedId) return
    /* Opened from the bell (no bed chosen yet): use the first free bed of this ward */
    const free = wardBeds.find((b) => b.status === 'available')
    if (free) {
      setAdmitBedId(free.id)
    } else {
      setPicked(null)
      showToast(TOAST.noFreeBed, 'error')
    }
  }

  const admitBed = beds.find((b) => b.id === admitBedId) || null

  /* ---------- Requisition Center ---------- */
  const openAction = (a) => {
    if (a.open === 'requisition') {
      setReqTab('medicine')
      setReqOpen(true)
    } else if (a.open === 'history') {
      setJourney({ tab: 'timeline', query: '' })
    } else if (a.open === 'ot') {
      setOtOpen(true)
          } else if (a.open === 'cancel') {
      setCancelOpen(true)
          } else if (a.open === 'vitals') {
      setVitalsOpen(true)
          } else if (a.open === 'note') {
      setNoteOpen(true)
          } else if (a.open === 'care') {
      setCareOpen(true)
          } else if (a.open === 'transfer') {
      setTransferOpen(true) 
          } else if (a.open === 'bill') {
      setBillOpen(true)
          } else if (a.open === 'final') {
      setFinalOpen(true)
          } else if (a.open === 'summary') {
      setSummaryOpen(true)
          } else if (a.open === 'discharge') {
      setDischargeOpen(true)
            {/* ---------- IPD Final Billing popup ---------- */}
      {finalOpen && patient && (
        <WardFinalBilling bed={drawerBed} wardName={wardOf(drawerBed.ward).name} patient={patient} onClose={() => setFinalOpen(false)} onToast={showToast} />
      )}
    } else {
      showToast(TOAST.soon, 'info')
    }
  }

  const closeCombo = () => setCombo({ key: null, query: '' })

  const comboBox = ({ id, value, placeholder, options, minChars, onPick, disabled }) => {
    const open = combo.key === id
    const q = open ? combo.query.trim().toLowerCase() : ''
    const list = q.length >= minChars ? options.filter((o) => o.toLowerCase().includes(q)) : null
    return (
      <div className={styles.combo}>
        <button
          type="button"
          className={`${styles.input} ${styles.comboBtn} ${open ? styles.comboOpen : ''}`}
          disabled={disabled}
          onClick={() => (open ? closeCombo() : setCombo({ key: id, query: '' }))}
        >
          <span className={value ? styles.comboValue : styles.comboPh}>{value || placeholder}</span>
          {icon('chevron', styles.chevIcon)}
        </button>
        {open && (
          <>
            <div className={styles.comboShade} onClick={closeCombo} />
            <div className={styles.comboMenu}>
              <input className={styles.input} autoFocus value={combo.query} onChange={(e) => setCombo({ key: id, query: e.target.value })} />
              {list === null && <div className={styles.comboHint}>{REQ.minChars.replace('{n}', minChars)}</div>}
              {list && list.length === 0 && <div className={styles.comboHint}>{REQ.noMatch}</div>}
              {list &&
                list.map((o) => (
                  <button
                    key={o}
                    type="button"
                    className={styles.comboItem}
                    onClick={() => {
                      onPick(o)
                      closeCombo()
                    }}
                  >
                    {o}
                  </button>
                ))}
            </div>
          </>
        )}
      </div>
    )
  }

  const pickedMed = MEDICINES.find((m) => m.code === med.code)

  const addMedicine = () => {
    if (!pickedMed) {
      showToast(MEDICINE.pickError, 'error')
      return
    }
    const qty = Math.max(1, Number(med.qty) || 1)
    setMedItems((list) => [...list, { ...pickedMed, dose: med.dose, frequency: med.frequency, qty, notes: med.notes }])
    setMed(blankMed)
  }

  const addOnce = (setList, key, row) => setList((list) => (list.some((r) => r[key] === row[key]) ? list : [...list, row]))
  const removeAt = (setList, i) => setList((list) => list.filter((_, idx) => idx !== i))
  const setTimes = (setList, i, value) =>
    setList((list) => list.map((r, idx) => (idx === i ? { ...r, times: Math.max(1, Number(value.replace(/\D/g, '')) || 1) } : r)))

  const placeOrder = (kind, items, setList, texts, extra) => {
    if (items.length === 0) {
      showToast(texts.emptyError, 'error')
      return
    }
    const p = drawerBed.patient
    const next = [...reqs, { kind, ipdNo: p.ipdNo, bedId: drawerBed.id, items, ...extra, savedOn: today, time: new Date().toTimeString().slice(0, 5) }]
    setReqs(next)
    writeList(REQ_STORE, next)
    setList([])
    showToast(texts.saved)
  }

  const sum = (list, fn) => list.reduce((s, r) => s + fn(r), 0)

  const deleteBtn = (onClick) => (
    <button type="button" className={styles.delBtn} aria-label={REQ.remove} onClick={onClick}>
      {icon('trash')}
    </button>
  )

  const emptyRow = (cols, msg) => (
    <tr>
      <td colSpan={cols} className={styles.emptyCell}>{msg}</td>
    </tr>
  )

  const totalRow = (before, value, after) => (
    <tfoot>
      <tr className={styles.totalRow}>
        <td colSpan={before} className={styles.totalLabel}>{REQ.total}</td>
        <td className={styles.num}>{money(value)}</td>
        <td colSpan={after} />
      </tr>
    </tfoot>
  )

  /* A div (not a label), so picking from a dropdown does not re-open it */
  const field = (label, control, cls = '') => (
    <div className={`${styles.field} ${cls}`}>
      <span className={styles.label}>{label}</span>
      {control}
    </div>
  )

  const select = (value, onChange, options, placeholder) => (
    <select className={styles.input} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  )

  const sectionHead = (iconName, title) => (
    <div className={styles.sectionHead}>
      <span className={styles.sectionIcon}>{icon(iconName)}</span>
      <h3 className={styles.sectionTitle}>{title}</h3>
    </div>
  )

  const placeBtn = (label, onClick) => (
    <button type="button" className={styles.primaryBtn} onClick={onClick}>
      {icon('save')}
      {label}
    </button>
  )

  /* ----- Medicine tab ----- */
  const medicineTab = () => (
    <>
      {sectionHead('pill', MEDICINE.title)}
      <div className={styles.formGrid}>
        {field(
          MEDICINE.name,
          comboBox({
            id: 'med',
            value: pickedMed && pickedMed.name,
            placeholder: MEDICINE.namePh,
            options: MEDICINES.map((m) => m.name),
            minChars: MEDICINE.minChars,
            onPick: (name) => setMed((m) => ({ ...m, code: MEDICINES.find((x) => x.name === name).code })),
          }),
          styles.span5,
        )}
        {field(MEDICINE.rate, <input className={`${styles.input} ${styles.readOnly} ${styles.num}`} value={pickedMed ? pickedMed.rate : 0} readOnly />, styles.span2)}
        {field(MEDICINE.qty, <input className={`${styles.input} ${styles.num}`} inputMode="numeric" value={med.qty} onChange={(e) => setMed((m) => ({ ...m, qty: e.target.value.replace(/\D/g, '') }))} />, styles.span2)}
        {field(MEDICINE.dose, select(med.dose, (v) => setMed((m) => ({ ...m, dose: v })), MEDICINE.doses, MEDICINE.dosePh), styles.span3)}
        {field(MEDICINE.frequency, select(med.frequency, (v) => setMed((m) => ({ ...m, frequency: v })), MEDICINE.frequencies, MEDICINE.frequencyPh), styles.span4)}
        {field(MEDICINE.notes, <input className={styles.input} value={med.notes} placeholder={MEDICINE.notesPh} onChange={(e) => setMed((m) => ({ ...m, notes: e.target.value }))} />, styles.span7)}
        <div className={`${styles.field} ${styles.span1} ${styles.addCell}`}>
          <button type="button" className={styles.addBtn} aria-label={MEDICINE.title} onClick={addMedicine}>
            {icon('plus')}
          </button>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {MEDICINE.columns.map((c, i) => (
                <th key={c} className={`${styles.th} ${i >= 4 && i <= 6 ? styles.num : ''}`}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {medItems.length === 0
              ? emptyRow(MEDICINE.columns.length, MEDICINE.empty)
              : medItems.map((r, i) => (
                  <tr key={`${r.code}-${i}`} className={styles.tr}>
                    <td className={`${styles.td} ${styles.mono}`}>{r.code}</td>
                    <td className={`${styles.td} ${styles.strong}`}>{r.name}</td>
                    <td className={styles.td}>{r.dose || DRAWER.empty}</td>
                    <td className={styles.td}>{r.frequency || DRAWER.empty}</td>
                    <td className={`${styles.td} ${styles.num}`}>{money(r.rate)}</td>
                    <td className={`${styles.td} ${styles.num}`}>{r.qty}</td>
                    <td className={`${styles.td} ${styles.num}`}>{money(r.rate * r.qty)}</td>
                    <td className={styles.td}>{r.notes || DRAWER.empty}</td>
                    <td className={styles.td}>{deleteBtn(() => removeAt(setMedItems, i))}</td>
                  </tr>
                ))}
          </tbody>
          {totalRow(6, sum(medItems, (r) => r.rate * r.qty), 2)}
        </table>
      </div>
      <div className={styles.footRow}>{placeBtn(MEDICINE.place, () => placeOrder('medicine', medItems, setMedItems, MEDICINE))}</div>
    </>
  )

  /* ----- Laboratory tab ----- */
  const labTab = () => (
    <>
      {sectionHead('flask', LAB.title)}
      <div className={styles.formGrid}>
        {field(
          LAB.test,
          comboBox({
            id: 'lab',
            placeholder: LAB.testPh,
            options: LAB_TESTS.map((t) => t.name),
            minChars: LAB.minChars,
            onPick: (name) => addOnce(setLabItems, 'name', { ...LAB_TESTS.find((t) => t.name === name), priority: lab.priority }),
          }),
          styles.span5,
        )}
        {field(LAB.priority, select(lab.priority, (v) => setLab((l) => ({ ...l, priority: v })), LAB.priorities), styles.span3)}
        {field(LAB.remarks, <input className={styles.input} value={lab.remarks} placeholder={LAB.remarksPh} onChange={(e) => setLab((l) => ({ ...l, remarks: e.target.value }))} />, styles.span12)}
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {LAB.columns.map((c) => (
                <th key={c} className={styles.th}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labItems.length === 0
              ? emptyRow(LAB.columns.length, LAB.empty)
              : labItems.map((r, i) => (
                  <tr key={r.name} className={styles.tr}>
                    <td className={`${styles.td} ${styles.strong}`}>{r.name}</td>
                    <td className={styles.td}>{r.specimen}</td>
                    <td className={styles.td}>{r.tube}</td>
                    <td className={styles.td}>{r.ins}</td>
                    <td className={styles.td}>{r.vol}</td>
                    <td className={styles.td}>{r.days}</td>
                    <td className={styles.td}>{r.priority}</td>
                    <td className={styles.td}>{deleteBtn(() => removeAt(setLabItems, i))}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <div className={styles.footRow}>{placeBtn(LAB.place, () => placeOrder('lab', labItems, setLabItems, LAB, { remarks: lab.remarks }))}</div>
    </>
  )

  /* ----- Radiology tab ----- */
  const radiologyTab = () => (
    <>
      {sectionHead('film', RADIOLOGY.title)}
      <div className={styles.formGrid}>
        {field(RADIOLOGY.type, select(rad.type, (v) => setRad((r) => ({ ...r, type: v })), RADIOLOGY.types), styles.span4)}
        {field(
          RADIOLOGY.test,
          comboBox({
            id: 'rad',
            placeholder: RADIOLOGY.testPh,
            options: RADIOLOGY_TESTS.filter((t) => t.type === rad.type).map((t) => t.name),
            minChars: RADIOLOGY.minChars,
            onPick: (name) => addOnce(setRadItems, 'name', { ...RADIOLOGY_TESTS.find((t) => t.name === name), priority: rad.priority, times: 1 }),
          }),
          styles.span5,
        )}
        {field(RADIOLOGY.priority, select(rad.priority, (v) => setRad((r) => ({ ...r, priority: v })), RADIOLOGY.priorities), styles.span3)}
        {field(RADIOLOGY.notes, <textarea className={`${styles.input} ${styles.area}`} rows={3} value={rad.notes} onChange={(e) => setRad((r) => ({ ...r, notes: e.target.value }))} />, styles.span12)}
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {RADIOLOGY.columns.map((c, i) => (
                <th key={c} className={`${styles.th} ${i >= 3 && i <= 6 ? styles.num : ''}`}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {radItems.length === 0
              ? emptyRow(RADIOLOGY.columns.length, RADIOLOGY.empty)
              : radItems.map((r, i) => (
                  <tr key={r.name} className={styles.tr}>
                    <td className={`${styles.td} ${styles.strong}`}>{r.name}</td>
                    <td className={styles.td}>{r.type}</td>
                    <td className={styles.td}>{r.priority}</td>
                    <td className={`${styles.td} ${styles.num}`}>{money(r.rate)}</td>
                    <td className={`${styles.td} ${styles.num}`}>
                      <input className={styles.timesInput} inputMode="numeric" value={r.times} onChange={(e) => setTimes(setRadItems, i, e.target.value)} />
                    </td>
                    <td className={`${styles.td} ${styles.num}`}>{money(r.dShare * r.times)}</td>
                    <td className={`${styles.td} ${styles.num}`}>{money(r.rate * r.times)}</td>
                    <td className={styles.td}>{deleteBtn(() => removeAt(setRadItems, i))}</td>
                  </tr>
                ))}
          </tbody>
          {totalRow(6, sum(radItems, (r) => r.rate * r.times), 1)}
        </table>
      </div>
      <div className={styles.footRow}>{placeBtn(RADIOLOGY.place, () => placeOrder('radiology', radItems, setRadItems, RADIOLOGY, { notes: rad.notes }))}</div>
    </>
  )

  /* ----- Blood bank tab ----- */
  const bloodTab = () => (
    <>
      {sectionHead('drop', BLOOD.title)}
      <div className={styles.formGrid}>
        {field(
          BLOOD.selection,
          comboBox({
            id: 'blood',
            placeholder: BLOOD.selectionPh,
            options: BLOOD_COMPONENTS,
            minChars: BLOOD.minChars,
            onPick: (name) =>
              setBloodItems((list) => [...list, { name, group: blood.group, units: Math.max(1, Number(blood.units) || 1), priority: blood.priority }]),
          }),
          styles.span4,
        )}
        {field(BLOOD.group, select(blood.group, (v) => setBlood((b) => ({ ...b, group: v })), BLOOD.groups), styles.span4)}
        {field(BLOOD.units, <input className={styles.input} inputMode="numeric" value={blood.units} onChange={(e) => setBlood((b) => ({ ...b, units: e.target.value.replace(/\D/g, '') }))} />, styles.span4)}
        {field(BLOOD.priority, select(blood.priority, (v) => setBlood((b) => ({ ...b, priority: v })), BLOOD.priorities), styles.span4)}
        {field(BLOOD.notes, <textarea className={`${styles.input} ${styles.area}`} rows={3} value={blood.notes} onChange={(e) => setBlood((b) => ({ ...b, notes: e.target.value }))} />, styles.span8)}
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {BLOOD.columns.map((c) => (
                <th key={c} className={styles.th}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bloodItems.length === 0
              ? emptyRow(BLOOD.columns.length, BLOOD.empty)
              : bloodItems.map((r, i) => (
                  <tr key={`${r.name}-${i}`} className={styles.tr}>
                    <td className={`${styles.td} ${styles.strong}`}>{r.name}</td>
                    <td className={styles.td}>{r.group}</td>
                    <td className={styles.td}>{r.units}</td>
                    <td className={styles.td}>{r.priority}</td>
                    <td className={styles.td}>{deleteBtn(() => removeAt(setBloodItems, i))}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <div className={styles.footRow}>
        <button type="button" className={styles.primaryBtn} onClick={() => placeOrder('blood', bloodItems, setBloodItems, BLOOD, { notes: blood.notes })}>
          {icon('plus')}
          {BLOOD.place}
        </button>
      </div>
    </>
  )

  /* ----- Services tab ----- */
  const servicesTab = () => (
    <>
      {sectionHead('bell', SERVICES.title)}
      <div className={styles.formGrid}>
        {field(SERVICES.panel, <input className={`${styles.input} ${styles.readOnly}`} value={SERVICES.panelValue} readOnly />, styles.span3)}
        {field(SERVICES.category, select(svc.category, (v) => setSvc((s) => ({ ...s, category: v })), SERVICE_CATEGORIES, SERVICES.categoryPh), styles.span3)}
        {field(
          SERVICES.name,
          comboBox({
            id: 'svc',
            placeholder: svc.category ? SERVICES.namePh : SERVICES.nameLocked,
            options: SERVICE_LIST.filter((s) => s.category === svc.category).map((s) => s.name),
            minChars: SERVICES.minChars,
            disabled: !svc.category,
            onPick: (name) => addOnce(setSvcItems, 'name', { ...SERVICE_LIST.find((s) => s.name === name), times: 1, consultant: svc.consultant }),
          }),
          styles.span3,
        )}
        {field(SERVICES.consultant, select(svc.consultant, (v) => setSvc((s) => ({ ...s, consultant: v })), CONSULTANTS), styles.span3)}
        {field(SERVICES.remarks, <input className={styles.input} value={svc.remarks} placeholder={SERVICES.remarksPh} onChange={(e) => setSvc((s) => ({ ...s, remarks: e.target.value }))} />, styles.span8)}
      </div>
      <div className={styles.selectedHead}>
        <span className={styles.selectedTitle}>{SERVICES.selected}</span>
        <span className={styles.itemsPill}>{`${svcItems.length} ${SERVICES.items}`}</span>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {SERVICES.columns.map((c, i) => (
                <th key={c} className={`${styles.th} ${i >= 1 && i <= 4 ? styles.num : ''}`}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {svcItems.length === 0 ? (
              <tr>
                <td colSpan={SERVICES.columns.length} className={`${styles.emptyCell} ${styles.emptyTall}`}>
                  {icon('folder', styles.emptyFolder)}
                  <span>{SERVICES.empty}</span>
                </td>
              </tr>
            ) : (
              svcItems.map((r, i) => (
                <tr key={r.name} className={styles.tr}>
                  <td className={`${styles.td} ${styles.strong}`}>{r.name}</td>
                  <td className={`${styles.td} ${styles.num}`}>{money(r.rate)}</td>
                  <td className={`${styles.td} ${styles.num}`}>
                    <input className={styles.timesInput} inputMode="numeric" value={r.times} onChange={(e) => setTimes(setSvcItems, i, e.target.value)} />
                  </td>
                  <td className={`${styles.td} ${styles.num}`}>{money(r.dShare * r.times)}</td>
                  <td className={`${styles.td} ${styles.num}`}>{money(r.rate * r.times)}</td>
                  <td className={styles.td}>{deleteBtn(() => removeAt(setSvcItems, i))}</td>
                </tr>
              ))
            )}
          </tbody>
          {totalRow(4, sum(svcItems, (r) => r.rate * r.times), 1)}
        </table>
      </div>
      <div className={styles.footRow}>
        <button
          type="button"
          className={styles.ghostBtn}
          onClick={() => {
            setSvcItems([])
            showToast(SERVICES.cleared, 'info')
          }}
        >
          {SERVICES.clear}
        </button>
        {placeBtn(SERVICES.place, () => placeOrder('services', svcItems, setSvcItems, SERVICES, { consultant: svc.consultant, remarks: svc.remarks }))}
      </div>
    </>
  )

  const TABS = { medicine: medicineTab, lab: labTab, radiology: radiologyTab, blood: bloodTab, services: servicesTab }

  /* ---------- Patient Medical Journey ---------- */
  const patient = drawerBed && drawerBed.patient
  const journeyEvents = patient
    ? [
        ...(patient.admitted ? [{ kind: 'admit', date: patient.admitted, time: '', title: `${JOURNEY.admitted} ${drawerBed.id}`, detail: wardOf(drawerBed.ward).name }] : []),
        ...reqs
          .filter((r) => r.ipdNo === patient.ipdNo)
          .map((r) => ({ kind: r.kind, date: r.savedOn, time: r.time, title: JOURNEY.kinds[r.kind], detail: r.items.map((it) => it.name).join(', ') })),
      ].reverse()
    : []
  const journeyTabKind = { lab: 'lab', medicine: 'medicine' }
  const journeyList = journey
    ? journeyEvents.filter((e) => {
        if (journey.tab !== 'timeline' && e.kind !== journeyTabKind[journey.tab]) return false
        const q = journey.query.trim().toLowerCase()
        return !q || `${e.title} ${e.detail}`.toLowerCase().includes(q)
      })
    : []

  /* ---------- Small pieces ---------- */
  /* Two letters for the patient avatar, e.g. "Mr. UZAIR KHAN" -> "UK" */
  const initialsOf = (name) =>
    name
      .replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, '')
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  const actionChip = (a) => (
    <button
      key={a.key}
      type="button"
      title={a.sub}
      className={`${styles.actionChip} ${a.main ? styles.actionMain : ''} ${a.group === 'danger' ? styles.actionDanger : ''}`}
      onClick={() => openAction(a)}
    >
      {icon(a.icon, styles.smallIcon)}
      {a.title}
    </button>
  )

  const statusPill = (status, cls = '') => (
    <span className={`${styles.statusPill} ${styles[`pill_${status}`]} ${cls}`}>{STATUS[status]}</span>
  )

  const patientChips = () => (
    <div className={styles.chipRow}>
      <span className={`${styles.chip} ${styles.chipStrong}`}>{patient.name}</span>
      <span className={styles.chip}>{`${REQ.chips.ipd} : ${patient.ipdNo}`}</span>
      <span className={styles.chip}>{`${REQ.chips.mr} : ${patient.mrNo}`}</span>
      <span className={styles.chip}>{`${REQ.chips.bed} : ${drawerBed.id}`}</span>
      <span className={styles.chip}>{`${REQ.chips.ward} : ${wardOf(drawerBed.ward).name}`}</span>
      <span className={styles.chip}>{`${REQ.chips.consultant} : ${patient.consultant || DRAWER.empty}`}</span>
    </div>
  )

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon(toast.type === 'error' ? 'x' : 'checkCircle', styles.toastIcon)}
          {toast.msg}
        </div>
      )}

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

      {/* ---------- Stat cards ---------- */}
      <div className={styles.statGrid}>
        {stats.map((s) => (
          <div key={s.key} className={`${styles.card} ${styles.statCard}`}>
            <span className={`${styles.statIcon} ${s.tone}`}>{icon(s.icon, styles.statSvg)}</span>
            <div className={styles.statText}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={`${styles.statValue} ${s.tone}`}>{s.value}</span>
              <span className={styles.statSub}>{s.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.layout}>
        {/* ---------- Ward list ---------- */}
        <aside className={`${styles.card} ${styles.wardCard}`}>
          <div className={styles.wardHead}>
            <span className={styles.wardTitle}>
              {icon('layers')}
              {BOARD.wards}
            </span>
            <span className={styles.wardCount}>{`${WARDS.length} ${BOARD.total}`}</span>
          </div>
          <div className={styles.wardList}>
            {WARDS.map((w) => (
              <button key={w.id} type="button" className={`${styles.wardItem} ${w.id === wardId ? styles.wardOn : ''}`} onClick={() => pickWard(w.id)}>
                <span className={styles.wardName}>{w.name}</span>
                <span className={styles.wardBeds}>{`${beds.filter((b) => b.ward === w.id).length} ${BOARD.beds}`}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* ---------- Bed board ---------- */}
        <section className={`${styles.card} ${styles.board}`}>
          <div className={styles.boardTop}>
            <h2 className={styles.boardTitle}>{ward.name}</h2>
            <div className={styles.boardTools}>
              <div className={styles.searchBox}>
                <input
                  className={styles.searchInput}
                  value={query}
                  placeholder={BOARD.search}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setPage(1)
                  }}
                />
                {icon('search', styles.searchIcon)}
              </div>
                            <div className={styles.bellWrap}>
                {/* Bell = patients waiting for a bed; opens Search I.P.D.No */}
                <button
                  type="button"
                  className={styles.bellBtn}
                  aria-label={BOARD.bell}
                  title={BOARD.bell}
                  onClick={() => {
                    setAdmitBedId(null)
                    setIpd({ bedId: null, type: 'ipd', query: '', page: 1 })
                  }}
                >
                  {icon('bell')}
                  {waiting > 0 && <span className={styles.bellBadge}>{waiting}</span>}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.filterBar}>
            <label className={styles.subWard}>
              <span className={styles.toolLabel}>{BOARD.subWard}</span>
              <select
                className={`${styles.input} ${styles.subSelect}`}
                value={subWard}
                onChange={(e) => {
                  setSubWard(e.target.value)
                  setPage(1)
                }}
              >
                <option value="">{BOARD.allSubWards}</option>
                {ward.subWards.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <div className={styles.filters}>
              <span className={styles.toolLabel}>{BOARD.filter}</span>
              {BOARD.filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`${styles.filterBtn} ${filter === f.key ? styles.filterOn : ''}`}
                  onClick={() => {
                    setFilter(f.key)
                    setPage(1)
                  }}
                >
                  {f.key !== 'all' && <span className={`${styles.dot} ${styles[`dot_${f.key}`]}`} />}
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {shown.length === 0 ? (
            <div className={styles.noBeds}>
              <span className={styles.noBedsIcon}>{icon('bed', styles.noBedsSvg)}</span>
              <strong className={styles.noBedsTitle}>{BOARD.emptyTitle}</strong>
              <span className={styles.noBedsText}>{BOARD.emptyText}</span>
            </div>
          ) : (
            <div className={styles.zones}>
              {zones.map((z) => (
                <div key={z.name} className={styles.zone}>
                  <span className={styles.zoneTitle}>{`${z.name} · ${z.beds.length} ${BOARD.beds}`}</span>
                  <div className={styles.ticketGrid}>
                    {z.beds.map((b) => {
                      const p = b.status === 'occupied' ? b.patient : null
                      const days = p ? daysSince(p.admitted) : 0
                      return (
                        /* A div (not a button), because a free bed has its own Admit button inside */
                        <div
                          key={b.id}
                          role="button"
                          tabIndex={0}
                          className={`${styles.ticket} ${styles[`ticket_${b.status}`]} ${drawerId === b.id ? styles.ticketOn : ''}`}
                          onClick={() => setDrawerId(b.id)}
                          onKeyDown={(e) => e.key === 'Enter' && setDrawerId(b.id)}
                        >
                          <span className={styles.stub}>
                            <span className={styles.stubLabel}>{BOARD.bedLabel}</span>
                            <span className={styles.stubNo}>{stubNo(b.id)}</span>
                          </span>
                          <span className={styles.ticketBody}>
                            <span className={styles.ticketTop}>
                              {statusPill(b.status)}
                              <span className={styles.ticketSub}>{b.subWard}</span>
                            </span>
                            {p ? (
                              <>
                                <strong className={styles.ticketName}>{p.name}</strong>
                                <span className={styles.ticketId}>{`${DRAWER.mr} ${p.mrNo}`}</span>
                                <span className={styles.ticketId}>{`${DRAWER.ipd} ${p.ipdNo}`}</span>
                                <span className={styles.stay}>
                                  <span className={styles.stayRow}>
                                    <span className={styles.stayDoctor}>{p.consultant || BOARD.noConsultant}</span>
                                    <span>{`${days} ${BOARD.days}`}</span>
                                  </span>
                                  <span className={styles.stayBar}>
                                    <span className={styles.stayFill} style={{ width: `${Math.max(4, Math.min(100, (days / BOARD.stayMax) * 100))}%` }} />
                                  </span>
                                </span>
                              </>
                            ) : (
                              <>
                                <span className={styles.ticketNote}>{BOARD.notes[b.status]}</span>
                                {b.status === 'available' && (
                                  <button
                                    type="button"
                                    className={styles.ticketAdmit}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                                                            openAdmit(b.id)
                                    }}
                                  >
                                    {icon('plus', styles.smallIcon)}
                                    {DRAWER.admit}
                                  </button>
                                )}
                              </>
                            )}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bed table */}
          <div className={styles.tableWrap}>
            <table className={`${styles.table} ${styles.bedTable}`}>
              <thead>
                <tr>
                  {BOARD.columns.map((c) => (
                    <th key={c} className={styles.th}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0
                  ? emptyRow(BOARD.columns.length, BOARD.tableEmpty)
                  : pageRows.map((b) => {
                      const p = b.status === 'occupied' ? b.patient : null
                      return (
                        <tr key={b.id} className={styles.tr}>
                          <td className={styles.td}>{b.id}</td>
                          <td className={styles.td}>{statusPill(b.status, styles.withDot)}</td>
                          <td className={styles.td}>
                            {p ? (
                              <span className={styles.tablePatient}>
                                <strong>{p.name}</strong>
                                <span>{`MR: ${p.mrNo} | IPD: ${p.ipdNo}`}</span>
                              </span>
                            ) : (
                              DRAWER.empty
                            )}
                          </td>
                          <td className={styles.td}>{(p && p.consultant) || DRAWER.empty}</td>
                          <td className={styles.td}>{p ? showDate(p.admitted) : DRAWER.empty}</td>
                          <td className={styles.td}>{p ? daysSince(p.admitted) : 0}</td>
                          <td className={styles.td}>
                            <button type="button" className={styles.viewBtn} onClick={() => setDrawerId(b.id)}>{BOARD.view}</button>
                          </td>
                        </tr>
                      )
                    })}
              </tbody>
            </table>
          </div>
          <div className={styles.tableFoot}>
            <div className={styles.legend}>
              {BOARD.filters.slice(1).map((f) => (
                <span key={f.key} className={styles.legendItem}>
                  <span className={`${styles.legendBar} ${styles[`dot_${f.key}`]}`} />
                  {f.label}
                </span>
              ))}
            </div>
            <span className={styles.bedTotal}>{`${shown.length} ${BOARD.beds}`}</span>
          </div>
          <div className={styles.pager}>
            <button type="button" className={styles.pageBtn} disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
              {icon('left', styles.smallIcon)}
              {BOARD.previous}
            </button>
            <span className={styles.pageNow}>{`${BOARD.page} ${safePage} ${BOARD.of} ${pages}`}</span>
            <button type="button" className={styles.pageBtn} disabled={safePage >= pages} onClick={() => setPage(safePage + 1)}>
              {BOARD.next}
              {icon('right', styles.smallIcon)}
            </button>
          </div>
        </section>
      </div>

      {/* ---------- Bed side panel ---------- */}
      {drawerBed && (
        <div className={styles.drawerShade} onClick={() => setDrawerId(null)}>
          <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
            {patient && drawerBed.status === 'occupied' ? (
              <>
                <div className={styles.panelHead}>
                  <span className={styles.panelAvatar}>{initialsOf(patient.name)}</span>
                  <div className={styles.panelWho}>
                    <strong>{patient.name}</strong>
                    <span>{`${DRAWER.mr} ${patient.mrNo} · ${DRAWER.ipd} ${patient.ipdNo}`}</span>
                  </div>
                  <button type="button" className={styles.roundClose} aria-label="Close" onClick={() => setDrawerId(null)}>
                    {icon('close')}
                  </button>
                </div>
                <div className={styles.facts}>
                  {[
                    [DRAWER.bedTag, `${drawerBed.id} · ${drawerBed.subWard}`],
                    [DRAWER.admittedTag, showDate(patient.admitted)],
                    [DRAWER.stayTag, `${daysSince(patient.admitted)} ${BOARD.days}`],
                  ].map(([k, v]) => (
                    <div key={k} className={styles.fact}>
                      <span>{k}</span>
                      <strong>{v}</strong>
                    </div>
                  ))}
                </div>
                <div className={styles.panelBody}>
                  <span className={styles.consultantLine}>
                    {`${DRAWER.consultant}: `}
                    <b>{patient.consultant || DRAWER.empty}</b>
                  </span>
                  {ACTION_GROUPS.map((g) => (
                    <div key={g.key} className={styles.actionGroup}>
                      <span className={styles.groupLabel}>{g.label}</span>
                      <div className={styles.chips}>{ACTIONS.filter((a) => a.group === g.key).map(actionChip)}</div>
                    </div>
                  ))}
                </div>
                <div className={styles.dangerZone}>{ACTIONS.filter((a) => a.group === 'danger').map(actionChip)}</div>
              </>
            ) : (
              <>
                <div className={styles.panelHead}>
                  <span className={`${styles.panelAvatar} ${styles[`avatar_${drawerBed.status}`]}`}>{icon('bed')}</span>
                  <div className={styles.panelWho}>
                    <strong>{drawerBed.id}</strong>
                    <span>{`${wardOf(drawerBed.ward).name} · ${STATUS[drawerBed.status]}`}</span>
                  </div>
                  <button type="button" className={styles.roundClose} aria-label="Close" onClick={() => setDrawerId(null)}>
                    {icon('close')}
                  </button>
                </div>
                <div className={styles.facts}>
                  {[
                    [DRAWER.ward, wardOf(drawerBed.ward).name],
                    [DRAWER.subWard, drawerBed.subWard],
                    [DRAWER.code, drawerBed.code],
                  ].map(([k, v]) => (
                    <div key={k} className={styles.fact}>
                      <span>{k}</span>
                      <strong>{v}</strong>
                    </div>
                  ))}
                </div>
                <div className={styles.panelBody}>
                  <span className={styles.freeText}>{DRAWER.noPatient}</span>
                                    <div className={styles.panelBtns}>
                    {drawerBed.status === 'available' && (
                      <button type="button" className={styles.primaryBtn} onClick={() => openAdmit(drawerBed.id)}>
                        {icon('plus')}
                        {DRAWER.admit}
                      </button>
                    )}
                    <button type="button" className={styles.statusBtn} onClick={() => setStatusOpen(true)}>
                      {icon('edit')}
                      {DRAWER.changeStatus}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

            {/* ---------- Change Bed Status dialog ---------- */}
      {statusOpen && drawerBed && (
        <WardBedStatus
          bed={drawerBed}
          onUpdate={(s) => {
            setStatus(drawerBed.id, s)
            setStatusOpen(false)
          }}
          onClose={() => setStatusOpen(false)}
        />
      )}

      {/* ---------- Admit Patient popup ---------- */}
      {admitBed && (
        <WardAdmitPatient
          bed={admitBed}
          wardName={wardOf(admitBed.ward).name}
          picked={picked}
          onSearch={() => setIpd({ bedId: admitBed.id, type: 'ipd', query: '', page: 1 })}
          onCommit={(p) => {
            saveBeds(beds.map((b) => (b.id === admitBed.id ? { ...b, status: 'occupied', patient: { ...p, admitted: today } } : b)))
            showToast(`${TOAST.admitted} ${admitBed.id}`)
            setAdmitBedId(null)
            setPicked(null)
          }}
          onClose={() => {
            setAdmitBedId(null)
            setPicked(null)
          }}
          onToast={showToast}
        />
      )}

            {/* ---------- Patient Discharge popup ---------- */}
      {dischargeOpen && patient && (
        <WardDischargePatient
          bed={drawerBed}
          wardName={wardOf(drawerBed.ward).name}
          patient={patient}
          onDischarge={(bedRelease) => {
            saveBeds(beds.map((b) => (b.id === drawerBed.id ? { ...b, status: bedRelease ? 'available' : 'maintenance', patient: null } : b)))
            setDischargeOpen(false)
            setDrawerId(null)
          }}
          onClose={() => setDischargeOpen(false)}
          onToast={showToast}
        />
      )}

            {/* ---------- Patient Discharge Summary popup ---------- */}
      {summaryOpen && patient && <WardDischargeSummary bed={drawerBed} patient={patient} onClose={() => setSummaryOpen(false)} onToast={showToast} />}

            {/* ---------- IPD Final Billing popup ---------- */}
      {finalOpen && patient && (
        <WardFinalBilling bed={drawerBed} wardName={wardOf(drawerBed.ward).name} patient={patient} onClose={() => setFinalOpen(false)} onToast={showToast} />
      )}

            {/* ---------- Ward Running Bill popup ---------- */}
      {billOpen && patient && <WardRunningBill bed={drawerBed} wardName={wardOf(drawerBed.ward).name} patient={patient} onClose={() => setBillOpen(false)} />}

            {/* ---------- Patient Transfer Center popup ---------- */}
      {transferOpen && patient && (
        <WardRoomTransfer
          bed={drawerBed}
          wards={WARDS}
          beds={beds}
          patient={patient}
          onTransfer={(newBedId) => {
            saveBeds(
              beds.map((b) => {
                if (b.id === newBedId) return { ...b, status: 'occupied', patient }
                if (b.id === drawerBed.id) return { ...b, status: 'available', patient: null }
                return b
              }),
            )
            setDrawerId(newBedId)
            setTransferOpen(false)
          }}
          onClose={() => setTransferOpen(false)}
          onToast={showToast}
        />
      )}

            {/* ---------- Patient Care Sheet popup ---------- */}
      {careOpen && patient && (
        <WardCareSheet bed={drawerBed} wardName={wardOf(drawerBed.ward).name} patient={patient} onClose={() => setCareOpen(false)} onToast={showToast} />
      )}

            {/* ---------- Doctor Progress Note popup ---------- */}
      {noteOpen && patient && <WardDoctorNote bed={drawerBed} patient={patient} onClose={() => setNoteOpen(false)} onToast={showToast} />}

            {/* ---------- Patient Vitals popup ---------- */}
      {vitalsOpen && patient && <WardVitals bed={drawerBed} patient={patient} onClose={() => setVitalsOpen(false)} onToast={showToast} />}

            {/* ---------- Requisition Cancellation Center popup ---------- */}
      {cancelOpen && patient && (
        <WardCancelRequisition
          bed={drawerBed}
          wardName={wardOf(drawerBed.ward).name}
          patient={patient}
          reqs={reqs}
          onSave={(next) => {
            setReqs(next)
            writeList(REQ_STORE, next)
          }}
          onClose={() => setCancelOpen(false)}
          onToast={showToast}
        />
      )}
      
            {/* ---------- OT / Procedure popup ---------- */}
      {otOpen && patient && (
        <WardOtProcedure bed={drawerBed} wardName={wardOf(drawerBed.ward).name} patient={patient} onClose={() => setOtOpen(false)} onToast={showToast} />
      )}

      {/* ---------- Search I.P.D.No popup ---------- */}
      {ipd && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setIpd(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>{IPD_SEARCH.title}</h3>
              <button type="button" className={styles.closeBtn} aria-label="Close" onClick={() => setIpd(null)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.ipdTools}>
                {field(
                  IPD_SEARCH.search,
                  <input className={styles.input} autoFocus value={ipd.query} onChange={(e) => setIpd((s) => ({ ...s, query: e.target.value, page: 1 }))} />,
                )}
                <div className={styles.field}>
                  <span className={styles.label}>{IPD_SEARCH.lookup}</span>
                  <div className={styles.segment}>
                    {IPD_SEARCH.types.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        className={`${styles.segBtn} ${ipd.type === t.key ? styles.segOn : ''}`}
                        onClick={() => setIpd((s) => ({ ...s, type: t.key, page: 1 }))}
                      >
                        {icon(t.icon, styles.smallIcon)}
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {IPD_SEARCH.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ipdRows.length === 0
                      ? emptyRow(IPD_SEARCH.columns.length, IPD_SEARCH.empty)
                      : ipdRows.map((p) => (
                          <tr key={p.ipdNo} className={styles.tr}>
                            <td className={styles.td}>
                              <button type="button" className={styles.selectBtn} onClick={() => admit(p)}>
                                {icon('check', styles.smallIcon)}
                                {IPD_SEARCH.select}
                              </button>
                            </td>
                            <td className={`${styles.td} ${styles.mono}`}>{p.ipdNo}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                            <td className={`${styles.td} ${styles.strong}`}>{p.name}</td>
                            <td className={styles.td}>{p.relative}</td>
                            <td className={styles.td}>{p.gender}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{p.cnic}</td>
                            <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                            <td className={styles.td}>{p.age}</td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
              <div className={styles.pager}>
                <button type="button" className={styles.pageBtn} disabled={ipdPage <= 1} onClick={() => setIpd((s) => ({ ...s, page: ipdPage - 1 }))}>
                  {IPD_SEARCH.previous}
                </button>
                <span className={styles.pageNow}>{`${BOARD.page} ${ipdPage} ${BOARD.of} ${ipdPages}`}</span>
                <button type="button" className={styles.pageBtn} disabled={ipdPage >= ipdPages} onClick={() => setIpd((s) => ({ ...s, page: ipdPage + 1 }))}>
                  {IPD_SEARCH.next}
                </button>
              </div>
            </div>
            <div className={styles.modalFoot}>{IPD_SEARCH.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Requisition Center ---------- */}
      {reqOpen && patient && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setReqOpen(false)}>
          <div className={`${styles.modal} ${styles.modalWide}`} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('list')}</span>
                {REQ.title}
              </h3>
              <button type="button" className={styles.closeBtn} aria-label="Close" onClick={() => setReqOpen(false)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.modalBody}>
              {patientChips()}
              <div className={styles.tabRow}>
                {REQ.tabs.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`${styles.tabBtn} ${reqTab === t.key ? styles.tabOn : ''}`}
                    onClick={() => {
                      setReqTab(t.key)
                      closeCombo()
                    }}
                  >
                    {icon(t.icon)}
                    {t.label}
                  </button>
                ))}
              </div>
              <div className={styles.section}>{TABS[reqTab]()}</div>
            </div>
            <div className={styles.modalFoot}>{REQ.footer}</div>
          </div>
        </div>
      )}

      {/* ---------- Patient Medical Journey ---------- */}
      {journey && patient && (
        <div className={`${styles.overlay} ${styles.overlayTop}`} onClick={() => setJourney(null)}>
          <div className={`${styles.modal} ${styles.modalWide}`} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalBar}>
              <h3 className={styles.modalTitle}>
                <span className={styles.modalIcon}>{icon('clock')}</span>
                {JOURNEY.title}
              </h3>
              <button type="button" className={styles.closeBtn} aria-label="Close" onClick={() => setJourney(null)}>
                {icon('close')}
              </button>
            </div>
            <div className={styles.journeyHead}>
              <span className={styles.heroIcon}>{icon('bedPatient', styles.heroSvg)}</span>
              <div className={styles.heroText}>
                <strong>{patient.name}</strong>
                <span>{`${JOURNEY.mr} : ${patient.mrNo}   |   ${JOURNEY.ipd} : ${patient.ipdNo}`}</span>
              </div>
              <div className={styles.journeyChips}>
                <span className={styles.chip}>{`${JOURNEY.ward} : ${wardOf(drawerBed.ward).name}`}</span>
                <span className={`${styles.chip} ${styles.chipActive}`}>
                  {icon('heart', styles.smallIcon)}
                  {JOURNEY.active}
                </span>
              </div>
            </div>
            <div className={styles.journeyBody}>
              <div className={styles.journeyNav}>
                {JOURNEY.tabs.map((t) => (
                  <button key={t.key} type="button" className={`${styles.navBtn} ${journey.tab === t.key ? styles.navOn : ''}`} onClick={() => setJourney((j) => ({ ...j, tab: t.key }))}>
                    {icon(t.icon)}
                    {t.label}
                  </button>
                ))}
                <div className={styles.miniStats}>
                  <div className={styles.miniStat}>
                    <span className={styles.miniIcon}>{icon('calendar')}</span>
                    <span className={styles.miniText}>
                      <span>{JOURNEY.days}</span>
                      <strong>{daysSince(patient.admitted)}</strong>
                    </span>
                  </div>
                  <div className={styles.miniStat}>
                    <span className={styles.miniIcon}>{icon('pulse')}</span>
                    <span className={styles.miniText}>
                      <span>{JOURNEY.events}</span>
                      <strong>{journeyEvents.length}</strong>
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.journeyMain}>
                <div className={styles.journeySearch}>
                  <input className={styles.input} value={journey.query} placeholder={JOURNEY.search} onChange={(e) => setJourney((j) => ({ ...j, query: e.target.value }))} />
                </div>
                <div className={styles.timeline}>
                  {journeyList.length === 0 ? (
                    <span className={styles.timelineEmpty}>{JOURNEY.empty}</span>
                  ) : (
                    journeyList.map((e, i) => (
                      <div key={i} className={styles.event}>
                        <span className={styles.eventDot} />
                        <span className={styles.eventDate}>{`${showDate(e.date)}${e.time ? ` · ${e.time}` : ''}`}</span>
                        <strong className={styles.eventTitle}>{e.title}</strong>
                        <span className={styles.eventDetail}>{e.detail}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
            <div className={styles.modalFoot}>{JOURNEY.footer}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WardManagement
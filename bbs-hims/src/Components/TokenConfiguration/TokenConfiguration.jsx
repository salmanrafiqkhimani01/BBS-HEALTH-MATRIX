import { useState } from 'react'
import styles from './TokenConfiguration.module.css'
import {
  PAGE, COUNTERS, NOTE, TABS, DEPARTMENTS, DOCTORS, VOICE_LANGUAGES, SCOPES, RULE_FORM, RULE_TABLE, ROUTING_COMMON, ROUTINGS, ROOM_FORM, ROOM_TABLE,
  DISPLAY_FORM, DISPLAY_TABLE, MAPPING, DISPLAY_PATH, STATUS, DIALOG_TEXT, STORE, DEFAULT_RULES, DEFAULT_ROOMS, DEFAULT_DISPLAYS, ICONS,
} from './TokenConfigurationData'

const EMPTY_RULE = { id: 0, name: '', scope: 'opd', department: '', doctor: '', prefix: '', startNo: 1, digits: 3, voiceLanguage: 'both', voiceEnabled: true, active: true }
const EMPTY_ROOM = { id: 0, code: '', name: '', roomNo: '', department: '', routing: ROUTING_COMMON, active: true }
const EMPTY_DISPLAY = { id: 0, code: '', name: '', voiceLanguage: 'both', voice: true, patientName: false, active: true, ruleIds: [] }

const TokenConfiguration = () => {
  /* ---------- Saved settings (shared with the Console and the Public Display) ---------- */
  const load = (key, fallback) => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(saved)) return saved
    } catch {
      /* storage blocked: use the starting list */
    }
    return fallback
  }

  const persist = (key, list, setList) => {
    setList(list)
    try {
      localStorage.setItem(key, JSON.stringify(list))
    } catch {
      /* storage blocked: the change stays on this page only */
    }
  }

  const [tab, setTab] = useState(TABS[0].key)
  const [rules, setRules] = useState(() => load(STORE.rules, DEFAULT_RULES))
  const [rooms, setRooms] = useState(() => load(STORE.rooms, DEFAULT_ROOMS))
  const [displays, setDisplays] = useState(() => load(STORE.displays, DEFAULT_DISPLAYS))
  const [ruleForm, setRuleForm] = useState(EMPTY_RULE)
  const [roomForm, setRoomForm] = useState(EMPTY_ROOM)
  const [displayForm, setDisplayForm] = useState(EMPTY_DISPLAY)
  const [mapId, setMapId] = useState(null)
  const [mapIds, setMapIds] = useState([])
  const [dialog, setDialog] = useState(null)

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1
  const warn = (msg) => setDialog({ ok: false, title: DIALOG_TEXT.requiredTitle, msg })
  const saved = (msg) => setDialog({ ok: true, title: DIALOG_TEXT.savedTitle, msg })

  const voiceText = (lang, on) => `${VOICE_LANGUAGES.find((v) => v.key === lang).short} • ${on ? STATUS.on : STATUS.off}`
  const example = (r) => `${r.prefix}-${String(r.startNo).padStart(r.digits, '0')}`
  const scopeShort = (key) => SCOPES.find((s) => s.key === key).short

  /* Updates one field of a form; checkboxes use checked, numbers are kept as numbers */
  const fieldChange = (setForm) => (e) => {
    const { name, type, checked, value } = e.target
    const v = type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    setForm((prev) => ({ ...prev, [name]: v }))
  }

  const statusPill = (on) => <span className={`${styles.pill} ${on ? styles.pillOn : styles.pillOff}`}>{on ? STATUS.active : STATUS.inactive}</span>

  const checkBox = (label, name, form, onChange) => (
    <label className={styles.checkField}>
      <input className={styles.checkInput} type="checkbox" name={name} checked={form[name]} onChange={onChange} />
      <span className={`${styles.checkBox} ${form[name] ? styles.checkBoxOn : ''}`}>{form[name] && icon('check', styles.checkIcon)}</span>
      {label}
    </label>
  )

  const select = (label, name, form, onChange, options, placeholder, disabled) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={styles.input} name={name} value={form[name]} onChange={onChange} disabled={disabled}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.key} value={o.key}>{o.label}</option>))}
      </select>
    </label>
  )

  const text = (label, name, form, onChange, placeholder, extra = {}) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input className={styles.input} name={name} value={form[name]} onChange={onChange} placeholder={placeholder} {...extra} />
    </label>
  )

  const formBar = (title, subtitle, newLabel, onNew) => (
    <div className={styles.formBar}>
      <div>
        <h2 className={styles.formTitle}>{title}</h2>
        <span className={styles.formSub}>{subtitle}</span>
      </div>
      <button type="button" className={styles.newBtn} onClick={onNew}>
        {icon('plus')}
        {newLabel}
      </button>
    </div>
  )

  const saveBtn = (label, onClick) => (
    <button type="button" className={styles.saveBtn} onClick={onClick}>
      {icon('save')}
      {label}
    </button>
  )

  const tableBar = (iconName, title, count) => (
    <div className={styles.tableBar}>
      <h3 className={styles.tableTitle}>
        {icon(iconName, styles.tableIcon)}
        {title}
      </h3>
      {count && <span className={styles.tableCount}>{count}</span>}
    </div>
  )

  const editBtn = (onClick, label = STATUS.edit) => (
    <button type="button" className={styles.editBtn} onClick={onClick}>
      {icon('edit')}
      {label}
    </button>
  )

  /* ---------- Tab 1: token rules ---------- */
  const onRule = fieldChange(setRuleForm)

  const saveRule = () => {
    const f = { ...ruleForm, prefix: ruleForm.prefix.trim().toUpperCase(), name: ruleForm.name.trim() }
    if (f.scope === 'global') f.department = ''
    if (f.scope !== 'doctor') f.doctor = ''
    if (!f.name || !f.prefix || (f.scope !== 'global' && !f.department)) return warn(DIALOG_TEXT.ruleRequired)
    if (f.scope === 'doctor' && !f.doctor) return warn(DIALOG_TEXT.ruleDoctor)
    if (f.startNo < 1 || f.digits < 1 || f.digits > 6) return warn(DIALOG_TEXT.ruleNumbers)
    const clash = rules.some((r) => r.id !== f.id && r.scope === f.scope && r.department === f.department && r.doctor === f.doctor)
    if (clash) return warn(DIALOG_TEXT.ruleDuplicate)
    const list = f.id ? rules.map((r) => (r.id === f.id ? f : r)) : [...rules, { ...f, id: nextId(rules) }]
    persist(STORE.rules, list, setRules)
    setRuleForm(EMPTY_RULE)
    return saved(DIALOG_TEXT.ruleSaved)
  }

  /* Department rules first (A-Z), the global fallback last */
  const sortedRules = [...rules].sort((a, b) => (a.scope === 'global') - (b.scope === 'global') || a.department.localeCompare(b.department))
  const ruleTitle = (r) => (r.scope === 'global' ? RULE_TABLE.globalName : r.department)

  /* ---------- Tab 2: rooms ---------- */
  const onRoom = fieldChange(setRoomForm)

  const saveRoom = () => {
    const f = { ...roomForm, code: roomForm.code.trim().toUpperCase(), name: roomForm.name.trim(), roomNo: roomForm.roomNo.trim() }
    if (!f.code || !f.name || !f.department) return warn(DIALOG_TEXT.roomRequired)
    if (rooms.some((r) => r.id !== f.id && r.code === f.code)) return warn(DIALOG_TEXT.roomDuplicate)
    const list = f.id ? rooms.map((r) => (r.id === f.id ? f : r)) : [...rooms, { ...f, id: nextId(rooms) }]
    persist(STORE.rooms, list, setRooms)
    setRoomForm(EMPTY_ROOM)
    return saved(DIALOG_TEXT.roomSaved)
  }

  /* ---------- Tab 3: displays ---------- */
  const onDisplay = fieldChange(setDisplayForm)

  const saveDisplay = () => {
    const f = { ...displayForm, code: displayForm.code.trim().toUpperCase(), name: displayForm.name.trim() }
    if (!f.code || !f.name) return warn(DIALOG_TEXT.displayRequired)
    if (displays.some((d) => d.id !== f.id && d.code === f.code)) return warn(DIALOG_TEXT.displayDuplicate)
    const list = f.id ? displays.map((d) => (d.id === f.id ? f : d)) : [...displays, { ...f, id: nextId(displays) }]
    persist(STORE.displays, list, setDisplays)
    setDisplayForm(EMPTY_DISPLAY)
    return saved(DIALOG_TEXT.displaySaved)
  }

  const openMap = (d) => {
    setMapId(d.id)
    setMapIds(d.ruleIds || [])
  }

  const toggleMap = (id) => setMapIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const saveMapping = () => {
    persist(STORE.displays, displays.map((d) => (d.id === mapId ? { ...d, ruleIds: mapIds } : d)), setDisplays)
    saved(DIALOG_TEXT.mappingSaved)
  }

  const openDisplay = (d) => window.open(`${DISPLAY_PATH}?displayId=${d.id}`, '_blank')
  const mapDisplay = displays.find((d) => d.id === mapId)

  const counts = { rules: rules.length, rooms: rooms.length, displays: displays.length }

  return (
    <div className={styles.page}>
      {/* ---------- Header ---------- */}
      <div className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.eyebrow}>{PAGE.eyebrow}</span>
          <h1 className={styles.title}>{PAGE.title}</h1>
          <span className={styles.subtitle}>{PAGE.subtitle}</span>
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

      {/* ---------- Note ---------- */}
      <div className={styles.note}>
        <span className={styles.noteIcon}>{icon('info')}</span>
        <div>
          <strong className={styles.noteTitle}>{NOTE.title}</strong>
          <span className={styles.noteText}>{NOTE.text}</span>
        </div>
      </div>

      {/* ---------- Tabs ---------- */}
      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t.key} type="button" className={`${styles.tabBtn} ${tab === t.key ? styles.tabActive : ''}`} onClick={() => setTab(t.key)}>
            {icon(t.icon)}
            {t.label}
          </button>
        ))}
      </div>

      <section className={styles.card}>
        {/* ========== Tab 1: Department token prefix ========== */}
        {tab === 'prefix' && (
          <>
            <div className={styles.formBox}>
              {formBar(RULE_FORM.title, RULE_FORM.subtitle, RULE_FORM.newBtn, () => setRuleForm(EMPTY_RULE))}
              <div className={styles.ruleGrid}>
                {text(RULE_FORM.name, 'name', ruleForm, onRule, RULE_FORM.namePlaceholder)}
                {select(RULE_FORM.scope, 'scope', ruleForm, onRule, SCOPES)}
                {select(RULE_FORM.department, 'department', ruleForm, onRule, DEPARTMENTS, RULE_FORM.departmentPlaceholder, ruleForm.scope === 'global')}
                {select(RULE_FORM.doctor, 'doctor', ruleForm, onRule, DOCTORS, RULE_FORM.allDoctors, ruleForm.scope !== 'doctor')}
                <label className={styles.field}>
                  <span className={styles.label}>{RULE_FORM.prefix}</span>
                  <span className={styles.prefixWrap}>
                    <input className={`${styles.input} ${styles.prefixInput}`} name="prefix" value={ruleForm.prefix} onChange={onRule} maxLength={5} />
                    <span className={styles.prefixHint}>{`-${String(ruleForm.startNo || 1).padStart(ruleForm.digits || 1, '0')}`}</span>
                  </span>
                </label>
              </div>
              <div className={styles.ruleGrid2}>
                {text(RULE_FORM.startNo, 'startNo', ruleForm, onRule, '', { type: 'number', min: 1 })}
                {text(RULE_FORM.digits, 'digits', ruleForm, onRule, '', { type: 'number', min: 1, max: 6 })}
                {select(RULE_FORM.voiceLanguage, 'voiceLanguage', ruleForm, onRule, VOICE_LANGUAGES)}
                {checkBox(RULE_FORM.voiceEnabled, 'voiceEnabled', ruleForm, onRule)}
                {checkBox(RULE_FORM.active, 'active', ruleForm, onRule)}
              </div>
              {saveBtn(ruleForm.id ? RULE_FORM.update : RULE_FORM.save, saveRule)}
            </div>

            {tableBar('sitemap', RULE_TABLE.title, `${rules.length} ${RULE_TABLE.count}`)}
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {RULE_TABLE.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedRules.map((r) => (
                    <tr key={r.id} className={`${styles.row} ${r.id === ruleForm.id ? styles.rowEditing : ''}`}>
                      <td className={styles.td}>
                        <span className={styles.strong}>{ruleTitle(r)}</span>
                        <span className={styles.sub}>{`${r.name} · ${scopeShort(r.scope)}`}</span>
                      </td>
                      <td className={styles.td}>
                        <span className={styles.prefixBadge}>{r.prefix}</span>
                      </td>
                      <td className={`${styles.td} ${styles.token}`}>{example(r)}</td>
                      <td className={styles.td}>{r.doctor || RULE_TABLE.commonQueue}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{voiceText(r.voiceLanguage, r.voiceEnabled)}</td>
                      <td className={styles.td}>{statusPill(r.active)}</td>
                      <td className={styles.td}>{editBtn(() => setRuleForm(r))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ========== Tab 2: Rooms / counters ========== */}
        {tab === 'rooms' && (
          <>
            <div className={styles.formBox}>
              {formBar(ROOM_FORM.title, ROOM_FORM.subtitle, ROOM_FORM.newBtn, () => setRoomForm(EMPTY_ROOM))}
              <div className={styles.roomGrid}>
                {text(ROOM_FORM.code, 'code', roomForm, onRoom, ROOM_FORM.codePlaceholder)}
                {text(ROOM_FORM.name, 'name', roomForm, onRoom, ROOM_FORM.namePlaceholder)}
                {text(ROOM_FORM.roomNo, 'roomNo', roomForm, onRoom, ROOM_FORM.roomNoPlaceholder)}
                {select(ROOM_FORM.department, 'department', roomForm, onRoom, DEPARTMENTS, ROOM_FORM.departmentPlaceholder)}
                {select(ROOM_FORM.routing, 'routing', roomForm, onRoom, ROUTINGS)}
              </div>
              <div className={styles.saveRow}>
                {checkBox(ROOM_FORM.active, 'active', roomForm, onRoom)}
                {saveBtn(roomForm.id ? ROOM_FORM.update : ROOM_FORM.save, saveRoom)}
              </div>
            </div>

            {tableBar('door', ROOM_TABLE.title, `${rooms.length} ${ROOM_TABLE.count}`)}
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {ROOM_TABLE.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rooms.map((r) => (
                    <tr key={r.id} className={`${styles.row} ${r.id === roomForm.id ? styles.rowEditing : ''}`}>
                      <td className={`${styles.td} ${styles.token}`}>{r.code}</td>
                      <td className={styles.td}>{r.name}</td>
                      <td className={styles.td}>{r.roomNo || '-'}</td>
                      <td className={`${styles.td} ${styles.strong}`}>{r.department}</td>
                      <td className={styles.td}>{r.routing}</td>
                      <td className={styles.td}>{statusPill(r.active)}</td>
                      <td className={styles.td}>{editBtn(() => setRoomForm(r))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ========== Tab 3: Public displays ========== */}
        {tab === 'displays' && (
          <>
            <div className={styles.formBox}>
              {formBar(DISPLAY_FORM.title, DISPLAY_FORM.subtitle, DISPLAY_FORM.newBtn, () => setDisplayForm(EMPTY_DISPLAY))}
              <div className={styles.displayGrid}>
                {text(DISPLAY_FORM.code, 'code', displayForm, onDisplay, 'MAIN')}
                {text(DISPLAY_FORM.name, 'name', displayForm, onDisplay, 'Main OPD Public Display')}
                {select(DISPLAY_FORM.voiceLanguage, 'voiceLanguage', displayForm, onDisplay, VOICE_LANGUAGES)}
                {checkBox(DISPLAY_FORM.voice, 'voice', displayForm, onDisplay)}
                {checkBox(DISPLAY_FORM.patientName, 'patientName', displayForm, onDisplay)}
              </div>
              <div className={styles.saveRow}>
                {checkBox(DISPLAY_FORM.active, 'active', displayForm, onDisplay)}
                {saveBtn(displayForm.id ? DISPLAY_FORM.update : DISPLAY_FORM.save, saveDisplay)}
              </div>
            </div>

            {tableBar('monitor', DISPLAY_TABLE.title)}
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {DISPLAY_TABLE.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displays.map((d) => (
                    <tr key={d.id} className={`${styles.row} ${d.id === mapId || d.id === displayForm.id ? styles.rowEditing : ''}`}>
                      <td className={`${styles.td} ${styles.token}`}>{d.code}</td>
                      <td className={styles.td}>{d.name}</td>
                      <td className={`${styles.td} ${styles.mono}`}>{voiceText(d.voiceLanguage, d.voice)}</td>
                      <td className={styles.td}>{d.patientName ? DISPLAY_TABLE.yes : DISPLAY_TABLE.no}</td>
                      <td className={styles.td}>{statusPill(d.active)}</td>
                      <td className={`${styles.td} ${styles.actions}`}>
                        <button type="button" className={styles.iconBtn} title={DISPLAY_TABLE.edit} aria-label={DISPLAY_TABLE.edit} onClick={() => setDisplayForm(d)}>
                          {icon('edit')}
                        </button>
                        <button type="button" className={styles.mapBtn} onClick={() => openMap(d)}>
                          {icon('sitemap')}
                          {DISPLAY_TABLE.map}
                        </button>
                        <button type="button" className={styles.openBtn} onClick={() => openDisplay(d)}>
                          {icon('open')}
                          {DISPLAY_TABLE.open}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {mapDisplay && (
              <div className={styles.formBox}>
                <div className={styles.formBar}>
                  <div>
                    <h2 className={styles.formTitle}>{MAPPING.title.replace('{name}', mapDisplay.name)}</h2>
                    <span className={styles.formSub}>{MAPPING.subtitle}</span>
                  </div>
                </div>
                <div className={styles.mapGrid}>
                  {sortedRules.map((r) => {
                    const on = mapIds.includes(r.id)
                    return (
                      <label key={r.id} className={`${styles.mapItem} ${on ? styles.mapItemOn : ''}`}>
                        <input className={styles.checkInput} type="checkbox" checked={on} onChange={() => toggleMap(r.id)} />
                        <span className={`${styles.checkBox} ${on ? styles.checkBoxOn : ''}`}>{on && icon('check', styles.checkIcon)}</span>
                        <span>
                          <span className={styles.strong}>{ruleTitle(r)}</span>
                          <span className={styles.sub}>{`${r.prefix} • ${scopeShort(r.scope)}`}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
                <div className={styles.mapFoot}>{saveBtn(MAPPING.save, saveMapping)}</div>
              </div>
            )}
          </>
        )}
      </section>

      {/* ---------- Dialog ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogIcon} ${dialog.ok ? styles.dialogOk : styles.dialogWarn}`}>{dialog.ok ? icon('check', styles.dialogCheck) : '!'}</div>
            <h3 className={styles.dialogTitle}>{dialog.title}</h3>
            <p className={styles.dialogText}>{dialog.msg}</p>
            <button type="button" className={styles.okBtn} onClick={() => setDialog(null)}>{DIALOG_TEXT.ok}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TokenConfiguration
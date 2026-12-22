import { useState } from 'react'
import styles from './AnalyzerInterfaceSetup.module.css'
import {
  PAGE, COUNTERS, ECG, TOOLBAR, MACHINE_TYPES, PROTOCOLS, CONNECTIONS, STATUSES, DIRECTIONS, COM_PORTS, BAUD_RATES, DATA_BITS, PARITIES,
  STOP_BITS, INFO, CONNECT, LIST, MSG, STORE, CODE_PREFIX, ANALYZERS, ICONS,
} from './AnalyzerInterfaceSetupData'

/* ---------- Helpers (outside the component, they do not use state) ---------- */
const pad = (n) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const readList = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(v) ? v : ANALYZERS
  } catch {
    return ANALYZERS
  }
}

const writeList = (value) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(value))
  } catch {
    /* storage blocked: kept on this page only */
  }
}

const icon = (name, cls = styles.icon) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text)

/* Next code: AN-00002 */
const nextCode = (list) => {
  const max = list.reduce((m, a) => (a.code.startsWith(CODE_PREFIX) ? Math.max(m, Number(a.code.slice(CODE_PREFIX.length)) || 0) : m), 0)
  return `${CODE_PREFIX}${String(max + 1).padStart(5, '0')}`
}

const blankForm = (list) => ({
  code: nextCode(list), name: '', type: '', manufacturer: '', model: '', protocol: PROTOCOLS[0], connection: CONNECTIONS[0].key, status: STATUSES[0],
  host: '', port: '', com: '', baud: '9600', dataBits: '8', parity: 'None', stopBits: '1', direction: DIRECTIONS[0],
})

const connectionLabel = (key) => CONNECTIONS.find((c) => c.key === key)?.label || key
const hostText = (a) => (a.connection === 'SERIAL' ? a.com || '-' : a.host ? `${a.host}${a.port ? `:${a.port}` : ''}` : '-')

/* Analyzer Interface Setup */
const AnalyzerInterfaceSetup = () => {
  const [list, setList] = useState(readList)
  const [form, setForm] = useState(() => blankForm(readList()))
  const [editCode, setEditCode] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2800)
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const serial = form.connection === 'SERIAL'

  /* Header counters */
  const today = todayIso()
  const counts = {
    today: list.filter((a) => a.created === today).length,
    month: list.filter((a) => a.created?.slice(0, 7) === today.slice(0, 7)).length,
    year: list.filter((a) => a.created?.slice(0, 4) === today.slice(0, 4)).length,
  }

  /* ---------- Actions ---------- */
  const newForm = (rows = list) => {
    setForm(blankForm(rows))
    setEditCode(null)
  }

  const refresh = () => {
    const rows = readList()
    setList(rows)
    if (!editCode) setForm((f) => ({ ...f, code: nextCode(rows) }))
    showToast(MSG.refreshed, 'info')
  }

  const save = () => {
    const code = form.code.trim().toUpperCase()
    const name = form.name.trim()
    const port = Number(form.port)
    const checks = [
      [!code, MSG.codeRequired],
      [!name, MSG.nameRequired],
      [!form.protocol, MSG.protocolRequired],
      [!serial && !form.host.trim(), MSG.hostRequired],
      [!serial && (!Number.isInteger(port) || port < 1 || port > 65535), MSG.portInvalid],
      [serial && !form.com, MSG.comRequired],
    ]
    const failed = checks.find(([bad]) => bad)
    if (failed) {
      showToast(failed[1], 'warn')
      return
    }
    if (list.some((a) => a.code.toUpperCase() === code && a.code !== editCode)) {
      showToast(fill(MSG.codeTaken, { code }), 'error')
      return
    }
    const record = { ...form, code, name, host: form.host.trim() }
    const next = editCode ? list.map((a) => (a.code === editCode ? { ...a, ...record } : a)) : [...list, { ...record, created: today }]
    writeList(next)
    setList(next)
    showToast(fill(editCode ? MSG.updated : MSG.saved, { code }))
    newForm(next)
  }

  const editRow = (a) => {
    setForm({ ...blankForm(list), ...a })
    setEditCode(a.code)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast(fill(MSG.loaded, { code: a.code }), 'info')
  }

  const actions = {
    new: () => {
      newForm()
      showToast(MSG.cleared, 'info')
    },
    refresh,
    save,
  }

  const field = (label, control) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  )

  const text = (key, opts = {}) => (
    <input
      className={`${styles.input} ${opts.bold ? styles.bold : ''}`}
      value={form[key]}
      placeholder={opts.placeholder}
      inputMode={opts.numeric ? 'numeric' : undefined}
      onChange={(e) => set(key, opts.numeric ? e.target.value.replace(/\D/g, '').slice(0, 5) : e.target.value)}
    />
  )

  const select = (key, options, placeholder) => (
    <select className={styles.input} value={form[key]} onChange={(e) => set(key, e.target.value)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.key ?? o} value={o.key ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  )

  const note = serial ? CONNECT.serialNote : CONNECT.tcpNote

  return (
    <div className={styles.page}>
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {icon({ error: 'xCircle', warn: 'alert', info: 'info' }[toast.type] || 'checkCircle', styles.toastIcon)}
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

      {/* ---------- Subtitle + toolbar ---------- */}
      <div className={styles.toolbarRow}>
        <p className={styles.subtitle}>{PAGE.subtitle}</p>
        <div className={styles.toolbar}>
          {TOOLBAR.map((t) => (
            <button key={t.key} type="button" className={`${styles.btn} ${t.primary ? styles.btnPrimary : styles.btnGhost}`} onClick={actions[t.key]}>
              {icon(t.icon, styles.iconSm)}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.layout}>
        {/* ---------- Analyzer information ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('flask', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{INFO.title}</h2>
            {editCode && <span className={styles.countTag}>{editCode}</span>}
          </div>
          <div className={`${styles.cardBody} ${styles.grid2}`}>
            {field(INFO.code, text('code', { bold: true }))}
            {field(INFO.name, text('name'))}
            {field(INFO.type, select('type', MACHINE_TYPES, INFO.typePick))}
            {field(INFO.manufacturer, text('manufacturer'))}
            {field(INFO.model, text('model'))}
            {field(INFO.protocol, select('protocol', PROTOCOLS))}
            {field(INFO.connection, select('connection', CONNECTIONS))}
            {field(INFO.status, select('status', STATUSES))}
          </div>
        </section>

        {/* ---------- Connection setup ---------- */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardIcon}>{icon('network', styles.iconSm)}</span>
            <h2 className={styles.cardTitle}>{CONNECT.title}</h2>
            <span className={styles.countTag}>{connectionLabel(form.connection)}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.grid2}>
              {serial ? (
                <>
                  {field(CONNECT.com, select('com', COM_PORTS, CONNECT.comPick))}
                  {field(CONNECT.baud, select('baud', BAUD_RATES))}
                  {field(CONNECT.dataBits, select('dataBits', DATA_BITS))}
                  {field(CONNECT.parity, select('parity', PARITIES))}
                  {field(CONNECT.stopBits, select('stopBits', STOP_BITS))}
                </>
              ) : (
                <>
                  {field(CONNECT.host, text('host'))}
                  {field(CONNECT.port, text('port', { numeric: true }))}
                </>
              )}
              {field(CONNECT.direction, select('direction', DIRECTIONS))}
            </div>
            <p className={styles.note}>
              <strong>{note.bold}</strong> {note.text}
            </p>
          </div>
        </section>
      </div>

      {/* ---------- Registered analyzers ---------- */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardIcon}>{icon('list', styles.iconSm)}</span>
          <h2 className={styles.cardTitle}>{LIST.title}</h2>
          <span className={styles.countTag}>{fill(LIST.count, { n: list.length })}</span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {LIST.columns.map((c) => (
                  <th key={c} className={styles.th}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={LIST.columns.length} className={styles.emptyCell}>{LIST.empty}</td>
                </tr>
              ) : (
                list.map((a) => (
                  <tr key={a.code} className={`${styles.tr} ${a.code === editCode ? styles.editing : ''}`}>
                    <td className={`${styles.td} ${styles.strong}`}>{a.code}</td>
                    <td className={styles.td}>{a.name}</td>
                    <td className={styles.td}>{a.type ? a.type.toUpperCase() : '-'}</td>
                    <td className={styles.td}>{a.manufacturer || '-'}</td>
                    <td className={styles.td}>{a.model || '-'}</td>
                    <td className={styles.td}>{a.protocol || LIST.notConfigured}</td>
                    <td className={styles.td}>{connectionLabel(a.connection)}</td>
                    <td className={styles.td}>{hostText(a)}</td>
                    <td className={styles.td}>
                      <span className={`${styles.pill} ${a.status === 'Active' ? styles.pillOn : styles.pillOff}`}>{a.status.toUpperCase()}</span>
                    </td>
                    <td className={styles.td}>
                      <button type="button" className={styles.smallBtn} onClick={() => editRow(a)}>
                        {icon('edit', styles.iconXs)}
                        {LIST.edit}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default AnalyzerInterfaceSetup
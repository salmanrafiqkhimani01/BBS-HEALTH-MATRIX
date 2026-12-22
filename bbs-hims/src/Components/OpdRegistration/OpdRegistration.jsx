import { useEffect, useRef, useState } from 'react'
import styles from './OpdRegistration.module.css'
import {
  PAGE,
  LAST,
  FORM_TEXT,
  VISIT_TYPES,
  SERVICES,
  DEPT_GROUPS,
  AUTHORS,
  DISCOUNT_TEXT,
  DISCOUNT_TYPES,
  PANELS,
  STATUS_PANELS,
  STATUS_GROUPS,
  ROWS,
  EMPTY_FORM,
  SERVICE_TABLE,
  BILL_TEXT,
  MR_MODAL,
  EMP_MODAL,
  DIALOG_TEXT,
  MONTHS,
  PATIENTS,
  EMPLOYEES,
  START_NUMBERS,
  ICONS,
} from './OpdRegistrationData'

const OpdRegistration = () => {
  const pad = (n) => String(n).padStart(2, '0')
  const todayIso = () => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  const [form, setForm] = useState(EMPTY_FORM)
  const [items, setItems] = useState([])
  const [cash, setCash] = useState(null)
  const [last, setLast] = useState({ token: '', opd: '' })
  const [next, setNext] = useState(START_NUMBERS)
  const [openKey, setOpenKey] = useState(null)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [search, setSearch] = useState({ from: todayIso(), to: todayIso(), text: '' })
  const [discount, setDiscount] = useState(null)
  const [dialog, setDialog] = useState(null)
  const comboRefs = useRef({})

  useEffect(() => {
    const handleOutside = (e) => {
      const box = comboRefs.current[openKey]
      if (openKey && box && !box.contains(e.target)) setOpenKey(null)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [openKey])

  /* ---------- Helpers ---------- */
  const paths = (name) => [].concat(ICONS[name])
  const icon = (name, cls = styles.btnIcon) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths(name).map((d) => <path key={d} d={d} />)}
    </svg>
  )

  const SPAN = { 1: styles.span1, 2: styles.span2 }

  /* Fields with "when" follow Status, fields with "dept" follow Department */
  const inGroup = (groups, key, value) => Boolean(key) && groups[key].includes(value)
  const isShown = (f) => (!f.when || inGroup(STATUS_GROUPS, f.when, form.status)) && (!f.dept || inGroup(DEPT_GROUPS, f.dept, form.department))
  const isRequired = (f) => f.required || inGroup(DEPT_GROUPS, f.requiredDept, form.department)
  const visibleRows = ROWS.map((r) => (r === 'divider' ? r : r.filter(isShown))).filter((r) => r === 'divider' || r.length > 0)
  const allFields = visibleRows.filter((r) => r !== 'divider').flat()
  const optionsOf = (f) => (f.panelOptions && STATUS_GROUPS.panel.includes(form.status) ? f.panelOptions : f.options)

  const money = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const formatDate = (iso) => {
    const [y, m, d] = iso.split('-')
    return `${d}-${MONTHS[Number(m) - 1]}-${y}`
  }

  const lineTotal = (it) => it.rate * it.qty - it.discount
  const subTotal = items.reduce((sum, it) => sum + it.rate * it.qty, 0)
  const totalDiscount = items.reduce((sum, it) => sum + Number(it.discount || 0), 0)
  const payable = subTotal - totalDiscount
  const cashValue = cash === null ? payable : Number(cash) || 0
  const balance = payable - cashValue

  const isMr = modal === 'mr'
  const modalText = isMr ? MR_MODAL : EMP_MODAL
  const modalRows = (isMr ? PATIENTS : EMPLOYEES)
    .filter((r) => (!search.from || r.date >= search.from) && (!search.to || r.date <= search.to))
    .filter((r) => {
      const q = search.text.trim().toLowerCase()
      if (!q) return true
      const values = isMr
        ? [r.mrNo, r.oldMrNo, r.patientName, r.relationName, r.cnic, r.phone]
        : [r.code, r.name, r.father, r.cnic, r.mobile]
      return values.some((v) => String(v).toLowerCase().includes(q))
    })

  const deptServices = SERVICES.filter((s) => s.department === form.department)
  const optionsFor = (f) => (f.type === 'service' ? deptServices.map((s) => s.name) : f.options)
  const rateOf = (name) => (deptServices.find((s) => s.name === name) || {}).rate

  /* ---------- Service Discount popup values ---------- */
  const discountAuthor = discount ? AUTHORS.find((a) => a.name === discount.author) : null
  const discountRate = discount ? discount.service.rate : 0
  const discountValue = discount ? Number(discount.value) || 0 : 0
  const discountAmount = discount && discount.type === 'percent' ? (discountRate * discountValue) / 100 : discountValue
  const netBefore = Math.max(0, discountRate - discountAmount)
  const finalNet = Math.round(netBefore)
  const roundOff = finalNet - netBefore
  const maxAmount = discountAuthor ? (discountRate * discountAuthor.limit) / 100 : 0
  const overLimit = Boolean(discountAuthor) && discountAmount > maxAmount + 0.001

  /* ---------- Handlers ---------- */
  const handleForm = (e) => {
    const { name, value, type, checked } = e.target
    if (name === 'dob' && value) {
      const [by, bm, bd] = value.split('-').map(Number)
      const [y, m, d] = todayIso().split('-').map(Number)
      const years = y - by - (m < bm || (m === bm && d < bd) ? 1 : 0)
      setForm((prev) => ({ ...prev, dob: value, age: String(Math.max(0, years)), ageUnit: EMPTY_FORM.ageUnit }))
      return
    }
    if (name === 'status') {
      const toPanel = STATUS_GROUPS.panel.includes(value)
      setForm((prev) => ({ ...prev, status: value, panel: toPanel ? STATUS_PANELS[0] : PANELS[0] }))
      return
    }
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSearch = (e) => {
    const { name, value } = e.target
    setSearch((prev) => ({ ...prev, [name]: value }))
  }

  const openModal = (kind) => {
    setSearch({ from: todayIso(), to: todayIso(), text: '' })
    setModal(kind)
  }

  const toggleCombo = (key, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setOpenUp(window.innerHeight - box.bottom < 300 && box.top > 300)
    setOpenKey((prev) => (prev === key ? null : key))
    setQuery('')
  }

  const addItem = (service, itemDiscount = 0) => {
    setItems((prev) => {
      const found = prev.find((it) => it.name === service.name && it.department === service.department)
      if (found) return prev.map((it) => (it === found ? { ...it, qty: it.qty + 1, discount: it.discount + itemDiscount } : it))
      return [...prev, { ...service, id: `${service.department}-${service.name}`, qty: 1, discount: itemDiscount, stat: false }]
    })
  }

  const pickService = (name) => {
    const service = deptServices.find((s) => s.name === name)
    if (!service) return
    if (!service.rate) {
      setDialog({ kind: 'alert', title: DIALOG_TEXT.invalidRateTitle, message: DIALOG_TEXT.invalidRate })
      return
    }
    if (form.discountOn) {
      setDiscount({ service, author: '', type: DISCOUNT_TYPES[0].key, value: '', error: '' })
      return
    }
    addItem(service)
  }

  const chooseCombo = (f, value) => {
    if (f.type === 'service') pickService(value)
    else setForm((prev) => ({ ...prev, [f.name]: value }))
    setOpenKey(null)
    setQuery('')
  }

  const clearCombo = (name) => {
    setForm((prev) => ({ ...prev, [name]: '' }))
    setOpenKey(null)
  }

  const updateItem = (id, key, value) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it
        if (key === 'stat') return { ...it, stat: !it.stat }
        const n = Math.max(0, Number(value) || 0)
        if (key === 'qty') return { ...it, qty: Math.max(1, n) }
        return { ...it, drShare: n }
      })
    )
  }

  const removeItem = (id) => setItems((prev) => prev.filter((it) => it.id !== id))

  const handleDiscount = (key, value) => {
    setDiscount((prev) => ({ ...prev, [key]: value, error: '' }))
  }

  const addDiscountedService = () => {
    if (!discountAuthor) {
      setDiscount((prev) => ({ ...prev, error: DISCOUNT_TEXT.needAuthor }))
      return
    }
    if (overLimit) {
      setDiscount((prev) => ({ ...prev, error: `${DISCOUNT_TEXT.overLimit} ${discountAuthor.limit}%.` }))
      return
    }
    addItem(discount.service, discount.service.rate - finalNet)
    setDiscount(null)
  }

  const selectPatient = (p) => {
    setForm((prev) => ({
      ...prev,
      mrNo: p.mrNo,
      prefix: p.prefix,
      patientName: p.patientName,
      relation: p.relation,
      relationName: p.relationName,
      gender: p.gender,
      cnic: p.cnic,
      phone: p.phone,
      age: p.age,
      ageUnit: p.ageUnit,
      dob: p.dob,
    }))
    setModal(null)
  }

  const selectEmployee = (emp) => {
    setForm((prev) => ({
      ...prev,
      empNo: emp.code,
      patientName: prev.patientName || emp.name,
      relationName: prev.relationName || emp.father,
      cnic: prev.cnic || emp.cnic,
      phone: prev.phone || emp.mobile,
    }))
    setModal(null)
  }

  const handleClear = () => {
    setForm(EMPTY_FORM)
    setItems([])
    setCash(null)
    setOpenKey(null)
  }

  const handleSave = () => {
    const missing = allFields.find((f) => isRequired(f) && !f.auto && !String(form[f.name]).trim())
    if (missing) {
      setDialog({ kind: 'alert', message: `${missing.label} ${DIALOG_TEXT.isRequired}` })
      return
    }
    if (items.length === 0) {
      setDialog({ kind: 'alert', message: DIALOG_TEXT.noService })
      return
    }
    setDialog({ kind: 'save', name: `${form.prefix} ${form.patientName.trim()}` })
  }

  const handleConfirm = () => {
    const year = todayIso().slice(2, 4)
    setLast({ token: String(next.token), opd: `OPD-${year}-${next.opd}` })
    setNext((prev) => ({ token: prev.token + 1, opd: prev.opd + 1 }))
    handleClear()
    setDialog(null)
  }

  /* ---------- Render helpers ---------- */
  const renderCombo = (f) => {
    const isOpen = openKey === f.name
    const disabled = f.type === 'service' && !form.department
    const current = f.type === 'service' ? '' : form[f.name]
    const showClear = f.clearable && Boolean(current)
    const matches = optionsFor(f).filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()))

    return (
      <div
        className={styles.combo}
        ref={(el) => {
          comboRefs.current[f.name] = el
        }}
      >
        {showClear && (
          <button type="button" className={styles.comboClear} onClick={() => clearCombo(f.name)} aria-label={FORM_TEXT.clearDepartment} title={FORM_TEXT.clearDepartment}>
            {icon('close', styles.clearIcon)}
          </button>
        )}
        <button
          id={f.name}
          type="button"
          className={`${styles.comboBtn} ${showClear ? styles.comboBtnClear : ''} ${isOpen ? styles.comboOpen : ''}`}
          onClick={(e) => toggleCombo(f.name, e)}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className={current ? styles.comboValue : styles.comboPlaceholder}>{current || f.placeholder}</span>
          <svg className={`${styles.chev} ${isOpen ? styles.chevUp : ''}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={ICONS.chevDown} />
          </svg>
        </button>

        {isOpen && (
          <div className={`${styles.menu} ${openUp ? styles.menuUp : ''}`}>
            <input
              className={styles.menuSearch}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setOpenKey(null)}
              placeholder={FORM_TEXT.search}
              aria-label={`${FORM_TEXT.search} ${f.label}`}
              autoFocus
            />
            <ul className={styles.menuList} role="listbox">
              {matches.length === 0 ? (
                <li className={styles.noMatch}>{FORM_TEXT.noMatch}</li>
              ) : (
                matches.map((o, i) => (
                  <li key={`${o}-${i}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={o === current}
                      className={`${styles.option} ${o === current ? styles.optionActive : ''}`}
                      onClick={() => chooseCombo(f, o)}
                    >
                      <span className={styles.optionText}>{o}</span>
                      {f.type === 'service' && <span className={styles.rateBadge}>{money(rateOf(o))}</span>}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const renderControl = (f) => {
    if (f.type === 'select') {
      return (
        <select id={f.name} className={`${styles.input} ${styles.select}`} name={f.name} value={form[f.name]} onChange={handleForm}>
          {optionsOf(f).map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      )
    }

    if (f.type === 'combo' || f.type === 'service') return renderCombo(f)

    if (f.type === 'textarea') {
      return <textarea id={f.name} className={`${styles.input} ${styles.textarea}`} name={f.name} value={form[f.name]} onChange={handleForm} />
    }

    if (f.type === 'lookup') {
      const title = f.modal === 'mr' ? FORM_TEXT.searchMr : FORM_TEXT.searchEmp
      return (
        <div className={styles.lookup}>
          <input
            id={f.name}
            className={`${styles.input} ${styles.lookupInput}`}
            type="text"
            name={f.name}
            value={form[f.name]}
            onChange={handleForm}
          />
          <button type="button" className={styles.lookupBtn} onClick={() => openModal(f.modal)} aria-label={title} title={title}>
            {icon('search')}
          </button>
        </div>
      )
    }

    return (
      <input
        id={f.name}
        className={`${styles.input} ${['number', 'date', 'time'].includes(f.type) ? styles.inputMono : ''}`}
        type={f.type}
        min={f.type === 'number' ? 0 : undefined}
        name={f.name}
        value={form[f.name]}
        onChange={handleForm}
      />
    )
  }

  const renderField = (f) => {
    if (f.type === 'visit') {
      return (
        <div key={f.name} className={`${styles.visitWrap} ${SPAN[f.span]}`}>
          <div className={styles.visitGroup} role="group">
            {VISIT_TYPES.map((v) => (
              <button
                key={v.key}
                type="button"
                className={`${styles.visitBtn} ${form.visitType === v.key ? styles.visitOn : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, visitType: v.key }))}
                aria-pressed={form.visitType === v.key}
              >
                {icon(v.icon, styles.visitIcon)}
                {v.label}
              </button>
            ))}
          </div>
        </div>
      )
    }

    if (f.type === 'switch') {
      return (
        <label key={f.name} className={`${styles.switchRow} ${SPAN[f.span]}`}>
          <span className={styles.label}>{f.label}</span>
          <input className={styles.switchInput} type="checkbox" name={f.name} checked={form[f.name]} onChange={handleForm} />
          <span className={`${styles.switchTrack} ${form[f.name] ? styles.switchOn : ''}`} aria-hidden="true">
            <span className={styles.switchThumb} />
          </span>
        </label>
      )
    }

    return (
      <div key={f.name} className={`${styles.field} ${SPAN[f.span]}`}>
        <div className={styles.labelRow}>
          <label htmlFor={f.name} className={styles.label}>
            {f.label} {isRequired(f) && <span className={styles.req}>*</span>}
          </label>
          {f.type === 'service' && (
            <label className={`${styles.discountTick} ${form.discountOn ? styles.discountOn : ''}`}>
              {FORM_TEXT.discount}
              <input className={styles.checkbox} type="checkbox" name="discountOn" checked={form.discountOn} onChange={handleForm} />
            </label>
          )}
        </div>
        {renderControl(f)}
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

        <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
          <path d={ICONS.ecg} />
        </svg>

        <div className={styles.counters}>
          {LAST.map((l) => (
            <div key={l.key} className={styles.counter}>
              <span className={styles.counterLabel}>
                {icon(l.icon, styles.counterIcon)}
                {l.label}
              </span>
              <span className={styles.counterValue}>{last[l.key] || FORM_TEXT.empty}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.layout}>
        {/* ---------- Registration form ---------- */}
        <section className={styles.card}>
          <div className={styles.cardBar}>
            {icon('clipboard', styles.cardIcon)}
            <h2 className={styles.cardTitle}>{FORM_TEXT.title}</h2>
          </div>

          <div className={styles.cardBody}>
            {visibleRows.map((row, i) =>
              row === 'divider' ? (
                <hr key={i} className={styles.divider} />
              ) : (
                <div key={i} className={styles.grid6}>
                  {row.map((f) => renderField(f))}
                </div>
              )
            )}

            <div className={styles.actions}>
              <button type="button" className={styles.saveBtn} onClick={handleSave}>
                {icon('save')}
                {FORM_TEXT.save}
              </button>
              <button type="button" className={styles.clearBtn} onClick={handleClear}>
                {icon('refresh')}
                {FORM_TEXT.clear}
              </button>
            </div>
          </div>
        </section>

        <div className={styles.side}>
          {/* ---------- Selected services ---------- */}
          <section className={styles.card}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {SERVICE_TABLE.columns.map((c) => (
                      <th key={c} className={styles.th}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={SERVICE_TABLE.columns.length} className={styles.empty}>{SERVICE_TABLE.empty}</td>
                    </tr>
                  ) : (
                    items.map((it) => (
                      <tr key={it.id}>
                        <td className={`${styles.td} ${styles.name}`}>{it.name}</td>
                        <td className={`${styles.td} ${styles.mono}`}>{money(it.rate)}</td>
                        <td className={styles.td}>
                          <button
                            type="button"
                            className={`${styles.statPill} ${it.stat ? styles.statOn : ''}`}
                            onClick={() => updateItem(it.id, 'stat')}
                            aria-pressed={it.stat}
                          >
                            {it.stat ? SERVICE_TABLE.stat : SERVICE_TABLE.routine}
                          </button>
                        </td>
                        <td className={styles.td}>
                          <input
                            className={styles.cellInput}
                            type="number"
                            min="1"
                            value={it.qty}
                            onChange={(e) => updateItem(it.id, 'qty', e.target.value)}
                            aria-label={`${SERVICE_TABLE.columns[3]} ${it.name}`}
                          />
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>{money(it.discount)}</td>
                        <td className={styles.td}>
                          <input
                            className={styles.cellInput}
                            type="number"
                            min="0"
                            value={it.drShare}
                            onChange={(e) => updateItem(it.id, 'drShare', e.target.value)}
                            aria-label={`${SERVICE_TABLE.columns[5]} ${it.name}`}
                          />
                        </td>
                        <td className={`${styles.td} ${styles.mono} ${styles.name}`}>{money(lineTotal(it))}</td>
                        <td className={styles.td}>
                          <button
                            type="button"
                            className={styles.removeBtn}
                            onClick={() => removeItem(it.id)}
                            aria-label={`${SERVICE_TABLE.remove} ${it.name}`}
                            title={SERVICE_TABLE.remove}
                          >
                            {icon('trash', styles.iconSvg)}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* ---------- Bill ---------- */}
          <section className={styles.card}>
            <div className={styles.billBody}>
              <div className={styles.billBox}>
                <div className={styles.billRow}>
                  <span className={styles.billLabel}>{BILL_TEXT.subTotal}</span>
                  <span className={styles.billValue}>{money(subTotal)}</span>
                </div>
                <div className={styles.billRow}>
                  <span className={styles.billLabel}>{BILL_TEXT.totalDiscount}</span>
                  <span className={styles.billValue}>{money(totalDiscount)}</span>
                </div>
                <div className={styles.billTotal}>
                  <span className={styles.billLabel}>{BILL_TEXT.payable}</span>
                  <span className={styles.billBig}>{money(payable)}</span>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="cashReceived" className={styles.label}>{BILL_TEXT.cashReceived}</label>
                <input
                  id="cashReceived"
                  className={`${styles.input} ${styles.cashInput}`}
                  type="number"
                  min="0"
                  value={cash === null ? payable || '' : cash}
                  onChange={(e) => setCash(e.target.value)}
                  placeholder={money(0)}
                />
              </div>

              <div className={styles.balanceRow}>
                <span className={styles.balanceLabel}>{BILL_TEXT.balance}</span>
                <span className={`${styles.balanceValue} ${balance > 0 ? styles.balanceDue : styles.balanceClear}`}>{money(balance)}</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ---------- Search M.R.No / Search Employee popup ---------- */}
      {modal && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>{modalText.title}</h3>
              <button type="button" className={styles.modalClose} onClick={() => setModal(null)} aria-label={DIALOG_TEXT.close}>
                {icon('close')}
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalFilters}>
                <label className={styles.field}>
                  <span className={styles.label}>{modalText.fromDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="from" value={search.from} onChange={handleSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{modalText.toDate}</span>
                  <input className={`${styles.input} ${styles.inputMono}`} type="date" name="to" value={search.to} onChange={handleSearch} />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>{modalText.search}</span>
                  <input
                    className={styles.input}
                    type="text"
                    name="text"
                    value={search.text}
                    onChange={handleSearch}
                    placeholder={modalText.placeholder}
                    autoFocus
                  />
                </label>
              </div>

              <div className={`${styles.tableWrap} ${styles.modalTable}`}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {modalText.columns.map((c) => (
                        <th key={c} className={styles.th}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modalRows.length === 0 ? (
                      <tr>
                        <td colSpan={modalText.columns.length} className={styles.empty}>{modalText.empty}</td>
                      </tr>
                    ) : isMr ? (
                      modalRows.map((p) => (
                        <tr key={p.id} className={form.mrNo === p.mrNo ? styles.rowOn : styles.row}>
                          <td className={styles.td}>
                            <button type="button" className={styles.selectBtn} onClick={() => selectPatient(p)} title={MR_MODAL.select} aria-label={`${MR_MODAL.select} ${p.mrNo}`}>
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.mrNo}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.oldMrNo || '-'}</td>
                          <td className={`${styles.td} ${styles.name}`}>{p.prefix} {p.patientName}</td>
                          <td className={styles.td}>{p.relation} {p.relationName}</td>
                          <td className={styles.td}>{p.gender}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.cnic || '-'}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.phone}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{p.age} {p.ageUnit}</td>
                        </tr>
                      ))
                    ) : (
                      modalRows.map((emp) => (
                        <tr key={emp.id} className={form.empNo === emp.code ? styles.rowOn : styles.row}>
                          <td className={styles.td}>
                            <button type="button" className={styles.selectBtn} onClick={() => selectEmployee(emp)} title={EMP_MODAL.select} aria-label={`${EMP_MODAL.select} ${emp.code}`}>
                              {icon('check', styles.iconSvg)}
                            </button>
                          </td>
                          <td className={`${styles.td} ${styles.mono}`}>{emp.code}</td>
                          <td className={`${styles.td} ${styles.name}`}>{emp.name}</td>
                          <td className={styles.td}>{emp.father}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{emp.cnic}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{emp.mobile}</td>
                          <td className={styles.td}>{emp.status}</td>
                          <td className={`${styles.td} ${styles.mono}`}>{formatDate(emp.date)} {emp.time}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.modalFoot}>{modalText.footer}</p>
          </div>
        </div>
      )}

      {/* ---------- Service Discount popup ---------- */}
      {discount && (
        <div className={styles.overlay} onClick={() => setDiscount(null)}>
          <div className={`${styles.dialog} ${styles.discountDialog}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.questionIcon}>{icon('question', styles.questionSvg)}</div>
            <h3 className={styles.dialogTitle}>{DISCOUNT_TEXT.title}</h3>

            <div className={styles.serviceCard}>
              <span className={styles.serviceCardLabel}>{DISCOUNT_TEXT.selected}</span>
              <span className={styles.serviceCardName}>{discount.service.name}</span>
              <span className={styles.serviceCardRate}>
                {DISCOUNT_TEXT.rate}
                <b>{money(discount.service.rate)}</b>
              </span>
            </div>

            <div className={styles.discountForm}>
              <label className={styles.field}>
                <span className={styles.label}>{DISCOUNT_TEXT.author}</span>
                <select className={`${styles.input} ${styles.select}`} value={discount.author} onChange={(e) => handleDiscount('author', e.target.value)}>
                  <option value="">{DISCOUNT_TEXT.authorPlaceholder}</option>
                  {AUTHORS.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name} ({a.limit}%)
                    </option>
                  ))}
                </select>
                <span className={styles.hint}>{DISCOUNT_TEXT.authorHint}</span>
              </label>

              <div className={styles.field}>
                <span className={styles.label}>{DISCOUNT_TEXT.type}</span>
                <div className={styles.typeToggle} role="group">
                  {DISCOUNT_TYPES.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      className={`${styles.typeBtn} ${discount.type === t.key ? styles.typeOn : ''}`}
                      onClick={() => handleDiscount('type', t.key)}
                      aria-pressed={discount.type === t.key}
                    >
                      {icon(t.icon)}
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className={styles.field}>
                <span className={styles.label}>{DISCOUNT_TEXT.value}</span>
                <input
                  className={`${styles.input} ${styles.cashInput}`}
                  type="number"
                  min="0"
                  value={discount.value}
                  onChange={(e) => handleDiscount('value', e.target.value)}
                  placeholder={discount.type === 'percent' ? '0' : money(0)}
                  disabled={!discountAuthor}
                />
                <span className={styles.hint}>{DISCOUNT_TEXT.valueHint}</span>
                {!discountAuthor && <span className={styles.hintError}>{DISCOUNT_TEXT.limitRequired}</span>}
                {overLimit && <span className={styles.hintError}>{DISCOUNT_TEXT.overLimit} {discountAuthor.limit}%.</span>}
              </label>

              <div className={styles.summary}>
                <div className={styles.summaryRow}>
                  <span>{DISCOUNT_TEXT.discountAmount}</span>
                  <b>{money(discountAmount)}</b>
                </div>
                <div className={styles.summaryRow}>
                  <span>{DISCOUNT_TEXT.netBefore}</span>
                  <b>{money(netBefore)}</b>
                </div>
                <div className={styles.summaryRow}>
                  <span>{DISCOUNT_TEXT.roundOff}</span>
                  <b>{money(roundOff)}</b>
                </div>
                <div className={styles.summaryRow}>
                  <span>{DISCOUNT_TEXT.finalNet}</span>
                  <b>{money(finalNet)}</b>
                </div>
              </div>

              {discount.error && <p className={styles.formError}>{discount.error}</p>}
            </div>

            <div className={styles.dialogActions}>
              <button type="button" className={styles.yesBtn} onClick={addDiscountedService}>
                {DISCOUNT_TEXT.add}
              </button>
              <button type="button" className={styles.noBtn} onClick={() => setDiscount(null)}>
                {DISCOUNT_TEXT.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Required / Invalid rate / Are you sure popup ---------- */}
      {dialog && (
        <div className={styles.overlay} onClick={() => setDialog(null)}>
          <div className={styles.dialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={styles.alertIcon}>!</div>
            <h3 className={styles.dialogTitle}>
              {dialog.kind === 'alert' ? dialog.title || DIALOG_TEXT.requiredTitle : DIALOG_TEXT.saveTitle}
            </h3>
            <p className={styles.dialogText}>{dialog.kind === 'alert' ? dialog.message : DIALOG_TEXT.saveMsg}</p>

            {dialog.kind !== 'alert' && (
              <div className={styles.dialogName}>
                <span className={styles.dialogNameLabel}>{DIALOG_TEXT.nameLabel}</span>
                <span className={styles.dialogNameValue}>{dialog.name}</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              {dialog.kind === 'alert' ? (
                <button type="button" className={styles.yesBtn} onClick={() => setDialog(null)}>
                  {DIALOG_TEXT.ok}
                </button>
              ) : (
                <>
                  <button type="button" className={styles.yesBtn} onClick={handleConfirm}>
                    {DIALOG_TEXT.yes}
                  </button>
                  <button type="button" className={styles.noBtn} onClick={() => setDialog(null)}>
                    {DIALOG_TEXT.no}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OpdRegistration
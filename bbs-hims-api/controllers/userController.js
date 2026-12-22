import { sql, getPool } from '../config/db.js'
import { fail } from '../utils/httpError.js'

/* Stored procedures in the database (see sql/2_user_management_procedures.sql) */
const PROC_LIST = 'dbo.HIMS_USERS_LIST_GET'
const PROC_SAVE = 'dbo.HIMS_USERS_SAVE'
const PROC_UPDATE = 'dbo.HIMS_USERS_UPDATE'

/* Same choices as the User Management page */
const USER_TYPES = ['Admin', 'EMR', 'OPD', 'Consultant', 'Doctor']

/* Area on the page → value saved in USER_DEPT (old rows may also use ER for Emergency) */
const AREA_TO_DB = { all: 'All', opd: 'OPD', ipd: 'IPD', emergency: 'ER', welfare: 'WELFARE', dental: 'DENTAL' }
const DB_TO_AREA = { ALL: 'all', OPD: 'opd', IPD: 'ipd', ER: 'emergency', EMERGENCY: 'emergency', WELFARE: 'welfare', DENTAL: 'dental' }

/* One user = SYS_ID + LOCA_CODE + U_ID together (the table's 3 key columns).
   The page gets them joined as one key, for example "1|BBS|7" */
const makeKey = (r) => `${Number(r.SYS_ID)}|${r.LOCA_CODE}|${r.U_ID}`
const splitKey = (key) => {
  const [sysId, locaCode, uId] = String(key).split('|')
  if (!locaCode || !Number.isInteger(Number(sysId)) || !Number.isInteger(Number(uId))) throw fail(400, 'User not found.')
  return { sysId: Number(sysId), locaCode, uId: Number(uId) }
}

/* Database row → what the page uses (the password is never sent back) */
const toUser = (r) => ({
  id: makeKey(r),
  sysId: Number(r.SYS_ID),
  locaCode: r.LOCA_CODE,
  userId: r.U_ID,
  firstName: r.FirstName || '',
  lastName: r.LastName || '',
  userType: r.UserType || '',
  email: r.Email || '',
  username: r.UserName || '',
  status: r.IsActive ? 'Active' : 'Inactive',
  /* O.P.D / OPD / ER → page key (an unknown value is kept as it is) */
  area: DB_TO_AREA[(r.USER_DEPT || 'ALL').replace(/\./g, '').trim().toUpperCase()] || r.USER_DEPT,
  /* Doctor users are linked to the Doctors list, everyone else to the Consultants list */
  linkType: r.UserType === 'Doctor' ? 'doctor' : 'consultant',
  /* The old site saves 0 when no consultant / doctor is linked */
  linkCode: r.DOCT_CODE === null || Number(r.DOCT_CODE) === 0 ? null : Number(r.DOCT_CODE),
})

/* Checks what the page sent and returns clean values */
const readBody = (body, isNew) => {
  const text = (v) => String(v ?? '').trim()
  const v = {
    firstName: text(body.firstName),
    lastName: text(body.lastName),
    userType: text(body.userType),
        /* Email is always saved in small letters, whatever the user types */
    email: text(body.email).toLowerCase(),
    username: text(body.username),
    password: String(body.password ?? ''),
    area: text(body.area).toLowerCase(),
    linkType: text(body.linkType),
    linkCode: body.linkCode === '' || body.linkCode === null || body.linkCode === undefined ? null : Number(body.linkCode),
  }

  if (!v.firstName) throw fail(400, 'First name is required.')
  if (!v.lastName) throw fail(400, 'Last name is required.')
  if (!v.email) throw fail(400, 'Email address is required.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) throw fail(400, 'Please enter a valid email address.')
  if (!v.username) throw fail(400, 'Username is required.')
  if (isNew && !v.password) throw fail(400, 'Password is required.')
  if (v.password && v.password.length < 4) throw fail(400, 'Password must be at least 4 characters.')
  if (v.password.length > 50) throw fail(400, 'Password can be at most 50 characters.')
  if (!USER_TYPES.includes(v.userType)) throw fail(400, 'Please choose a valid user type.')
  if (!AREA_TO_DB[v.area]) throw fail(400, 'Please choose a valid area.')
  if (v.linkCode !== null && !Number.isInteger(v.linkCode)) throw fail(400, 'The linked consultant / doctor is not valid.')
  if (v.linkCode !== null && v.linkType === 'doctor' && v.userType !== 'Doctor') {
    throw fail(400, 'To link a doctor, set User Type to Doctor.')
  }
  if (v.linkCode !== null && v.linkType === 'consultant' && v.userType === 'Doctor') {
    throw fail(400, 'Doctor users must be linked from the Doctors list.')
  }

  const tooLong = ['firstName', 'lastName', 'email', 'username'].find((k) => v[k].length > 50)
  if (tooLong) throw fail(400, `${tooLong} can be at most 50 characters.`)
  return v
}

/* The user fields that both SAVE and UPDATE receive */
const userInputs = (request, v) =>
  request
    .input('DOCT_CODE', sql.Int, v.linkCode ?? 0)
    .input('FirstName', sql.NVarChar(50), v.firstName)
    .input('LastName', sql.NVarChar(50), v.lastName)
    .input('UserType', sql.NVarChar(50), v.userType)
    .input('Email', sql.NVarChar(50), v.email)
    .input('UserName', sql.NVarChar(50), v.username)
    /* NULL = keep the current password (update only) */
    .input('Password', sql.NVarChar(50), v.password || null)
    .input('USER_DEPT', sql.NVarChar(50), AREA_TO_DB[v.area])

/* ---------- GET /api/users : users of the logged-in user's hospital / location ---------- */
const listUsers = async (req, res) => {
  const pool = await getPool()
  const result = await pool
    .request()
    .input('SYS_ID', sql.Numeric(18, 0), req.user.sysId)
    .input('LOCA_CODE', sql.NVarChar(3), req.user.locaCode)
    .execute(PROC_LIST)
  res.json({ ok: true, users: result.recordset.map(toUser) })
}

/* ---------- POST /api/users : add a new user to the logged-in user's location ---------- */
const createUser = async (req, res) => {
  const v = readBody(req.body, true)
  const pool = await getPool()

  /* The procedure checks the username and picks the next U_ID inside one transaction */
  const request = pool.request().input('SYS_ID', sql.Numeric(18, 0), req.user.sysId).input('LOCA_CODE', sql.NVarChar(3), req.user.locaCode)
  const result = await userInputs(request, v).execute(PROC_SAVE)

  if (result.recordset[0]?.Result === 'DUPLICATE') throw fail(409, `Username "${v.username}" is already taken.`)
  res.status(201).json({ ok: true, message: 'User saved.' })
}

/* ---------- PUT /api/users/:key : update a user (blank password = keep the current one) ---------- */
const updateUser = async (req, res) => {
  const { sysId, locaCode, uId } = splitKey(req.params.key)
  /* Only users of the logged-in user's own hospital / location can be changed */
  if (sysId !== Number(req.user.sysId) || locaCode !== req.user.locaCode) throw fail(404, 'User not found.')
  const v = readBody(req.body, false)
  const pool = await getPool()

  const request = pool
    .request()
    .input('SYS_ID', sql.Numeric(18, 0), sysId)
    .input('LOCA_CODE', sql.NVarChar(3), locaCode)
    .input('U_ID', sql.Int, uId)
  const result = await userInputs(request, v).execute(PROC_UPDATE)

  const outcome = result.recordset[0]?.Result
  if (outcome === 'NOT_FOUND') throw fail(404, 'User not found.')
  if (outcome === 'DUPLICATE') throw fail(409, `Username "${v.username}" is already taken.`)
  res.json({ ok: true, message: 'User updated.' })
}

export { listUsers, createUser, updateUser }